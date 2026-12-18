import { useMemo, useState } from "react";
import { useCollection, addItem, updateItem, removeItem, inviteLink, cardLink } from "../lib/data";
import { useConfig, STATUTS, fill, openWhatsApp, fmtDate, usd, downloadCSV } from "../lib/utils";
import { CATEGORIES, CEREMONIES } from "../lib/seed";
import { Modal, Loading, Field, initials, toast } from "../components";

export default function Guests({ can }) {
  const invites = useCollection("invites");
  const cadeaux = useCollection("cadeaux");
  const cfg = useConfig();
  const [type, setType] = useState("invite");
  const [statut, setStatut] = useState("tous");
  const [cat, setCat] = useState("toutes");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [view, setView] = useState(null);
  const [bulk, setBulk] = useState(false);

  const list = useMemo(() => (invites || [])
    .filter((i) => (i.type || "invite") === type)
    .filter((i) => statut === "tous" || i.statut === statut)
    .filter((i) => cat === "toutes" || i.categorie === cat)
    .filter((i) => !q || (i.nom + " " + (i.telephone || "")).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.nom.localeCompare(b.nom)), [invites, type, statut, cat, q]);

  if (!invites || !cfg) return <Loading />;
  const count = (s) => invites.filter((i) => (i.type || "invite") === type && (s === "tous" || i.statut === s)).length;
  const current = view && invites.find((i) => i.id === view);

  const exportCsv = () => {
    const g = Object.fromEntries((cadeaux || []).map((c) => [c.id, c.nom]));
    downloadCSV(`invites-${type}.csv`, [
      ["Nom", "Téléphone", "Catégorie", "Places", "Statut", "Personnes confirmées", "Événements", "Table", "Boissons", "Cadeaux", "Montant ($)", "Moyen", "Reçu", "Message"],
      ...list.map((i) => [i.nom, i.telephone, i.categorie, i.places, STATUTS[i.statut]?.label, i.reponse?.personnes ?? "", CEREMONIES.filter((c) => (i.reponse?.evenements || []).includes(c.id)).map((c) => c.court).join(", "), i.tableNom || "", (i.reponse?.boissons || []).join(", "), (i.reponse?.cadeaux || []).map((x) => g[x]).join(", "), i.reponse?.montant || "", i.reponse?.moyen || "", i.contributionRecue ? "Oui" : "", i.reponse?.message || ""]),
    ]);
  };

  return (
    <>
      <div className="top">
        <h1>Invités</h1>
        <div className="row" style={{ flex: "none" }}>
          <button className="btn ghost sm" onClick={exportCsv}>⇩ Excel</button>
          {can && <button className="btn ghost sm" onClick={() => setBulk(true)}>+ Liste</button>}
        </div>
      </div>

      <div className="chips">
        <button className={`chip ${type === "invite" ? "on" : ""}`} onClick={() => setType("invite")}>Invitations ({invites.filter((i) => (i.type || "invite") === "invite").length})</button>
        <button className={`chip ${type === "fairepart" ? "on" : ""}`} onClick={() => setType("fairepart")}>Faire-part ({invites.filter((i) => i.type === "fairepart").length})</button>
      </div>
      <input className="search" placeholder="🔍  Rechercher un nom ou un numéro" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">
        {["tous", ...Object.keys(STATUTS)].filter((s) => type === "invite" || ["tous", "a_envoyer", "envoye"].includes(s)).map((s) => (
          <button key={s} className={`chip ${statut === s ? "on" : ""}`} onClick={() => setStatut(s)}>{s === "tous" ? "Tous" : STATUTS[s].label} · {count(s)}</button>
        ))}
      </div>
      <div className="chips">
        {["toutes", ...CATEGORIES].map((c) => <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>{c === "toutes" ? "Toutes catégories" : c}</button>)}
      </div>

      <div className="list">
        {list.length === 0 && <div className="empty">Aucun invité ici pour l'instant.</div>}
        {list.map((i) => (
          <div className="item" key={i.id} onClick={() => setView(i.id)} style={{ cursor: "pointer" }}>
            <div className="avatar">{initials(i.nom)}</div>
            <div className="body">
              <div className="name">{i.nom}</div>
              <div className="meta">
                <span>{i.categorie}</span>
                {type === "invite" && <span>👥 {i.statut === "confirme" ? i.reponse?.personnes ?? i.places : i.places}</span>}
                {i.tableNom && <span>◎ {i.tableNom}</span>}
                {Number(i.reponse?.montant) > 0 && <span>❖ {usd(i.reponse.montant)}{i.contributionRecue ? " ✓" : ""}</span>}
              </div>
            </div>
            <span className={`pill ${STATUTS[i.statut]?.cls}`}>{STATUTS[i.statut]?.label}</span>
          </div>
        ))}
      </div>

      {can && <button className="fab" onClick={() => setEdit({ type })} aria-label="Ajouter">+</button>}
      {edit && <GuestForm g={edit} onClose={() => setEdit(null)} />}
      {current && <GuestView g={current} cfg={cfg} cadeaux={cadeaux || []} can={can} onClose={() => setView(null)} onEdit={() => { setEdit(current); setView(null); }} />}
      {bulk && <BulkAdd type={type} onClose={() => setBulk(false)} />}
    </>
  );
}

function GuestForm({ g, onClose }) {
  const [f, setF] = useState({ nom: "", telephone: "", categorie: CATEGORIES[0], places: 1, type: "invite", ceremonies: CEREMONIES.map((c) => c.id), note: "", ...g });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "number" ? Number(e.target.value) : e.target.value });
  const toggle = (c) => setF({ ...f, ceremonies: f.ceremonies.includes(c) ? f.ceremonies.filter((x) => x !== c) : [...f.ceremonies, c] });
  const save = async (e) => {
    e.preventDefault();
    const { id, ...data } = f;
    if (id) await updateItem("invites", id, data);
    else await addItem("invites", { ...data, statut: "a_envoyer", tableId: null, tableNom: null, reponse: null, contributionRecue: false });
    toast(id ? "Modifié" : "Ajouté"); onClose();
  };
  return (
    <Modal title={g.id ? "Modifier" : f.type === "fairepart" ? "Nouveau faire-part" : "Nouvel invité"} onClose={onClose}>
      <form onSubmit={save}>
        <div className="chips">
          <button type="button" className={`chip ${f.type === "invite" ? "on" : ""}`} onClick={() => setF({ ...f, type: "invite" })}>Invitation</button>
          <button type="button" className={`chip ${f.type === "fairepart" ? "on" : ""}`} onClick={() => setF({ ...f, type: "fairepart" })}>Faire-part seulement</button>
        </div>
        <Field label="Nom complet (ou « Famille … »)"><input value={f.nom} onChange={set("nom")} required autoFocus /></Field>
        <div className="row">
          <Field label="Téléphone WhatsApp"><input value={f.telephone} onChange={set("telephone")} inputMode="tel" placeholder="0812345678" /></Field>
          {f.type === "invite" && <Field label="Places"><input type="number" min="1" max="20" value={f.places} onChange={set("places")} /></Field>}
        </div>
        <Field label="Catégorie"><select value={f.categorie} onChange={set("categorie")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        {f.type === "invite" && (
          <Field label="Invité(e) à">
            <div className="opts">{CEREMONIES.map((c) => <button type="button" key={c.id} className={f.ceremonies.includes(c.id) ? "on" : ""} onClick={() => toggle(c.id)}>{c.court}</button>)}</div>
          </Field>
        )}
        <Field label="Note interne"><textarea value={f.note} onChange={set("note")} placeholder="Ex. : vient de Lubumbashi, ami du parrain…" /></Field>
        <button className="btn" style={{ width: "100%" }}>Enregistrer</button>
      </form>
    </Modal>
  );
}

