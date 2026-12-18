import { HashRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { useState } from "react";
import { useAuth, useDoc, DEMO, login, signup, logout, resetPassword } from "./lib/data";
import { Monogram, Toaster, Loading } from "./components";
import { OWNER_HASHES } from "./firebase-config";
import { useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import Guests from "./pages/Guests";
import Tables from "./pages/Tables";
import Gifts from "./pages/Gifts";
import Prep from "./pages/Prep";
import Settings from "./pages/Settings";
import PublicInvite from "./pages/PublicInvite";
import FinalCard from "./pages/FinalCard";

const NAV = [
  ["/", "◈", "Accueil"],
  ["/invites", "♡", "Invités"],
  ["/tables", "◎", "Tables"],
  ["/preparatifs", "✓", "Préparatifs"],
  ["/cadeaux", "❖", "Cadeaux"],
  ["/reglages", "⚙", "Réglages"],
];

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/i/:id" element={<PublicInvite />} />
        <Route path="/carte/:id" element={<FinalCard />} />
        <Route path="/*" element={<Private />} />
      </Routes>
      <Toaster />
    </HashRouter>
  );
}

function Private() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Login />;
  return <Gate user={user} />;
}

function Gate({ user }) {
  const [owner, setOwner] = useState(null);
  useEffect(() => {
    if (DEMO || !user.email) return setOwner(false);
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(user.email.toLowerCase()))
      .then((b) => setOwner(OWNER_HASHES.includes([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""))))
      .catch(() => setOwner(false));
  }, [user.email]);
  const member = useDoc("membres", DEMO || owner ? "x" : user.email?.toLowerCase());
  if (!DEMO && (owner === null || (!owner && member === undefined))) return <Loading />;
  if (!DEMO && !owner && !member) {
    return (
      <div className="login"><div className="card center">
        <Monogram />
        <h2>Accès en attente</h2>
        <p className="muted">Le compte <b>{user.email}</b> n'a pas encore été ajouté à l'équipe. Demande à Jérémie ou Cynthia de l'ajouter dans Réglages → Équipe.</p>
        <button className="btn ghost" onClick={logout}>Se déconnecter</button>
      </div></div>
    );
  }
  const role = DEMO || owner ? "admin" : member.role || "lecteur";
  return <Shell role={role} user={user} />;
}

function Shell({ role, user }) {
  const can = role === "admin" || role === "editeur";
  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><Monogram size={64} className="" /><div>Jérémie &amp; Cynthia</div><small>Notre mariage</small></div>
        <nav>{NAV.map(([to, i, l]) => <NavLink key={to} to={to} end={to === "/"}><span>{i}</span>{l}</NavLink>)}</nav>
        <div className="foot">{DEMO ? "Mode démo" : user.email}</div>
      </aside>
      <main className="main">
        {DEMO && <div className="demo-banner">Mode démo : données d'exemple enregistrées sur cet appareil uniquement.</div>}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/invites" element={<Guests can={can} />} />
          <Route path="/tables" element={<Tables can={can} />} />
          <Route path="/preparatifs" element={<Prep can={can} />} />
          <Route path="/cadeaux" element={<Gifts can={can} />} />
          <Route path="/reglages" element={<Settings role={role} user={user} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <nav className="bottom-nav">{NAV.map(([to, i, l]) => <NavLink key={to} to={to} end={to === "/"}><span className="i">{i}</span>{l}</NavLink>)}</nav>
    </div>
  );
}

function Login() {
  const [mode, setMode] = useState("in");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try { mode === "in" ? await login(email.trim(), pw) : await signup(email.trim(), pw); }
    catch (x) { setErr(msg(x.code)); }
    setBusy(false);
  };
  const reset = async () => {
    if (!email) return setErr("Saisis d'abord ton adresse e-mail.");
    try { await resetPassword(email.trim()); setErr("E-mail de réinitialisation envoyé."); } catch (x) { setErr(msg(x.code)); }
  };
  return (
    <div className="login">
      <form className="card" onSubmit={go}>
        <Monogram />
        <h1 className="center" style={{ color: "var(--green)" }}>Jérémie &amp; Cynthia</h1>
        <p className="center muted small" style={{ marginTop: 2, letterSpacing: 2, textTransform: "uppercase" }}>Organisation du mariage</p>
        <div className="mt" />
        <label className="f"><span>Adresse e-mail</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
        <label className="f"><span>Mot de passe</span><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} /></label>
        {err && <p className="small" style={{ color: "var(--rose)" }}>{err}</p>}
        <button className="btn" style={{ width: "100%" }} disabled={busy}>{mode === "in" ? "Se connecter" : "Créer mon compte"}</button>
        <div className="row mt small" style={{ justifyContent: "space-between" }}>
          <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "in" ? "up" : "in"); }}>{mode === "in" ? "Créer un compte" : "J'ai déjà un compte"}</a>
          {mode === "in" && <a href="#" onClick={(e) => { e.preventDefault(); reset(); }} style={{ textAlign: "right" }}>Mot de passe oublié</a>}
        </div>
      </form>
    </div>
  );
}

function msg(code) {
  return ({
    "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
    "auth/wrong-password": "Mot de passe incorrect.",
    "auth/user-not-found": "Aucun compte avec cet e-mail.",
    "auth/email-already-in-use": "Un compte existe déjà avec cet e-mail.",
    "auth/weak-password": "Mot de passe trop court (6 caractères minimum).",
    "auth/network-request-failed": "Pas de connexion Internet.",
  })[code] || "Une erreur est survenue (" + code + ").";
}
