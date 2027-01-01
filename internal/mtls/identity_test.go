package mtls

import (
	"bytes"
	"crypto/tls"
	"io"
	"net"
	"strings"
	"testing"
	"time"
)

func identity(t *testing.T, root, role string) string {
	t.Helper()
	var pub bytes.Buffer
	if err := Command(root, []string{"init", role, "43234"}, &pub); err != nil {
		t.Fatal(err)
	}
	if err := Command(root, []string{"init", role, "43234"}, io.Discard); err == nil {
		t.Fatal("overwrote identity")
	}
	var again bytes.Buffer
	if err := Command(root, []string{"public", role, "43234"}, &again); err != nil || again.String() != pub.String() {
		t.Fatal("public identity changed", err)
	}
	return strings.TrimSpace(pub.String())
}

func TestMutualTLS(t *testing.T) {
	for _, reject := range []string{"", "client", "server", "anonymous"} {
		t.Run("reject-"+reject, func(t *testing.T) {
			root := t.TempDir()
			server := identity(t, root, "server")
			client := identity(t, root, "client")
			if _, err := Load(root, "server", ":43234"); err == nil {
				t.Fatal("missing trust accepted")
			}
			if err := Command(root, []string{"trust", "server", "43234", server}, io.Discard); err == nil {
				t.Fatal("trusted wrong role")
			}
			if reject == "client" {
				client = identity(t, t.TempDir(), "client")
			}
			if reject == "server" {
				server = identity(t, t.TempDir(), "server")
			}
			for role, peer := range map[string]string{"server": client, "client": server} {
				args := []string{"trust", role, "43234", peer}
				if err := Command(root, args, io.Discard); err != nil {
					t.Fatal(err)
				}
				if err := Command(root, args, io.Discard); err == nil {
					t.Fatal("replaced trust")
				}
			}
			sc, err := Load(root, "server", ":43234")
			if err != nil {
				t.Fatal(err)
			}
			cc, err := Load(root, "client", "[::1]:43234")
			if err != nil {
				t.Fatal(err)
			}
			if reject == "anonymous" {
				cc.Certificates = nil
			}
			ln, err := net.Listen("tcp", "127.0.0.1:0")
			if err != nil {
				t.Fatal(err)
			}
			defer ln.Close()
			done := make(chan error, 1)
			go func() {
				c, e := ln.Accept()
				if e != nil {
					done <- e
					return
				}
				defer c.Close()
				c.SetDeadline(time.Now().Add(3 * time.Second))
				conn := tls.Server(c, sc)
				if e = conn.Handshake(); e == nil {
					_, e = conn.Write([]byte("ok"))
				}
				done <- e
			}()
			raw, err := net.DialTimeout("tcp", ln.Addr().String(), 3*time.Second)
			if err != nil {
				t.Fatal(err)
			}
			raw.SetDeadline(time.Now().Add(3 * time.Second))
			conn := tls.Client(raw, cc)
			data, err := io.ReadAll(conn)
			raw.Close()
			serverErr := <-done
			if reject != "" {
				if serverErr == nil || len(data) > 0 {
					t.Fatalf("accepted %s", reject)
				}
				return
			}
			if serverErr != nil || err != nil || string(data) != "ok" || conn.ConnectionState().Version != tls.VersionTLS13 {
				t.Fatal("handshake failed", serverErr, err, string(data))
			}
		})
	}
}

func TestInvalidInputs(t *testing.T) {
	for _, s := range []string{"init server 0", "init server ../other", "init server 65536", "init wrong 1234", "trust server 1234 invalid", "public client 1234"} {
		if err := Command(t.TempDir(), strings.Fields(s), io.Discard); err == nil {
			t.Fatal("accepted", s)
		}
	}
}
