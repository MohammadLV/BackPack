package webui

import (
	"errors"
	"io"
	"net/http"
	"os"
	"strings"

	"github.com/backpack/backpack/internal/mtls"
)

// The browser handles public certificates only. The fixed role and numeric
// port select an identity, never a path supplied by the browser.
func (s *server) handleTunnelMTLS(w http.ResponseWriter, r *http.Request) {
	serveMTLS(mtls.Root, w, r)
}
func serveMTLS(root string, w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "POST required", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		Action string `json:"action"`
		Role   string `json:"role"`
		Port   string `json:"port"`
		Peer   string `json:"peer"`
	}
	if err := decodeJSON(w, r, &req); err != nil {
		http.Error(w, "Invalid identity request", http.StatusBadRequest)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	var pub strings.Builder
	local := []string{"public", req.Role, req.Port}
	switch req.Action {
	case "offer", "reply", "confirm", "verify":
		var code string
		var err error
		switch {
		case req.Action == "offer" && req.Role == "server":
			code, err = mtls.Offer(root, req.Port)
		case req.Action == "reply" && req.Role == "client":
			code, err = mtls.Reply(root, req.Port, req.Peer)
		case (req.Action == "confirm" || req.Action == "verify") && req.Role == "server":
			err = mtls.Confirm(root, req.Port, req.Peer, req.Action == "confirm")
		default:
			http.Error(w, "Invalid exchange role", http.StatusBadRequest)
			return
		}
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		writeJSON(w, map[string]any{"code": code, "verified": req.Action == "confirm" || req.Action == "verify"})
		return
	case "identity":
		err := mtls.Command(root, local, &pub)
		if errors.Is(err, os.ErrNotExist) {
			err = mtls.Command(root, []string{"init", req.Role, req.Port}, &pub)
		}
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
	case "trust":
		if err := mtls.Command(root, local, io.Discard); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		err := mtls.Command(root, []string{"trust", req.Role, req.Port, req.Peer}, io.Discard)
		if errors.Is(err, os.ErrExist) {
			http.Error(w, "A peer is already pinned. Rotate it on the host.", http.StatusConflict)
			return
		}
		if err != nil {
			http.Error(w, "Check the opposite role and paste its complete public certificate.", http.StatusBadRequest)
			return
		}
	default:
		http.Error(w, "Unknown identity action", http.StatusBadRequest)
		return
	}
	writeJSON(w, map[string]string{"public": strings.TrimSpace(pub.String())})
}
