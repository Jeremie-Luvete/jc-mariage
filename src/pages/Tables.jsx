import { useState } from "react";
import { useCollection, addItem, updateItem, removeItem, batchUpdate } from "../lib/data";
import { STATUTS } from "../lib/utils";
import { Modal, Loading, Field, toast } from "../components";

const seats = (i) => Number(i.statut === "confirme" ? i.reponse?.personnes ?? i.places : i.places) || 1;

export default function Tables({ can }) {
  const tables = useCollection("tables");
  const invites = useCollection("invites");
  const [filter, setFilter] = useState("confirme");
  const [sel, setSel] = useState([]);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  if (!tables || !invites) return <Loading />;

  const guests = invites.filter((i) => (i.type || "invite") === "invite" && i.statut !== "decline");
  const unplaced = guests.filter((i) => !i.tableId).filter((i) => filter === "tous" || i.statut === "confirme")
    .filter((i) => !q || i.nom.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.nom.localeCompare(b.nom));
  const sorted = [...tables].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || a.nom.localeCompare(b.nom));
  const totalCap = tables.reduce((a, t) => a + Number(t.capacite || 0), 0);
  const placed = guests.filter((i) => i.tableId).reduce((a, i) => a + seats(i), 0);
  const selSeats = invites.filter((i) => sel.includes(i.id)).reduce((a, i) => a + seats(i), 0);

  const assign = async (t) => {
    if (!sel.length) return;
    const used = guests.filter((i) => i.tableId === t.id).reduce((a, i) => a + seats(i), 0);
    if (used + selSeats > Number(t.capacite) && !confirm(`${t.nom} dépassera sa capacité (${used + selSeats}/${t.capacite}). Continuer ?`)) return;
    await batchUpdate("invites", sel, { tableId: t.id, tableNom: t.nom });
    toast(`${sel.length} invité(s) placé(s) à ${t.nom}`); setSel([]);
  };
  const unseat = (i) => updateItem("invites", i.id, { tableId: null, tableNom: null });
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);

  return (
    <>
      <div className="top">
        <h1>Tables</h1>
        {can && <button className="btn sm" onClick={() => setEdit({ nom: `Table ${tables.length + 1}`, capacite: 10, ordre: tables.length })}>+ Table</button>}
      </div>
      <div className="grid g3 mb">
        <div className="card kpi"><div className="v">{tables.length}</div><div className="l">Tables</div></div>
        <div className="card kpi"><div className="v">{placed}/{totalCap}</div><div className="l">Places occupées</div></div>
        <div className="card kpi" style={{ gridColumn: "span 1" }}><div className="v">{guests.filter((i) => !i.tableId && i.statut === "confirme").length}</div><div className="l">Confirmés à placer</div></div>
      </div>

      {can && (
        <div className="card mb">
          <h3>À placer</h3>
          <p className="small muted" style={{ margin: "2px 0 10px" }}>Coche les invités, puis touche la table où les installer.</p>
          <div className="chips">
            <button className={`chip ${filter === "confirme" ? "on" : ""}`} onClick={() => setFilter("confirme")}>Confirmés seulement</button>
            <button className={`chip ${filter === "tous" ? "on" : ""}`} onClick={() => setFilter("tous")}>Tous (même en attente)</button>
          </div>
          <input className="search" placeholder="🔍  Rechercher" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="list" style={{ maxHeight: 300, overflowY: "auto" }}>
            {unplaced.length === 0 && <p className="muted small center">Tout le monde est placé 🎉</p>}
            {unplaced.map((i) => (
              <label className="item" key={i.id} style={{ padding: "9px 11px", cursor: "pointer" }}>
                <input type="checkbox" className="check" checked={sel.includes(i.id)} onChange={() => toggle(i.id)} />
                <div className="body"><div className="name">{i.nom}</div><div className="meta"><span>{i.categorie}</span><span>👥 {seats(i)}</span></div></div>
                <span className={`pill ${STATUTS[i.statut].cls}`}>{STATUTS[i.statut].label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {sel.length > 0 && (
        <div className="selbar">
          <span style={{ flex: 1 }}><b>{sel.length}</b> sélectionné(s) · {selSeats} place(s) — touche une table</span>
          <button className="btn sm" style={{ background: "#fff", color: "var(--gold)" }} onClick={() => setSel([])}>Annuler</button>
        </div>
      )}

      <div className="tables">
        {sorted.length === 0 && <div className="empty">Crée ta première table.</div>}
        {sorted.map((t) => {
          const at = guests.filter((i) => i.tableId === t.id).sort((a, b) => a.nom.localeCompare(b.nom));
          const used = at.reduce((a, i) => a + seats(i), 0);
          return (
            <div key={t.id} className={`tcard ${sel.length ? "target" : ""} ${used > t.capacite ? "full" : ""}`} onClick={() => sel.length && assign(t)}>
              <div className="row" style={{ alignItems: "center" }}>
                <div className="round">{t.ordre === 0 ? "★" : (t.ordre ?? 0)}</div>
                <div style={{ flex: 3 }}>
                  <h3>{t.nom}</h3>
                  <div className="small muted cap">{used}/{t.capacite} places</div>
                  <div className="bar" style={{ marginTop: 5 }}><i style={{ width: `${Math.min(100, (used / Math.max(1, t.capacite)) * 100)}%`, background: used > t.capacite ? "var(--rose)" : undefined }} /></div>
                </div>
                {can && !sel.length && <button className="icon-btn" onClick={(e) => { e.stopPropagation(); setEdit(t); }}>✎</button>}
              </div>
              <div style={{ marginTop: 10 }}>
                {at.map((i) => (
                  <div className="seat" key={i.id}>
                    <span>{i.nom} <span className="muted">· {seats(i)}</span> {i.statut !== "confirme" && <span className={`pill ${STATUTS[i.statut].cls}`}>{STATUTS[i.statut].label}</span>}</span>
                    {can && !sel.length && <button className="icon-btn" style={{ fontSize: 14 }} onClick={(e) => { e.stopPropagation(); unseat(i); }}>✕</button>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {edit && <TableForm t={edit} guests={guests} onClose={() => setEdit(null)} />}
    </>
  );
}

function TableForm({ t, guests, onClose }) {
  const [f, setF] = useState(t);
  const save = async (e) => {
    e.preventDefault();
    const { id, ...d } = f; d.capacite = Number(d.capacite); d.ordre = Number(d.ordre);
    if (id) {
      await updateItem("tables", id, d);
      const ids = guests.filter((i) => i.tableId === id).map((i) => i.id);
      if (ids.length && d.nom !== t.nom) await batchUpdate("invites", ids, { tableNom: d.nom });
    } else await addItem("tables", d);
    onClose();
  };
  const del = async () => {
    if (!confirm(`Supprimer ${t.nom} ? Les invités redeviendront « à placer ».`)) return;
    const ids = guests.filter((i) => i.tableId === t.id).map((i) => i.id);
    if (ids.length) await batchUpdate("invites", ids, { tableId: null, tableNom: null });
    await removeItem("tables", t.id); onClose();
  };
  return (
    <Modal title={t.id ? "Modifier la table" : "Nouvelle table"} onClose={onClose}>
      <form onSubmit={save}>
        <Field label="Nom de la table"><input value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} required /></Field>
        <div className="row">
          <Field label="Nombre de places"><input type="number" min="1" value={f.capacite} onChange={(e) => setF({ ...f, capacite: e.target.value })} /></Field>
          <Field label="Numéro (0 = honneur)"><input type="number" min="0" value={f.ordre} onChange={(e) => setF({ ...f, ordre: e.target.value })} /></Field>
        </div>
        <button className="btn" style={{ width: "100%" }}>Enregistrer</button>
        {t.id && <button type="button" className="btn danger mt" style={{ width: "100%" }} onClick={del}>Supprimer la table</button>}
      </form>
    </Modal>
  );
}
