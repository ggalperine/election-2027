package stats

import (
	"testing"

	"github.com/ggalperine/election2027/internal/models"
)

// A bloc candidate (Lisnard) polls 8–16 across the field, but one institut
// testing an ally-central hypothesis lists him at 0.7%. That residual must be
// dropped so it never dilutes his mean — while genuinely small candidates
// (Villepin ~1.5, Arthaud ~2) are kept, as their low values are real.
func TestDropResiduals(t *testing.T) {
	var rows []models.RawResult
	add := func(c string, v float64) { rows = append(rows, models.RawResult{Candidate: c, Pct: v}) }
	for _, v := range []float64{16, 11, 15, 11, 12, 9, 8, 10, 13, 10} {
		add("Lisnard", v)
	}
	add("Lisnard", 0.7) // the residual
	for _, v := range []float64{1.5, 1, 2, 1.5, 0.3} {
		add("Villepin", v)
	}
	for _, v := range []float64{2, 2.5, 1.5, 2} {
		add("Arthaud", v)
	}

	out := dropResiduals(rows)

	countLisnard, sawResidual := 0, false
	countVillepin, countArthaud := 0, 0
	for _, r := range out {
		switch r.Candidate {
		case "Lisnard":
			countLisnard++
			if r.Pct == 0.7 {
				sawResidual = true
			}
		case "Villepin":
			countVillepin++
		case "Arthaud":
			countArthaud++
		}
	}
	if sawResidual {
		t.Error("Lisnard 0.7 residual was NOT dropped")
	}
	if countLisnard != 10 {
		t.Errorf("Lisnard rows = %d, want 10 (only the 0.7 dropped)", countLisnard)
	}
	if countVillepin != 5 {
		t.Errorf("Villepin rows = %d, want 5 (genuine small candidate, keep all)", countVillepin)
	}
	if countArthaud != 4 {
		t.Errorf("Arthaud rows = %d, want 4 (genuine small candidate, keep all)", countArthaud)
	}
}
