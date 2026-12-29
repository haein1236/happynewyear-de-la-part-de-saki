/* =========================================================================
   CARTE DE VŒUX « BONNE ET HEUREUSE ANNÉE 2027 » — script.js
   JavaScript natif, commenté pour être facile à comprendre et à personnaliser.

   SOMMAIRE
     1. PARAMÈTRES À PERSONNALISER (texte, pluie, image, durées)
     2. Petits utilitaires
     3. Classe MatrixRain  : pluie permanente « 2027♥ » (#matrixCanvas)
     4. Classe DotSequence : compte à rebours en points roses (#dotCanvas)
     5. Confettis de célébration
     6. Chargement de l'image de fête (dossier image/)
     7. Machine à écrire avec **gras** et défilement invisible
     8. Orchestration : enveloppe -> ouverture -> carte -> refermeture
     9. Gestion du redimensionnement (resize / orientationchange)
   ========================================================================= */

/* =========================================================================
   1. PARAMÈTRES À PERSONNALISER
   ========================================================================= */

/**
 * Séquence dot-matrix : affichée dans cet ordre exact, avant l'enveloppe.
 * Vous pouvez changer les mots ou leurs durées (en millisecondes).
 */
const TEXT_SEQUENCE = [
  { text: '3',         duration: 1000 },
  { text: '2',         duration: 1000 },
  { text: '1',         duration: 1000 },
  { text: 'HAPPY',     duration: 1500 },
  { text: '2027',      duration: 1500 },
  { text: 'MON AMOUR', duration: 1500 }
];

/**
 * Message de la carte finale.
 * Les **doubles astérisques** mettent automatiquement le passage en GRAS
 * (les astérisques ne sont pas affichés). Les emojis sont conservés tels quels.
 */
const LOVE_MESSAGE = `🎉✨ **BONNE ET HEUREUSE ANNÉE !** ✨🎉

En cette nouvelle année, je souhaite à chacun de vous une année remplie de bonheur, de paix, d'amour, de santé et de réussite. Que cette nouvelle page de nos vies soit encore plus belle que les précédentes, qu'elle nous apporte de nouvelles opportunités, de belles rencontres, des moments inoubliables et surtout de nombreuses raisons de sourire.

Que tous les efforts fournis portent leurs fruits, que les projets prennent vie, que les rêves deviennent réalité et que les difficultés rencontrées se transforment en leçons et en force pour avancer.

Je souhaite que cette année soit douce pour les cœurs fatigués, pleine d'espoir pour ceux qui doutent, lumineuse pour ceux qui traversent des moments difficiles et merveilleuse pour tous ceux qui aspirent simplement à être heureux.

Que Dieu veille sur chacun de nous, protège nos familles, exauce nos prières, facilite nos chemins et nous accorde ce qu'il y a de meilleur ici-bas et dans l'au-delà.

Merci à toutes les personnes qui, de près ou de loin, ont fait partie de mon parcours. Que nos liens se renforcent, que les sourires se multiplient et que cette année nous réserve de magnifiques surprises.

N'oublions jamais que chaque nouvelle année est une nouvelle chance de grandir, d'aimer davantage, de pardonner, de recommencer et de devenir une meilleure version de nous-mêmes.

**Je vous souhaite une merveilleuse année, à vous et à toutes les personnes qui vous sont chères.** Que le meilleur soit devant nous. ❤️🥂

**BONNE ANNÉE À TOUS !** 🎊✨`;

/** Signature discrète en bas à droite de la carte */
const SIGNATURE = 'De la part de Saki ♥ 2027';

/**
 * Caractères de la pluie Matrix en arrière-plan.
 * On remplace les lettres LOVE par « 2027 » et des cœurs ♥.
 * Les cœurs sont volontairement un peu plus fréquents pour le côté festif.
 */
const RAIN_CHARS = '2027♥2027♥♥';

/**
 * Recherche de l'image de fête dans le dossier image/.
 * Le premier fichier trouvé est affiché sur la CARTE ARRIÈRE.
 * Vos deux photos sont déjà intégrées :
 *   - image/fete-1.jpg -> grande photo sur la carte arrière
 *   - image/fete-2.jpg -> mini-polaroid sur la carte avant (voir index.html)
 */
const CELEBRATION_IMAGES = [
  'image/fete-1.jpg',
  'image/fete.png',
  'image/fete.jpg',
  'image/fete.svg'   // visuel de secours si aucune photo n'est présente
];

