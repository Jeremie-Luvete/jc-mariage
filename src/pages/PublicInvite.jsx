import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDoc, useCollection, updateItem } from "../lib/data";
import { useConfig, usd, fmtDate } from "../lib/utils";
import { CEREMONIES } from "../lib/seed";
import { Ornament, Monogram } from "../components";

export function Program({ cfg, ids }) {
  return CEREMONIES.filter((c) => ids.includes(c.id) && cfg.ceremonies[c.id]).map((c) => {
    const e = cfg.ceremonies[c.id]; const d = new Date((e.date || "2027-01-01") + "T12:00:00");
    return (
      <div className="ev" key={c.id}>
        <div className="d"><b>{d.getDate()}</b><span>{d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</span></div>
        <div><div className="n">{c.nom}</div><div className="small muted">{fmtDate(e.date, { weekday: "long" })}{e.heure && ` · ${e.heure.replace(":", "h")}`}</div><div className="small">{e.lieu}</div></div>
      </div>
    );
  });
}

export function InvCard({ cfg, g, over, children }) {
  const [a, b] = String(cfg.couple).split("&").map((x) => x.trim());
  return (
    <div className="inv-card">
      <div className="arch"><img src="./photos/couple.jpg" alt={cfg.couple} /></div>
      <div className="over">{over}</div>
      <Ornament className="orn" />
      <div className="names">{a}<em>&amp;</em>{b}</div>
      <Ornament className="orn" />
      {g && <><div className="dear">Cher(e)</div><div className="guest">{g.nom}</div></>}
      {children}
    </div>
  );
}

export function Story({ cfg }) {
  const [a, b] = String(cfg.couple).split("&").map((x) => x.trim());
  return (
    <div className="inv-sec">
      <h2>Les mariés</h2>
      <div className="sub">Deux cœurs, une seule histoire</div>
      <div className="duo">
        <figure><img src="./photos/jeremie.jpg" alt={a} /><figcaption>{a}</figcaption></figure>
        <span className="amp">&amp;</span>
        <figure><img src="./photos/cynthia.jpg" alt={b} /><figcaption>{b}</figcaption></figure>
      </div>
      <h2 className="mt">Notre histoire</h2>
      <div className="sub">Quelques souvenirs</div>
      <div className="polas">
        <figure className="pola l"><img src="./photos/souvenir.jpg" alt="Un beau souvenir" /><figcaption>Un beau souvenir</figcaption></figure>
        <figure className="pola r"><img src="./photos/oui.jpg" alt="La bague de fiançailles" /><figcaption>Elle a dit oui 💍</figcaption></figure>
      </div>
    </div>
  );
}

export default function PublicInvite() {
  const { id } = useParams();
  const g = useDoc("invites", id);
  const cfg = useConfig();
  const cadeaux = useCollection("cadeaux");
  const [editing, setEditing] = useState(false);

  useEffect(() => { document.title = "Invitation · Jérémie & Cynthia"; }, []);
  if (g === undefined || !cfg) return <div className="inv-page"><div className="inv-bg" style={{ backgroundImage: "url(photos/fond.jpg)" }} /><div className="inv center" style={{ paddingTop: 120 }}><Monogram /><p className="muted">Ouverture de votre invitation…</p></div></div>;
  if (!g) return <div className="inv-page"><div className="inv-bg" style={{ backgroundImage: "url(photos/fond.jpg)" }} /><div className="inv center" style={{ paddingTop: 100 }}><Monogram /><h2>Invitation introuvable</h2><p className="muted">Ce lien n'est pas valide. Merci de contacter les mariés.</p></div></div>;

  const isInv = (g.type || "invite") === "invite";
  const answered = !!g.reponse && !editing;
  const ids = isInv ? g.ceremonies || [] : CEREMONIES.map((c) => c.id);

  return (
    <div className="inv-page"><div className="inv-bg" style={{ backgroundImage: "url(photos/fond.jpg)" }} />
      <div className="inv">
        <InvCard cfg={cfg} g={g} over={isInv ? "Invitation au mariage" : "Faire-part de mariage"}>
          <p className="msg">{isInv ? cfg.messageAccueil : cfg.messageAccueilFairepart}</p>
          <div className="small" style={{ letterSpacing: 2, textTransform: "uppercase", color: "var(--gold)", fontWeight: 600 }}>{cfg.ville} · {new Date((cfg.ceremonies.dot?.date || "2027-07-17") + "T12:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</div>
        </InvCard>

        <div className="inv-sec">
          <h2>Le programme</h2>
          <div className="sub">{isInv ? "Les cérémonies auxquelles vous êtes convié(e)" : "Les grandes étapes de notre union"}</div>
          <Program cfg={cfg} ids={ids} />
        </div>

        <Story cfg={cfg} />

        {answered ? <Thanks g={g} cfg={cfg} cadeaux={cadeaux || []} isInv={isInv} onEdit={() => setEditing(true)} />
          : <RsvpForm key={g.id} g={g} cfg={cfg} cadeaux={cadeaux || []} isInv={isInv} onDone={() => { setEditing(false); scrollTo({ top: 0, behavior: "smooth" }); }} />}

        <p className="center small mt foot-note">Avec toute notre affection · {cfg.couple}</p>
      </div>
    </div>
  );
}

function RsvpForm({ g, cfg, cadeaux, isInv, onDone }) {
  const r = g.reponse || {};
  const [presence, setPresence] = useState(g.statut === "decline" ? "non" : g.reponse ? "oui" : isInv ? null : "oui");
  const [personnes, setPersonnes] = useState(r.personnes || g.places || 1);
  const [boissons, setBoissons] = useState(r.boissons || []);
  const [chosen, setChosen] = useState(r.cadeaux || []);
  const invited = CEREMONIES.filter((c) => (g.ceremonies || []).includes(c.id));
  const [evts, setEvts] = useState(r.evenements || []);
  const toggleE = (id) => setEvts(evts.includes(id) ? evts.filter((x) => x !== id) : [...evts, id]);
  const giftSum = cadeaux.filter((c) => chosen.includes(c.id)).reduce((a, c) => a + Number(c.prix || 0), 0);
  const [libre, setLibre] = useState(r.libre || "");
  const [moyen, setMoyen] = useState(r.moyen || cfg.paiements[0]?.nom || "");
  const [message, setMessage] = useState(r.message || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const total = (isInv ? giftSum : 0) + Number(libre || 0);
  const pay = cfg.paiements.find((p) => p.nom === moyen);

  const toggleB = (b) => setBoissons(boissons.includes(b) ? boissons.filter((x) => x !== b) : boissons.length >= 2 ? [boissons[1], b] : [...boissons, b]);
  const toggleG = (id) => setChosen(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);

  const submit = async () => {
    if (isInv && !presence) return setErr("Merci d'indiquer si vous serez présent(e).");
    if (isInv && presence === "oui" && invited.length > 0 && evts.length === 0) return setErr("Merci de cocher au moins un événement auquel vous serez présent(e).");
    setErr(""); setBusy(true);
    const no = presence === "non";
    const reponse = { personnes: no ? 0 : Number(personnes), boissons: no ? [] : boissons, evenements: no ? [] : evts.filter((e) => invited.some((c) => c.id === e)), cadeaux: isInv ? chosen : [], montant: total, libre: Number(libre || 0), moyen: total > 0 ? moyen : "", message: message.slice(0, 500), repondu_le: Date.now() };
    try {
      await updateItem("invites", g.id, isInv ? { reponse, statut: no ? "decline" : "confirme" } : { reponse });
      onDone();
    } catch (e) { console.error(e); setErr("Impossible d'enregistrer. Vérifiez votre connexion et réessayez."); }
    setBusy(false);
  };

  const sorted = [...cadeaux].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  return (
    <>
      {isInv && (
        <div className="inv-sec">
          <h2>Votre réponse</h2>
          <div className="sub">Merci de répondre avant le {fmtDate(cfg.dateLimite, { day: "numeric", month: "long", year: "numeric" })}</div>
          <div className="choice">
            <button className={presence === "oui" ? "on" : ""} onClick={() => setPresence("oui")}>Je serai présent(e)</button>
            <button className={presence === "non" ? "on" : ""} onClick={() => setPresence("non")}>Je ne pourrai pas venir</button>
          </div>
          {presence === "oui" && (
            <>
              {invited.length > 0 && (
                <div className="f mt"><span className="lbl">À quels événements serez-vous présent(e) ?</span>
                  <div className="evts">{invited.map((c) => {
                    const e = cfg.ceremonies[c.id] || {}; const on = evts.includes(c.id);
                    return (
                      <button key={c.id} className={`evt ${on ? "on" : ""}`} onClick={() => toggleE(c.id)} aria-pressed={on}>
                        <span className={`ck ${on ? "on" : ""}`} aria-hidden="true">✓</span>
                        <span style={{ flex: 1 }}><b>{c.nom}</b><div className="small">{fmtDate(e.date, { weekday: "long", day: "numeric", month: "long" })}{e.heure && ` · ${e.heure.replace(":", "h")}`}</div></span>
                        <span className="tag">{on ? "Présent(e)" : "Toucher pour cocher"}</span>
                      </button>
                    );
                  })}</div>
                </div>
              )}
              <label className="f mt"><span>Nombre de personnes (maximum {g.places})</span>
                <div className="opts">{Array.from({ length: Math.max(1, g.places || 1) }, (_, i) => i + 1).map((n) => <button key={n} className={personnes === n ? "on" : ""} onClick={() => setPersonnes(n)}>{n}</button>)}</div>
              </label>
              <label className="f"><span>Vos boissons préférées (2 au maximum)</span>
                <div className="opts">{cfg.boissons.map((b) => <button key={b} className={boissons.includes(b) ? "on" : ""} onClick={() => toggleB(b)}>{b}</button>)}</div>
              </label>
            </>
          )}
        </div>
      )}

      {!isInv && (
        <div className="inv-sec">
          <h2>Soutenir notre mariage</h2>
          <div className="sub">Facultatif</div>
          <p className="small" style={{ color: "#5b5246", textAlign: "center", marginTop: 0 }}>{cfg.messageSoutien}</p>
          <label className="f mt"><span>Montant de votre soutien (en dollars)</span><input type="number" min="0" inputMode="numeric" value={libre} onChange={(e) => setLibre(e.target.value)} placeholder="0" /></label>
          {Number(libre) > 0 && (
            <>
              <label className="f"><span>Comment souhaitez-vous l'envoyer ?</span>
                <div className="opts">{[...cfg.paiements.map((p) => p.nom).filter(Boolean), "En main propre"].map((m) => <button key={m} className={moyen === m ? "on" : ""} onClick={() => setMoyen(m)}>{m}</button>)}</div>
              </label>
              {pay?.numero && <div className="pay">Envoyez à <b>{pay.numero}</b>{pay.titulaire && <> · au nom de <b>{pay.titulaire}</b></>}<br /><span className="small muted">Indiquez votre nom dans le message du transfert. Vous pouvez envoyer quand vous le souhaitez.</span></div>}
            </>
          )}
        </div>
      )}

      {isInv && <div className="inv-sec">
        <h2>Un cadeau pour notre foyer</h2>
        <div className="sub">Facultatif</div>
        <p className="small" style={{ color: "#5b5246", textAlign: "center", marginTop: 0 }}>{cfg.messageCadeau}</p>
        {sorted.map((c) => (
          <button key={c.id} className={`gift ${chosen.includes(c.id) ? "on" : ""}`} onClick={() => toggleG(c.id)}>
            <span className={`ck ${chosen.includes(c.id) ? "on" : ""}`} aria-hidden="true">✓</span>
            <span className="e">{c.icone || "🎁"}</span>
            <span style={{ flex: 1 }}>{c.nom}<div className="small muted">{chosen.includes(c.id) ? "✓ Choisi" : "Toucher pour choisir"}</div></span>
            <span className="p">{usd(c.prix)}</span>
          </button>
        ))}
        <label className="f mt"><span>{chosen.length ? "Ajouter un montant libre (facultatif)" : "Ou un montant libre"} — en dollars</span><input type="number" min="0" inputMode="numeric" value={libre} onChange={(e) => setLibre(e.target.value)} placeholder="0" /></label>
        {total > 0 && (
          <>
            <div className="total"><span>Votre contribution</span><b>{usd(total)}</b></div>
            <label className="f"><span>Comment souhaitez-vous l'envoyer ?</span>
              <div className="opts">{[...cfg.paiements.map((p) => p.nom).filter(Boolean), "En main propre"].map((m) => <button key={m} className={moyen === m ? "on" : ""} onClick={() => setMoyen(m)}>{m}</button>)}</div>
            </label>
            {pay?.numero && <div className="pay">Envoyez à <b>{pay.numero}</b>{pay.titulaire && <> · au nom de <b>{pay.titulaire}</b></>}<br /><span className="small muted">Indiquez votre nom dans le message du transfert. Vous pouvez envoyer quand vous le souhaitez.</span></div>}
          </>
        )}
      </div>}

      <div className="inv-sec">
        <h2>Un mot pour les mariés</h2>
        <div className="sub">Facultatif</div>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Vos vœux, une bénédiction…" maxLength={500} />
        {err && <p className="small" style={{ color: "var(--rose)" }}>{err}</p>}
        <button className="btn" style={{ width: "100%", marginTop: 12, padding: 14 }} disabled={busy} onClick={submit}>{busy ? "Envoi…" : isInv ? "Envoyer ma réponse" : "Envoyer"}</button>
      </div>
    </>
  );
}

function Thanks({ g, cfg, cadeaux, isInv, onEdit }) {
  const r = g.reponse; const no = g.statut === "decline";
  const names = cadeaux.filter((c) => (r.cadeaux || []).includes(c.id)).map((c) => c.nom);
  const pay = cfg.paiements.find((p) => p.nom === r.moyen);
  return (
    <div className="inv-sec center">
      <Ornament className="orn" />
      <div className="thanks mt">{no ? "Merci de nous avoir prévenus" : "Merci, c'est noté !"}</div>
      <p className="small" style={{ color: "#5b5246" }}>
        {isInv && (no ? "Vous nous manquerez. Merci pour vos pensées." : `Nous vous attendons avec joie : ${r.personnes} personne(s).`)}
        {r.evenements?.length > 0 && <><br />Événements : {CEREMONIES.filter((c) => r.evenements.includes(c.id)).map((c) => c.court).join(" · ")}</>}
        {r.boissons?.length > 0 && <><br />Boissons : {r.boissons.join(", ")}</>}
        {!isInv && "Merci du fond du cœur pour votre soutien et vos pensées."}
      </p>
      {Number(r.montant) > 0 && (
        <div className="pay" style={{ textAlign: "left" }}>
          <b>{isInv ? "Votre contribution" : "Votre soutien"} : {usd(r.montant)}</b>{names.length > 0 && <> ({names.join(", ")})</>}
          {pay?.numero ? <><br />À envoyer par {pay.nom} au <b>{pay.numero}</b>{pay.titulaire && ` (${pay.titulaire})`}.</> : r.moyen && <><br />Moyen choisi : {r.moyen}</>}
          {g.contributionRecue && <><br /><span style={{ color: "var(--ok)" }}>✓ Bien reçue, merci infiniment !</span></>}
        </div>
      )}
      {isInv && !no && g.tableId && <Link className="btn gold mt" to={`/carte/${g.id}`}>💌 Voir mon invitation et ma table</Link>}
      {isInv && !no && !g.tableId && <p className="small muted mt">Votre invitation officielle, avec votre numéro de table, vous sera envoyée prochainement.</p>}
      <div className="mt"><button className="btn ghost sm" onClick={onEdit}>Modifier ma réponse</button></div>
    </div>
  );
}
