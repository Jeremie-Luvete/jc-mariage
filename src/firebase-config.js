// ─────────────────────────────────────────────────────────────
//  CONFIGURATION FIREBASE
//  Colle ici la configuration de ton projet Firebase
//  (Console Firebase → Paramètres du projet → Vos applications → Web).
//  Tant que apiKey est vide, l'application tourne en MODE DÉMO
//  (données d'exemple enregistrées seulement sur l'appareil).
// ─────────────────────────────────────────────────────────────
export const firebaseConfig = {
  apiKey: "AIzaSyC0q0ebqlyaS11UqkKVWxQFN9ODjMN8Byc",
  authDomain: "mariage-jeremie-cynthia.firebaseapp.com",
  projectId: "mariage-jeremie-cynthia",
  storageBucket: "mariage-jeremie-cynthia.firebasestorage.app",
  messagingSenderId: "423326207154",
  appId: "1:423326207154:web:82ebec1ff30d442b428dab",
};

// Adresse publique de l'application (Firebase Hosting).
// Elle sert à fabriquer les liens d'invitation envoyés par WhatsApp.
// Exemple : "https://mariage-jeremie-cynthia.web.app"
export const PUBLIC_URL = "https://jeremie-luvete.github.io/jc-mariage";

// Empreinte SHA-256 de l'e-mail du propriétaire (accès administrateur automatique).
// L'e-mail lui-même n'apparaît pas dans le code. Il figure dans les règles Firestore publiées.
export const OWNER_HASHES = ["b081cae0c7e64b4892c3fea6426d80c614ac777317b4379f0272ade1319d0de3"];
