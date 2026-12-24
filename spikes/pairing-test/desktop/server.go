package main

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"math/big"
	"net"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/pion/ice/v4"
	"github.com/pion/stun/v3"
	"github.com/pion/webrtc/v4"
)

const (
	maxPayload = 4 << 20
	chunk      = 16 << 10
)

type server struct {
	st   *state
	run  string // new for every process, so a restart is provable
	host string
	port int
	mux  *ice.UDPMuxDefault

	mu    sync.Mutex
	peers map[string]*webrtc.PeerConnection // by the ufrag the phone chose for us
	live  map[string]string                 // phone key -> ufrag of its main connection
}

func selfSigned(key *ecdsa.PrivateKey) ([]byte, error) {
	serial, err := rand.Int(rand.Reader, big.NewInt(1<<62))
	if err != nil {
		return nil, err
	}
	t := &x509.Certificate{
		SerialNumber: serial,
		Subject:      pkix.Name{CommonName: "lmdecktools-pairing-test"},
		NotBefore:    time.Now().Add(-24 * time.Hour),
		NotAfter:     time.Now().AddDate(10, 0, 0),
	}
	return x509.CreateCertificate(rand.Reader, t, t, &key.PublicKey, key)
}

func fingerprint(der []byte) string {
	sum := sha256.Sum256(der)
	return base64.RawURLEncoding.EncodeToString(sum[:])
}

func newServer(st *state, port int, host string) (*server, error) {
	conn, err := net.ListenUDP("udp4", &net.UDPAddr{Port: port})
	if err != nil {
		return nil, err
	}
	s := &server{st: st, run: random(4), host: host, port: port,
		peers: map[string]*webrtc.PeerConnection{}, live: map[string]string{}}
	s.mux = ice.NewUDPMuxDefault(ice.UDPMuxParams{UDPConn: &sniffer{conn, s}})
	return s, nil
}

func (s *server) close() {
	s.mu.Lock()
	peers := s.peers
	s.peers = map[string]*webrtc.PeerConnection{}
	s.mu.Unlock()
	for _, pc := range peers {
		pc.Close()
	}
	s.mux.Close()
}

// sniffer sees packets before the ICE mux and starts a connection for each new
// caller. The caller's first packet names both sides, which is all this side
// needs to know about it.
type sniffer struct {
	*net.UDPConn
	s *server
}

func (c *sniffer) ReadFrom(b []byte) (int, net.Addr, error) {
	n, addr, err := c.UDPConn.ReadFrom(b)
	if err == nil {
		c.s.sniff(b[:n], addr)
	}
	return n, addr, err
}

var ufragPattern = regexp.MustCompile(`^[A-Za-z0-9+/]{4,64}$`)

