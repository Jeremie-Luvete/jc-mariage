import { useState } from "react";
import { useCollection, addItem, updateItem, removeItem } from "../lib/data";
import { stats, usd } from "../lib/utils";
import { DEFAULT_GIFTS } from "../lib/seed";
import { Modal, Loading, Field, toast } from "../components";

export default function Gifts({ can }) {
  const cadeaux = useCollection("cadeaux");
  const invites = useCollection("invites");
  const [edit, setEdit] = useState(null);
  const [tab, setTab] = useState("liste");
  if (!cadeaux || !invites) return <Loading />;
  const s = stats(invites, cadeaux);
  const donors = invites.filter((i) => Number(i.reponse?.montant) > 0).sort((a, b) => (b.reponse.repondu_le || 0) - (a.reponse.repondu_le || 0));
  const sorted = [...cadeaux].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  const gname = Object.fromEntries(cadeaux.map((c) => [c.id, c.nom]));

  const loadDefaults = async () => { for (const [i, g] of DEFAULT_GIFTS.entries()) await addItem("cadeaux", { ...g, ordre: i }); toast("Liste type chargée"); };

  return (
    <>
      <div className="top"><h1>Cadeaux</h1>{can && tab === "liste" && <button className="btn sm" onClick={() => setEdit({ nom: "", prix: 100, quantite: 1, icone: "🎁", ordre: cadeaux.length })}>+ Cadeau</button>}</div>
      <div className="grid g3 mb">
        <div className="card kpi"><div className="v">{usd(s.promis)}</div><div className="l">Promis</div></div>
        <div className="card kpi"><div className="v">{usd(s.recu)}</div><div className="l">Reçus</div></div>
        <div className="card kpi"><div className="v">{s.donateurs}</div><div className="l">Donateurs</div></div>
      </div>
      <div className="chips">
        <button className={`chip ${tab === "liste" ? "on" : ""}`} onClick={() => setTab("liste")}>Liste de cadeaux</button>
        <button className={`chip ${tab === "dons" ? "on" : ""}`} onClick={() => setTab("dons")}>Contributions ({donors.length})</button>
      </div>

      {tab === "liste" && (
        <div className="list">
          {sorted.length === 0 && <div className="empty">La liste est vide.<br />{can && <button className="btn gold mt" onClick={loadDefaults}>Charger une liste type</button>}</div>}
          {sorted.map((g) => {
            const n = s.giftCount[g.id] || 0;
            return (
              <div className="item" key={g.id} onClick={() => can && setEdit(g)} style={{ cursor: can ? "pointer" : "default" }}>
                <div className="avatar" style={{ fontSize: 20 }}>{g.icone || "🎁"}</div>
                <div className="body"><div className="name">{g.nom}</div><div className="meta"><span>{usd(g.prix)}</span><span>{n}/{g.quantite} choisi(s)</span></div></div>
                <span className={`pill ${n >= g.quantite ? "s-green" : "s-gray"}`}>{n >= g.quantite ? "Complet" : "Disponible"}</span>
              </div>
            );
          })}
        </div>
      )}

      {tab === "dons" && (
        <div className="list">
          {donors.length === 0 && <div className="empty">Aucune contribution promise pour l'instant.</div>}
          {donors.map((i) => (
            <div className="item" key={i.id}>
              {can && <input type="checkbox" className="check" checked={!!i.contributionRecue} onChange={(e) => updateItem("invites", i.id, { contributionRecue: e.target.checked })} title="Reçu" />}
              <div className="body">
                <div className="name">{i.nom}</div>
                <div className="meta"><span>{(i.reponse.cadeaux || []).map((x) => gname[x]).filter(Boolean).join(", ") || "Montant libre"}</span>{i.reponse.moyen && <span>via {i.reponse.moyen}</span>}</div>
              </div>
              <div style={{ textAlign: "right" }}><b>{usd(i.reponse.montant)}</b><div className={`small ${i.contributionRecue ? "" : "muted"}`} style={{ color: i.contributionRecue ? "var(--ok)" : undefined }}>{i.contributionRecue ? "Reçu ✓" : "En attente"}</div></div>
            </div>
          ))}
        </div>
      )}
      {edit && <GiftForm g={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function GiftForm({ g, onClose }) {
  const [f, setF] = useState(g);
  const save = async (e) => {
    e.preventDefault();
    const { id, ...d } = f; d.prix = Number(d.prix); d.quantite = Number(d.quantite);
    id ? await updateItem("cadeaux", id, d) : await addItem("cadeaux", d); onClose();
  };
  return (
    <Modal title={g.id ? "Modifier le cadeau" : "Nouveau cadeau"} onClose={onClose}>
      <form onSubmit={save}>
        <div className="row">
          <Field label="Icône"><input value={f.icone} onChange={(e) => setF({ ...f, icone: e.target.value })} style={{ textAlign: "center", fontSize: 20 }} /></Field>
          <div style={{ flex: 4 }}><Field label="Cadeau"><input value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} required /></Field></div>
        </div>
        <div className="row">
          <Field label="Valeur estimée ($)"><input type="number" min="0" value={f.prix} onChange={(e) => setF({ ...f, prix: e.target.value })} /></Field>
          <Field label="Quantité souhaitée"><input type="number" min="1" value={f.quantite} onChange={(e) => setF({ ...f, quantite: e.target.value })} /></Field>
        </div>
        <button className="btn" style={{ width: "100%" }}>Enregistrer</button>
        {g.id && <button type="button" className="btn danger mt" style={{ width: "100%" }} onClick={async () => { if (confirm("Supprimer ce cadeau ?")) { await removeItem("cadeaux", g.id); onClose(); } }}>Supprimer</button>}
      </form>
    </Modal>
  );
}