/** Durées de la chronologie (en millisecondes) */
const TIMING = {
  dotFade: 950,             // fondu de la séquence dot-matrix
  holdAfterSequence: 4500,  // pause sur MON AMOUR -> enveloppe vers ~12 s
  envelopeOpenAnim: 1150,   // durée du basculement du rabat
  handoff: 550,             // transition enveloppe -> carte
  closeDelay: 450,          // transition carte -> enveloppe refermée
  charDelay: 14,            // vitesse de frappe (lisible sur téléphone, ~33 s)
  newlinePause: 130,        // petite pause à chaque retour à la ligne
  punctuationPause: 60,     // petite pause après , . ! ? ♥
  confettiDuration: 3800    // durée des confettis
};

/**
 * NOTIFICATIONS PUSH SUR VOTRE TÉLÉPHONE (service gratuit ntfy)
 * Le navigateur envoie directement la notification à ce serveur ntfy public
 * qui autorise les requêtes cross-origin (CORS) : aucun serveur personnel
 * n'est nécessaire, la carte peut donc vivre sur un hébergement statique
 * permanent (GitHub Pages) avec votre PC éteint.
 *
 * Sur votre téléphone : installez l'appli ntfy, ajoutez le serveur
 *   https://ntfy.private.coffee  (Settings -> Server)
 * puis abonnez-vous au sujet ci-dessous (ou scannez qr-notifications.png).
 * Changez le sujet si vous voulez plus de confidentialité (et régénérez le QR).
 */
const NOTIFICATION_SERVER = 'https://ntfy.private.coffee';
const NOTIFICATION_TOPIC = 'carte-2027-wsgjs3ozjhh1';

/* =========================================================================
   2. PETITS UTILITAIRES
   ========================================================================= */

const TAU = Math.PI * 2;                                  // 2π pour les cercles
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
// Retire un caractère aléatoire de RAIN_CHARS pour la pluie
const randomRainChar = () => RAIN_CHARS[(Math.random() * RAIN_CHARS.length) | 0];
// Limite la résolution des canvas à 2x pour rester fluide sur les écrans Retina
const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);

/* Normalise TEXT_SEQUENCE : accepte aussi un simple tableau de chaînes */
const SEQUENCE = (Array.isArray(TEXT_SEQUENCE) ? TEXT_SEQUENCE : ['3', '2', '1'])
  .map(item => typeof item === 'string'
    ? { text: item.toUpperCase(), duration: 1200 }
    : { text: String(item.text || '').toUpperCase(), duration: Number(item.duration) || 1200 })
  .filter(item => item.text.length > 0);

/* =========================================================================
   3. CLASSE MatrixRain — pluie permanente « 2027♥ »
   Chaque colonne possède une « tête » brillante et une traînée qui s'estompe.
   ========================================================================= */
class MatrixRain {
  constructor(canvas) {
    this.canvas = canvas;
    // alpha:false = fond opaque noir, légèrement plus rapide à dessiner
    this.ctx = canvas.getContext('2d', { alpha: false });
  }

