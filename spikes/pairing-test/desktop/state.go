package main

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"time"

	"github.com/pion/webrtc/v4"
)

type phone struct {
	Key       string            `json:"key"`
	Label     string            `json:"label"`
	Mode      string            `json:"mode"` // "Browser tab" or "Home Screen"
	PairedAt  time.Time         `json:"pairedAt"`
	LastSeen  time.Time         `json:"lastSeen"`
	Session   string            `json:"session"` // page load that paired
	Run       string            `json:"run"`     // desktop process that paired
	Connected bool              `json:"connected"`
	Checks    map[string]string `json:"checks"` // check -> what was observed
}

type state struct {
	mu   sync.Mutex
	path string

	CertDER []byte            `json:"certDER"`
	KeyDER  []byte            `json:"keyDER"`
	Pwd     string            `json:"pwd"`
	Token   string            `json:"token"`
	Host    string            `json:"host"` // see mdns.go
	Phones  map[string]*phone `json:"phones"`
	Log     []string          `json:"log"`

	cert webrtc.Certificate
	fp   string // base64url SHA-256 of the certificate
}

func random(n int) string {
	b := make([]byte, n)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	return base64.RawURLEncoding.EncodeToString(b)
}

// iceSecret stays within the characters ICE allows (no "-" or "_").
func iceSecret(n int) string {
	const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
	b := make([]byte, n)
	for i := range b {
		for {
			var c [1]byte
			if _, err := rand.Read(c[:]); err != nil {
				panic(err)
			}
			if int(c[0]) < len(abc)*4 {
				b[i] = abc[int(c[0])%len(abc)]
				break
			}
		}
	}
	return string(b)
}

func loadState(dir string) (*state, error) {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, err
	}
	s := &state{path: filepath.Join(dir, "state.json"), Phones: map[string]*phone{}}
	raw, err := os.ReadFile(s.path)
	if err == nil {
		if err := json.Unmarshal(raw, s); err != nil {
			return nil, fmt.Errorf("%s: %w", s.path, err)
		}
	} else if !os.IsNotExist(err) {
		return nil, err
	}
	if s.CertDER == nil {
		if err := s.create(); err != nil {
			return nil, err
		}
	}
	if s.Host == "" {
		s.Host = newHostName()
	}
	key, err := x509.ParseECPrivateKey(s.KeyDER)
	if err != nil {
		return nil, err
	}
	x, err := x509.ParseCertificate(s.CertDER)
	if err != nil {
		return nil, err
	}
	s.cert = webrtc.CertificateFromX509(key, x)
	s.fp = fingerprint(s.CertDER)
	for _, p := range s.Phones {
		p.Connected = false
	}
	return s, s.save()
}

func (s *state) create() error {
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return err
	}
	if s.CertDER, err = selfSigned(key); err != nil {
		return err
	}
	s.KeyDER, err = x509.MarshalECPrivateKey(key)
	s.Pwd, s.Token = iceSecret(24), random(12)
	return err
}

// save writes through a temporary file. Callers hold mu, except at load.
func (s *state) save() error {
	raw, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return err
	}
	if err := os.WriteFile(s.path+".tmp", raw, 0o600); err != nil {
		return err
	}
	return os.Rename(s.path+".tmp", s.path)
}

func (s *state) log(format string, args ...any) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.logLocked(format, args...)
}

func (s *state) logLocked(format string, args ...any) {
	line := time.Now().Format("2006-01-02 15:04:05 ") + fmt.Sprintf(format, args...)
	fmt.Println(line)
	s.Log = append(s.Log, line)
	if len(s.Log) > 300 {
		s.Log = s.Log[len(s.Log)-300:]
	}
	if err := s.save(); err != nil {
		fmt.Println("could not save:", err)
	}
}
