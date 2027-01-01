package core

import (
	"bytes"
	"io"
	"net"
	"strings"
	"testing"
	"time"

	"github.com/backpack/backpack/config"
	"github.com/backpack/backpack/internal/mtls"
	"github.com/sirupsen/logrus"
)

func TestMTLSControlAndPool(t *testing.T) {
	root := t.TempDir()
	pubs := map[string]string{}
	for _, role := range []string{"server", "client"} {
		var b bytes.Buffer
		if err := mtls.Command(root, []string{"init", role, "443"}, &b); err != nil {
			t.Fatal(err)
		}
		pubs[role] = strings.TrimSpace(b.String())
	}
	layer := func(role, peer string) *Layer {
		if err := mtls.Command(root, []string{"trust", role, "443", pubs[peer]}, io.Discard); err != nil {
			t.Fatal(err)
		}
		l := NewLayer(config.EncryptionConfig{Encryption: config.EncMTLS}, "test")
		l.mutual, l.mutualErr = mtls.Load(root, role, ":443")
		if l.mutualErr != nil {
			t.Fatal(l.mutualErr)
		}
		return l
	}
	raw, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	ln := layer("server", "client").Listener(raw, logrus.New())
	defer ln.Close()
	client := layer("client", "server")
	dial := func(addr string) (net.Conn, error) { return net.DialTimeout("tcp", addr, 2*time.Second) }
	for _, ctrl := range []bool{true, false} {
		received := make(chan net.Conn, 1)
		go func() { c, _ := ln.Accept(); received <- c }()
		var conn net.Conn
		if ctrl {
			socket, err := dial(ln.Addr().String())
			if err != nil {
				t.Fatal(err)
			}
			conn, err = client.Client(socket)
			if err != nil {
				t.Fatal(err)
			}
		} else {
			pool, err := client.Pool(ln.Addr().String(), dial)
			if err != nil {
				t.Fatal(err)
			}
			conn = pool[0]
		}
		defer conn.Close()
		select {
		case c := <-received:
			if c == nil {
				t.Fatal("accept failed")
			}
			defer c.Close()
			if _, ok := TCPOf(c); !ok || c.RemoteAddr().String() != conn.LocalAddr().String() {
				t.Fatal("lost remote socket")
			}
			c.SetReadDeadline(time.Now().Add(3 * time.Second))
			if _, err = conn.Write([]byte("hello")); err != nil {
				t.Fatal(err)
			}
			var b [5]byte
			if _, err = io.ReadFull(c, b[:]); err != nil || string(b[:]) != "hello" {
				t.Fatal("TLS data mismatch", err)
			}
		case <-time.After(5 * time.Second):
			t.Fatal("handshake timed out")
		}
	}
}