function GuestView({ g, cfg, cadeaux, can, onClose, onEdit }) {
  const r = g.reponse;
  const gname = Object.fromEntries(cadeaux.map((c) => [c.id, c.nom]));
  const isInv = (g.type || "invite") === "invite";
  const finalReady = g.statut === "confirme" && g.tableId;
  const vars = { nom: g.nom, limite: fmtDate(cfg.dateLimite, { day: "numeric", month: "long" }), lien: inviteLink(g.id) };

  const send = async (kind) => {
    const text = kind === "carte" ? fill(cfg.messageCarte, { ...vars, lien: cardLink(g.id) }) : fill(isInv ? cfg.messageWhatsapp : cfg.messageFairepart, vars);
    if (!g.telephone) return toast("Ajoute d'abord un numéro WhatsApp");
    openWhatsApp(g.telephone, text);
    if (g.statut === "a_envoyer") await updateItem("invites", g.id, { statut: "envoye", envoye_le: Date.now() });
    if (kind === "carte") await updateItem("invites", g.id, { carteEnvoyee: Date.now() });
  };
  const copy = async (url) => { try { await navigator.clipboard.writeText(url); toast("Lien copié"); } catch { prompt("Copie ce lien :", url); } };
  const setStatut = (s) => updateItem("invites", g.id, { statut: s, ...(s === "confirme" && !r ? { reponse: { personnes: g.places, boissons: [], cadeaux: [], montant: 0, message: "Confirmé par téléphone", repondu_le: Date.now() } } : {}) });

  return (
    <Modal title={g.nom} onClose={onClose}>
      <div className="row wrap small muted" style={{ gap: 8, marginBottom: 12 }}>
        <span className={`pill ${STATUTS[g.statut]?.cls}`} style={{ flex: "none" }}>{STATUTS[g.statut]?.label}</span>
        <span style={{ flex: "none" }}>{g.categorie}</span>
        {g.telephone && <span style={{ flex: "none" }}>📱 {g.telephone}</span>}
        {isInv && <span style={{ flex: "none" }}>👥 {g.places} place(s)</span>}
        {g.tableNom && <span style={{ flex: "none" }}>◎ {g.tableNom}</span>}
      </div>
      {isInv && <p className="small muted" style={{ marginTop: 0 }}>Invité(e) à : {(g.ceremonies || []).map((c) => CEREMONIES.find((x) => x.id === c)?.court).join(" · ") || "—"}</p>}
      {g.note && <p className="small" style={{ background: "#f7f1e5", padding: 10, borderRadius: 10 }}>{g.note}</p>}

      {r && (
        <div className="card mb" style={{ background: "#fff" }}>
          <h3 style={{ marginBottom: 6 }}>Réponse</h3>
          <div className="small">
            {isInv && <div>Présence : <b>{g.statut === "decline" ? "Ne viendra pas" : `${r.personnes} personne(s)`}</b></div>}
            {r.evenements?.length > 0 && <div>Événements : <b>{CEREMONIES.filter((c) => r.evenements.includes(c.id)).map((c) => c.court).join(" · ")}</b></div>}
            {r.boissons?.length > 0 && <div>Boissons : <b>{r.boissons.join(", ")}</b></div>}
            {r.cadeaux?.length > 0 && <div>Cadeau(x) : <b>{r.cadeaux.map((x) => gname[x] || "?").join(", ")}</b></div>}
            {Number(r.montant) > 0 && <div>Contribution : <b>{usd(r.montant)}</b> {r.moyen && `via ${r.moyen}`}</div>}
            {r.message && <div style={{ marginTop: 6, fontStyle: "italic" }}>« {r.message} »</div>}
            {r.repondu_le && <div className="muted" style={{ marginTop: 6 }}>Répondu le {new Date(r.repondu_le).toLocaleDateString("fr-FR")}</div>}
          </div>
          {can && Number(r.montant) > 0 && (
            <label className="row small mt" style={{ gap: 8 }}><input type="checkbox" className="check" checked={!!g.contributionRecue} onChange={(e) => updateItem("invites", g.id, { contributionRecue: e.target.checked })} /><span style={{ flex: 1 }}>Contribution reçue</span></label>
          )}
        </div>
      )}

      <div className="list">
        <button className="btn wa" onClick={() => send("pre")}>💬 Envoyer {isInv ? "la pré-invitation" : "le faire-part"} sur WhatsApp</button>
        {isInv && finalReady && <button className="btn gold" onClick={() => send("carte")}>💌 Envoyer l'invitation finale (table {g.tableNom})</button>}
        <div className="row">
          <button className="btn ghost sm" onClick={() => copy(inviteLink(g.id))}>Copier le lien</button>
          <button className="btn ghost sm" onClick={() => window.open(inviteLink(g.id), "_blank")}>Aperçu</button>
          {isInv && finalReady && <button className="btn ghost sm" onClick={() => window.open(cardLink(g.id), "_blank")}>Invitation finale</button>}
        </div>
        {can && isInv && (
          <Field label="Changer le statut à la main (ex. réponse par téléphone)">
            <select value={g.statut} onChange={(e) => setStatut(e.target.value)}>{Object.entries(STATUTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          </Field>
        )}
        {can && <div className="row">
          <button className="btn ghost" onClick={onEdit}>✎ Modifier</button>
          <button className="btn danger" onClick={async () => { if (confirm(`Supprimer ${g.nom} ?`)) { await removeItem("invites", g.id); onClose(); } }}>Supprimer</button>
        </div>}
      </div>
    </Modal>
  );
}

function BulkAdd({ type, onClose }) {
  const [txt, setTxt] = useState("");
  const [cat, setCat] = useState(CATEGORIES[0]);
  const [t, setT] = useState(type);
  const lines = txt.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [nom, telephone = "", places = "1"] = l.split(/[;\t]/).map((x) => x.trim());
    return { nom, telephone, places: Math.max(1, parseInt(places) || 1) };
  });
  const save = async () => {
    for (const l of lines) await addItem("invites", { ...l, categorie: cat, type: t, ceremonies: CEREMONIES.map((c) => c.id), statut: "a_envoyer", tableId: null, tableNom: null, reponse: null, contributionRecue: false, note: "" });
    toast(`${lines.length} ajouté(s)`); onClose();
  };
  return (
    <Modal title="Ajouter une liste" onClose={onClose}>
      <p className="small muted" style={{ marginTop: 0 }}>Une personne par ligne : <b>Nom ; téléphone ; places</b>. Tu peux aussi coller des colonnes depuis Excel.</p>
      <div className="chips">
        <button className={`chip ${t === "invite" ? "on" : ""}`} onClick={() => setT("invite")}>Invitations</button>
        <button className={`chip ${t === "fairepart" ? "on" : ""}`} onClick={() => setT("fairepart")}>Faire-part</button>
      </div>
      <Field label="Catégorie"><select value={cat} onChange={(e) => setCat(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Liste"><textarea style={{ minHeight: 170 }} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={"Papa Jean Kalala ; 0812345678 ; 2\nFamille Mbuyi ; 0997654321 ; 4"} /></Field>
      <button className="btn" style={{ width: "100%" }} disabled={!lines.length} onClick={save}>Ajouter {lines.length} personne(s)</button>
    </Modal>
  );
}
