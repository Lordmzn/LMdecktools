package main

import (
	_ "embed"
	"fmt"
	"net"
	"net/http"
	"sort"

	qrcode "github.com/skip2/go-qrcode"
)

//go:embed ui.html
var uiPage []byte

func uiHandler(s *server, page string, restart chan<- struct{}) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(uiPage)
	})
	mux.HandleFunc("GET /qr.png", func(w http.ResponseWriter, _ *http.Request) {
		png, err := qrcode.Encode(s.invite(page), qrcode.Low, -6)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "image/png")
		w.Header().Set("Cache-Control", "no-store")
		w.Write(png)
	})
	mux.HandleFunc("GET /state", func(w http.ResponseWriter, _ *http.Request) {
		invite, addrs := s.invite(page), lanAddrs()
		s.st.mu.Lock()
		defer s.st.mu.Unlock()
		phones := make([]*phone, 0, len(s.st.Phones))
		for _, p := range s.st.Phones {
			phones = append(phones, p)
		}
		sort.Slice(phones, func(i, j int) bool { return phones[i].PairedAt.Before(phones[j].PairedAt) })
		writeJSON(w, map[string]any{"run": s.run, "name": s.host, "addrs": addrs, "port": s.port,
			"invite": invite, "phones": phones, "log": s.st.Log})
	})
	mux.HandleFunc("POST /restart", func(w http.ResponseWriter, _ *http.Request) {
		select {
		case restart <- struct{}{}:
		default:
		}
		w.WriteHeader(http.StatusAccepted)
	})
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// The page shows the pairing code, so only this computer's own page may
		// read it: a website pointing its name at 127.0.0.1 is turned away.
		addr := r.Context().Value(http.LocalAddrContextKey)
		_, port, _ := net.SplitHostPort(fmt.Sprint(addr))
		if r.Host != "localhost:"+port && r.Host != "127.0.0.1:"+port {
			http.Error(w, "wrong host", http.StatusForbidden)
			return
		}
		if r.Method == http.MethodPost && r.Header.Get("Origin") != "http://"+r.Host {
			http.Error(w, "wrong origin", http.StatusForbidden)
			return
		}
		mux.ServeHTTP(w, r)
	})
}
