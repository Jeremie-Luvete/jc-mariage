import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import QRCode from "qrcode";
import { useDoc, cardLink } from "../lib/data";
import { useConfig } from "../lib/utils";
import { InvCard, Program } from "./PublicInvite";
import { Monogram } from "../components";

export default function FinalCard() {
  const { id } = useParams();
  const g = useDoc("invites", id);
  const cfg = useConfig();
  const [qr, setQr] = useState("");
  useEffect(() => { QRCode.toDataURL(cardLink(id), { margin: 1, width: 300, color: { dark: "#1f4b3f", light: "#fffdf8" } }).then(setQr); }, [id]);

  if (g === undefined || !cfg) return <div className="inv-page"><div className="inv-bg" style={{ backgroundImage: "url(photos/fond.jpg)" }} /><div className="inv center" style={{ paddingTop: 120 }}><Monogram /></div></div>;
  if (!g || g.statut !== "confirme") {
    return <div className="inv-page"><div className="inv-bg" style={{ backgroundImage: "url(photos/fond.jpg)" }} /><div className="inv center" style={{ paddingTop: 100 }}><Monogram /><h2>Invitation non disponible</h2>
      <p className="muted">Cette invitation n'est pas encore confirmée.</p>{g && <Link className="btn" to={`/i/${id}`}>Répondre à l'invitation</Link>}</div></div>;
  }
  const n = g.reponse?.personnes || g.places;
  return (
    <div className="inv-page"><div className="inv-bg" style={{ backgroundImage: "url(photos/fond.jpg)" }} />
      <div className="inv">
        <InvCard cfg={cfg} g={g} over="Invitation officielle">
          <p className="msg">Nous avons la joie de vous accueillir {n > 1 ? `(${n} personnes)` : ""} pour célébrer notre union.</p>
          {g.tableNom && <div className="tbl-badge"><small>Votre table</small><b>{g.tableNom}</b></div>}
          {qr && <img className="qr" src={qr} alt="Code d'accès" />}
          <div className="small muted">Présentez ce code à l'accueil · Valable pour {n} personne(s)</div>
        </InvCard>
        <div className="inv-sec">
          <h2>Le programme</h2>
          <div className="sub">Les cérémonies auxquelles vous êtes convié(e)</div>
          <Program cfg={cfg} ids={g.ceremonies || []} />
        </div>
        <div className="center mt noprint">
          <button className="btn gold" onClick={() => print()}>Enregistrer / imprimer</button>
          <div className="mt"><Link className="small foot-note" to={`/i/${id}`}>Voir ou modifier ma réponse</Link></div>
        </div>
      </div>
    </div>
  );
}
