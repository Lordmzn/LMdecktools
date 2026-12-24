// Desktop half of the pairing test (#11). Throwaway: it answers one question,
// whether a real iPhone can pair with a desktop by one QR scan, and is not the
// desktop app.
//
// How it connects: a web page cannot listen for connections but this program
// can, so everything the phone needs is fixed and fits in the QR code: address,
// port, certificate fingerprint and an ICE password. The phone writes this
// side's WebRTC answer itself. Nothing is sent to any other host.
package main

import (
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"
)

func main() {
	dir := flag.String("dir", defaultDir(), "folder for the desktop's identity and the results")
	udpPort := flag.Int("port", 47900, "UDP port the phone connects to")
	uiPort := flag.Int("ui", 47901, "port of the local results page")
	page := flag.String("page", "https://www.lordmzn.it/decktools/pairing-test/", "address of the phone page")
	open := flag.Bool("open", true, "open the results page in the browser")
	flag.Parse()

	st, err := loadState(*dir)
	if err != nil {
		log.Fatal(err)
	}
	srv, err := newServer(st, *udpPort, localName())
	if err != nil {
		log.Fatal(err)
	}
	names, err := publishName(st.Host)
	if err != nil {
		st.log("Could not publish the local name: %v", err)
	} else {
		defer names.Close()
	}

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	restart := make(chan struct{}, 1)

	ui := &http.Server{Handler: uiHandler(srv, *page, restart)}
	ln, err := net.Listen("tcp4", fmt.Sprintf("127.0.0.1:%d", *uiPort))
	if err != nil {
		log.Fatal(err)
	}
	go ui.Serve(ln)

	url := fmt.Sprintf("http://localhost:%d/", *uiPort)
	st.log("Desktop started, run %s", srv.run)
	fmt.Printf("\nResults page: %s\nResults file: %s\nAddresses: %s, name: %s, UDP port %d\nCtrl+C stops it.\n\n",
		url, filepath.Join(*dir, "state.json"), strings.Join(lanAddrs(), ", "), st.Host, *udpPort)
	if *open && os.Getenv("PAIRING_RESTARTED") == "" && runtime.GOOS == "darwin" {
		exec.Command("open", url).Start()
	}

	select {
	case <-stop:
		srv.close()
	case <-restart:
		st.log("Desktop restarting")
		time.Sleep(300 * time.Millisecond) // lets the page receive its answer
		ctx, cancel := context.WithTimeout(context.Background(), time.Second)
		ui.Shutdown(ctx)
		cancel()
		srv.close()
		exe, err := os.Executable()
		if err != nil {
			log.Fatal(err)
		}
		// A genuinely new process, so nothing survives except the files.
		log.Fatal(syscall.Exec(exe, os.Args, append(os.Environ(), "PAIRING_RESTARTED=1")))
	}
}

func defaultDir() string {
	base, err := os.UserConfigDir()
	if err != nil {
		return "pairing-test-data"
	}
	return filepath.Join(base, "lmdecktools-pairing-test")
}

// localName is this computer's name, for people. Phones use the one in mdns.go.
func localName() string {
	if runtime.GOOS == "darwin" {
		if out, err := exec.Command("scutil", "--get", "LocalHostName").Output(); err == nil {
			return strings.ToLower(strings.TrimSpace(string(out))) + ".local"
		}
	}
	h, _ := os.Hostname()
	h, _, _ = strings.Cut(h, ".")
	return strings.ToLower(h) + ".local"
}

// lanAddrs lists this computer's IPv4 addresses, leaving out VPN tunnels.
func lanAddrs() []string {
	var out []string
	ifs, _ := net.Interfaces()
	for _, i := range ifs {
		if i.Flags&net.FlagUp == 0 || i.Flags&(net.FlagLoopback|net.FlagPointToPoint) != 0 {
			continue
		}
		addrs, _ := i.Addrs()
		for _, a := range addrs {
			if n, ok := a.(*net.IPNet); ok && n.IP.To4() != nil && n.IP.IsGlobalUnicast() {
				out = append(out, n.IP.String())
			}
		}
	}
	if len(out) > 4 {
		out = out[:4] // keeps the QR code readable
	}
	return out
}

func writeJSON(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	json.NewEncoder(w).Encode(v)
}
