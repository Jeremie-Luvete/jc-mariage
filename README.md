# J&C Mariage : application d'organisation du mariage

Application Android (APK) et web, connectée à Firebase, pour organiser le mariage de Jérémie & Cynthia.

## Ce que fait l'application

| Écran | Rôle |
|---|---|
| **Accueil** | Compte à rebours, réponses (confirmés / en attente / déclinés), boissons choisies, cadeaux promis et reçus, avancement des préparatifs, prochaines échéances |
| **Invités** | Deux listes (Invitations et Faire-part), recherche, filtres, ajout un par un ou en liste, export Excel, envoi WhatsApp, changement de statut à la main |
| **Tables** | Création des tables, placement des invités (confirmés ou tous), contrôle de la capacité |
| **Préparatifs** | Tâches par étape (Dot, Civil, Bénédiction, Soirée, Général) : statut, responsable, échéance, budget et dépenses |
| **Cadeaux** | Liste de cadeaux avec leur valeur, contributions promises, case « reçu » |
| **Réglages** | Dates, lieux, textes de l'invitation, boissons, numéros M-Pesa / Airtel Money, messages WhatsApp, équipe |

**Pages publiques** (ouvertes par les invités depuis WhatsApp, sans compte) :
- `#/i/<id>` : pré-invitation. L'invité confirme sa présence, choisit le nombre de personnes et ses boissons, choisit un cadeau en argent ou un montant libre, et laisse un mot aux mariés.
- `#/carte/<id>` : invitation finale avec la table et un QR code à présenter à l'accueil.

Tant que `src/firebase-config.js` est vide, l'application tourne en **mode démo** : les données d'exemple restent sur l'appareil.

---

## 1. Créer le projet Firebase (15 min)

1. Va sur https://console.firebase.google.com et choisis **Ajouter un projet**. Nom proposé : `mariage-jeremie-cynthia`.
2. **Authentication**, puis **Commencer** : active **Adresse e-mail/Mot de passe**.
3. **Firestore Database**, puis **Créer une base de données** : choisis le mode production et la région `eur3` (Europe).
4. **Paramètres du projet** (⚙️), puis **Vos applications** : clique sur l'icône Web `</>` et donne-lui le nom « J&C Mariage ».
   Copie le bloc `firebaseConfig` dans **`src/firebase-config.js`**.
5. Dans `src/firebase-config.js`, mets ton e-mail dans `OWNER_EMAILS`.
   Dans **`firestore.rules`**, remplace aussi `ton.email@gmail.com` par ce même e-mail.

## 2. Mettre l'application en ligne (Firebase Hosting)

Sur ton ordinateur, il te faut Node.js 24 :

```bash
npm install
npm install -g firebase-tools
firebase login
firebase use --add          # choisis ton projet
npm run deploy              # compile, puis envoie le site et les règles de sécurité
```

Firebase te donne une adresse, par exemple `https://mariage-jeremie-cynthia.web.app`.
👉 Mets-la dans `PUBLIC_URL` (fichier `src/firebase-config.js`), puis relance `npm run deploy`.
C'est cette adresse qui sert dans les liens WhatsApp envoyés aux invités.

## 3. Fabriquer l'APK

**Option A : GitHub, sans rien installer**
1. Crée un dépôt GitHub privé et pousse-y le projet.
2. Ouvre l'onglet **Actions**, puis **Compiler l'APK** et **Run workflow**.
3. Au bout d'environ 5 minutes, télécharge l'artefact `JC-Mariage-apk` : il contient `app-debug.apk`.

**Option B : Android Studio**
```bash
npm run apk:sync     # compile et copie dans le projet Android
npm run apk:open     # ouvre Android Studio
```
Ensuite, dans Android Studio : **Build**, puis **Build App Bundle(s) / APK(s)**, puis **Build APK(s)**.

Envoie l'APK par WhatsApp à Cynthia, au coordonnateur, au comité et aux parrains. Sur leur téléphone, ils doivent autoriser l'installation d'« applications inconnues ».

⚠️ Refais `npm run apk:sync` puis une nouvelle compilation à chaque modification du code.
Les données, elles, sont toujours à jour en direct : elles viennent de Firebase.

## 4. Donner l'accès à l'équipe

1. Toi, tu te connectes : touche **Créer un compte** avec l'e-mail que tu as mis dans `OWNER_EMAILS`.
2. Ouvre **Réglages**, puis **Équipe**, et ajoute l'e-mail de chaque personne avec son rôle :
   - **Administrateur** : peut tout faire, y compris les réglages et l'équipe (Cynthia).
   - **Éditeur** : invités, tables, tâches et cadeaux (coordonnateur, comité).
   - **Lecture seule** : consulte sans rien modifier (parrains).
3. Chaque personne installe l'APK et touche **Créer un compte** avec ce même e-mail.

## 5. Déroulement conseillé

1. **Réglages** : vérifie les dates, les lieux, les numéros M-Pesa / Airtel et les textes.
2. **Cadeaux** : ajuste la liste et les prix.
3. **Invités**, puis **+ Liste** : colle tes listes (une ligne par personne : `Nom ; téléphone ; places`).
4. Ouvre chaque invité et touche **Envoyer la pré-invitation sur WhatsApp**. Le message est déjà rempli, il ne reste qu'à l'envoyer. Le statut passe à « Envoyé ».
5. Les réponses arrivent en direct (statut « Confirmé », boissons, cadeaux).
6. **Tables** : coche les invités, puis touche la table où les installer.
7. Sur chaque invité confirmé et placé, touche **Envoyer l'invitation finale**. L'invité reçoit sa carte avec sa table et son QR code.

## Structure

```
src/firebase-config.js   ← configuration Firebase + adresse publique + e-mail propriétaire
src/lib/data.js          ← accès aux données (Firebase ou démo)
src/lib/seed.js          ← valeurs par défaut (cérémonies, cadeaux, tâches types)
src/pages/               ← écrans
firestore.rules          ← sécurité : un invité ne peut modifier que SA réponse
android/                 ← projet Android (Capacitor), icône J&C incluse
.github/workflows/apk.yml← compilation automatique de l'APK
```
