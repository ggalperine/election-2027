import { useMemo, useState } from "react";
import { getCycles } from "./lib/api";
import { useAsync } from "./lib/useAsync";
import { Section, Segmented } from "./components/ui";
import { Summary } from "./components/Summary";
import { Momentum } from "./components/Momentum";
import { Leaderboard } from "./components/Leaderboard";
import { Duels } from "./components/Duels";
import { TrendTracker } from "./components/TrendTracker";
import { Forecast } from "./components/Forecast";
import { ScenarioLab } from "./components/ScenarioLab";
import { PollVsOutcome } from "./components/PollVsOutcome";
import { Instituts } from "./components/Instituts";
import { LatestPolls } from "./components/LatestPolls";
import { SourcesTable } from "./components/SourcesTable";
import { FranceMap } from "./components/FranceMap";
import { MethodologyFooter } from "./components/MethodologyFooter";
import { LegalFooter } from "./components/LegalFooter";
import { Logo } from "./components/Logo";
import { BlackoutNotice } from "./components/BlackoutNotice";
import { activeBlackout } from "./lib/blackout";
import { Probabilities } from "./components/Probabilities";
import { BestConfig } from "./components/BestConfig";
import { ContactForm } from "./components/ContactForm";
import { RequestForm } from "./components/RequestForm";

const WINDOW_OPTIONS = [
  { value: "14", label: "Récent" },
  { value: "30", label: "30 j" },
  { value: "90", label: "90 j" },
  { value: "0", label: "Depuis le début" },
] as const;

