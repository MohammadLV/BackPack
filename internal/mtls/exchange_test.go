package mtls

import (
	"strings"
	"testing"
)

func TestWizardExchange(t *testing.T) {
	s, c := t.TempDir(), t.TempDir()
	offer, err := Offer(s, "128")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = Reply(c, "129", offer); err == nil {
		t.Fatal("wrong port")
	}
	reply, err := Reply(c, "128", offer)
	if err != nil {
		t.Fatal(err)
	}
	if Confirm(s, "128", reply, false) == nil {
		t.Fatal("missing local pin")
	}
	if Confirm(s, "128", reply+"bad", true) == nil {
		t.Fatal("bad signature")
	}
	if Confirm(s, "129", reply, true) == nil {
		t.Fatal("wrong server port")
	}
	if Confirm(s, "128", offer, true) == nil {
		t.Fatal("missing reply")
	}
	if Confirm(s, "128", reply, false) == nil {
		t.Fatal("invalid reply installed a pin")
	}
	if err = Confirm(s, "128", reply, true); err != nil {
		t.Fatal(err)
	}
	if err = Confirm(s, "128", reply, false); err != nil {
		t.Fatal(err)
	}
	again, err := Offer(s, "128")
	if err != nil || again == offer || strings.Split(again, ".")[3] != strings.Split(offer, ".")[3] {
		t.Fatal("expected fresh challenge with same identity")
	}
	if Confirm(s, "128", strings.Replace(reply, offer, again, 1), true) == nil {
		t.Fatal("altered challenge")
	}
	second, err := Reply(c, "128", again)
	if err != nil || Confirm(s, "128", second, true) != nil {
		t.Fatal("retry failed")
	}
	wrong, err := Reply(t.TempDir(), "128", again)
	if err != nil || Confirm(s, "128", wrong, true) == nil {
		t.Fatal("replaced client pin")
	}
	other, err := Offer(t.TempDir(), "128")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = Reply(c, "128", other); err == nil {
		t.Fatal("replaced server pin")
	}
	if err = Confirm(s, "128", reply, false); err != nil {
		t.Fatal(err)
	}
}
