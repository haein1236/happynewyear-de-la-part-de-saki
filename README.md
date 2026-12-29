# 💌 Happy New Year 2027 — de la part de Saki

**Lien permanent :** https://haein1236.github.io/happynewyear-de-la-part-de-saki/

Carte de vœux animée, responsive sur téléphone, hébergée gratuitement et **sans ordinateur allumé** (GitHub Pages).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Structure de la page (commentée) |
| `style.css` | Styles, animations, enveloppe 3D, responsive (commenté) |
| `script.js` | Pluie `2027♥`, séquence dot-matrix, machine à écrire, notifications (commenté) |
| `image/fete-1.jpg` | Grande photo sur la carte arrière |
| `image/fete-2.jpg` | Mini-polaroid sur la carte avant |
| `og-preview.png` | Belle image (1200×630) affichée dans l'aperçu du lien partagé (WhatsApp, Messenger…) |
| `qr-code-public.png` | QR code du lien permanent |
| `qr-notifications.png` | QR code d'abonnement aux notifications (Android / ntfy) |
| `qr-notifications-ios.png` | Lien d'abonnement (iOS / navigateur) |

## 🔔 Recevoir une notification à chaque visite

1. Installer l'application gratuite **ntfy** (Android : Play Store / F-Droid, iOS : App Store).
2. **Android :** scanner `qr-notifications.png` (lien `ntfy://...`), ou dans l'appli : *Settings → Server → ajouter `https://ntfy.private.coffee`*, puis s'abonner au sujet `carte-2027-wsgjs3ozjhh1`.
3. **iOS :** dans l'appli, *Settings → Servers → +* puis saisir `https://ntfy.private.coffee`, revenir à l'accueil, `+` → topic `carte-2027-wsgjs3ozjhh1`.
4. À chaque visite, la page envoie **une seule** notification (son + vibration) : **avec le prénom** de la personne si elle l'a indiqué (`Visite de Awa 💌`), ou « Quelqu'un (sans prénom) » si elle passe ou quitte sans répondre.

## 👤 Prénom du destinataire & aperçu du lien

- **Lien simple** (`https://haein1236.github.io/happynewyear-de-la-part-de-saki/`) : une fenêtre demande le prénom dès l'arrivée. Dès qu'il est validé, on va **directement à l'enveloppe** (pas d'attente du compte à rebours) :
  - le prénom apparaît sur le haut de l'enveloppe (`Pour Awa`) et sous l'enveloppe (`Awa, cliquez pour ouvrir`) ;
  - il est écrit en rouge au centre de la carte (`✨ Pour Awa ✨`) et en haut de la lettre tapée (`✨ Pour toi, Awa ✨`) ;
  - la notification ntfy indique qui a ouvert la carte.
- **Lien déjà ciblé** (pour envoyer directement à quelqu'un sans qu'il tape son nom) :
  `https://haein1236.github.io/happynewyear-de-la-part-de-saki/?prenom=Awa` (remplacez `Awa`).
  La fenêtre de prénom est sautée et l'enveloppe affiche directement `Pour Awa`.
- **Aperçu joli au partage** : les balises Open Graph (`og:title`, `og:description`, `og:image`) pointent vers `og-preview.png` en URL absolue.
  > Astuce WhatsApp : WhatsApp garde en cache l'aperçu d'une URL. Si un ancien aperçu réapparaît, partagez le lien avec `?prenom=...` ou `?v=2` à la fin : l'aperçu sera régénéré.

> Pour plus de confidentialité, changez `NOTIFICATION_TOPIC` en haut de `script.js`, puis régénérez les QR codes de notification.

## ✏️ Personnaliser

- Texte, signature, vitesse : constantes `LOVE_MESSAGE`, `SIGNATURE`, `TIMING` en haut de `script.js`.
- Séquence d'ouverture : `TEXT_SEQUENCE`.
- Photos : remplacer `image/fete-1.jpg` et `image/fete-2.jpg` (ou modifier `CELEBRATION_IMAGES` et `src="image/fete-2.jpg"` dans `index.html`).
- **Ouverture uniquement au clic** : l'enveloppe arrive fermée après la séquence et ne s'ouvre jamais toute seule ; le bouton « Refermer l'enveloppe » la referme et elle **reste fermée** jusqu'au prochain clic.
- Sur téléphone, la photo de fête (carte arrière) est visible au-dessus de la carte avant ; le titre « Happy New Year — de la part de Saki » est centré et le bouton est placé sous la carte pour ne jamais masquer le texte.
- La machine à écrire est ralentie (`TIMING.charDelay = 14` ms + pauses) pour rester lisible.

## 🚀 Mettre à jour le site

```bash
git add .
git commit -m "Mise à jour de la carte"
git push
```

GitHub Pages republie automatiquement en quelques secondes.
