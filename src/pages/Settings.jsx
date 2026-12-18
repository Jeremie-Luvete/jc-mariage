import { useEffect, useState } from "react";
import { useCollection, setItem, removeItem, logout, DEMO, resetDemo } from "../lib/data";
import { useConfig, saveConfig } from "../lib/utils";
import { CEREMONIES } from "../lib/seed";
import { Loading, Field, toast } from "../components";

export default function Settings({ role, user }) {
  const cfg = useConfig();
  const [f, setF] = useState(null);
  useEffect(() => { if (cfg && !f) setF(cfg); }, [cfg, f]);
  if (!f) return <Loading />;
  const admin = role === "admin";
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setCer = (id, k) => (e) => setF({ ...f, ceremonies: { ...f.ceremonies, [id]: { ...f.ceremonies[id], [k]: e.target.value } } });
  const setPay = (i, k) => (e) => setF({ ...f, paiements: f.paiements.map((p, j) => (j === i ? { ...p, [k]: e.target.value } : p)) });
  const save = async () => { await saveConfig(f); toast("Réglages enregistrés"); };

  return (
    <>
      <div className="top"><h1>Réglages</h1>{admin && <button className="btn sm" onClick={save}>Enregistrer</button>}</div>
      <fieldset disabled={!admin} style={{ border: 0, padding: 0, margin: 0 }}>
        <div className="card mb">
          <h3 className="mb">Le mariage</h3>
          <div className="row"><Field label="Les mariés"><input value={f.couple} onChange={set("couple")} /></Field><Field label="Ville"><input value={f.ville} onChange={set("ville")} /></Field></div>
          {CEREMONIES.map((c) => (
            <div key={c.id} style={{ borderTop: "1px solid var(--line)", paddingTop: 10 }}>
              <b className="small">{c.nom}</b>
              <div className="row mt"><Field label="Date"><input type="date" value={f.ceremonies[c.id]?.date || ""} onChange={setCer(c.id, "date")} /></Field><Field label="Heure"><input type="time" value={f.ceremonies[c.id]?.heure || ""} onChange={setCer(c.id, "heure")} /></Field></div>
              <Field label="Lieu"><input value={f.ceremonies[c.id]?.lieu || ""} onChange={setCer(c.id, "lieu")} /></Field>
            </div>
          ))}
          <Field label="Date limite de réponse"><input type="date" value={f.dateLimite} onChange={set("dateLimite")} /></Field>
        </div>

        <div className="card mb">
          <h3 className="mb">Textes de l'invitation</h3>
          <Field label="Pré-invitation : message d'accueil"><textarea value={f.messageAccueil} onChange={set("messageAccueil")} /></Field>
          <Field label="Pré-invitation : explication sur les cadeaux en argent"><textarea style={{ minHeight: 130 }} value={f.messageCadeau} onChange={set("messageCadeau")} /></Field>
          <Field label="Faire-part : message d'accueil"><textarea value={f.messageAccueilFairepart} onChange={set("messageAccueilFairepart")} /></Field>
          <Field label="Faire-part : message de demande de soutien"><textarea style={{ minHeight: 130 }} value={f.messageSoutien} onChange={set("messageSoutien")} /></Field>
          <Field label="Boissons proposées (séparées par des virgules)"><input value={f.boissons.join(", ")} onChange={(e) => setF({ ...f, boissons: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></Field>
        </div>

        <div className="card mb">
          <h3>Moyens de paiement</h3>
          <p className="small muted">Affichés aux invités qui promettent une contribution.</p>
          {f.paiements.map((p, i) => (
            <div className="row" key={i}>
              <Field label="Service"><input value={p.nom} onChange={setPay(i, "nom")} /></Field>
              <Field label="Numéro"><input value={p.numero} onChange={setPay(i, "numero")} inputMode="tel" /></Field>
              <Field label="Au nom de"><input value={p.titulaire} onChange={setPay(i, "titulaire")} /></Field>
            </div>
          ))}
          <button type="button" className="btn ghost sm" onClick={() => setF({ ...f, paiements: [...f.paiements, { nom: "", numero: "", titulaire: "" }] })}>+ Ajouter</button>
        </div>

        <div className="card mb">
          <h3>Messages WhatsApp</h3>
          <p className="small muted">Variables : {"{nom}"}, {"{lien}"}, {"{limite}"}</p>
          <Field label="Pré-invitation"><textarea style={{ minHeight: 120 }} value={f.messageWhatsapp} onChange={set("messageWhatsapp")} /></Field>
          <Field label="Faire-part"><textarea value={f.messageFairepart} onChange={set("messageFairepart")} /></Field>
          <Field label="Invitation finale (avec table)"><textarea value={f.messageCarte} onChange={set("messageCarte")} /></Field>
        </div>
      </fieldset>
      {admin && <button className="btn mb" style={{ width: "100%" }} onClick={save}>Enregistrer les réglages</button>}

      {admin && !DEMO && <Team me={user.email} />}

      <div className="card mb">
        <h3>Compte</h3>
        <p className="small muted">{DEMO ? "Mode démo" : `${user.email} · rôle : ${role}`}</p>
        {DEMO ? <button className="btn ghost" onClick={() => confirm("Remettre les données d'exemple ?") && resetDemo()}>Réinitialiser la démo</button>
          : <button className="btn ghost" onClick={logout}>Se déconnecter</button>}
      </div>
    </>
  );
}

function Team({ me }) {
  const membres = useCollection("membres");
  const [email, setEmail] = useState("");
  const [nom, setNom] = useState("");
  const [role, setRole] = useState("editeur");
  if (!membres) return <Loading />;
  const add = async (e) => {
    e.preventDefault();
    await setItem("membres", email.trim().toLowerCase(), { nom, role, email: email.trim().toLowerCase() });
    setEmail(""); setNom(""); toast("Membre ajouté");
  };
  return (
    <div className="card mb">
      <h3>Équipe</h3>
      <p className="small muted">Ajoute l'e-mail de chaque personne (Cynthia, coordonnateur, comité, parrains). Elle installe l'application, touche « Créer un compte » avec ce même e-mail, et elle a accès.</p>
      {membres.map((m) => (
        <div className="row small" key={m.id} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
          <span style={{ flex: 3 }}><b>{m.nom || m.id}</b><br /><span className="muted">{m.id}</span></span>
          <select value={m.role} disabled={m.id === me?.toLowerCase()} onChange={(e) => setItem("membres", m.id, { role: e.target.value })}>
            <option value="admin">Administrateur</option><option value="editeur">Éditeur</option><option value="lecteur">Lecture seule</option>
          </select>
          {m.id !== me?.toLowerCase() && <button className="icon-btn" style={{ flex: "none" }} onClick={() => confirm(`Retirer ${m.id} ?`) && removeItem("membres", m.id)}>✕</button>}
        </div>
      ))}
      <form onSubmit={add} className="mt">
        <div className="row"><Field label="Nom"><input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Cynthia" /></Field><Field label="E-mail"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field></div>
        <div className="row"><Field label="Rôle"><select value={role} onChange={(e) => setRole(e.target.value)}><option value="admin">Administrateur (tout)</option><option value="editeur">Éditeur (modifie invités, tables, tâches)</option><option value="lecteur">Lecture seule</option></select></Field></div>
        <button className="btn" style={{ width: "100%" }}>Ajouter à l'équipe</button>
      </form>
    </div>
  );
}
