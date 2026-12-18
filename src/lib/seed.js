// Valeurs par défaut + données de démonstration

export const CEREMONIES = [
  { id: "dot", nom: "Dot (mariage coutumier)", court: "Dot" },
  { id: "civil", nom: "Mariage civil", court: "Civil" },
  { id: "benediction", nom: "Bénédiction nuptiale", court: "Bénédiction" },
  { id: "reception", nom: "Soirée de réception", court: "Soirée" },
];

export const CATEGORIES = ["Famille Jérémie", "Famille Cynthia", "Amis", "Église", "Collègues", "Parrains & marraines", "Autres"];

export const DEFAULT_CONFIG = {
  couple: "Jérémie & Cynthia",
  ville: "Kinshasa",
  ceremonies: {
    dot: { date: "2027-07-17", heure: "11:00", lieu: "Résidence de la famille Zelo" },
    civil: { date: "2027-07-23", heure: "09:00", lieu: "Maison communale" },
    benediction: { date: "2027-07-23", heure: "14:00", lieu: "À préciser" },
    reception: { date: "2027-07-24", heure: "19:00", lieu: "Salle à préciser" },
  },
  dateLimite: "2027-06-15",
  messageAccueil:
    "C'est avec une immense joie que nous vous annonçons notre mariage. Votre présence à nos côtés serait pour nous un très beau cadeau.",
  messageAccueilFairepart:
    "C'est avec une immense joie que nous vous annonçons notre mariage. Même à distance, nous vous portons dans nos cœurs et serions heureux de vous savoir associé(e) par la pensée et la prière à ce moment unique de notre vie.",
  messageCadeau:
    "Après le mariage, nous serons installés à Lubumbashi. Transporter des cadeaux depuis Kinshasa nous coûterait très cher en frais de voyage. Si vous souhaitez nous offrir un cadeau, nous vous serions reconnaissants d'en donner l'équivalent en argent : nous l'achèterons sur place à Lubumbashi. Vous pouvez choisir un cadeau dans la liste ci-dessous ou indiquer un montant libre.",
  messageSoutien:
    "Votre présence dans nos vies est déjà un immense cadeau. Pour la réussite de notre mariage et de son organisation, nous nous permettons, avec humilité et respect, de solliciter votre soutien. Si vous le souhaitez et selon vos possibilités, vous pouvez nous accompagner par une contribution de votre choix. Chaque geste, quel qu'il soit, nous touchera profondément. Que Dieu vous bénisse !",
  boissons: ["Bière", "Sucré (soda)", "Jus naturel", "Eau", "Vin rouge", "Vin blanc", "Champagne", "Whisky"],
  paiements: [
    { nom: "M-Pesa", numero: "", titulaire: "Jérémie Luvete" },
    { nom: "Airtel Money", numero: "", titulaire: "Jérémie Luvete" },
    { nom: "Orange Money", numero: "", titulaire: "" },
  ],
  messageWhatsapp:
    "Bonjour {nom} 🤍\n\nJérémie & Cynthia ont la joie de vous annoncer leur mariage à Kinshasa en juillet 2027.\n\nVoici votre invitation personnelle. Merci de l'ouvrir pour confirmer votre présence avant le {limite} :\n{lien}",
  messageFairepart:
    "Bonjour {nom} 🤍\n\nJérémie & Cynthia ont la joie de vous annoncer leur mariage à Kinshasa en juillet 2027.\n\nVoici notre faire-part :\n{lien}",
  messageCarte:
    "Bonjour {nom} 🤍\n\nMerci d'avoir confirmé votre présence ! Voici votre invitation officielle avec votre table. Présentez-la à l'entrée :\n{lien}",
};