func (s *server) sniff(b []byte, addr net.Addr) {
	if !stun.IsMessage(b) {
		return
	}
	m := &stun.Message{Raw: append([]byte(nil), b...)}
	if m.Decode() != nil || m.Type != stun.BindingRequest {
		return
	}
	user, err := m.Get(stun.AttrUsername)
	if err != nil {
		return
	}
	ours, theirs, ok := strings.Cut(string(user), ":")
	if !ok || !ufragPattern.MatchString(ours) || !ufragPattern.MatchString(theirs) {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, known := s.peers[ours]; known || len(s.peers) >= 32 {
		return
	}
	// The password is in the QR code: a device that never saw it stops here.
	if stun.NewShortTermIntegrity(s.st.Pwd).Check(m) != nil {
		return
	}
	pc, err := s.accept(ours, theirs, addr)
	if err != nil {
		s.st.log("Could not start a connection from %s: %v", addr, err)
		return
	}
	s.peers[ours] = pc
}

func (s *server) accept(ours, theirs string, addr net.Addr) (*webrtc.PeerConnection, error) {
	var se webrtc.SettingEngine
	se.SetLite(true) // only answers, so it never needs the phone's ICE password
	se.SetICEUDPMux(s.mux)
	se.SetICECredentials(ours, s.st.Pwd)
	se.SetNetworkTypes([]webrtc.NetworkType{webrtc.NetworkTypeUDP4})
	// The phone's certificate is new each time and unknown here. The phone proves
	// who it is with a signature instead, inside the channel (see session.go).
	se.DisableCertificateFingerprintVerification(true)
	if err := se.SetAnsweringDTLSRole(webrtc.DTLSRoleServer); err != nil {
		return nil, err
	}
	pc, err := webrtc.NewAPI(webrtc.WithSettingEngine(se)).NewPeerConnection(
		webrtc.Configuration{Certificates: []webrtc.Certificate{s.st.cert}})
	if err != nil {
		return nil, err
	}
	sess := &session{srv: s, pc: pc, ufrag: ours, addr: addr.String()}
	pc.OnConnectionStateChange(func(cs webrtc.PeerConnectionState) {
		if cs == webrtc.PeerConnectionStateFailed || cs == webrtc.PeerConnectionStateClosed {
			s.drop(sess)
		}
	})
	pc.OnDataChannel(sess.attach)
	time.AfterFunc(20*time.Second, func() {
		if !sess.isAuthed() {
			s.drop(sess)
		}
	})
	go func() {
		offer := webrtc.SessionDescription{Type: webrtc.SDPTypeOffer, SDP: fmt.Sprintf(offerSDP, theirs, iceSecret(24))}
		err := pc.SetRemoteDescription(offer)
		if err == nil {
			var answer webrtc.SessionDescription
			if answer, err = pc.CreateAnswer(nil); err == nil {
				err = pc.SetLocalDescription(answer)
			}
		}
		if err != nil {
			s.st.log("Connection from %s failed to start: %v", addr, err)
			s.drop(sess)
		}
	}()
	return pc, nil
}

func (s *server) drop(sess *session) {
	s.mu.Lock()
	_, had := s.peers[sess.ufrag]
	delete(s.peers, sess.ufrag)
	main := sess.key != "" && s.live[sess.key] == sess.ufrag
	if main {
		delete(s.live, sess.key)
	}
	s.mu.Unlock()
	if !had {
		return
	}
	if main {
		s.st.mu.Lock()
		if p := s.st.Phones[sess.key]; p != nil {
			p.Connected, p.LastSeen = false, time.Now()
			s.st.logLocked("%s disconnected", p.Mode)
		}
		s.st.mu.Unlock()
	}
	go sess.pc.Close()
}

// offerSDP stands in for the offer the phone never sends. The fingerprint is a
// placeholder because verification is off.
var offerSDP = strings.ReplaceAll(`v=0
o=- 1 1 IN IP4 0.0.0.0
s=-
t=0 0
a=group:BUNDLE 0
m=application 9 UDP/DTLS/SCTP webrtc-datachannel
c=IN IP4 0.0.0.0
a=ice-ufrag:%s
a=ice-pwd:%s
a=fingerprint:sha-256 `+strings.TrimSuffix(strings.Repeat("00:", 32), ":")+`
a=setup:actpass
a=mid:0
a=sctp-port:5000
a=max-message-size:262144
`, "\n", "\r\n")

// invite is what the QR code carries.
func (s *server) invite(page string) string {
	s.st.mu.Lock()
	defer s.st.mu.Unlock()
	raw, _ := json.Marshal(map[string]any{
		"v": 1, "h": s.st.Host, "a": lanAddrs(), "p": s.port,
		"f": s.st.fp, "k": s.st.Pwd, "t": s.st.Token,
	})
	return page + "#p=" + base64.RawURLEncoding.EncodeToString(raw)
}

func (s *server) verify(pub, sig, nonce string) bool {
	rawPub, err1 := base64.RawURLEncoding.DecodeString(pub)
	rawSig, err2 := base64.RawURLEncoding.DecodeString(sig)
	if err1 != nil || err2 != nil || len(rawSig) != 64 {
		return false
	}
	key, err := ecdsa.ParseUncompressedPublicKey(elliptic.P256(), rawPub)
	if err != nil {
		return false
	}
	h := sha256.Sum256([]byte("lmdeck-pair-v1|" + s.st.fp + "|" + nonce))
	return ecdsa.Verify(key, h[:], new(big.Int).SetBytes(rawSig[:32]), new(big.Int).SetBytes(rawSig[32:]))
}

func sameSecret(a, b string) bool {
	return len(a) > 0 && subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1
}

func hash(b []byte) string {
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}
