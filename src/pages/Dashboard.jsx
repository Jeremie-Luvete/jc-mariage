import { Link } from "react-router-dom";
import { useCollection } from "../lib/data";
import { useConfig, stats, usd, fmtDate } from "../lib/utils";
import { CEREMONIES } from "../lib/seed";
import { Loading } from "../components";

export default function Dashboard() {
  const invites = useCollection("invites");
  const taches = useCollection("taches");
  const cadeaux = useCollection("cadeaux");
  const cfg = useConfig();
  if (!invites || !taches || !cfg) return <Loading />;
  const s = stats(invites, cadeaux);

  const first = Object.values(cfg.ceremonies).map((c) => c.date).filter(Boolean).sort()[0];
  const days = first ? Math.ceil((new Date(first + "T00:00:00") - new Date()) / 86400000) : null;
  const done = taches.filter((t) => t.statut === "fait").length;
  const pct = taches.length ? Math.round((done / taches.length) * 100) : 0;
  const budget = taches.reduce((a, t) => a + Number(t.budget || 0), 0);
  const depense = taches.reduce((a, t) => a + Number(t.depense || 0), 0);
  const upcoming = taches.filter((t) => t.statut !== "fait" && t.echeance).sort((a, b) => a.echeance.localeCompare(b.echeance)).slice(0, 5);
  const today = new Date().toISOString().slice(0, 10);
  const boissons = Object.entries(s.boissons).sort((a, b) => b[1] - a[1]);
  const maxB = Math.max(1, ...boissons.map((b) => b[1]));
  const seg = [[s.confirme, "var(--ok)", "Confirmés"], [s.envoye, "var(--blue)", "En attente"], [s.aEnvoyer, "#cfc5b3", "À envoyer"], [s.decline, "var(--rose)", "Déclinés"]];

  return (
    <>
      <div className="top"><h1>Tableau de bord</h1></div>

      <div className="card hero mb">
        <div className="small" style={{ letterSpacing: 2, textTransform: "uppercase", color: "#d9bd7f" }}>{cfg.couple} · {cfg.ville}</div>
        <div className="row" style={{ marginTop: 10, alignItems: "flex-end" }}>
          <div style={{ flex: "none" }}><div className="big">{days != null ? Math.max(days, 0) : "—"}</div><div className="small" style={{ opacity: .85 }}>jours avant la dot</div></div>
          <div className="small" style={{ opacity: .9, textAlign: "right" }}>
            {CEREMONIES.map((c) => cfg.ceremonies[c.id]?.date && <div key={c.id}>{c.court} · {fmtDate(cfg.ceremonies[c.id].date, { day: "numeric", month: "short" })}</div>)}
          </div>
        </div>
      </div>

      <div className="grid g4 mb">
        <Kpi v={s.total} l="Invitations" s={`${s.placesTot} places prévues`} />
        <Kpi v={s.confirme} l="Confirmés" s={`${s.placesConf} personnes`} />
        <Kpi v={usd(s.promis)} l="Cadeaux promis" s={`${usd(s.recu)} reçus`} />
        <Kpi v={`${pct}%`} l="Préparatifs" s={`${done}/${taches.length} tâches`} />
      </div>

      <div className="grid two">
        <div className="card">
          <div className="row"><h3>Réponses</h3><Link to="/invites" className="small" style={{ textAlign: "right" }}>Voir les invités →</Link></div>
          <div className="stack mt">{seg.map(([n, c], i) => n > 0 && <i key={i} style={{ width: `${(n / Math.max(1, s.total)) * 100}%`, background: c }} />)}</div>
          <div className="legend">{seg.map(([n, c, l]) => <span key={l}><i style={{ background: c }} />{l} {n}</span>)}</div>
          <div className="row mt small muted wrap" style={{ gap: 14 }}>
            <span style={{ flex: "none" }}>📨 {s.fairepart} faire-part</span>
            <span style={{ flex: "none" }}>🪑 {s.sansTable} confirmé(s) sans table</span>
          </div>
        </div>

        <div className="card">
          <h3>Présence par événement</h3>
          <p className="small muted" style={{ margin: "2px 0 8px" }}>Personnes confirmées pour chaque cérémonie</p>
          {CEREMONIES.map((c) => {
            const n = invites.filter((i) => i.statut === "confirme" && (i.reponse?.evenements || []).includes(c.id)).reduce((a, i) => a + Number(i.reponse?.personnes || 1), 0);
            return <div className="hbar" key={c.id}><span>{c.court}</span><div className="bar"><i style={{ width: `${(n / Math.max(1, s.placesConf)) * 100}%` }} /></div><b style={{ textAlign: "right" }}>{n}</b></div>;
          })}
        </div>

        <div className="card">
          <h3>Boissons choisies</h3>
          <p className="small muted" style={{ margin: "2px 0 8px" }}>Nombre de personnes, d'après les confirmations</p>
          {boissons.length === 0 && <p className="muted small">Pas encore de réponse.</p>}
          {boissons.map(([b, n]) => (
            <div className="hbar" key={b}><span>{b}</span><div className="bar"><i style={{ width: `${(n / maxB) * 100}%` }} /></div><b style={{ textAlign: "right" }}>{n}</b></div>
          ))}
        </div>

        <div className="card">
          <div className="row"><h3>Préparatifs</h3><Link to="/preparatifs" className="small" style={{ textAlign: "right" }}>Ouvrir →</Link></div>
          {[...CEREMONIES, { id: "general", court: "Général" }].map((c) => {
            const l = taches.filter((t) => t.ceremonie === c.id); const d = l.filter((t) => t.statut === "fait").length;
            const p = l.length ? Math.round((d / l.length) * 100) : 0;
            return <div className="hbar" key={c.id}><span>{c.court}</span><div className="bar"><i style={{ width: `${p}%` }} /></div><b style={{ textAlign: "right" }}>{p}%</b></div>;
          })}
          <div className="row small muted mt"><span>Budget prévu : <b style={{ color: "var(--ink)" }}>{usd(budget)}</b></span><span style={{ textAlign: "right" }}>Dépensé : <b style={{ color: "var(--ink)" }}>{usd(depense)}</b></span></div>
        </div>

        <div className="card">
          <h3>Prochaines échéances</h3>
          {upcoming.length === 0 && <p className="muted small">Aucune échéance planifiée.</p>}
          {upcoming.map((t) => (
            <div className="row small" key={t.id} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <span style={{ flex: 3 }}>{t.titre}</span>
              <span className={`pill ${t.echeance < today ? "s-red" : "s-gold"}`} style={{ flex: "none" }}>{fmtDate(t.echeance, { day: "numeric", month: "short" })}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Kpi({ v, l, s }) {
  return <div className="card kpi"><div className="v">{v}</div><div className="l">{l}</div>{s && <div className="s">{s}</div>}</div>;
}
