import { useState } from "react";
import { useCollection, addItem, updateItem, removeItem } from "../lib/data";
import { usd, fmtDate } from "../lib/utils";
import { CEREMONIES, DEFAULT_TASKS } from "../lib/seed";
import { Modal, Loading, Field, toast } from "../components";

const GROUPS = [...CEREMONIES, { id: "general", nom: "Organisation générale", court: "Général" }];
const NEXT = { a_faire: "en_cours", en_cours: "fait", fait: "a_faire" };
const LABEL = { a_faire: "À faire", en_cours: "En cours", fait: "Fait" };

export default function Prep({ can }) {
  const taches = useCollection("taches");
  const [g, setG] = useState("tous");
  const [hideDone, setHideDone] = useState(false);
  const [edit, setEdit] = useState(null);
  if (!taches) return <Loading />;
  const today = new Date().toISOString().slice(0, 10);
  const loadDefaults = async () => { for (const [i, [ceremonie, titre, categorie]] of DEFAULT_TASKS.entries()) await addItem("taches", { ceremonie, titre, categorie, statut: "a_faire", responsable: "", echeance: "", budget: 0, depense: 0, note: "", ordre: i }); toast("Liste type chargée"); };
  const done = taches.filter((t) => t.statut === "fait").length;
  const pct = taches.length ? Math.round((done / taches.length) * 100) : 0;

  return (
    <>
      <div className="top"><h1>Préparatifs</h1>{can && <button className="btn sm" onClick={() => setEdit({ ceremonie: g === "tous" ? "general" : g, titre: "", categorie: "", statut: "a_faire", responsable: "", echeance: "", budget: 0, depense: 0, note: "", ordre: taches.length })}>+ Tâche</button>}</div>
      <div className="card mb">
        <div className="row"><b>Avancement global</b><span style={{ textAlign: "right", fontFamily: "var(--serif)", fontSize: 26, color: "var(--green)" }}>{pct}%</span></div>
        <div className="bar mt"><i style={{ width: `${pct}%` }} /></div>
        <div className="small muted mt">{done} faites · {taches.filter((t) => t.statut === "en_cours").length} en cours · {taches.filter((t) => t.statut === "a_faire").length} à faire</div>
      </div>
      <div className="chips">
        <button className={`chip ${g === "tous" ? "on" : ""}`} onClick={() => setG("tous")}>Tout</button>
        {GROUPS.map((c) => <button key={c.id} className={`chip ${g === c.id ? "on" : ""}`} onClick={() => setG(c.id)}>{c.court}</button>)}
        <button className={`chip ${hideDone ? "on" : ""}`} onClick={() => setHideDone(!hideDone)}>Masquer les faites</button>
      </div>
      {taches.length === 0 && <div className="empty">Aucune tâche.<br />{can && <button className="btn gold mt" onClick={loadDefaults}>Charger la liste type</button>}</div>}
      <div className="list">
        {GROUPS.filter((c) => g === "tous" || g === c.id).map((c) => {
          const all = taches.filter((t) => t.ceremonie === c.id).sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
          if (!all.length) return null;
          const list = hideDone ? all.filter((t) => t.statut !== "fait") : all;
          const d = all.filter((t) => t.statut === "fait").length;
          const budget = all.reduce((a, t) => a + Number(t.budget || 0), 0), dep = all.reduce((a, t) => a + Number(t.depense || 0), 0);
          return (
            <div className="card" key={c.id}>
              <div className="row"><h3>{c.nom}</h3><span className="small muted" style={{ textAlign: "right" }}>{d}/{all.length}</span></div>
              <div className="bar" style={{ margin: "8px 0 4px" }}><i style={{ width: `${(d / all.length) * 100}%` }} /></div>
              {budget > 0 && <div className="small muted">Budget {usd(budget)} · dépensé {usd(dep)}</div>}
              <div className="mt">
                {list.map((t) => (
                  <div className={`task ${t.statut}`} key={t.id}>
                    <button className={`tick ${t.statut}`} disabled={!can} onClick={() => updateItem("taches", t.id, { statut: NEXT[t.statut] || "a_faire" })} title={LABEL[t.statut]}>{t.statut === "fait" ? "✓" : ""}</button>
                    <div style={{ flex: 1, cursor: can ? "pointer" : "default" }} onClick={() => can && setEdit(t)}>
                      <div className="t">{t.titre}</div>
                      <div className="small muted row wrap" style={{ gap: "2px 10px", justifyContent: "flex-start" }}>
                        {t.statut === "en_cours" && <span className="pill s-gold" style={{ flex: "none" }}>En cours</span>}
                        {t.categorie && <span style={{ flex: "none" }}>{t.categorie}</span>}
                        {t.responsable && <span style={{ flex: "none" }}>👤 {t.responsable}</span>}
                        {t.echeance && <span style={{ flex: "none", color: t.statut !== "fait" && t.echeance < today ? "var(--rose)" : undefined }}>📅 {fmtDate(t.echeance, { day: "numeric", month: "short", year: "numeric" })}</span>}
                        {Number(t.budget) > 0 && <span style={{ flex: "none" }}>💵 {usd(t.depense)} / {usd(t.budget)}</span>}
                      </div>
                      {t.note && <div className="small" style={{ marginTop: 3 }}>{t.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {edit && <TaskForm t={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function TaskForm({ t, onClose }) {
  const [f, setF] = useState(t);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    const { id, ...d } = f; d.budget = Number(d.budget) || 0; d.depense = Number(d.depense) || 0;
    id ? await updateItem("taches", id, d) : await addItem("taches", d); onClose();
  };
  return (
    <Modal title={t.id ? "Modifier la tâche" : "Nouvelle tâche"} onClose={onClose}>
      <form onSubmit={save}>
        <Field label="Tâche"><input value={f.titre} onChange={set("titre")} required placeholder="Ex. : confirmer la salle" /></Field>
        <div className="row">
          <Field label="Étape"><select value={f.ceremonie} onChange={set("ceremonie")}>{GROUPS.map((c) => <option key={c.id} value={c.id}>{c.court}</option>)}</select></Field>
          <Field label="Statut"><select value={f.statut} onChange={set("statut")}>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        </div>
        <div className="row">
          <Field label="Catégorie"><input value={f.categorie} onChange={set("categorie")} placeholder="Lieu, traiteur…" /></Field>
          <Field label="Responsable"><input value={f.responsable} onChange={set("responsable")} placeholder="Coordonnateur…" /></Field>
        </div>
        <div className="row">
          <Field label="Échéance"><input type="date" value={f.echeance} onChange={set("echeance")} /></Field>
        </div>
        <div className="row">
          <Field label="Budget prévu ($)"><input type="number" min="0" value={f.budget} onChange={set("budget")} /></Field>
          <Field label="Déjà dépensé ($)"><input type="number" min="0" value={f.depense} onChange={set("depense")} /></Field>
        </div>
        <Field label="Note (contact, adresse, acompte…)"><textarea value={f.note} onChange={set("note")} /></Field>
        <button className="btn" style={{ width: "100%" }}>Enregistrer</button>
        {t.id && <button type="button" className="btn danger mt" style={{ width: "100%" }} onClick={async () => { if (confirm("Supprimer cette tâche ?")) { await removeItem("taches", t.id); onClose(); } }}>Supprimer</button>}
      </form>
    </Modal>
  );
}
