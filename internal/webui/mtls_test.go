package webui

import (
	"bytes"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/backpack/backpack/internal/mtls"
)

func TestMTLSProvisioning(t *testing.T) {
	root := t.TempDir()
	call := func(role, action, peer string, status int) string {
		t.Helper()
		b, err := json.Marshal(map[string]string{"role": role, "action": action, "peer": peer, "port": "43234"})
		if err != nil {
			t.Fatal(err)
		}
		w := httptest.NewRecorder()
		serveMTLS(root, w, httptest.NewRequest("POST", "/api/tunnel/mtls", bytes.NewReader(b)))
		if w.Code != status || strings.Contains(w.Body.String(), "PRIVATE KEY") {
			t.Fatalf("%s %s status %d", role, action, w.Code)
		}
		if status != 200 {
			return ""
		}
		var v struct {
			Public string `json:"public"`
		}
		if err := json.Unmarshal(w.Body.Bytes(), &v); err != nil {
			t.Fatal(err)
		}
		return v.Public
	}
	a := call("server", "identity", "", 200)
	b := call("client", "identity", "", 200)
	if a == "" || b == "" || a == b || call("server", "identity", "", 200) != a {
		t.Fatal("bad public identity")
	}
	call("../server", "identity", "", 400)
	call("server", "trust", a, 400)
	call("server", "trust", b, 200)
	call("client", "trust", a, 200)
	call("server", "trust", b, 409)
	for _, side := range []string{"server", "client"} {
		if _, err := mtls.Load(root, side, ":43234"); err != nil {
			t.Fatal(err)
		}
	}
}
