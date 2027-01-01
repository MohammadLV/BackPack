package mtls

import (
	"bytes"
	"crypto/ecdsa"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
)

var encoding = base64.RawURLEncoding
var errExchange = errors.New("Invalid mTLS exchange. Check the port and copy the complete code.")
var errConflict = errors.New("A different certificate is already trusted for this port.")

func ensurePublic(root, role, port string) (string, error) {
	var out strings.Builder
	read := func() error { return Command(root, []string{"public", role, port}, &out) }
	err := read()
	if errors.Is(err, os.ErrNotExist) {
		err = Command(root, []string{"init", role, port}, &out)
		if errors.Is(err, os.ErrExist) {
			err = read()
		}
	}
	return strings.TrimSpace(out.String()), err
}

// Offer binds a fresh wizard session to the existing local identity and port.
func Offer(root, port string) (string, error) {
	pub, err := ensurePublic(root, "server", port)
	if err != nil {
		return "", err
	}
	var challenge [24]byte
	if _, err = rand.Read(challenge[:]); err != nil {
		return "", err
	}
	return strings.Join([]string{"LV1", port, encoding.EncodeToString(challenge[:]), pub}, "."), nil
}

func parseOffer(code, port string) (string, error) {
	a := strings.Split(code, ".")
	if len(a) != 4 || a[0] != "LV1" || a[1] != port {
		return "", errExchange
	}
	nonce, err := encoding.DecodeString(a[2])
	if err != nil || len(nonce) != 24 {
		return "", errExchange
	}
	der, err := encoding.DecodeString(a[3])
	if err != nil {
		return "", errExchange
	}
	if _, err = parsePeer(der, "server"); err != nil {
		return "", errExchange
	}
	return a[3], nil
}

// Repeating the same exchange is safe. A different pin is never replaced.
func checkPin(root, role, port, pub string, install bool) error {
	dir, err := directory(root, role, port)
	if err != nil {
		return err
	}
	if install {
		err = Command(root, []string{"trust", role, port, pub}, io.Discard)
		if err != nil && !errors.Is(err, os.ErrExist) {
			return err
		}
	}
	der, err := os.ReadFile(filepath.Join(dir, "peer.der"))
	if err != nil {
		return err
	}
	if encoding.EncodeToString(der) != pub {
		return errConflict
	}
	return nil
}

func receiptDigest(body string) [32]byte {
	return sha256.Sum256([]byte("LV Tunnel mTLS client pin confirmation v1\x00" + body))
}

// Reply signs only after the client has actually loaded the matching server pin.
func Reply(root, port, offer string) (string, error) {
	server, err := parseOffer(offer, port)
	if err != nil {
		return "", err
	}
	client, err := ensurePublic(root, "client", port)
	if err != nil {
		return "", err
	}
	if err = checkPin(root, "client", port, server, true); err != nil {
		return "", err
	}
	cfg, err := Load(root, "client", ":"+port)
	if err != nil {
		return "", err
	}
	key, ok := cfg.Certificates[0].PrivateKey.(*ecdsa.PrivateKey)
	if !ok {
		return "", errExchange
	}
	body := offer + "." + client
	digest := receiptDigest(body)
	sig, err := ecdsa.SignASN1(rand.Reader, key, digest[:])
	if err != nil {
		return "", err
	}
	return body + "." + encoding.EncodeToString(sig), nil
}

// Confirm validates the reply before writing anything. Creation checks it again
// in read-only mode against the two certificates currently on disk.
func Confirm(root, port, reply string, install bool) error {
	a := strings.Split(reply, ".")
	if len(a) != 6 {
		return errExchange
	}
	server, err := parseOffer(strings.Join(a[:4], "."), port)
	if err != nil {
		return err
	}
	var local bytes.Buffer
	if err = Command(root, []string{"public", "server", port}, &local); err != nil {
		return err
	}
	if strings.TrimSpace(local.String()) != server {
		return errExchange
	}
	der, err := encoding.DecodeString(a[4])
	if err != nil {
		return errExchange
	}
	client, err := parsePeer(der, "client")
	if err != nil {
		return errExchange
	}
	key, ok := client.PublicKey.(*ecdsa.PublicKey)
	sig, err := encoding.DecodeString(a[5])
	digest := receiptDigest(strings.Join(a[:5], "."))
	if !ok || err != nil || !ecdsa.VerifyASN1(key, digest[:], sig) {
		return errExchange
	}
	if err = checkPin(root, "server", port, a[4], install); err != nil {
		return err
	}
	_, err = Load(root, "server", ":"+port)
	return err
}
