package main

import (
	"encoding/json"
	"fmt"
	"strings"
	"sync"
	"time"

	"github.com/pion/webrtc/v4"
)

type session struct {
	srv   *server
	pc    *webrtc.PeerConnection
	dc    *webrtc.DataChannel
	ufrag string
	addr  string
	nonce string
	key   string // set for a recognised phone's main connection

	mu     sync.Mutex
	authed bool

	want     int
	wantHash string
	started  time.Time
	buf      []byte
}

type message struct {
	T       string `json:"t"`
	Nonce   string `json:"nonce,omitempty"`
	Run     string `json:"run,omitempty"`
	Name    string `json:"name,omitempty"`
	Why     string `json:"why,omitempty"`
	Pub     string `json:"pub,omitempty"`
	Sig     string `json:"sig,omitempty"`
	Token   string `json:"token,omitempty"`
	Label   string `json:"label,omitempty"`
	Mode    string `json:"mode,omitempty"`
	Session string `json:"session,omitempty"`
	Purpose string `json:"purpose,omitempty"` // main, name or stranger
	How     string `json:"how,omitempty"`     // how the code got into the phone
	First   bool   `json:"first,omitempty"`
	Size    int    `json:"size,omitempty"`
	Hash    string `json:"hash,omitempty"`
	Check   string `json:"check,omitempty"`
	Note    string `json:"note,omitempty"`

	Checks map[string]string `json:"checks,omitempty"`
}

func (c *session) isAuthed() bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.authed
}

func (c *session) send(m message) {
	raw, _ := json.Marshal(m)
	c.dc.SendText(string(raw))
}

func (c *session) attach(dc *webrtc.DataChannel) {
	c.dc = dc
	dc.OnOpen(func() {
		c.nonce = random(24)
		c.send(message{T: "challenge", Nonce: c.nonce, Run: c.srv.run, Name: c.srv.host})
	})
	dc.OnMessage(func(m webrtc.DataChannelMessage) {
		if m.IsString {
			var in message
			if json.Unmarshal(m.Data, &in) == nil {
				c.handle(in)
			}
		} else {
			c.receive(m.Data)
		}
	})
	dc.OnClose(func() { c.srv.drop(c) })
}

func (c *session) handle(m message) {
	if m.T == "auth" {
		c.auth(m)
		return
	}
	if !c.isAuthed() || c.key == "" {
		return
	}
	switch m.T {
	case "payload":
		if m.Size > 0 && m.Size <= maxPayload {
			c.want, c.wantHash, c.buf, c.started = m.Size, m.Hash, nil, time.Now()
		}
	case "result": // something only the phone can observe
		switch m.Check {
		case "transfer", "byName", "stranger":
			c.check(m.Check, clip(m.Note))
		case "note":
			c.srv.st.log("Phone: %s", clip(m.Note))
		}
	}
}

func clip(s string) string {
	s = strings.Join(strings.Fields(s), " ")
	if r := []rune(s); len(r) > 200 {
		s = string(r[:200])
	}
	return s
}

func (c *session) auth(m message) {
	st := c.srv.st
	refuse := func(why string) {
		st.log("Refused a device at %s: %s", c.addr, why)
		c.send(message{T: "refused", Why: why})
		time.AfterFunc(time.Second, func() { c.srv.drop(c) })
	}
	if c.nonce == "" || c.isAuthed() {
		return
	}
	nonce := c.nonce
	c.nonce = ""
	if !c.srv.verify(m.Pub, m.Sig, nonce) {
		refuse("bad signature")
		return
	}

	st.mu.Lock()
	p := st.Phones[m.Pub]
	first := false
	if p == nil && sameSecret(m.Token, st.Token) {
		first = true
		p = &phone{Key: m.Pub, Label: clip(m.Label), Mode: clip(m.Mode), PairedAt: time.Now(),
			Session: m.Session, Run: c.srv.run, Checks: map[string]string{}}
		p.Checks["paired"] = "by " + clip(m.How)
		st.Phones[m.Pub] = p
		st.Token = random(12) // one use: the same QR code cannot admit a second phone
		st.logLocked("%s paired by %s from %s (%s)", p.Mode, clip(m.How), c.addr, p.Label)
	}
	if p == nil {
		st.mu.Unlock()
		refuse("not paired")
		return
	}
	p.LastSeen = time.Now()
	if m.Purpose == "main" {
		p.Connected = true
		if !first {
			gap := time.Since(p.PairedAt).Round(time.Second)
			if m.Session != p.Session {
				p.Checks["phoneReopened"] = fmt.Sprintf("recognised without a scan, %s after pairing", gap)
			}
			if c.srv.run != p.Run {
				p.Checks["desktopRestarted"] = fmt.Sprintf("recognised without a scan, %s after pairing", gap)
			}
			st.logLocked("%s reconnected without a scan from %s", p.Mode, c.addr)
		}
	}
	checks := map[string]string{}
	for k, v := range p.Checks {
		checks[k] = v
	}
	st.mu.Unlock()

	c.mu.Lock()
	c.authed = true
	c.mu.Unlock()
	if m.Purpose == "main" {
		c.srv.mu.Lock()
		c.key = m.Pub
		c.srv.live[m.Pub] = c.ufrag
		c.srv.mu.Unlock()
	}
	c.send(message{T: "ok", First: first, Run: c.srv.run, Name: c.srv.host, Checks: checks})
}

func (c *session) check(name, note string) {
	st := c.srv.st
	st.mu.Lock()
	defer st.mu.Unlock()
	if p := st.Phones[c.key]; p != nil {
		p.Checks[name] = note
		st.logLocked("%s, %s: %s", p.Mode, name, note)
	}
}

// receive collects the phone's data, checks it, and sends the same bytes back
// for the phone to check.
func (c *session) receive(b []byte) {
	if c.want == 0 || !c.isAuthed() {
		return
	}
	c.buf = append(c.buf, b...)
	if len(c.buf) < c.want {
		return
	}
	data, took := c.buf, time.Since(c.started)
	ok := len(data) == c.want && hash(data) == c.wantHash
	c.want, c.buf = 0, nil
	if !ok {
		c.srv.st.log("Data from the phone arrived damaged")
		c.send(message{T: "payload-bad"})
		return
	}
	c.srv.st.log("Received %d KB from the phone intact in %d ms", len(data)/1024, took.Milliseconds())
	c.send(message{T: "payload-back", Size: len(data), Hash: hash(data)})
	go func() {
		for len(data) > 0 {
			for c.dc.BufferedAmount() > 1<<20 {
				if c.dc.ReadyState() != webrtc.DataChannelStateOpen {
					return
				}
				time.Sleep(5 * time.Millisecond)
			}
			n := min(chunk, len(data))
			if c.dc.Send(data[:n]) != nil {
				return
			}
			data = data[n:]
		}
	}()
}