  /** Recalcule la taille du canvas et recrée les colonnes lors d'un resize */
  resize() {
    const ratio = getDpr();
    this.w = window.innerWidth;
    this.h = window.innerHeight;

    // Taille physique (pixels réels) + taille CSS (pixels logiques)
    this.canvas.width  = Math.max(1, Math.floor(this.w * ratio));
    this.canvas.height = Math.max(1, Math.floor(this.h * ratio));
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0); // on dessine en pixels CSS
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.w, this.h);

    this.fontSize = this.w < 600 ? 13 : 16;
    this.step = this.fontSize * 0.98; // espacement entre colonnes (dense)
    this.ctx.font = `600 ${this.fontSize}px "Courier New", Consolas, "Segoe UI Symbol", monospace`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';

    /* Paliers de couleur : tête rose clair -> traînée magenta -> fond bordeaux.
       Regrouper les lettres par palier limite les changements d'état du canvas. */
    this.tiers = [
      { color: '#8b1e4d', alpha: 0.45 }, // queue la plus lointaine
      { color: '#8b1e4d', alpha: 0.72 },
      { color: '#d63384', alpha: 0.78 },
      { color: '#d63384', alpha: 0.95 },
      { color: '#ff66b2', alpha: 0.96 }, // près de la tête
      { color: '#ff99cc', alpha: 1 }     // tête lumineuse
    ];
    this.buckets = this.tiers.map(() => []);

    // Une colonne par pas horizontal, avec vitesse et longueur aléatoires
    const count = Math.ceil(this.w / this.step);
    this.columns = Array.from({ length: count }, (_, i) => ({
      x: i * this.step + this.step * 0.5,
      head: Math.random() * (this.h / this.fontSize) - 12, // position de départ
      speed: 0.35 + Math.random() * 0.6,                   // lignes par image
      acc: Math.random(),                                  // accumulateur de temps
      trail: 10 + ((Math.random() * 9) | 0),               // longueur de traînée
      chars: []                                            // { row, ch, age }
    }));
  }

  /** Appelée à chaque image (frame) par la boucle principale */
  frame() {
    const ctx = this.ctx;
    const fs = this.fontSize;

    // 1) Fondu noir semi-transparent : crée l'effet de traînée et reste visible
    //    derrière tout le reste de la page.
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.font = `600 ${fs}px "Courier New", Consolas, "Segoe UI Symbol", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // 2) Fait avancer chaque colonne et vieillit ses caractères
    for (const col of this.columns) {
      col.acc += col.speed;
      while (col.acc >= 1) {
        col.acc -= 1;
        col.head += 1;
        col.chars.push({ row: col.head, ch: randomRainChar(), age: 0 });

        // Parfois un caractère de la traînéechange : effet « Matrix » scintillant
        if (col.chars.length > 4 && Math.random() < 0.25) {
          const back = 1 + ((Math.random() * Math.min(9, col.chars.length - 1)) | 0);
          col.chars[col.chars.length - 1 - back].ch = randomRainChar();
        }

        // Quand la colonne sort du bas de l'écran, on la remonte en haut
        if (col.head * fs > this.h + fs * col.trail) {
          col.head = -col.trail - Math.random() * 18;
          col.chars.length = 0;
        }
      }

      // On ne garde que les caractères encore dans leur traînée et à l'écran
      const alive = [];
      for (const c of col.chars) {
        c.age += col.speed; // âge mesuré en « lignes parcourues »
        if (c.age < col.trail && c.row * fs < this.h + fs) alive.push(c);
      }
      col.chars = alive;

      // 3) Classe chaque caractère dans un palier de couleur
      for (const c of alive) {
        const t = clamp(c.age / col.trail, 0, 1); // 0 = tête, 1 = fin de traînée
        let tier;
        if (t < 0.1)       tier = 5; // #ff99cc
        else if (t < 0.3)  tier = 4; // #ff66b2
        else if (t < 0.55) tier = 3; // #d63384
        else if (t < 0.8)  tier = 2; // #d63384 atténué
        else if (t < 0.92) tier = 1; // #8b1e4d
        else               tier = 0; // #8b1e4d très atténué
        // On stocke [lettre, x, y] à plat dans le seau du palier
        this.buckets[tier].push(c.ch, col.x, c.row * fs);
      }
    }

    // 4) Dessine chaque palier en une seule fois (performant)
    ctx.shadowBlur = 0;
    for (let t = 0; t < this.tiers.length; t++) {
      const bucket = this.buckets[t];
      if (!bucket.length) continue;
      ctx.globalAlpha = this.tiers[t].alpha;
      ctx.fillStyle = this.tiers[t].color;
      for (let i = 0; i < bucket.length; i += 3) {
        ctx.fillText(bucket[i], bucket[i + 1], bucket[i + 2]);
      }
      bucket.length = 0; // on vide le seau pour l'image suivante
    }

    // 5) Ajoute un halo (shadowBlur) uniquement sur la tête de chaque colonne
    ctx.shadowBlur = 9;
    ctx.shadowColor = '#ff66b2';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ff99cc';
    for (const col of this.columns) {
      for (const c of col.chars) {
        if (c.age / col.trail < 0.1) {
          ctx.fillText(c.ch, col.x, c.row * fs);
          break; // une seule tête par colonne
        }
      }
    }
    ctx.shadowBlur = 0;
  }
}

/* =========================================================================
   4. CLASSE DotSequence — mots en grille de points roses (#dotCanvas)
   Principe :
     - on dessine le mot sur un canvas hors écran ;
     - on lit ses pixels pour savoir quelles cases de la grille sont « allumées » ;
     - chaque point passe doucement de son état actuel à l'état cible avec un
       léger décalage aléatoire (transition fluide et organique).
   ========================================================================= */
class DotSequence {
  constructor(canvas, sequence) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sequence = sequence;
    this.bitmaps = [];      // une carte de points par mot
    this.index = -1;        // mot actuellement affiché
    this.transitionStart = 0;
    this.active = true;     // mis à false quand l'enveloppe arrive
  }

  /** Recalcule la grille, les sprites et les cartes de points lors d'un resize */
  resize() {
    const ratio = getDpr();
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width  = Math.max(1, Math.floor(this.w * ratio));
    this.canvas.height = Math.max(1, Math.floor(this.h * ratio));
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // Espacement adapté à la taille de l'écran (8 à 14 px)
    this.spacing = clamp(Math.round(this.w / 112), 8, 14);
    this.cols = Math.ceil(this.w / this.spacing);
    this.rows = Math.ceil(this.h / this.spacing);
    this.ox = (this.w - this.cols * this.spacing) / 2 + this.spacing / 2;
    this.oy = (this.h - this.rows * this.spacing) / 2 + this.spacing / 2;
    this.dotRadius = Math.max(1.35, this.spacing * 0.16);
    this.count = this.cols * this.rows;

    // Éléments pré-rendus une seule fois par taille d'écran (pour la fluidité)
    this.buildSprite();
    this.buildGridLayer();

    this.level  = new Float32Array(this.count); // intensité actuelle de chaque point
    this.target = new Float32Array(this.count); // intensité visée
    this.delay  = new Float32Array(this.count); // retard aléatoire de transition

    // On reconstruit la carte de points de chaque mot aux nouvelles dimensions
    this.bitmaps = this.sequence.map(item => this.buildBitmap(item.text));
    if (this.index >= 0) {
      this.target.set(this.bitmaps[this.index]);
      this.setDelays(0);
    }
  }

  /** Crée un petit point rose avec halo shadowBlur, réutilisé comme « tampon » */
  buildSprite() {
    const half = Math.ceil(this.dotRadius + 12);
    const off = document.createElement('canvas');
    off.width = off.height = half * 2;
    const o = off.getContext('2d');
    o.shadowColor = '#ff4da6';
    o.shadowBlur = 8;             // halo rose demandé
    o.fillStyle = '#ff4da6';
    o.beginPath();
    o.arc(half, half, this.dotRadius, 0, TAU);
    o.fill();
    this.sprite = off;
    this.spriteHalf = half;
  }

  /** Pré-rend la grille diffuse de points roses en arrière-plan du texte */
  buildGridLayer() {
    const ratio = getDpr();
    const off = document.createElement('canvas');
    off.width  = Math.max(1, Math.floor(this.w * ratio));
    off.height = Math.max(1, Math.floor(this.h * ratio));
    const o = off.getContext('2d');
    o.setTransform(ratio, 0, 0, ratio, 0, 0);
    o.fillStyle = 'rgba(255, 77, 166, 0.10)';
    o.beginPath();
    const r = this.dotRadius * 0.65;
    for (let row = 0; row < this.rows; row++) {
      const y = this.oy + row * this.spacing;
      for (let col = 0; col < this.cols; col++) {
        const x = this.ox + col * this.spacing;
        o.moveTo(x + r, y);
        o.arc(x, y, r, 0, TAU);
      }
    }
    o.fill();
    this.gridLayer = off;
  }

  /** Convertit un mot en tableau de 0/1 : 1 = case allumée */
  buildBitmap(text) {
    const off = document.createElement('canvas');
    off.width = this.cols;
    off.height = this.rows;
    const o = off.getContext('2d');
    // On passe en coordonnées « grille » : 1 unité = 1 case
    o.scale(1 / this.spacing, 1 / this.spacing);

    // Taille de policequite automatiquement pour ne jamais déborder
    let fontSize = Math.min(this.h * 0.36, this.w * 0.25);
    const font = size => `900 ${size}px "Arial Black", "Segoe UI Black", Impact, system-ui, sans-serif`;
    o.font = font(fontSize);
    const maxWidth = this.w * 0.84;
    const measured = o.measureText(text).width;
    if (measured > maxWidth) fontSize *= maxWidth / measured;

    o.font = font(fontSize);
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#ffffff';
    o.fillText(text, this.w / 2, this.h / 2);

    // Lecture des pixels : canal alpha > 105 => point allumé
    const data = o.getImageData(0, 0, this.cols, this.rows).data;
    const map = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) {
      map[i] = data[i * 4 + 3] > 105 ? 1 : 0;
    }
    return map;
  }

  /** Attribue un petit délai aléatoire à chaque point pour un effet de vague */
  setDelays(now) {
    this.transitionStart = now;
    for (let i = 0; i < this.count; i++) this.delay[i] = Math.random() * 260;
  }

  /** Change de mot (déclenche la transition douce) */
  setIndex(index, now) {
    if (index === this.index) return;
    this.index = index;
    this.target.set(this.bitmaps[index] || this.bitmaps[0]);
    this.setDelays(now);
  }

  /** Fait évoluer les intensités puis dessine la grille */
  update(now, dt) {
    if (!this.active) return;
    const rate = 1 - Math.exp(-dt * 0.010); // interpolation exponentielle fluide
    for (let i = 0; i < this.count; i++) {
      if (now - this.transitionStart >= this.delay[i]) {
        const diff = this.target[i] - this.level[i];
        this.level[i] = Math.abs(diff) < 0.005 ? this.target[i] : this.level[i] + diff * rate;
      }
    }
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    const sp = this.spacing;
    ctx.clearRect(0, 0, this.w, this.h);

    // 1) Grille rose diffuse pré-rendue
    ctx.drawImage(this.gridLayer, 0, 0, this.w, this.h);

    // 2) Points lumineux formant le mot (tampon avec halo)
    const half = this.spriteHalf;
    for (let row = 0; row < this.rows; row++) {
      const y = this.oy + row * sp;
      for (let col = 0; col < this.cols; col++) {
        const v = this.level[row * this.cols + col];
        if (v <= 0.02) continue;
        ctx.globalAlpha = v;
        ctx.drawImage(this.sprite, this.ox + col * sp - half, y - half);
      }
    }
    ctx.globalAlpha = 1;
  }
}

/* =========================================================================
   5. CONFETTIS DE CÉLÉBRATION
   Quelques morceaux colorés tombent brièvement à l'apparition de la carte.
   ========================================================================= */
const confettiLayer = document.getElementById('confettiLayer');

function launchConfetti() {
  confettiLayer.innerHTML = ''; // on nettoie un éventuel lancer précédent
  const colors = ['#ff4da6', '#ff99cc', '#e11d48', '#f7c873', '#ffffff'];

  for (let i = 0; i < 48; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = (Math.random() * 100) + '%';
    piece.style.background = colors[(Math.random() * colors.length) | 0];
    piece.style.setProperty('--fall', (2.4 + Math.random() * 1.8) + 's');
    piece.style.setProperty('--delay', (Math.random() * 0.7) + 's');
    piece.style.setProperty('--drift', ((Math.random() - 0.5) * 160) + 'px');
    piece.style.setProperty('--spin', ((Math.random() - 0.5) * 900) + 'deg');
    if (Math.random() > 0.5) piece.style.borderRadius = '50%'; // ronds ou rectangles
    confettiLayer.appendChild(piece);
  }
  // On retire les éléments après l'animation pour ne pas alourdir le DOM
  setTimeout(() => { confettiLayer.innerHTML = ''; }, TIMING.confettiDuration);
}

/* =========================================================================
   6. CHARGEMENT DE L'IMAGE DE FÊTE (dossier image/)
   Essaye chaque chemin de CELEBRATION_IMAGES jusqu'à trouver un fichier.
   ========================================================================= */
function loadCelebrationImage(index = 0) {
  if (index >= CELEBRATION_IMAGES.length) return; // aucun fichier : décor de secours
  const img = document.getElementById('partyImage');
  const cardBack = document.getElementById('cardBack');

  img.onload = () => cardBack.classList.add('has-image'); // affiche la photo
  img.onerror = () => loadCelebrationImage(index + 1);    // essaye le chemin suivant
  img.src = CELEBRATION_IMAGES[index];
}
loadCelebrationImage();

// Sécurité : si image/fete-2.jpg venait à manquer, on masque le mini-polaroid
document.getElementById('polaroidImage').addEventListener('error', () => {
  document.querySelector('.polaroid').style.display = 'none';
});

/* =========================================================================
   7. MACHINE À ÉCRIRE (avec **gras** + défilement invisible)
   ========================================================================= */
const typeText = document.getElementById('typeText');
const typeScroll = document.getElementById('typeScroll');
const signatureEl = document.getElementById('signature');
let typeTimer = null;

/** Transforme « **mot** » en liste de caractères avec l'info bold:true/false */
function parseFormattedMessage(raw) {
  const tokens = [];
  let bold = false;
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '*' && raw[i + 1] === '*') {
      bold = !bold; // on inverse le gras et on saute les deux astérisques
      i++;
      continue;
    }
    tokens.push({ ch: raw[i], bold });
  }
  return tokens;
}
// Liste des caractères à taper (reconstruite avec le prénom du visiteur)
let MESSAGE_TOKENS = parseFormattedMessage(LOVE_MESSAGE);

/**
 * Construit le message complet : si un prénom est connu, on ajoute une ligne
 * d'accroche en haut de la lettre « ✨ Pour toi, Prénom ✨ ».
 */
function buildMessageTokens(name) {
  const clean = String(name || '').trim();
  const intro = clean ? `✨ Pour toi, **${clean}** ✨\n\n` : '';
  return parseFormattedMessage(intro + LOVE_MESSAGE);
}

function resetTypewriter() {
  clearTimeout(typeTimer);
  typeText.textContent = '';
  signatureEl.classList.remove('shown');
  typeScroll.scrollTop = 0;
}

function startTypewriter() {
  resetTypewriter();
  let i = 0;
  let currentBold = null;      // état gras du caractère précédent
  let activeTextNode = null;   // nœud de texte en cours d'agrandissement
  let activeContainer = typeText;

  const caret = document.createElement('span');
  caret.className = 'caret';

  function step() {
    if (i >= MESSAGE_TOKENS.length) {
      caret.remove();                              // on retire le curseur à la fin
      signatureEl.textContent = SIGNATURE;
      signatureEl.classList.add('shown');          // apparition douce de la signature
      return;
    }

    const token = MESSAGE_TOKENS[i++];
    // Si on change de état gras, on crée un nouveau conteneur (<strong> ou <p>)
    if (token.bold !== currentBold) {
      currentBold = token.bold;
      activeContainer = token.bold ? document.createElement('strong') : typeText;
      if (token.bold) typeText.appendChild(activeContainer);
      activeTextNode = null;
    }
    // On ajoute la lettre au nœud de texte courant (ou on en crée un nouveau)
    if (!activeTextNode) {
      activeTextNode = document.createTextNode('');
      activeContainer.appendChild(activeTextNode);
    }
    activeTextNode.nodeValue += token.ch;

    // Le curseur suit toujours la dernière lettre
    activeContainer.appendChild(caret);
    // Défilement automatique invisible vers le bas pour suivre la frappe
    typeScroll.scrollTop = typeScroll.scrollHeight;

    // Vitesse : un peu plus lente après un retour à la ligne ou une ponctuation
    let wait = TIMING.charDelay;
    if (token.ch === '\n') wait += TIMING.newlinePause;
    else if (/[.,!?;:♥❤]/.test(token.ch)) wait += TIMING.punctuationPause;
    typeTimer = setTimeout(step, wait);
  }
  step();
}

/* =========================================================================
   8. ORCHESTRATION : SÉQUENCE -> ENVELOPPE -> CARTE -> REFERMETURE
   ========================================================================= */
const envelopeStage = document.getElementById('envelopeStage');
const envelope = document.getElementById('envelope');
const envHint = document.getElementById('envHint');
const cardStage = document.getElementById('cardStage');
const closeEnvelopeBtn = document.getElementById('closeEnvelopeBtn');
const dotCanvas = document.getElementById('dotCanvas');

const matrix = new MatrixRain(document.getElementById('matrixCanvas'));
const dots = new DotSequence(dotCanvas, SEQUENCE);
matrix.resize();
dots.resize();

const seqTotal = SEQUENCE.reduce((sum, s) => sum + s.duration, 0); // 7,5 s
const envStart = seqTotal + TIMING.holdAfterSequence;              // ~12 s
const t0 = performance.now();                                      // origine du chrono

// États possibles de la machine à états
// 'NAME' (saisie du prénom) | 'SEQUENCE' | 'ENVELOPE' | 'OPENING' | 'CARD' | 'CLOSING'
let state = 'SEQUENCE';
let cycle = 0;          // nombre de fois où l'enveloppe a été refermée
let openAnimTimer = null;
let closeAnimTimer = null;
let lastFrame = t0;

/* -------------------------------------------------------------------------
   PRÉNOM DU DESTINATAIRE
   - Soit présent dans l'URL (?prenom=Awa) -> pas de fenêtre, carte directe.
   - Soit demandé à l'écran -> après validation, on va DIRECTEMENT à
     l'enveloppe portant son prénom, puis à la lettre qui le mentionne.
   ------------------------------------------------------------------------- */
let personName = '';          // prénom validé du visiteur (obligatoire à l'écran)
let visitNotified = false;    // true dès que la notification de visite est partie
const nameModal = document.getElementById('nameModal');
const nameForm = document.getElementById('nameForm');
const nameInput = document.getElementById('nameInput');
const personLine = document.getElementById('personLine');
const envLetterName = document.getElementById('envLetterName');

/** Nettoie le prénom : espaces superflus retirés, 1re lettre en majuscule, max 24 car. */
function cleanFirstName(raw) {
  const value = String(raw || '').replace(/[*<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Applique le prénom partout : enveloppe, carte, lettre et titre de l'onglet. */
function applyPersonName(name) {
  personName = cleanFirstName(name);
  MESSAGE_TOKENS = buildMessageTokens(personName);

  if (personName) {
    envLetterName.textContent = `Pour ${personName}`;
    personLine.textContent = `✨ Pour ${personName} ✨`;
    personLine.hidden = false;
    document.title = `Pour ${personName} — Happy New Year 2027 de Saki ✨`;
  } else {
    envLetterName.textContent = '';
    personLine.textContent = '';
    personLine.hidden = true;
    document.title = 'Happy New Year 2027 — de la part de Saki ✨';
  }

  // Met à jour l'URL sans recharger : un rafraîchissement garde le prénom
  try {
    const url = new URL(window.location.href);
    if (personName) url.searchParams.set('prenom', personName);
    else url.searchParams.delete('prenom');
    history.replaceState(null, '', url.toString());
  } catch (_) {}

  // Envoie la notification push en indiquant QUI a ouvert la carte
  notifyVisit(personName);
}

/** Ferme la fenêtre de prénom et lance l'expérience (enveloppe tout de suite). */
function startExperience(rawName) {
  applyPersonName(rawName);
  nameModal.classList.remove('visible');
  nameModal.setAttribute('aria-hidden', 'true');
  nameModal.inert = true; // empêche le focus clavier sur la fenêtre cachée

  // « et ça va directement sur la lettre » : on passe directement à l'enveloppe
  // (pas d'attente du compte à rebours). Elle ne s'ouvre toujours qu'au clic.
  state = 'ENVELOPE';
  dotCanvas.classList.add('faded');
  setTimeout(() => { dots.active = false; }, TIMING.dotFade + 100);
  showEnvelope();
}

nameForm.addEventListener('submit', e => {
  e.preventDefault();
  const clean = cleanFirstName(nameInput.value);
  // Le prénom est obligatoire : on refuse un champ vide ou rempli d'espaces
  if (!clean) {
    nameInput.setCustomValidity('Entre ton prénom pour découvrir ta carte 💕');
    nameInput.reportValidity();
    return;
  }
  nameInput.setCustomValidity('');
  startExperience(clean);
});
nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));
nameModal.inert = true; // au départ masquée pour le clavier

// Lecture éventuelle d'un prénom déjà présent dans le lien partagé
const prenomFromUrl = cleanFirstName(new URLSearchParams(window.location.search).get('prenom'));
if (prenomFromUrl) {
  startExperience(prenomFromUrl);
} else {
  // Sinon on affiche la demande de prénom par-dessus la pluie 2027♥
  state = 'NAME';
  dots.active = false;
  nameModal.inert = false;
  nameModal.classList.add('visible');
  nameModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => { try { nameInput.focus({ preventScroll: true }); } catch (_) {} }, 600);
}

/** Affiche l'enveloppe fermée et ATTEND le clic (aucune ouverture automatique). */
function showEnvelope() {
  state = 'ENVELOPE';
  envelopeStage.classList.remove('leaving');
  envelopeStage.classList.add('visible');
  envelopeStage.setAttribute('aria-hidden', 'false');
  if (personName) {
    envHint.textContent = `${personName}, cliquez pour ${cycle === 0 ? 'ouvrir' : 'rouvrir'}`;
  } else {
    envHint.textContent = cycle === 0 ? 'cliquez pour ouvrir' : 'cliquez pour rouvrir';
  }

  // La séquence dot-matrix s'efface en douceur, mais la pluie reste
  dotCanvas.classList.add('faded');
  setTimeout(() => { dots.active = false; }, TIMING.dotFade + 100);
}

/** Ouvre le rabat puis laisse place à la carte finale (uniquement sur action). */
function openEnvelope() {
  if (state !== 'ENVELOPE') return;
  state = 'OPENING';
  envelope.classList.add('open');           // CSS : rabat rotateX(180deg) + carte qui monte
  envelope.removeAttribute('tabindex');     // plus besoin du clavier sur l'enveloppe
  envelopeStage.classList.add('leaving');

  openAnimTimer = setTimeout(() => {
    envelopeStage.classList.remove('visible', 'leaving');
    envelopeStage.setAttribute('aria-hidden', 'true');
    showFinalCard();
  }, TIMING.envelopeOpenAnim + TIMING.handoff);
}

/** Révèle la double carte, lance la machine à écrire et les confettis */
function showFinalCard() {
  state = 'CARD';
  cardStage.classList.add('visible');
  cardStage.setAttribute('aria-hidden', 'false');
  startTypewriter();
  launchConfetti();
}

/** Referme l'enveloppe : rappelle la carte, abaisse le rabat, puis reste FERMÉE */
function closeEnvelope() {
  if (state !== 'CARD') return;
  state = 'CLOSING';
  clearTimeout(typeTimer);
  clearTimeout(openAnimTimer);
  resetTypewriter();
  confettiLayer.innerHTML = '';

  cardStage.classList.remove('visible');
  cardStage.setAttribute('aria-hidden', 'true');
  envelope.classList.remove('open');        // le rabat redescend
  envelope.setAttribute('tabindex', '0');   // l'enveloppe redevient accessible
  cycle++;

  closeAnimTimer = setTimeout(showEnvelope, TIMING.closeDelay);
}

// Clic ou touche Entrée/Espace sur l'enveloppe = ouverture immédiate
envelope.addEventListener('click', openEnvelope);
envelope.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnvelope();
  }
});
// Clic sur le bouton « Refermer l'enveloppe »
closeEnvelopeBtn.addEventListener('click', closeEnvelope);

/**
 * Envoie une notification push à chaque accès à la carte (UNE seule fois par
 * ouverture de page, avec le prénom de la personne si elle l'a donné).
 * Requête « simple » (Content-Type text/plain) : pas de pré-requête CORS.
 */
function notifyVisit(name = '') {
  if (visitNotified) return; // évite de spammer votre téléphone
  if (!NOTIFICATION_SERVER || !NOTIFICATION_TOPIC) return;
  visitNotified = true;

  const date = new Date().toLocaleString('fr-FR', {
    dateStyle: 'short', timeStyle: 'short'
  });
  const who = cleanFirstName(name);
  const title = who ? `Visite de ${who} 💌` : 'Nouvelle visite - Carte 2027';
  const message = who
    ? `🎉 ${who} vient d'ouvrir votre carte de vœux 2027 ! (${date})`
    : `🎉 Quelqu'un (sans prénom) vient d'ouvrir votre carte de vœux 2027 ! (${date})`;

  const url = `${NOTIFICATION_SERVER}/${encodeURIComponent(NOTIFICATION_TOPIC)}`
    + `?title=${encodeURIComponent(title)}`
    + '&tags=tada,heart'
    + '&priority=4'; // son + vibration sur le téléphone
  try {
    fetch(url, {
      method: 'POST',
      mode: 'cors',
      keepalive: true, // la notification part même si le visiteur ferme vite
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: message
    }).catch(() => {}); // une erreur réseau ne doit jamais casser l'animation
  } catch (_) {}
}