export function App() {
  const { data: cycles } = useAsync(() => getCycles(), []);
  const [cycle, setCycle] = useState("2027");
  const [round, setRound] = useState<1 | 2>(1);
  const [window, setWindow] = useState(30); // "moyenne glissante 30j" (default)

  const cycleList = cycles ?? [
    { cycle: "2027", has_actual: false },
    { cycle: "2022", has_actual: true },
  ];

  const hasActual = useMemo(
    () => cycleList.find((c) => c.cycle === cycle)?.has_actual ?? false,
    [cycleList, cycle]
  );

  const blackout = activeBlackout();

  return (
    <div className="dash">
      <aside className="rail">
        <a className="rail-logo" href="#top" aria-label="Elyséomètre">
          <Logo size={30} />
        </a>
        <nav className="rail-nav" aria-label="Navigation">
          <a className="rail-btn" href="#course" title="Course">◎</a>
          <a className="rail-btn" href="#proba" title="Probabilités">◈</a>
          <a className="rail-btn" href="#tendance" title="Tendance">∿</a>
          <a className="rail-btn" href="#scenarios" title="Scénarios">⇄</a>
          <a className="rail-btn" href="#sources" title="Sources">≣</a>
          <a className="rail-btn" href="#demande" title="Demande sur-mesure">★</a>
          <a className="rail-btn" href="#contact" title="Contact">✉</a>
        </nav>
      </aside>

      <div className="dash-main" id="top">
        <header className="topbar">
          <div className="topbar-brand">
            <span className="tb-name">Elyséomètre</span>
            <span className="tb-sub">Présidentielle 2027 · agrégateur de sondages</span>
          </div>
          {!blackout && (
            <div className="topbar-controls">
              <div className="control-group">
                <span className="control-label">Cycle</span>
                <Segmented
                  value={cycle}
                  onChange={setCycle}
                  options={cycleList.map((c) => ({
                    value: c.cycle,
                    label: c.cycle,
                  }))}
                />
              </div>
              <div className="control-group">
                <span className="control-label">Tour</span>
                <Segmented<"1" | "2">
                  value={String(round) as "1" | "2"}
                  onChange={(v) => setRound(v === "1" ? 1 : 2)}
                  options={[
                    { value: "1", label: "1er tour" },
                    { value: "2", label: "2nd tour" },
                  ]}
                />
              </div>
              <div className="control-group">
                <span className="control-label">Période</span>
                <Segmented
                  value={String(window)}
                  onChange={(v) => setWindow(Number(v))}
                  options={WINDOW_OPTIONS.map((o) => ({
                    value: o.value,
                    label: o.label,
                  }))}
                />
              </div>
            </div>
          )}
        </header>

        {blackout ? (
          <main className="app">
            <BlackoutNotice window={blackout} />
            <LegalFooter />
          </main>
        ) : (
          <main className="app">
        <Summary cycle={cycle} round={round} window={window} />

        <div id="course">
        {round === 1 ? (
          <Section
            kicker="Instantané"
            title="Où en est la course"
            sub="Intentions de vote actuelles, agrégées et pondérées, avec leur marge d'incertitude."
          >
            <Leaderboard cycle={cycle} round={round} window={window} />
          </Section>
        ) : (
          <Section
            kicker="Second tour"
            title="Les duels d'entre-deux-tours"
            sub="Chaque hypothèse de 2nd tour publiée, moyennée par affrontement. Qui l'emporte, et de combien."
          >
            <Duels cycle={cycle} />
          </Section>
        )}
        </div>

        {round === 1 && (
          <div id="config">
            <Section
              kicker="Configurations"
              title="Score par candidat dans sa configuration"
              sub="Vue complémentaire : chaque candidat à son meilleur score mesuré, dans l'hypothèse construite autour de lui. La somme dépasse 100 % (scénarios exclusifs superposés) — n'entre pas dans la moyenne pondérée."
            >
              <BestConfig cycle={cycle} window={window} />
            </Section>
          </div>
        )}

        {round === 1 && (
          <>
        <div id="proba">
        <Section
          kicker="Probabilités"
          title="Quelles chances de qualification et de victoire"
          sub="Simulation Monte Carlo à partir de la distribution prédictive des intentions de vote. Probabilité d'accéder au 2nd tour, d'arriver en tête et de l'emporter."
        >
          <Probabilities cycle={cycle} window={window} />
        </Section>
        </div>

        <Section
          kicker="Dynamique"
          title="Qui progresse, qui recule"
          sub="Variation de la moyenne pondérée sur 30 jours."
        >
          <Momentum cycle={cycle} round={round} />
        </Section>

        <div id="tendance">
        <Section
          kicker="Tendance"
          title="L'évolution dans le temps"
          sub="Moyenne glissante par candidat. Activez la bande pour visualiser l'intervalle de confiance à 95 %."
        >
          <TrendTracker
            cycle={cycle}
            round={round}
            hasActual={hasActual}
            window={window}
          />
        </Section>
        </div>

        <Section
          kicker="Prévision"
          title="Projection à l'horizon du scrutin"
          sub="Six modèles au choix — Holt, régression pondérée, ensemble, filtre de Kalman, tendance robuste Theil–Sen et régression locale LOESS. L'incertitude croît avec l'horizon."
        >
          <Forecast cycle={cycle} round={round} window={window} />
        </Section>

        <div id="scenarios">
        <Section
          kicker="Scénarios"
          title="Et si… report des voix"
          sub="Certains candidats ne se présenteront pas tous — un bloc n'alignera souvent qu'un seul candidat, pas tous ses alliés. Modélisez un retrait et le transfert des voix à un allié."
        >
          <ScenarioLab cycle={cycle} round={round} window={window} />
        </Section>
        </div>
          </>
        )}

        {hasActual && (
          <Section
            kicker="Vérification"
            title="Ce que disaient les sondages vs le résultat"
            sub="Comparaison de la moyenne finale des sondages avec le résultat officiel du scrutin."
          >
            <PollVsOutcome cycle={cycle} round={round} />
          </Section>
        )}

        {hasActual && (
          <div id="carte">
          <Section
            kicker="Carte"
            title="Résultat par département"
            sub="Candidat arrivé en tête dans chaque département au scrutin officiel."
          >
            <FranceMap cycle={cycle} round={round} />
          </Section>
          </div>
        )}

        <Section
          kicker="Instituts"
          title="Les instituts"
          sub="Qui sonde, à quelle fréquence, et comment chaque maison s'écarte de la moyenne de tous les sondages."
        >
          <Instituts cycle={cycle} round={round} />
        </Section>

        <Section
          kicker="Actualité"
          title="Derniers sondages"
          sub="Les enquêtes les plus récentes prises en compte dans l'agrégation."
        >
          <LatestPolls cycle={cycle} round={round} />
        </Section>

        <div id="sources">
        <Section
          kicker="Transparence"
          title="Toutes les sources"
          sub="Chaque sondage individuel, son institut, son commanditaire et le lien vers la notice officielle."
        >
          <SourcesTable cycle={cycle} round={round} />
        </Section>
        </div>

        <div id="demande">
        <Section
          kicker="Sur-mesure"
          title="Besoin d'une donnée ou d'une analyse spécifique ?"
          sub="Analyse candidat approfondie, export de données, ciblage électoral, développement dédié — dites-nous votre besoin, nous en discutons."
        >
          <RequestForm />
        </Section>
        </div>

        <div id="contact">
        <Section
          kicker="Contact"
          title="Nous écrire"
          sub="Une question, une remarque méthodologique, une demande presse ? Une utilisation ou un besoin spécifique ? Décrivez-le précisément — tout est réalisable sur-mesure."
        >
          <ContactForm />
        </Section>
        </div>

        <MethodologyFooter />
        <LegalFooter />
          </main>
        )}
      </div>
    </div>
  );
}
