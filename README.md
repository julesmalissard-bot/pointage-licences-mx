# 🏍️ Pointage Licences MX

Application web mobile (PWA) pour pointer les entrées d'une journée de motocross : on **photographie la licence FFM**, l'appli lit le nom, le numéro de licence et le club, on choisit le tarif, et on exporte le bilan de caisse en **Excel** en fin de journée.

Pensée pour un usage **au bord du circuit, sans réseau** : une fois chargée, tout fonctionne hors-ligne.

## ✨ Fonctionnalités

- **Scan de la licence FFM par photo** : lecture automatique du nom/prénom, du n° de licence et du club.
- **Recadrage automatique** de la carte (détection du contour + correction de perspective), sans aucune manipulation manuelle. Si la lecture est mauvaise, on reprend simplement la photo.
- **Saisie manuelle** possible à tout moment (bouton « Pas de photo / saisir à la main »).
- **Trois tarifs configurables** : journée complète, matinée ou -16 ans, club local (gratuit par défaut).
- **Numéros de ticket** attribués automatiquement aux **entrées payantes uniquement**, en s'incrémentant à partir d'un numéro de départ à renseigner en début de journée.
- **Liste du jour** avec compteur de personnes et total encaissé en direct.
- **Export Excel** (`pointage-motocross-AAAA-MM-JJ.xlsx`) avec deux onglets :
  - **Bilan** : nombre et total par tarif, total général, tickets utilisés (plage de numéros) ;
  - **Détail** : une ligne par entrée (n°, ticket, nom, licence, club, tarif, heure).
- **Fonctionne hors-ligne** (service worker) et **installable** sur l'écran d'accueil du téléphone.
- **Données stockées uniquement sur l'appareil** (`localStorage`) : rien n'est envoyé à un serveur.

## 🚀 Utilisation

1. Ouvrir l'appli et aller dans **⚙️ Réglages** : nom du club, tarifs, et **numéro de ticket de départ**.
2. Appuyer sur **📷 Scanner la carte** et photographier la licence (fond uni, bien éclairé, carte entière dans le cadre).
3. Vérifier les champs remplis, corriger si besoin.
4. Choisir le tarif, puis ajouter l'entrée. Un numéro de ticket est attribué si l'entrée est payante.
5. En fin de journée, appuyer sur **⬇️ Excel**.
6. Pour le lendemain : **Nouvelle journée** dans les réglages (efface la liste et réinitialise le numéro de départ des tickets). Pensez à exporter l'Excel avant.

> ⚠️ **Premier lancement** : il faut une connexion internet une seule fois, pour télécharger le moteur de lecture (OCR) et ses données de langue. Ils sont ensuite mis en cache. Ouvrez l'appli et faites un premier scan chez vous avant d'aller sur le terrain.

## 🎫 Règles des numéros de ticket

- Un ticket n'est attribué que si le tarif de l'entrée est **supérieur à 0 €**.
- Le numéro de départ est **obligatoire** avant la première entrée payante (l'appli ouvre les réglages sinon).
- Si l'on supprime la **dernière** entrée payante ajoutée, son numéro est restitué au compteur. Pour une suppression plus ancienne, le numéro reste réservé (comme dans un carnet de tickets).
- Modifier le numéro de départ en cours de journée ne renumérote pas les entrées existantes, seulement les suivantes.

## 🔍 Comment fonctionne la lecture de la carte

1. **Détection de la carte** (OpenCV + jscanify) puis redressement de la perspective. Si la détection échoue, la photo est lue telle quelle.
2. **Prétraitement** de l'image : correction de l'inclinaison, contraste, binarisation adaptative.
3. **OCR** avec Tesseract.js (moteur neuronal LSTM, langue française), en une passe sur toute la carte.
4. **Relectures ciblées** zoomées sur le nom et sur le club, avec une liste de caractères autorisés pour limiter les erreurs (pas de chiffres parasites dans un nom, par exemple).
5. La ligne « **Ligue** régionale » (ex. `L32 - LIGUE BOURGOGNE FRANCHE COMTE`), qui a le même format que la ligne du club, est explicitement ignorée.

Aucune lecture automatique n'est fiable à 100 % : **vérifiez toujours les champs** avant d'ajouter l'entrée.

## 🛠️ Technique

Application statique, sans build ni backend : un seul `index.html` + un service worker.

| Élément | Rôle |
|---|---|
| `index.html` | Interface et toute la logique |
| `service-worker.js` | Cache et mode hors-ligne |
| `manifest.webmanifest` | Installation en PWA |
| `icons/` | Icônes de l'appli |

Bibliothèques (chargées depuis un CDN puis mises en cache) :

- [Tesseract.js](https://github.com/naptha/tesseract.js) 5.1.1 : OCR
- [OpenCV.js](https://docs.opencv.org/) 4.7.0 et [jscanify](https://github.com/ColonelParrot/jscanify) : détection et redressement de la carte
- [SheetJS](https://sheetjs.com/) 0.20.3 : export Excel

### Lancer en local

Le service worker exige HTTPS ou `localhost` :

```bash
# depuis le dossier du projet
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

### Déployer

Aucune compilation : il suffit d'héberger le dossier tel quel (GitHub Pages, Netlify, Cloudflare Pages…). Après une mise à jour, rouvrir l'appli deux fois : le mode hors-ligne sert d'abord la version en cache.

## 🔒 Données personnelles

Les noms et numéros de licence lus sur les cartes restent **dans le navigateur de l'appareil** (`localStorage`) et dans le fichier Excel exporté. Aucune donnée n'est transmise à un serveur. Pensez à supprimer la liste après chaque journée (**Nouvelle journée**) et à protéger les fichiers Excel exportés, qui contiennent des données personnelles.

## 📌 Limites connues

- La qualité de lecture dépend de la photo (reflets, flou, fond chargé). En cas de doute, reprendre la photo.
- Le tout premier scan nécessite internet (téléchargement du moteur OCR).
- Les données sont liées à l'appareil et au navigateur utilisés : vider les données du site efface la liste du jour.
- Conçue pour le format actuel des licences FFM ; un changement de mise en page de la carte peut demander des ajustements.
