import { getDuels } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { pct, frDate, safeColor } from "../lib/format";
import { AsyncState } from "./ui";
import { ChartFrame } from "./ChartFrame";
import { Avatar } from "./Avatar";

export function Duels({ cycle }: { cycle: string }) {
  const { data, error, loading } = useAsync(() => getDuels(cycle), [cycle]);
  const rows = data ?? [];

  const subtitle =
    rows.length > 0
      ? `${rows.length} affrontement${rows.length > 1 ? "s" : ""} testé${
          rows.length > 1 ? "s" : ""
        }`
      : "—";

  return (
    <div className="card">
      <ChartFrame
        title="Duels de second tour — moyenne des hypothèses"
        subtitle={subtitle}
        source="Source : Commission des sondages — Hypothèses de 2nd tour, moyenne par affrontement"
      >
        <AsyncState
          loading={loading}
          error={error}
          empty={!loading && rows.length === 0}
          emptyText={`Aucune hypothèse de 2nd tour publiée pour ce cycle (${cycle}).`}
        />

        {rows.length > 0 && (
          <div className="duel-list">
            {rows.map((d) => {
              const ca = safeColor(d.color_a);
              const cb = safeColor(d.color_b);
              const total = d.pct_a + d.pct_b || 1;
              const wa = (d.pct_a / total) * 100;
              const wb = (d.pct_b / total) * 100;
              return (
                <div className="duel-row" key={`${d.a}|${d.b}`}>
                  <div className="duel-heads">
                    <div className="duel-side left">
                      <Avatar name={d.a} color={ca} />
                      <div className="cand-id">
                        <div className="cand">{d.a}</div>
                        <div className="big tnum">
                          {pct(d.pct_a)}
                          <span className="unit">%</span>
                        </div>
                      </div>
                    </div>
                    <div className="duel-side right loser">
                      <Avatar name={d.b} color={cb} />
                      <div className="cand-id">
                        <div className="cand">{d.b}</div>
                        <div className="big tnum">
                          {pct(d.pct_b)}
                          <span className="unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className="duel-bar"
                    role="img"
                    aria-label={`${d.a} ${pct(d.pct_a)} % contre ${d.b} ${pct(
                      d.pct_b
                    )} %`}
                  >
                    <span style={{ width: `${wa}%`, background: ca }} />
                    <span style={{ width: `${wb}%`, background: cb }} />
                  </div>

                  <div className="duel-foot tnum">
                    <span className={d.leader ? "win" : undefined}>
                      {d.leader
                        ? `${d.leader} l'emporte · +${pct(d.margin)} pt`
                        : "Égalité"}
                    </span>
                    <span>
                      {d.n_polls} hyp. · dernière {frDate(d.last_poll)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ChartFrame>
    </div>
  );
}
