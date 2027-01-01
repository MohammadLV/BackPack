// Package mtls owns local identities for reverse TCP. Setup links and
// tunnel TOML carry only the mode, never the private key or peer trust.
package mtls

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/base64"
	"encoding/pem"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"time"
)

const Root = "/etc/backpack-mtls"

func privateMode(info os.FileInfo) bool {
	return runtime.GOOS == "windows" || info.Mode().Perm()&0077 == 0
}

func directory(root, role, port string) (string, error) {
	n, err := strconv.ParseUint(port, 10, 16)
	if err != nil || n == 0 || (role != "server" && role != "client") {
		return "", errors.New("expected server or client and a TCP port from 1 to 65535")
	}
	return filepath.Join(root, role, strconv.Itoa(int(n))), nil
}

func usage(role string) x509.ExtKeyUsage {
	if role == "server" {
		return x509.ExtKeyUsageServerAuth
	}
	return x509.ExtKeyUsageClientAuth
}

func dns(role string) string { return role + ".backpack.invalid" }

// A leaf is its own trust anchor. Require the exact peer certificate as
// well as normal TLS verification, including expiry and endpoint role.
func parsePeer(der []byte, role string) (*x509.Certificate, error) {
	c, err := x509.ParseCertificate(der)
	if err != nil {
		return nil, err
	}
	if c.IsCA || len(c.ExtKeyUsage) != 1 || c.ExtKeyUsage[0] != usage(role) {
		return nil, errors.New("wrong certificate role")
	}
	roots := x509.NewCertPool()
	roots.AddCert(c)
	_, err = c.Verify(x509.VerifyOptions{Roots: roots, DNSName: dns(role), KeyUsages: []x509.ExtKeyUsage{usage(role)}})
	return c, err
}

func other(role string) string {
	if role == "server" {
		return "client"
	}
	return "server"
}

// Load is used by both backpack check and the running transport.
func Load(root, role, addr string) (*tls.Config, error) {
	_, port, err := net.SplitHostPort(addr)
	if err != nil {
		return nil, err
	}
	dir, err := directory(root, role, port)
	if err != nil {
		return nil, err
	}
	file := filepath.Join(dir, "identity.pem")
	info, err := os.Lstat(file)
	if err != nil {
		return nil, fmt.Errorf("run backpack mtls init %s %s: %w", role, port, err)
	}
	if !info.Mode().IsRegular() || !privateMode(info) {
		return nil, errors.New("mTLS identity must be a private regular file (chmod 600)")
	}
	data, err := os.ReadFile(file)
	if err != nil {
		return nil, err
	}
	pair, err := tls.X509KeyPair(data, data)
	if err != nil {
		return nil, err
	}
	if _, err = parsePeer(pair.Certificate[0], role); err != nil {
		return nil, fmt.Errorf("local certificate: %w", err)
	}
	der, err := os.ReadFile(filepath.Join(dir, "peer.der"))
	if err != nil {
		return nil, fmt.Errorf("run backpack mtls trust %s %s PUBLIC_CERT: %w", role, port, err)
	}
	peer, err := parsePeer(der, other(role))
	if err != nil {
		return nil, fmt.Errorf("peer certificate: %w", err)
	}
	roots := x509.NewCertPool()
	roots.AddCert(peer)
	cfg := &tls.Config{MinVersion: tls.VersionTLS13, Certificates: []tls.Certificate{pair}, VerifyConnection: func(s tls.ConnectionState) error {
		if len(s.PeerCertificates) != 1 || !peer.Equal(s.PeerCertificates[0]) {
			return errors.New("unexpected mTLS peer")
		}
		return nil
	}}
	if role == "server" {
		cfg.ClientAuth = tls.RequireAndVerifyClientCert
		cfg.ClientCAs = roots
	} else {
		cfg.RootCAs = roots
		cfg.ServerName = dns("server")
	}
	return cfg, nil
}

func create(path string, data []byte) error {
	f, err := os.OpenFile(path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if err != nil {
		return err
	}
	_, err = f.Write(data)
	if closeErr := f.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		_ = os.Remove(path)
	}
	return err
}

func initIdentity(dir, role string) error {
	if err := os.MkdirAll(dir, 0700); err != nil {
		return err
	}
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return err
	}
	now := time.Now()
	cert := &x509.Certificate{Subject: pkix.Name{CommonName: dns(role)}, DNSNames: []string{dns(role)}, NotBefore: now.Add(-5 * time.Minute), NotAfter: now.AddDate(2, 0, 0), KeyUsage: x509.KeyUsageDigitalSignature, ExtKeyUsage: []x509.ExtKeyUsage{usage(role)}, BasicConstraintsValid: true}
	der, err := x509.CreateCertificate(rand.Reader, cert, cert, &key.PublicKey, key)
	if err != nil {
		return err
	}
	priv, err := x509.MarshalPKCS8PrivateKey(key)
	if err != nil {
		return err
	}
	buf := pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der})
	buf = append(buf, pem.EncodeToMemory(&pem.Block{Type: "PRIVATE KEY", Bytes: priv})...)
	return create(filepath.Join(dir, "identity.pem"), buf)
}

// Command only prints public certificates. Neither init nor trust replaces
// an existing identity or pin.
func Command(root string, args []string, out io.Writer) error {
	help := errors.New("usage: backpack mtls init|public server|client PORT, or backpack mtls trust server|client PORT PUBLIC_CERT")
	if len(args) < 3 {
		return help
	}
	action, role, port := args[0], args[1], args[2]
	dir, err := directory(root, role, port)
	if err != nil {
		return err
	}
	if action == "trust" && len(args) == 4 {
		der, err := base64.RawURLEncoding.DecodeString(args[3])
		if err != nil {
			return err
		}
		if _, err = parsePeer(der, other(role)); err != nil {
			return err
		}
		return create(filepath.Join(dir, "peer.der"), der)
	}
	if len(args) != 3 || (action != "init" && action != "public") {
		return help
	}
	if action == "init" {
		if err := initIdentity(dir, role); err != nil {
			return err
		}
	}
	data, err := os.ReadFile(filepath.Join(dir, "identity.pem"))
	if err != nil {
		return err
	}
	block, _ := pem.Decode(data)
	if block == nil || block.Type != "CERTIFICATE" {
		return errors.New("missing public certificate")
	}
	if _, err := x509.ParseCertificate(block.Bytes); err != nil {
		return err
	}
	_, err = fmt.Fprintln(out, base64.RawURLEncoding.EncodeToString(block.Bytes))
	return err
}