export const DEFAULT_GIFTS = [
  { nom: "Salon (fauteuils)", prix: 900, quantite: 1, icone: "🛋️" },
  { nom: "Téléviseur écran plat", prix: 450, quantite: 1, icone: "📺" },
  { nom: "Réfrigérateur", prix: 600, quantite: 1, icone: "🧊" },
  { nom: "Cuisinière à gaz", prix: 350, quantite: 1, icone: "🔥" },
  { nom: "Lit + matelas", prix: 500, quantite: 1, icone: "🛏️" },
  { nom: "Table à manger + chaises", prix: 400, quantite: 1, icone: "🍽️" },
  { nom: "Machine à laver", prix: 450, quantite: 1, icone: "🫧" },
  { nom: "Service de vaisselle", prix: 120, quantite: 3, icone: "🍲" },
  { nom: "Batterie de cuisine", prix: 150, quantite: 2, icone: "🥘" },
  { nom: "Groupe électrogène / onduleur", prix: 700, quantite: 1, icone: "⚡" },
  { nom: "Linge de maison (draps, serviettes)", prix: 100, quantite: 4, icone: "🧺" },
  { nom: "Ventilateurs", prix: 80, quantite: 3, icone: "🌀" },
];

export const DEFAULT_TASKS = [
  ["dot", "Remettre la liste de la dot à la famille", "Famille"],
  ["dot", "Rassembler les biens de la dot", "Achats"],
  ["dot", "Réunir la somme de la dot", "Finances"],
  ["dot", "Fixer la date avec la famille Zelo", "Famille"],
  ["dot", "Transport et logistique du jour de la dot", "Logistique"],
  ["civil", "Déposer le dossier à la maison communale", "Administratif"],
  ["civil", "Publication des bans", "Administratif"],
  ["civil", "Choisir les témoins", "Administratif"],
  ["benediction", "Réserver l'église et fixer l'heure", "Lieu"],
  ["benediction", "Préparation au mariage (cours)", "Église"],
  ["benediction", "Chorale et officiant confirmés", "Église"],
  ["benediction", "Tenues des mariés", "Tenues"],
  ["benediction", "Alliances", "Achats"],
  ["reception", "Réserver la salle de réception", "Lieu"],
  ["reception", "Signer avec le traiteur", "Traiteur"],
  ["reception", "Commander les boissons", "Traiteur"],
  ["reception", "Décoration de la salle", "Décoration"],
  ["reception", "DJ / orchestre et sonorisation", "Animation"],
  ["reception", "Photographe et vidéaste", "Médias"],
  ["reception", "Maître de cérémonie", "Animation"],
  ["reception", "Gâteau de mariage", "Traiteur"],
  ["reception", "Sécurité et protocole", "Logistique"],
  ["general", "Constituer la liste des invités", "Invités"],
  ["general", "Envoyer les pré-invitations WhatsApp", "Invités"],
  ["general", "Placer les invités par table", "Invités"],
  ["general", "Envoyer les invitations finales", "Invités"],
  ["general", "Billets d'avion Lubumbashi ↔ Kinshasa", "Voyage"],
  ["general", "Hébergement à Kinshasa", "Voyage"],
];

