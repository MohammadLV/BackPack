package tunnelspec

import "testing"

func TestFinlandCustom(t *testing.T) {
	for _, tr := range []string{"tcp", "tcpmux", "ws", "kcp", "naive"} {
		if hasPreset(PresetOptionsFor(tr), PresetFinland) != (tr == "tcp") {
			t.Errorf("unexpected Custom VIP availability on %s", tr)
		}
	}
	var s Spec
	s.Transport = "tcp"
	ApplyPreset(&s, PresetAggressive)
	ReapplyPreset(&s, PresetFinland)
	if s.Preset != PresetFinland || PresetValueLabel(s.Preset) != "Custom VIP" || !s.Nodelay || s.ConnectionPool != 48 || s.AggressivePool || s.Heartbeat != 10 {
		t.Fatal("incorrect Custom VIP tuning")
	}
}
