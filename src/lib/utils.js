import { useDoc, setItem } from "./data";
import { DEFAULT_CONFIG } from "./seed";

export function useConfig() {
  const d = useDoc("config", "general");
  if (d === undefined) return undefined;
  const c = { ...DEFAULT_CONFIG, ...(d || {}) };
  c.ceremonies = { ...DEFAULT_CONFIG.ceremonies, ...(d?.ceremonies || {}) };
  return c;
}
export const saveConfig = (data) => setItem("config", "general", data);

export const usd = (n) => `${Number(n || 0).toLocaleString("fr-FR")} $`;

export function fmtDate(iso, opts = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString("fr-FR", opts);
}

// 0812345678 → 243812345678 ; +243 81… → 24381…
export function waNumber(tel) {
  let t = String(tel || "").replace(/[^\d+]/g, "");
  if (t.startsWith("+")) t = t.slice(1);
  else if (t.startsWith("00")) t = t.slice(2);
  else if (t.startsWith("0")) t = "243" + t.slice(1);
  else if (t.length === 9) t = "243" + t;
  return t;
}

export function fill(tpl, vars) {
  return String(tpl || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

export function openWhatsApp(tel, text) {
  const n = waNumber(tel);
  const url = `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank");
}

export const STATUTS = {
  a_envoyer: { label: "À envoyer", cls: "s-gray" },
  envoye: { label: "Envoyé", cls: "s-blue" },
  confirme: { label: "Confirmé", cls: "s-green" },
  decline: { label: "Décliné", cls: "s-red" },
};

export function stats(invites, cadeaux = []) {
  const inv = (invites || []).filter((i) => i.type !== "fairepart");
  const fp = (invites || []).filter((i) => i.type === "fairepart");
  const by = (s) => inv.filter((i) => i.statut === s);
  const conf = by("confirme");
  const placesConf = conf.reduce((a, i) => a + Number(i.reponse?.personnes ?? i.places ?? 1), 0);
  const placesTot = inv.reduce((a, i) => a + Number(i.places || 1), 0);
  const boissons = {};
  conf.forEach((i) => (i.reponse?.boissons || []).forEach((b) => (boissons[b] = (boissons[b] || 0) + Number(i.reponse?.personnes || 1))));
  const all = invites || [];
  const promis = all.reduce((a, i) => a + Number(i.reponse?.montant || 0), 0);
  const recu = all.filter((i) => i.contributionRecue).reduce((a, i) => a + Number(i.reponse?.montant || 0), 0);
  const giftCount = {};
  all.forEach((i) => (i.reponse?.cadeaux || []).forEach((g) => (giftCount[g] = (giftCount[g] || 0) + 1)));
  return {
    total: inv.length, placesTot, fairepart: fp.length,
    aEnvoyer: by("a_envoyer").length, envoye: by("envoye").length, confirme: conf.length, decline: by("decline").length,
    placesConf, boissons, promis, recu, giftCount,
    donateurs: all.filter((i) => Number(i.reponse?.montant) > 0).length,
    sansTable: conf.filter((i) => !i.tableId).length,
    nbCadeaux: (cadeaux || []).length,
  };
}

export function downloadCSV(name, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = name; a.click();
}
