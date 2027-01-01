package manage

import (
	"slices"
	"strings"
	"testing"

	"github.com/backpack/backpack/config"
)

func TestMutualTLSPanelAndLink(t *testing.T) {
	modes := EncryptionByTransport()
	for _, tr := range []string{"tcp", "tcpmux", "ws", "wss", "vision", "naive", "kcp"} {
		if slices.Contains(modes[tr], config.EncMTLS) != (tr == "tcp") {
			t.Fatalf("unexpected mTLS option for %s", tr)
		}
	}
	iran := TunnelSpec{Role: "server", Transport: "tcp", Name: "test-443", BindAddr: ":443", Ports: []string{"8080"}, Token: randomToken(64)}
	ApplyPreset(&iran, PresetTurbo)
	iran.SetEncryption(config.EncMTLS)
	link, err := DecodeShareLink(pendingReverseLink(iran, "192.0.2.1", linkExtras{}))
	if err != nil {
		t.Fatal(err)
	}
	if MirrorForPeer(link).Encryption != config.EncMTLS {
		t.Fatal("peer form dropped mTLS")
	}
	for _, side := range []TunnelSpec{iran, reverseClientFromLink(link, link.Host)} {
		if !strings.Contains(side.Render(), `encryption = "mtls"`) {
			t.Fatal("TOML dropped mTLS", side.Role)
		}
	}
}
