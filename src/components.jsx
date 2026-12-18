import { useEffect, useState } from "react";

export function Monogram({ size = 86, className = "mono" }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" aria-label="J & C">
      <circle cx="60" cy="60" r="57" fill="#1f4b3f" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="#d9bd7f" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#d9bd7f" strokeWidth=".6" opacity=".6" />
      <text x="40" y="74" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="44" fontWeight="600" fill="#fff">J</text>
      <text x="60" y="70" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="22" fontStyle="italic" fill="#d9bd7f">&amp;</text>
      <text x="81" y="74" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="44" fontWeight="600" fill="#fff">C</text>
      <path d="M44 92 Q60 99 76 92" fill="none" stroke="#d9bd7f" strokeWidth="1.2" />
      <circle cx="60" cy="96" r="1.8" fill="#d9bd7f" />
    </svg>
  );
}

export function Ornament({ className = "orn" }) {
  return (
    <svg className={className} viewBox="0 0 200 30" aria-hidden="true">
      <g fill="none" stroke="#b8924a" strokeWidth="1">
        <path d="M4 15 H72" /><path d="M128 15 H196" />
        <path d="M72 15 C82 3, 92 3, 100 15 C108 27, 118 27, 128 15" />
        <path d="M72 15 C82 27, 92 27, 100 15 C108 3, 118 3, 128 15" />
      </g>
      <circle cx="100" cy="15" r="3" fill="#b8924a" />
      <circle cx="4" cy="15" r="1.6" fill="#b8924a" /><circle cx="196" cy="15" r="1.6" fill="#b8924a" />
    </svg>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="top" style={{ marginBottom: 6 }}><h2>{title}</h2><button className="icon-btn" onClick={onClose}>✕</button></div>
        {children}
      </div>
    </div>
  );
}

let toastSet = null;
export function toast(msg) { toastSet?.(msg); }
export function Toaster() {
  const [m, setM] = useState(null);
  useEffect(() => { toastSet = (x) => { setM(x); setTimeout(() => setM(null), 2400); }; return () => (toastSet = null); }, []);
  return m ? <div className="toast">{m}</div> : null;
}

export function Loading() { return <div className="empty">Chargement…</div>; }

export function Field({ label, children }) { return <label className="f"><span>{label}</span>{children}</label>; }

export const initials = (n) => String(n || "?").replace(/^(Papa|Maman|M\.|Mme|Pasteur|Parrain|Famille|Oncle|Tante)\s+/i, "").split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
