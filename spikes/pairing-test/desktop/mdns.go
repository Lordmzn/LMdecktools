package main

import (
	"net"

	"github.com/google/uuid"
	"github.com/pion/mdns/v2"
	"golang.org/x/net/ipv4"
)

// newHostName makes the name phones find this computer by after its address
// changes. It has to be a random (version 4) UUID: WebKit refuses to look up any
// other .local name for a WebRTC connection, this computer's own name included
// (canStart in LibWebRTCResolver.cpp).
func newHostName() string {
	return uuid.NewString() + ".local"
}

// publishName answers for the name on the local network, with whichever address
// this computer has at the time.
func publishName(name string) (*mdns.Conn, error) {
	addr, err := net.ResolveUDPAddr("udp4", mdns.DefaultAddressIPv4)
	if err != nil {
		return nil, err
	}
	conn, err := net.ListenUDP("udp4", addr) // multicast, so it shares the port
	if err != nil {
		return nil, err
	}
	return mdns.NewServer(ipv4.NewPacketConn(conn), nil, mdns.WithLocalNames(name))
}