// Si le visiteur quitte la page sans répondre à la question, on notifie quand même
window.addEventListener('pagehide', () => notifyVisit(personName));

/* Boucle d'animation principale : tourne en permanence pour la pluie Matrix */
function loop(now) {
  const dt = Math.min(64, now - lastFrame); // delta temps plafonné (onglet en pause)
  lastFrame = now;

  matrix.frame(); // 1) pluie 2027♥ toujours active

  // 2) pendant la séquence : on détermine quel mot afficher
  if (state === 'SEQUENCE') {
    const elapsed = now - t0;
    let acc = 0;
    let idx = 0;
    for (let k = 0; k < SEQUENCE.length; k++) {
      if (elapsed < acc + SEQUENCE[k].duration) { idx = k; break; }
      acc += SEQUENCE[k].duration;
      idx = k;
    }
    dots.setIndex(idx, now);
    dots.update(now, dt);

    if (elapsed >= envStart) showEnvelope(); // ~12 s : arrivée de l'enveloppe
  }

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* =========================================================================
   9. REDIMENSIONNEMENT (resize / rotation du téléphone)
   On recalcule les canvas et la grille SANS relancer l'animation.
   ========================================================================= */
let resizeRaf = 0;
function handleResize() {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    matrix.resize();
    dots.resize();
    if (state === 'CARD') typeScroll.scrollTop = typeScroll.scrollHeight;
  });
}
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', handleResize);