export function demoSeed() {
  const now = Date.now();
  const id = (() => { let n = 0; return (p) => `${p}${(++n).toString(36)}demo${Math.random().toString(36).slice(2, 10)}`; })();
  const tables = {};
  ["Table d'honneur", "Famille Jérémie", "Famille Cynthia", "Amis", "Église", "Collègues"].forEach((nom, i) => {
    tables[id("t")] = { nom, capacite: i === 0 ? 8 : 10, ordre: i, cree_le: now };
  });
  const tIds = Object.keys(tables);
  const gifts = {};
  DEFAULT_GIFTS.forEach((g, i) => (gifts[id("g")] = { ...g, ordre: i, cree_le: now }));
  const gIds = Object.keys(gifts);
  const people = [
    ["Papa Claude Zelo", "Famille Cynthia", 2, "confirme", 0, "0812345601"],
    ["Maman Thérèse Luvete", "Famille Jérémie", 1, "confirme", 0, "0997654321"],
    ["Pasteur Daniel Mbuyi", "Église", 2, "confirme", 4, "0823456789"],
    ["Patrick Kasongo", "Amis", 2, "confirme", 3, "0974561230"],
    ["Rachel Ilunga", "Amis", 1, "envoye", null, "0851234567"],
    ["Famille Mutombo", "Famille Jérémie", 4, "confirme", 1, "0815558899"],
    ["Sarah Kabila Tshibangu", "Famille Cynthia", 2, "decline", null, "0899871234"],
    ["Joël Banza", "Collègues", 1, "a_envoyer", null, "0976543210"],
    ["Grâce Mwamba", "Amis", 2, "envoye", null, "0841112233"],
    ["Parrain Jean-Pierre Kalala", "Parrains & marraines", 2, "confirme", 0, "0810001122"],
    ["Esther Ngalula", "Église", 1, "a_envoyer", null, "0998887766"],
    ["M. Gotier", "Collègues", 2, "confirme", 5, "0977001122"],
  ];
  const boiss = ["Bière", "Sucré (soda)", "Vin rouge", "Jus naturel", "Eau", "Champagne"];
  const invites = {};
  people.forEach(([nom, categorie, places, statut, t, tel], i) => {
    const conf = statut === "confirme";
    const g = conf && i % 2 === 0 ? [gIds[i % gIds.length]] : [];
    invites[id("i")] = {
      nom, categorie, telephone: tel, places, type: "invite",
      ceremonies: ["dot", "civil", "benediction", "reception"].filter((c, k) => k !== 0 || i % 3 === 0),
      statut, tableId: t != null ? tIds[t] : null, tableNom: t != null ? tables[tIds[t]].nom : null,
      reponse: conf
        ? { personnes: places, evenements: ["dot", "civil", "benediction", "reception"].filter((c, k) => (k !== 0 || i % 3 === 0) && (k !== 1 || i % 2 === 0)), boissons: [boiss[i % boiss.length], boiss[(i + 2) % boiss.length]], cadeaux: g, montant: g.length ? gifts[g[0]].prix : (i % 3 === 0 ? 100 : 0), moyen: i % 2 ? "M-Pesa" : "Airtel Money", message: i % 2 ? "Que Dieu bénisse votre union !" : "", repondu_le: now - i * 86400000 }
        : statut === "decline" ? { personnes: 0, message: "Désolée, je serai en voyage. Tous mes vœux !", repondu_le: now } : null,
      contributionRecue: conf && i % 4 === 0,
      cree_le: now - i * 1000,
    };
  });
  ["Oncle Pierre Luvete (Lubumbashi)", "Tante Marie Zelo (Bruxelles)", "Collègues de Go Congo", "Famille Kabeya"].forEach((nom, i) => {
    invites[id("f")] = { nom, categorie: i < 2 ? "Famille Jérémie" : "Autres", telephone: "08100000" + (10 + i), places: 1, type: "fairepart", ceremonies: [], statut: i < 2 ? "envoye" : "a_envoyer", tableId: null, reponse: null, cree_le: now };
  });
  const taches = {};
  DEFAULT_TASKS.forEach(([ceremonie, titre, categorie], i) => {
    taches[id("k")] = { ceremonie, titre, categorie, statut: i % 5 === 0 ? "fait" : i % 3 === 0 ? "en_cours" : "a_faire", responsable: i % 4 === 0 ? "Coordonnateur" : "", echeance: i % 3 === 0 ? `2027-0${3 + (i % 4)}-15` : "", budget: [0, 300, 150, 500, 0, 80][i % 6], depense: i % 5 === 0 ? [0, 300, 150, 500, 0, 80][i % 6] : 0, note: "", ordre: i, cree_le: now };
  });
  return { invites, tables, cadeaux: gifts, taches, config: { general: DEFAULT_CONFIG } };
}
