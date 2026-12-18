// Couche de données : Firebase (production) ou stockage local (démo)
import { useEffect, useState } from "react";
import { firebaseConfig, PUBLIC_URL } from "../firebase-config";
import { demoSeed } from "./seed";

export const DEMO = !firebaseConfig.apiKey || import.meta.env.VITE_DEMO === "1";

let fb = null; // { db, auth, fs, fa }
async function firebase() {
  if (fb) return fb;
  const { initializeApp } = await import("firebase/app");
  const fs = await import("firebase/firestore");
  const fa = await import("firebase/auth");
  const app = initializeApp(firebaseConfig);
  fb = { db: fs.getFirestore(app), auth: fa.getAuth(app), fs, fa };
  return fb;
}

export function publicBase() {
  if (PUBLIC_URL) return PUBLIC_URL.replace(/\/$/, "");
  return location.origin + location.pathname.replace(/index\.html$/, "").replace(/\/$/, "");
}
export const inviteLink = (id) => `${publicBase()}/#/i/${id}`;
export const cardLink = (id) => `${publicBase()}/#/carte/${id}`;

/* ───────────── Mode démo (localStorage) ───────────── */
const KEY = "mariage-jc-demo-v1";
const listeners = new Set();
let mem = null;
function load() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(KEY)); } catch { mem = null; }
  if (!mem) {
    mem = demoSeed();
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* stockage indisponible */ }
  }
  return mem;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* stockage indisponible */ }
  listeners.forEach((f) => f());
}
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
export function resetDemo() { mem = demoSeed(); save(); }

/* ───────────── API commune ───────────── */
export function useCollection(name) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    if (DEMO) {
      const f = () => setRows(Object.entries(load()[name] || {}).map(([id, d]) => ({ id, ...d })));
      f(); listeners.add(f); return () => listeners.delete(f);
    }
    let unsub = () => {}; let alive = true;
    firebase().then(({ db, fs }) => {
      if (!alive) return;
      unsub = fs.onSnapshot(fs.collection(db, name), (s) => setRows(s.docs.map((d) => ({ id: d.id, ...d.data() }))), (e) => { console.error(e); setRows([]); });
    });
    return () => { alive = false; unsub(); };
  }, [name]);
  return rows;
}

export function useDoc(name, id) {
  const [row, setRow] = useState(undefined);
  useEffect(() => {
    if (!id) return;
    if (DEMO) {
      const f = () => { const d = (load()[name] || {})[id]; setRow(d ? { id, ...d } : null); };
      f(); listeners.add(f); return () => listeners.delete(f);
    }
    let unsub = () => {}; let alive = true;
    firebase().then(({ db, fs }) => {
      if (!alive) return;
      unsub = fs.onSnapshot(fs.doc(db, name, id), (s) => setRow(s.exists() ? { id: s.id, ...s.data() } : null), () => setRow(null));
    });
    return () => { alive = false; unsub(); };
  }, [name, id]);
  return row;
}

export async function addItem(name, data) {
  data = { ...data, cree_le: Date.now() };
  if (DEMO) { const id = rid(); load(); (mem[name] ||= {})[id] = data; save(); return id; }
  const { db, fs } = await firebase();
  const r = await fs.addDoc(fs.collection(db, name), data); return r.id;
}
export async function setItem(name, id, data) {
  if (DEMO) { load(); (mem[name] ||= {})[id] = { ...(mem[name][id] || {}), ...data }; save(); return; }
  const { db, fs } = await firebase();
  await fs.setDoc(fs.doc(db, name, id), data, { merge: true });
}
export async function updateItem(name, id, data) {
  if (DEMO) { load(); mem[name][id] = { ...mem[name][id], ...data }; save(); return; }
  const { db, fs } = await firebase();
  await fs.updateDoc(fs.doc(db, name, id), data);
}
export async function removeItem(name, id) {
  if (DEMO) { load(); delete mem[name][id]; save(); return; }
  const { db, fs } = await firebase();
  await fs.deleteDoc(fs.doc(db, name, id));
}
export async function batchUpdate(name, ids, data) {
  if (DEMO) { load(); ids.forEach((id) => (mem[name][id] = { ...mem[name][id], ...data })); save(); return; }
  const { db, fs } = await firebase();
  const b = fs.writeBatch(db);
  ids.forEach((id) => b.update(fs.doc(db, name, id), data));
  await b.commit();
}

/* ───────────── Authentification ───────────── */
export function useAuth() {
  const [state, setState] = useState({ loading: !DEMO, user: DEMO ? { email: "demo@mariage.app" } : null });
  useEffect(() => {
    if (DEMO) return;
    let unsub = () => {};
    firebase().then(({ auth, fa }) => { unsub = fa.onAuthStateChanged(auth, (u) => setState({ loading: false, user: u })); });
    return () => unsub();
  }, []);
  return state;
}
export async function login(email, pw) { const { auth, fa } = await firebase(); return fa.signInWithEmailAndPassword(auth, email, pw); }
export async function signup(email, pw) { const { auth, fa } = await firebase(); return fa.createUserWithEmailAndPassword(auth, email, pw); }
export async function resetPassword(email) { const { auth, fa } = await firebase(); return fa.sendPasswordResetEmail(auth, email); }
export async function logout() { if (DEMO) return; const { auth, fa } = await firebase(); return fa.signOut(auth); }
