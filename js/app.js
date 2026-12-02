/* Trace · prototype cliquable
   Basé sur la page Figma « Trace · Maquette haute fidélité v2 ».
   Aucune dépendance : HTML + CSS + JavaScript, prêt pour GitHub Pages. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Données                                                             */
  /* ------------------------------------------------------------------ */
  const IMG = {
    jean: 'img/jean-droit.jpg',
    chino: 'img/chino-beige.jpg',
    marine: 'img/chandail-marine.jpg',
    surchemise: 'img/surchemise-grise.jpg',
    demizip: 'img/demi-zip-creme.jpg',
    tshirt: 'img/tshirt-creme.jpg',
    piece: 'img/piece-magasin.jpg',
    jeanNoir: 'img/jean-noir.jpg',
    cargo: 'img/cargo.jpg',
    jogging: 'img/jogging.jpg',
    bomber: 'img/bomber.jpg',
    coupeVent: 'img/coupe-vent.jpg',
  };

  // Tracés exportés de Figma (coordonnées en px de la carte « tracé superposé »)
  const PATH = {
    jean: 'M13.5 0 L103.56 0 L117.07 208.21 L72.04 208.21 L58.53 62.46 L45.03 208.21 L0 208.21 Z',
    chino: 'M12.61 0 L93.66 0 L106.26 212.37 L67.54 212.37 L53.13 62.46 L38.72 212.37 L0 212.37 Z',
    noir: 'M6.03 0 L63.91 0 L69.94 133.04 L45.82 133.04 L34.97 40.43 L24.12 133.04 L0 133.04 Z',
    cargo: 'M12.06 0 L79.58 0 L91.64 133.04 L57.88 133.04 L45.82 39.13 L33.76 133.04 L0 133.04 Z',
    jogging: 'M6.03 0 L66.32 0 L68.73 121.3 L72.35 133.04 L45.82 133.04 L36.17 40.43 L26.53 133.04 L0 133.04 L3.62 121.3 Z',
    guide: 'M20 0 L140 0 L160 186.67 L100 186.67 L80 60 L60 186.67 L0 186.67 Z',
  };
  const K = 117.07 / 78.38; // échelle carte → grand tracé

  // Silhouettes simples (viewBox 64) pour les catégories
  const SHAPE = {
    tshirt: 'M24 8c2 4 5 6 8 6s6-2 8-6l14 7-5 11-7-3v33H22V23l-7 3-5-11z',
    chandail: 'M24 6c2 4 5 6 8 6s6-2 8-6l12 6 6 26-8 2-5-18v36H19V22l-5 18-8-2 6-26z',
    pantalon: 'M18 6h28l4 52H37l-5-32-5 32H14z M18 13h28',
    veste: 'M24 4c2 3 5 4 8 4s6-1 8-4l11 6 5 30-7 2-3-16v34H18V26l-3 16-7-2 5-30z M32 9v49',
    jupe: 'M20 8h24l10 50H10z M20 14h24',
    short: 'M16 10h32l5 34H36l-4-16-4 16H11z M16 16h32',
  };
  const CATS = [
    { id: 'tshirt', label: 'T-shirt', noun: 'ton t-shirt', item: 'T-shirt préféré', plural: 'les t-shirts' },
    { id: 'chandail', label: 'Chandail', noun: 'ton chandail', item: 'Chandail préféré', plural: 'les chandails' },
    { id: 'pantalon', label: 'Pantalon', noun: 'ton pantalon', item: 'Jean droit brun', plural: 'les pantalons' },
    { id: 'veste', label: 'Veste', noun: 'ta veste', item: 'Veste préférée', plural: 'les vestes', fem: true },
    { id: 'jupe', label: 'Jupe ou robe', noun: 'ta jupe ou robe', item: 'Jupe préférée', plural: 'les jupes et robes', fem: true },
    { id: 'short', label: 'Short', noun: 'ton short', item: 'Short préféré', plural: 'les shorts' },
  ];

  // Pantalons de la garde-robe utilisés pour la comparaison (valeurs fictives)
  const REFS = [
    { id: 'jean', name: 'Jean droit brun', img: IMG.jean, path: PATH.jean, x: 19, y: 15, w: 117.07, h: 208.21, verdict: 'take',
      zones: [['Taille', 'ok', '= 0 cm'], ['Hanches', 'ok', '+1 cm · dans ta marge'], ['Entrejambe', 'ok', '= 0 cm'], ['Jambe', 'minor', '+2 cm · c’est la coupe'], ['Longueur', 'minor', '+2 cm · ourlet possible']] },
    { id: 'chino', name: 'Pantalon à pinces brun', img: IMG.chino, path: PATH.chino, x: 25, y: 15, w: 106.26, h: 212.37, verdict: 'try',
      zones: [['Taille', 'ok', '= 0 cm'], ['Hanches', 'warn', '−2 cm · plus serré'], ['Entrejambe', 'ok', '= 0 cm'], ['Jambe', 'ok', '= 0 cm'], ['Longueur', 'warn', '−4 cm · plus court']] },
    { id: 'noir', name: 'Jean noir', img: IMG.jeanNoir, path: PATH.noir, w: 69.94 * K, h: 133.04 * K, verdict: 'pass',
      zones: [['Taille', 'bad', '−3 cm · trop serré'], ['Hanches', 'warn', '−2 cm · plus serré'], ['Entrejambe', 'ok', '= 0 cm'], ['Jambe', 'warn', '−3 cm · plus étroit'], ['Longueur', 'minor', '−2 cm']] },
    { id: 'cargo', name: 'Pantalon large brun', img: IMG.cargo, path: PATH.cargo, w: 91.64 * K, h: 133.04 * K, verdict: 'pass',
      zones: [['Taille', 'bad', '+4 cm · trop large'], ['Hanches', 'bad', '+6 cm · trop ample'], ['Entrejambe', 'ok', '= 0 cm'], ['Jambe', 'bad', '+8 cm · bien plus large'], ['Longueur', 'ok', '= 0 cm']] },
    { id: 'jogging', name: 'Jean gris', img: IMG.jogging, path: PATH.jogging, w: 72.35 * K, h: 133.04 * K, verdict: 'pass',
      zones: [['Taille', 'warn', 'élastique · difficile à comparer'], ['Hanches', 'warn', '+3 cm'], ['Entrejambe', 'bad', '−4 cm · plus court'], ['Jambe', 'bad', 'resserré au bas'], ['Longueur', 'bad', '−6 cm · trop court']] },
  ];
  // Scénario 09b : aucune correspondance
  const NO_MATCH = {
    jean: [['Taille', 'bad', '−4 cm · trop serré'], ['Hanches', 'bad', '−3 cm · trop serré'], ['Entrejambe', 'ok', '= 0 cm'], ['Jambe', 'minor', '−1 cm'], ['Longueur', 'ok', '= 0 cm']],
    chino: [['Taille', 'bad', '−3 cm · trop serré'], ['Hanches', 'warn', '−2 cm · plus serré'], ['Entrejambe', 'ok', '= 0 cm'], ['Jambe', 'ok', '= 0 cm'], ['Longueur', 'warn', '−4 cm · plus court']],
  };
  const curCat = () => CATS.find(c => c.id === state.cat) || CATS[2];
  const VERDICT = { take: 'Prends-le', try: 'Essaie-le', pass: 'Passe' };

  const WARDROBE = [
    { name: 'Jean droit brun', meta: 'Bas · denim · peu extensible', img: IMG.jean, cat: 'Bas', type: 'pantalon', link: 'fiche' },
    { name: 'T-shirt crème', meta: 'Haut · coton · extensible', img: IMG.tshirt, cat: 'Hauts', type: 'tshirt' },
    { name: 'Chandail marine', meta: 'Haut · laine · extensible', img: IMG.marine, cat: 'Hauts', type: 'chandail' },
    { name: 'Pantalon à pinces brun', meta: 'Bas · coton · solide', img: IMG.chino, cat: 'Bas', type: 'pantalon' },
    { name: 'Chandail demi-zip crème', meta: 'Haut · laine · extensible', img: IMG.demizip, cat: 'Hauts', type: 'chandail' },
    { name: 'Surchemise grise', meta: 'Veste · laine · solide', img: IMG.surchemise, cat: 'Vestes', type: 'veste' },
  ];

  // Type précis d'un vêtement de la garde-robe (anciens états sans « type »)
  function typeOf(w) {
    if (w.type) return w.type;
    const n = w.name.toLowerCase();
    if (/t-shirt|tshirt/.test(n)) return 'tshirt';
    if (/jupe|robe/.test(n)) return 'jupe';
    if (/short/.test(n)) return 'short';
    if (/surchemise|veste|blouson|manteau/.test(n)) return 'veste';
    if (/chandail|pull|demi-zip/.test(n)) return 'chandail';
    if (/pantalon|jean/.test(n)) return 'pantalon';
    return { Hauts: 'chandail', Bas: 'pantalon', Vestes: 'veste' }[w.cat] || 'pantalon';
  }
  // Pièce d'exemple en magasin quand la caméra n'est pas disponible
  const STORE_IMG = { tshirt: IMG.tshirt, chandail: IMG.marine, veste: IMG.bomber, jupe: IMG.piece, short: IMG.piece };
  const TOP_ZONES = [
    [['Épaules', 'ok', '= 0 cm'], ['Poitrine', 'ok', '+1 cm · dans ta marge'], ['Taille', 'ok', '= 0 cm'], ['Manches', 'minor', '+2 cm · se replient'], ['Longueur', 'minor', '+1 cm']],
    [['Épaules', 'warn', '−2 cm · plus étroit'], ['Poitrine', 'ok', '= 0 cm'], ['Taille', 'ok', '= 0 cm'], ['Manches', 'warn', '−3 cm · plus courtes'], ['Longueur', 'ok', '= 0 cm']],
  ];
  const BOTTOM_ZONES = [
    [['Taille', 'ok', '= 0 cm'], ['Hanches', 'ok', '+1 cm · dans ta marge'], ['Longueur', 'minor', '+2 cm']],
    [['Taille', 'warn', '−2 cm · plus serré'], ['Hanches', 'ok', '= 0 cm'], ['Longueur', 'warn', '−3 cm · plus court']],
  ];

  /* ------------------------------------------------------------------ */
  /* État (gardé dans le navigateur de la personne qui teste)           */
  /* ------------------------------------------------------------------ */
  const DEFAULT_STATE = {
    hasWardrobe: true,
    traces: 6,
    compares: 7,
    gardes: 3,
    laisses: 4,
    cat: 'pantalon',
    cmpCat: 'pantalon',
    filter: 'Tout',
    wardrobe: WARDROBE,
    grenier: [
      { name: 'Jean noir', meta: 'Bas · denim · peu extensible', img: IMG.jeanNoir, cat: 'Bas', why: 'Ne me fait plus', kind: 'plus' },
      { name: 'Chandail en laine marine', meta: 'Haut · laine · extensible', img: IMG.marine, cat: 'Hauts', why: 'Usé ou abîmé', kind: 'plus' },
      { name: 'Pantalon large brun', meta: 'Bas · coton · solide', img: IMG.cargo, cat: 'Bas', why: 'Retour en ligne', kind: 'ligne' },
      { name: 'Surchemise noire', meta: 'Veste · laine · solide', img: IMG.bomber, cat: 'Vestes', why: 'Ne me fait plus', kind: 'plus' },
    ],
    grFilter: 'Tout',
    toggles: [true, false, true],
    profile: { prenom: 'Alex', nom: 'Tremblay', user: 'alex.t', email: '', genre: 'Non binaire', coupe: 'Les deux', grandeur: '172', unit: 'cm', taille: 'M',
      styles: ['Minimaliste', 'Vintage'], budget: '50 à 100 $', freq: 'Quelques fois par an', why: ['Arrêter les retours de colis', 'Acheter moins, mais mieux'], other: '', cgu: false },
    likes: { 'La taille': true, 'La longueur': true, 'Les hanches': true, 'Ajusté aux cuisses': false, 'Bouger à l’aise': true },
    cabine: [
      { name: 'Pantalon à pinces brun · friperie', img: IMG.chino, verdict: 'Prends-le · vs ton jean droit brun', when: 'Aujourd’hui' },
      { name: 'Surchemise grise', img: IMG.surchemise, verdict: 'Essaie-le · vs ta surchemise', when: 'Il y a 3 jours' },
      { name: 'Chandail marine', img: IMG.marine, verdict: 'Passe · vs ton chandail', when: 'Il y a 1 semaine' },
    ],
  };
  const KEY = 'trace-proto-v2';
  // Noms qui décrivent mieux les photos (anciens états gardés dans le navigateur)
  const RENAMED = { 'Jean droit': 'Jean droit brun', 'Chino beige': 'Pantalon à pinces brun', 'T-shirt noir': 'T-shirt crème', 'Chandail gris': 'Chandail marine',
    'Chemise': 'Chandail demi-zip crème', 'Veste en jean': 'Surchemise grise', 'Chandail rayé': 'Chandail en laine marine', 'Pantalon cargo': 'Pantalon large brun',
    'Bomber': 'Surchemise noire', 'Chandail vert': 'Chandail marine', 'Pantalon gris · friperie': 'Pantalon à pinces brun · friperie' };
  function renameOld(st) {
    for (const k of ['wardrobe', 'grenier', 'cabine']) for (const w of st[k] || []) if (RENAMED[w.name]) w.name = RENAMED[w.name];
    return st;
  }
  let state = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return renameOld(Object.assign(clone(DEFAULT_STATE), s)); } catch (e) { /* stockage indisponible */ }
    return clone(DEFAULT_STATE);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ------------------------------------------------------------------ */
  /* Petits utilitaires d’affichage                                     */
  /* ------------------------------------------------------------------ */
  const ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M5 9h14M5 15h14"/>',
    home: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',
    scan: '<path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4"/><path d="M9 12h6"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    plain_plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    trash: '<path fill="{c}" stroke="none" d="M2.8 3.5h18.4a.8.8 0 0 1 .8.8v4.2H2V4.3a.8.8 0 0 1 .8-.8Z"/><path fill="{c}" stroke="none" fill-rule="evenodd" d="M2.9 9.6h18.2v12.1a.8.8 0 0 1-.8.8H3.7a.8.8 0 0 1-.8-.8Zm7.4 3.3h3.5v1.7h2.9L12 19.2l-4.6-4.6h2.9Z"/>',
    restore: '<path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/>',
    hanger: '<path d="M10 6a2 2 0 1 1 2 2v2.2L20.5 17a1 1 0 0 1-.6 1.8H4.1a1 1 0 0 1-.6-1.8L12 10.2"/>',
    box: '<path fill="{c}" stroke="none" d="M2.8 3.5h18.4a.8.8 0 0 1 .8.8v4.2H2V4.3a.8.8 0 0 1 .8-.8Z"/><path fill="{c}" stroke="none" fill-rule="evenodd" d="M2.9 9.6h18.2v12.1a.8.8 0 0 1-.8.8H3.7a.8.8 0 0 1-.8-.8Zm7.4 3.3h3.5v1.7h2.9L12 19.2l-4.6-4.6h2.9Z"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  };
  function icon(name, size = 22, color = 'currentColor', sw = 1.8) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name].replace(/\{c\}/g, color)}</svg>`;
  }
  function shape(id, size, color = '#265CF2', dashed = true) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="${SHAPE[id]}" stroke="${color}" stroke-width="2.4" ${dashed ? 'stroke-dasharray="4 3"' : ''} stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function badge(kind) {
    const c = kind === 'ok' || kind === 'bad' ? '#fff' : '#3A2E00';
    const g = {
      ok: '<path d="M5.4 9.4l2.4 2.4 4.8-5.2"/>',
      minor: '<path d="M5.2 9.8c1.1-1.5 2.4-1.5 3.8 0s2.7 1.5 3.8 0"/>',
      warn: `<path d="M9 5.2v4.6"/><circle cx="9" cy="12.6" r="1" fill="${c}" stroke="none"/>`,
      bad: `<path d="M9 5.2v4.6"/><circle cx="9" cy="12.6" r="1" fill="${c}" stroke="none"/>`,
    }[kind];
    const label = { ok: 'conforme', minor: 'petit écart', warn: 'écart', bad: 'trop différent' }[kind];
    return `<span class="badge ${kind}" role="img" aria-label="${label}"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${g}</svg></span>`;
  }
  function back(to, kind = 'back') {
    return `<a class="round-btn" href="#/${to}" aria-label="${kind === 'close' ? 'Fermer' : 'Retour'}">${icon(kind, 20)}</a>`;
  }
  function topbar(to, title, extra = '', kind = 'back') {
    return `<header class="topbar">${back(to, kind)}<h1 class="title">${title}</h1>${extra}</header>`;
  }
  function stepbar(to, n, kind = 'back') {
    return `<header class="topbar">${back(to, kind)}<span class="step-label">Étape ${n} sur 3</span></header>
            <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${n}"><span style="width:${n * 100 / 3}%"></span></div>`;
  }
  function nav(active) {
    const home = state.hasWardrobe ? 'accueil' : 'vide';
    return `<nav class="nav" aria-label="Navigation principale">
      <a href="#/${home}" ${active === 'home' ? 'aria-current="page"' : ''}>${icon('home', 22)}<span>Accueil</span></a>
      <a href="#/cmpcat" class="compare ${state.hasWardrobe ? '' : 'disabled'}" ${active === 'compare' ? 'aria-current="page"' : ''} aria-label="Comparer">
        ${icon('scan', 20, '#fff', 2)}<span>Comparer</span></a>
      <a href="#/cat" ${active === 'add' ? 'aria-current="page"' : ''}>${icon('plus', 22)}<span>Ajouter</span></a>
    </nav>`;
  }
  function photo(src, opts = {}) {
    const f = opts.dark ? 'filter:brightness(.55) saturate(.6)' : opts.light ? 'filter:grayscale(1) brightness(1.5)' : '';
    return `<img src="${src}" alt="${opts.alt || ''}" style="${f}" loading="lazy">`;
  }
  // Découpe la photo selon la forme du vêtement (en attendant la vraie détection)
  function scalePath(d, sx, sy) {
    let i = 0;
    return d.replace(/-?\d+(\.\d+)?/g, n => (+(i++ % 2 ? n * sy : n * sx)).toFixed(2));
  }
  function traceSvg(ref, x, y) {
    const isCard = ref.w > 0 && !ref.x;
    const left = isCard ? 77.5 - ref.w / 2 : x;
    const vbw = isCard ? ref.w / K : ref.w, vbh = isCard ? ref.h / K : ref.h;
    return `<svg style="left:${left}px;top:${y}px;overflow:visible" width="${ref.w}" height="${ref.h}" viewBox="0 0 ${vbw} ${vbh}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${ref.path}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".95"/>
      <path d="${ref.path}" fill="none" stroke="#265CF2" stroke-width="2.5" stroke-dasharray="7 5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function screen(cls, inner, navActive) {
    return `<section class="screen ${cls || ''} ${navActive !== undefined ? 'has-nav' : ''}">${inner}</section>${navActive !== undefined ? nav(navActive) : ''}`;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ------------------------------------------------------------------ */
  /* Écrans                                                              */
  /* ------------------------------------------------------------------ */
  const SCREENS = {};


  /* --- Compte : connexion et création (ligne 5 de la maquette) --- */
  const P = () => state.profile;
  function fieldHTML(label, key, type = 'text', placeholder = '', opts = {}) {
    const val = opts.value !== undefined ? opts.value : (P()[key] || '');
    return `<label class="fld ${opts.error ? 'err' : ''}" style="${opts.w ? 'flex:1;min-width:0' : ''}"><span>${label}</span>
      <span class="fld-box">${opts.prefix ? `<i class="pre">${opts.prefix}</i>` : ''}<input type="${type}" ${key ? `data-bind="${key}"` : `data-local="${opts.local || ''}"`} value="${esc(val)}" placeholder="${placeholder}" ${opts.auto ? `autocomplete="${opts.auto}"` : ''}>
      ${opts.reveal ? '<button type="button" class="reveal" data-action="reveal">Afficher</button>' : ''}</span>
      ${opts.help ? `<small>${opts.help}</small>` : ''}</label>`;
  }
  function chipsHTML(key, values, multi = false) {
    const cur = P()[key];
    return `<div class="row gap-8" style="flex-wrap:wrap" role="group">${values.map(v => {
      const on = multi ? cur.includes(v) : cur === v;
      return `<button class="chip ${on ? 'dark' : ''}" aria-pressed="${on}" data-action="pick" data-key="${key}" data-v="${esc(v)}" ${multi ? 'data-multi="1"' : ''}>${on ? '✓ ' : ''}${v}</button>`;
    }).join('')}</div>`;
  }
  function optHTML(key, label, multi, extra = '') {
    const on = multi ? P()[key].includes(label) : P()[key] === label;
    return `<button class="opt ${on ? 'on' : ''}" role="${multi ? 'checkbox' : 'radio'}" aria-checked="${on}" data-action="pick" data-key="${key}" data-v="${esc(label)}" ${multi ? 'data-multi="1"' : ''}>
      <i class="${multi ? 'box' : 'dot'}">${on && multi ? icon('check', 14, '#fff', 2.6) : ''}</i><span>${label}</span>${extra}</button>`;
  }
  function signupStep(n, back, title, sub, body, next = 'Continuer', skip = true) {
    return screen('', `
      <header class="topbar">${back ? `<a class="round-btn" href="#/${back}" aria-label="Retour">${icon('back', 20)}</a>` : ''}<span class="step-label">Étape ${n} sur 5</span></header>
      <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${n}"><span style="width:${n * 20}%"></span></div>
      <h1 class="title-l">${title}</h1><p class="small" style="font-size:14px;margin:8px 0 22px">${sub}</p>
      ${body}
      <div class="spacer"></div>
      <div class="actions"><button class="btn" data-action="next" data-step="${n}">${next}</button>
        ${skip ? `<a class="link" href="#/c${n + 4}">Passer cette étape</a>` : ''}${n === 1 ? '<a class="link" href="#/c1">Déjà un compte ? Se connecter</a>' : ''}</div>`);
  }
  function loginScreen(params) {
    const err = params.get('erreur') === '1';
    return screen('', `
      <header class="topbar">${back('o1')}</header>
      <div class="app-mark"><img src="img/favicon.svg?v=2" alt="Trace" width="56" height="56"></div>
      <h1 class="title-xl" style="margin:16px 0 6px">Bon retour</h1>
      <p class="small" style="font-size:14px;margin-bottom:22px">Connecte-toi pour retrouver tes traces et ton bilan.</p>
      <div class="stack gap-16">
        ${fieldHTML('Courriel ou nom d’utilisateur', null, 'text', 'nom@exemple.com', { local: 'id', value: LOGIN.id, error: err, auto: 'username' })}
        ${fieldHTML('Mot de passe', null, 'password', 'Ton mot de passe', { local: 'pw', value: LOGIN.pw, error: err, reveal: true, auto: 'current-password' })}
      </div>
      ${err ? `<div class="card err-line" role="alert"><span class="badge bad">${'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"><path d="M9 5.2v4.6"/><circle cx="9" cy="12.6" r="1" fill="#fff" stroke="none"/></svg>'}</span><span>Courriel ou mot de passe incorrect. Vérifie-les ou réinitialise ton mot de passe.</span></div>` : ''}
      <a href="#/c3" class="small" style="align-self:flex-end;font-weight:600;color:#2a4da0;margin:12px 0 18px">Mot de passe oublié ?</a>
      <button class="btn" data-action="login">Se connecter</button>
      <div class="or"><span>ou</span></div>
      <div class="stack gap-12"><button class="btn ghost" data-action="sso">Continuer avec Apple</button><button class="btn ghost" data-action="sso">Continuer avec Google</button></div>
      <div class="spacer"></div>
      <a class="link" href="#/c4" style="padding-top:24px">Pas encore de compte ? Créer un compte</a>`);
  }
  const LOGIN = { id: '', pw: '' };
  SCREENS.c1 = loginScreen;
  SCREENS.c2 = () => { LOGIN.id = LOGIN.id || 'alex@exemple.com'; LOGIN.pw = LOGIN.pw || 'motdepasse'; return loginScreen(new URLSearchParams('erreur=1')); };
  SCREENS.c3 = () => screen('', `
    <header class="topbar">${back('c1')}</header>
    <h1 class="title-xl" style="margin:16px 0 8px">Mot de passe oublié</h1>
    <p class="small" style="font-size:14px;margin-bottom:24px">Entre ton courriel : on t’envoie un lien pour choisir un nouveau mot de passe.</p>
    ${fieldHTML('Courriel', null, 'email', 'nom@exemple.com', { local: 'reset', value: '', auto: 'email' })}
    <button class="btn" style="margin-top:24px" data-action="reset">Envoyer le lien</button>
    <div class="spacer"></div>
    <a class="link" href="#/c1">Retour à la connexion</a>`);
  SCREENS.c4 = () => signupStep(1, 'o4', 'Crée ton compte', 'Tes traces sont gardées dans ton compte, sur tous tes appareils.', `
    <div class="stack gap-16">
      <div class="row gap-10" style="align-items:flex-start">${fieldHTML('Prénom', 'prenom', 'text', 'Alex', { w: 1, auto: 'given-name' })}${fieldHTML('Nom', 'nom', 'text', 'Tremblay', { w: 1, auto: 'family-name' })}</div>
      ${fieldHTML('Nom d’utilisateur', 'user', 'text', 'alex.t', { prefix: '@', help: 'Visible seulement dans ton profil.', auto: 'username' })}
      ${fieldHTML('Courriel', 'email', 'email', 'nom@exemple.com', { auto: 'email' })}
      ${fieldHTML('Mot de passe', null, 'password', '8 caractères minimum', { local: 'newpw', value: '', reveal: true, auto: 'new-password' })}
      <button class="cgu" role="checkbox" aria-checked="${P().cgu}" data-action="cgu"><i class="box">${P().cgu ? icon('check', 14, '#fff', 2.6) : ''}</i><span>J’accepte les conditions d’utilisation et la politique de confidentialité.</span></button>
    </div>`, 'Continuer', false);
  SCREENS.c5 = () => signupStep(2, 'c4', 'Parle-nous de toi', 'Pour te proposer les bonnes coupes. Tout est facultatif.', `
    <p class="lbl">Genre</p>${chipsHTML('genre', ['Femme', 'Homme', 'Non binaire', 'Préfère ne pas dire'])}
    <p class="lbl">Coupes que tu portes</p>
    <div class="seg" role="tablist">${['Femme', 'Homme', 'Les deux'].map(v => `<button role="tab" aria-current="${P().coupe === v}" data-action="pick" data-key="coupe" data-v="${v}">${v}</button>`).join('')}</div>
    <p class="lbl">Ta grandeur</p>
    <div class="row gap-10">${fieldHTML('', 'grandeur', 'text', P().unit === 'cm' ? '172' : '5 pi 8 po', { w: 1 })}
      <div class="seg" style="width:130px">${['cm', 'pi/po'].map(v => `<button aria-current="${P().unit === v}" data-action="pick" data-key="unit" data-v="${v}">${v}</button>`).join('')}</div></div>
    <p class="lbl">Taille habituelle en haut</p>${chipsHTML('taille', ['XS', 'S', 'M', 'L', 'XL', 'Je ne sais pas'])}`);
  const STYLES = [['Minimaliste', 'tshirt'], ['Classique', 'veste'], ['Streetwear', 'chandail'], ['Sportif', 'short'], ['Vintage', 'pantalon'], ['Chic', 'veste'], ['Décontracté', 'tshirt'], ['Bohème', 'jupe']];
  SCREENS.c6 = () => signupStep(3, 'c5', 'C’est quoi ton style ?', 'Choisis jusqu’à 3 styles. Trace s’en sert pour ses conseils, jamais pour te juger.', `
    <div class="grid-2" role="group" aria-label="Styles">${STYLES.map(([s, k]) => {
      const on = P().styles.includes(s);
      return `<button class="style-card ${on ? 'on' : ''}" aria-pressed="${on}" data-action="pick" data-key="styles" data-v="${s}" data-multi="1" data-max="3">
        <span class="vis">${shape(k, 36, on ? '#fff' : '#2A4DA0')}</span><b>${s}</b>${on ? `<span class="tick">${icon('check', 14, '#0b0b0d', 2.6)}</span>` : ''}</button>`;
    }).join('')}</div>
    <p class="small" style="margin-top:12px">${P().styles.length} / 3 choisis</p>`);
  SCREENS.c7 = () => signupStep(4, 'c6', 'Ton budget', 'Combien veux-tu mettre par pièce, en général ? Trace te prévient quand une pièce dépasse.', `
    <div class="stack gap-8" role="radiogroup">${['Moins de 50 $', '50 à 100 $', '100 à 200 $', 'Plus de 200 $', 'Ça dépend de la pièce'].map(v => optHTML('budget', v, false, v.includes('$') ? '<em>par pièce</em>' : '')).join('')}</div>
    <p class="lbl">Tu achètes des vêtements…</p>${chipsHTML('freq', ['Chaque semaine', 'Chaque mois', 'Quelques fois par an', 'Rarement'])}`);
  SCREENS.c8 = () => signupStep(5, 'c7', 'Pourquoi Trace ?', 'Qu’est-ce qui t’a donné envie de télécharger l’app ? Plusieurs choix possibles.', `
    <div class="stack gap-8">${['Arrêter les retours de colis', 'Trouver ma taille du premier coup', 'Acheter moins, mais mieux', 'Réduire mon impact sur la planète', 'Gagner du temps en magasin', 'Autre raison'].map(v => optHTML('why', v, true)).join('')}
    ${P().why.includes('Autre raison') ? fieldHTML('', 'other', 'text', 'Précise ta raison (facultatif)') : ''}</div>`, 'Créer mon compte', false);
  SCREENS.c9 = () => {
    const p = P(), list = a => a.length ? a.map(x => x.toLowerCase()).join(', ') : 'non précisé';
    return screen('', `
      <div class="big-icon dark" style="margin-top:50px">${icon('check', 44, '#fff', 2.4)}</div>
      <h1 class="title-xl center">Bienvenue, ${esc(p.prenom || 'toi')} !</h1>
      <p class="body center" style="margin-top:10px">Ton compte est prêt. Ajoute maintenant ton vêtement préféré : il deviendra ton guide de tailles.</p>
      <section class="recap"><b>Ton profil</b>
        <dl><dt>Style</dt><dd>${list(p.styles)}</dd><dt>Budget</dt><dd>${p.budget ? esc(p.budget) + (p.budget.includes('$') ? ' par pièce' : '') : 'non précisé'}</dd><dt>Objectif</dt><dd>${esc(list(p.why.filter(w => w !== 'Autre raison').concat(p.other ? [p.other] : [])))}</dd></dl></section>
      <p class="tiny" style="margin-top:12px">Tu peux tout modifier dans Paramètres.</p>
      <div class="spacer"></div>
      <div class="actions"><a class="btn" href="#/cat">Ajouter mon premier préféré</a><a class="link" href="#/vide">Plus tard</a></div>`);
  };

  /* --- Premier lancement --- */
  SCREENS.o1 = () => screen('', `
    <div class="spacer"></div>
    <div class="stack gap-24" style="align-items:center">
      <div class="app-icon"><img src="img/favicon.svg?v=2" alt="" width="140" height="140"></div>
      <img src="img/logo-trace-bleu.svg?v=2" alt="Trace" width="150" height="38" style="margin-top:10px">
      <p class="body" style="font-size:16px">Porte ce que tu aimes déjà.</p>
    </div>
    <div class="spacer"></div>
    <div class="actions">
      <a class="btn" href="#/o2">Commencer</a>
      <a class="link" href="#/c1">J’ai déjà mes traces</a>
    </div>`);

  SCREENS.o2 = () => screen('', `
    <header class="row" style="justify-content:space-between;margin:20px 0 26px">
      <h1 class="title-xl">Comment ça marche</h1><a href="#/o3" style="font-size:14px;font-weight:600">Passer</a></header>
    <div class="stack gap-16">
      ${[['1', 'Ajoute un vêtement que tu aimes', 'Une photo à plat, chez toi. Il devient ton guide de tailles.'],
         ['2', 'Compare en magasin', 'Prends la pièce en photo : Trace la compare à tes vêtements du même type.'],
         ['3', 'Décide en un mot', 'Prends-le, essaie-le ou passe : Trace te dit pourquoi.']].map(([n, t, d]) => `
        <div class="card pad row gap-16" style="align-items:flex-start;padding:20px 16px">
          <span class="tint" style="width:56px;height:56px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;flex-shrink:0">${n}</span>
          <div class="stack gap-8"><b style="font-size:16px">${t}</b><span class="small">${d}</span></div></div>`).join('')}
    </div>
    <div class="spacer"></div>
    <div class="row gap-8" style="justify-content:center;margin:24px 0 0" aria-hidden="true"><i style="width:10px;height:8px;border-radius:4px;background:#D5D8DF"></i><i style="width:28px;height:8px;border-radius:4px;background:#14336B"></i><i style="width:10px;height:8px;border-radius:4px;background:#D5D8DF"></i></div>
    <div class="actions"><a class="btn" href="#/o3">Suivant</a></div>`);

  SCREENS.o3 = () => screen('', `
    <div class="spacer"></div>
    <div style="width:160px;height:160px;border-radius:50%;background:#fff;box-shadow:var(--shadow);display:flex;align-items:center;justify-content:center;margin:0 auto 40px">
      <span class="tint" style="width:64px;height:64px;display:flex;align-items:center;justify-content:center">${icon('camera', 30, '#14336B')}</span></div>
    <h1 class="title-l" style="margin-bottom:16px">Trace a besoin de la caméra</h1>
    <p class="body">Pour photographier tes vêtements et les pièces en magasin. La caméra ne sert qu’au moment où tu l’ouvres.</p>
    <div class="spacer"></div>
    <div class="actions"><button class="btn" data-action="askcam">Autoriser la caméra</button><a class="link" href="#/o4">Plus tard</a></div>`);

  SCREENS.o4 = () => screen('', `
    <h1 class="title-xl" style="margin:20px 0 12px">Tes données, ton choix</h1>
    <p class="body" style="margin-bottom:28px">Trace enregistre les contours et les mesures de tes vêtements. Jamais ton corps.</p>
    <div class="stack gap-12">
      ${['Photos effacées après la mesure : seule la trace est gardée', 'Améliorer Trace avec des données anonymes', 'Recevoir des conseils d’entretien'].map((t, i) => `
        <div class="card row gap-16" style="padding:16px;justify-content:space-between">
          <span id="tg${i}" style="font-size:14px;font-weight:500;line-height:1.35">${t}</span>
          <button class="switch" role="switch" aria-labelledby="tg${i}" aria-checked="${state.toggles[i]}" data-action="toggle" data-i="${i}"></button></div>`).join('')}
    </div>
    <p class="small" style="margin-top:20px">Tu peux changer ces réglages à tout moment dans Paramètres › Confidentialité.</p>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/c4">J’accepte et je continue</a>
      <button class="link" data-action="toast" data-msg="Politique de confidentialité : texte juridique à rédiger et valider.">Lire la politique de confidentialité</button></div>`);

  /* --- Accueil --- */
  SCREENS.vide = () => screen('', `
    <header style="margin:20px 0 28px"><h1 class="title-xl">Salut Alex,</h1><p class="small" style="font-size:14px;margin-top:6px">Bienvenue dans ta garde-robe Trace.</p></header>
    <div class="card" style="padding:20px">
      <div class="tint frame-dashed" style="width:180px;height:180px;margin:20px auto 32px;border-color:#2A4DA0;border-width:1.5px"></div>
      <h2 style="font-size:20px;margin-bottom:10px">Ta garde-robe est vide</h2>
      <p class="small" style="font-size:14px;margin-bottom:20px">Commence par ton vêtement préféré : celui qui te va parfaitement. Il deviendra ton guide de tailles.</p>
      <a class="btn" href="#/cat">+ Ajouter mon premier préféré</a>
    </div>
    <p class="small" style="margin-top:20px">Comparer sera disponible après ton premier ajout.</p>`, 'home');

  function itemCard(it) {
    const inner = `<div class="ph">${photo(it.img, it)}</div><b>${it.name}</b>`;
    return it.link ? `<a class="card item" href="#/${it.link}">${inner}</a>` : `<div class="card item">${inner}</div>`;
  }
  function addCard() { return `<a class="card item add" href="#/cat">${icon('plain_plus', 28)}Ajouter</a>`; }
  SCREENS.accueil = () => screen('', `
    <header class="row gap-12" style="margin:12px 0 18px">
      <span class="avatar" aria-hidden="true">${esc((state.profile.prenom || '?')[0].toUpperCase())}</span>
      <div style="flex:1"><h1 style="font-size:22px">Salut ${esc(state.profile.prenom || 'toi')},</h1><p class="small">Ravi de te revoir dans ta garde-robe.</p></div>
      <a class="round-btn" href="#/param" aria-label="Paramètres">${icon('menu', 20)}</a>
    </header>
    <section class="bilan" aria-label="Mon bilan">
      <div class="head"><b>Mon bilan</b><a class="btn-glass" href="#/bilan">Visualiser</a></div>
      <div class="row gap-8">
        <div class="glass"><strong>${state.traces}</strong><span>traces</span></div>
        <div class="glass"><strong>2</strong><span>retours évités</span></div>
        <div class="glass"><strong>${state.compares}</strong><span>comparés</span></div>
      </div>
    </section>
    <div class="row gap-10" style="margin-top:14px">
      <a class="card shortcut" href="#/grenier"><span class="dot">${icon('box', 20, '#2A4DA0')}</span><span><b>Le grenier</b><span>${state.grenier.length} archivé${state.grenier.length > 1 ? 's' : ''}</span></span></a>
      <a class="card shortcut" href="#/cabine"><span class="dot">${icon('hanger', 20, '#2A4DA0')}</span><span><b>Ma cabine</b><span>${state.cabine.length} pièces à essayer</span></span></a>
    </div>
    <div class="section-head"><h2 class="h-section">Hauts</h2><span class="small">3 traces</span><a class="chip" href="#/garderobe" data-filter="Hauts">Voir tout</a></div>
    <div class="hscroll">${[{ name: 'T-shirt crème', img: IMG.tshirt }, { name: 'Chandail demi-zip crème', img: IMG.demizip }, { name: 'Chandail marine', img: IMG.marine }].map(itemCard).join('')}${addCard()}</div>
    <div class="section-head"><h2 class="h-section">Bas</h2><span class="small">3 traces</span><a class="chip" href="#/garderobe" data-filter="Bas">Voir tout</a></div>
    <div class="hscroll">${[{ name: 'Jean droit brun', img: IMG.jean, link: 'fiche' }, { name: 'Pantalon à pinces brun', img: IMG.chino }, { name: 'Jean noir', img: IMG.jeanNoir }].map(itemCard).join('')}${addCard()}</div>
    <div class="section-head"><h2 class="h-section">Vestes</h2><span class="small">3 traces</span><a class="chip" href="#/garderobe" data-filter="Vestes">Voir tout</a></div>
    <div class="hscroll">${[{ name: 'Surchemise grise', img: IMG.surchemise }, { name: 'Surchemise noire', img: IMG.bomber }, { name: 'Surchemise bleu-gris', img: IMG.coupeVent }].map(itemCard).join('')}${addCard()}</div>`, 'home');

  /* --- Garde-robe & fiche --- */
  let sheet = null; // index du vêtement à mettre au grenier
  let sheetWhy = 'Il ne me fait plus';
  const WHY = ['Il ne me fait plus', 'Il est usé ou abîmé', 'Commandé en ligne : il ne fait pas', 'Autre raison'];
  const WHY_TAG = { 'Il ne me fait plus': ['Ne me fait plus', 'plus'], 'Il est usé ou abîmé': ['Usé ou abîmé', 'plus'], 'Commandé en ligne : il ne fait pas': ['Retour en ligne', 'ligne'], 'Autre raison': ['Autre raison', 'plus'] };
  SCREENS.garderobe = () => {
    const list = state.wardrobe.map((w, i) => [w, i]).filter(([w]) => state.filter === 'Tout' || w.cat === state.filter);
    const n = state.wardrobe.length;
    const w = sheet !== null ? state.wardrobe[sheet] : null;
    return screen('', `
      <header class="topbar" style="align-items:flex-start">${back('accueil')}<div style="flex:1;min-width:0"><h1 class="title-xl" style="white-space:nowrap;font-size:24px">Ma garde-robe</h1><p class="small">${n} préféré${n > 1 ? 's' : ''}</p></div><a class="pill-glass" href="#/grenier">${icon('box', 16, '#2A4DA0')}Le grenier</a></header>
      <label class="search">${icon('search', 18, '#6B6F7A')}<input type="search" placeholder="Rechercher un vêtement" aria-label="Rechercher un vêtement"></label>
      <div class="seg lg-tabs" style="margin:16px 0" role="tablist" aria-label="Filtrer">
        ${['Tout', 'Hauts', 'Bas', 'Vestes'].map(f => `<button role="tab" aria-selected="${state.filter === f}" aria-current="${state.filter === f}" data-action="filter" data-f="${f}">${f}</button>`).join('')}
      </div>
      ${list.length ? `<div class="grid-2">${list.map(([w, i]) => {
        const inner = `<div class="ph">${photo(w.img)}</div><b>${w.name}</b><span>${w.meta}</span>`;
        const card = w.link ? `<a class="card wcard" href="#/${w.link}">${inner}</a>` : `<div class="card wcard">${inner}</div>`;
        return `<div class="wcard-wrap">${card}<button class="mini-glass" data-action="trash" data-i="${i}" aria-label="Mettre « ${esc(w.name)} » au grenier">${icon('trash', 18)}</button></div>`;
      }).join('')}</div>` : '<p class="small center" style="margin-top:30px">Rien dans cette catégorie.</p>'}
`, 'home') + (w ? sheetHtml(w) : '');
  };
  function sheetHtml(w) {
    return `<div class="veil" data-action="closesheet"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Mettre au grenier">
        <i class="grab"></i>
        <h2>Mettre « ${esc(w.name)} » au grenier ?</h2>
        <p class="small" style="font-size:14px;margin:6px 0 16px">Il ne servira plus de repère pour comparer. Tu pourras le remettre à tout moment.</p>
        <b style="font-size:13px">Pourquoi ?</b>
        <div class="stack gap-8" style="margin:10px 0 18px" role="radiogroup">${WHY.map(r => `<button class="radio-row" role="radio" aria-checked="${sheetWhy === r}" data-action="why" data-v="${esc(r)}"><i></i>${r}</button>`).join('')}</div>
        <button class="btn" data-action="archive">Mettre au grenier</button>
        <button class="link-btn" data-action="closesheet">Annuler</button>
      </div>`;
  }

  SCREENS.grenier = () => {
    const f = state.grFilter;
    const list = state.grenier.map((g, i) => [g, i]).filter(([g]) => f === 'Tout' || (f === 'Ne me font plus' ? g.kind === 'plus' : g.kind === 'ligne'));
    const n = state.grenier.length;
    return screen('', `
      <header class="topbar" style="align-items:flex-start">${back('accueil')}<div><h1 class="title-xl">Le grenier</h1><p class="small">${n} vêtement${n > 1 ? 's' : ''} archivé${n > 1 ? 's' : ''}</p></div></header>
      <label class="search">${icon('search', 18, '#6B6F7A')}<input type="search" placeholder="Rechercher dans le grenier" aria-label="Rechercher dans le grenier"></label>
      <div class="seg lg-tabs" style="margin:16px 0" role="tablist" aria-label="Filtrer">
        ${['Tout', 'Ne me font plus', 'Retours en ligne'].map(x => `<button role="tab" aria-selected="${f === x}" aria-current="${f === x}" data-action="grfilter" data-f="${x}">${x}</button>`).join('')}
      </div>
      ${list.length ? `<div class="grid-2">${list.map(([g, i]) => `<div class="wcard-wrap"><div class="card wcard"><div class="ph">${photo(g.img)}</div><b>${g.name}</b><span class="tag">${g.why}</span></div><button class="mini-glass" data-action="restore" data-i="${i}" aria-label="Remettre « ${esc(g.name)} » dans ma garde-robe">${icon('restore', 16)}</button></div>`).join('')}</div>`
        : '<p class="small center" style="margin-top:30px">Le grenier est vide ici.</p>'}
      <p class="note-dash">Les vêtements du grenier ne servent plus de repère pour comparer.</p>`, 'home');
  };

  SCREENS.fiche = () => screen('', `
    ${topbar('garderobe', 'Jean droit brun')}
    <div class="card row gap-16" style="padding:14px">
      <div style="width:150px;height:170px;display:flex;align-items:center;justify-content:center">${photo(IMG.jean, { alt: 'Jean droit brun' })}</div>
      <dl class="measures" style="flex:1;margin:0">
        ${[['Taille', '39 cm'], ['Hanches', '51 cm'], ['Cuisse', '31 cm'], ['Entrejambe', '78 cm'], ['Bas', '17 cm']].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}
      </dl>
    </div>
    <p class="tiny" style="margin:10px 0 18px">Mesures à plat · ± 1 cm</p>
    <h2 style="font-size:14px;margin-bottom:10px">Composition</h2>
    <div class="row gap-8"><span class="chip sm">98 % coton</span><span class="chip sm">2 % élasthanne</span></div>
    <div class="card" style="padding:12px 14px;margin-top:14px">
      <p class="tiny" style="font-weight:700;letter-spacing:.06em;margin-bottom:10px">ÉLASTICITÉ</p>
      <div class="elastic">${['Rigide', 'Un peu', 'Moyen', 'Très'].map((l, i) => `<div><i class="${i <= 1 ? 'on' : ''}"></i><span class="${i === 1 ? 'on' : ''}">${l}</span></div>`).join('')}</div>
    </div>
    <h2 style="font-size:14px;margin:18px 0 10px">Ce que tu aimes de ce fit</h2>
    <div class="row gap-8" style="flex-wrap:wrap">
      ${Object.keys(state.likes).map(k => `<button class="chip sm ${state.likes[k] ? 'dark' : ''}" aria-pressed="${state.likes[k]}" data-action="like" data-k="${esc(k)}">${state.likes[k] ? '✓ ' : ''}${k}</button>`).join('')}
    </div>
    <p class="small" style="margin:14px 0">Trace compare d’abord ces zones. Porté depuis 2023 : s’il s’use, sa trace reste.</p>
    <div class="card" style="padding:14px;font-size:12px;font-weight:500">Entretien : à l’envers, eau froide, séchage à l’air.</div>
    <div class="actions"><a class="btn soft" href="#/verif">Modifier</a>${state.wardrobe.some(w => w.link === 'fiche') ? `<button class="btn ghost" data-action="trash" data-i="${state.wardrobe.findIndex(w => w.link === 'fiche')}">${icon('box', 18)}Mettre au grenier</button>` : ''}</div>`, 'home') + (sheet !== null && state.wardrobe[sheet] ? sheetHtml(state.wardrobe[sheet]) : '');

  /* --- Ajouter un vêtement --- */
  function catPicker(key, head, title, sub, next) {
    return screen('', `
    ${head}
    <h1 class="title-l">${title}</h1>
    <p class="small" style="font-size:14px;margin:8px 0 24px">${sub}</p>
    <div class="grid-2" role="group" aria-label="Type de vêtement">
      ${CATS.map(c => `<button class="cat-tile" aria-pressed="${state[key] === c.id}" data-action="cat" data-k="${key}" data-c="${c.id}">
        <span class="ic">${shape(c.id, 46, state[key] === c.id ? '#fff' : '#2A4DA0')}</span>${c.label}</button>`).join('')}
    </div>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/${next}">Continuer</a></div>`);
  }
  SCREENS.cat = () => catPicker('cat', stepbar(state.hasWardrobe ? 'accueil' : 'vide', 1, 'close'),
    'Quel type de vêtement ?', 'Choisis un vêtement qui te va parfaitement. Les repères de mesure changent selon le type.', 'photo');
  SCREENS.cmpcat = () => catPicker('cmpCat', `<header class="topbar">${back(state.hasWardrobe ? 'accueil' : 'vide', 'close')}</header>`,
    'Que veux-tu comparer ?', 'Choisis le type de pièce que tu as en main. Trace la compare à tes vêtements du même type.', 'scan');

  function guideShape(catId, w = 200, h = 210) {
    const pants = catId === 'pantalon';
    const d = pants ? PATH.guide : SHAPE[catId];
    const vb = pants ? '-20 -10 200 207' : '4 2 56 60';
    const k = pants ? 1 : 0.3; // épaisseur relative au viewBox
    return `<svg width="${w}" height="${h}" viewBox="${vb}" aria-hidden="true">
      <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="${6 * k}" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#265CF2" stroke-width="${3 * k}" stroke-dasharray="${10 * k} ${7 * k}" stroke-linejoin="round"/></svg>`;
  }
  // Viseur caméra : vidéo en direct + repère par-dessus
  function camView(overlay, h, controls = '') {
    return `<div class="cam" style="height:${h}px">
      <video data-cam playsinline muted autoplay></video>
      <div class="cam-overlay">${overlay}</div>
      <p class="cam-status" role="status">Activation de la caméra…</p>
      ${controls ? `<div class="cam-controls">${controls}</div>` : ''}</div>`;
  }
  SCREENS.photo = params => {
    const c = CATS.find(x => x.id === state.cat) || CATS[2];
    const tag = params && params.get('mode') === 'tag';
    const T = tag
      ? { title: 'Vise son étiquette', sub: 'Composition et taille du fabricant', overlay: '<div class="tag-frame"></div>',
          checks: ['Bon éclairage', 'Texte net et lisible', 'L’étiquette en entier dans le cadre'],
          shot: 'tag', to: 'ad2', msg: 'Lecture de l’étiquette…', label: 'Lire l’étiquette' }
      : { title: `Pose ${c.noun} à plat`, sub: '0 / 6 points détectés', overlay: guideShape(c.id, 190, 200),
          checks: ['Bon éclairage', 'Fond contrasté (plancher, drap)', 'Le vêtement en entier dans le cadre'],
          shot: 'add', to: 'verif', msg: 'Mesure en cours…', label: 'Prendre la photo' };
    return screen('white', `
      ${stepbar('cat', 2)}
      <h1 class="title-m" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T.title}</h1>
      <p class="small" style="margin:4px 0 14px">${T.sub}</p>
      ${camView(T.overlay, 360, `<div class="seg on-cam" role="tablist"><a role="tab" ${tag ? '' : 'aria-current="true"'} href="#/photo">Vêtement</a><a role="tab" ${tag ? 'aria-current="true"' : ''} href="#/photo?mode=tag">Étiquette</a></div>`)}
      <div class="spacer"></div>
      <ul class="checks" style="padding:0;margin:0 0 14px">${T.checks.map(x => `<li>○ &nbsp;${x}</li>`).join('')}</ul>
      <button class="shutter" aria-label="${T.label}" data-action="shoot" data-shot="${T.shot}" data-to="${T.to}" data-msg="${T.msg}"></button>`);
  };

  SCREENS.verif = () => screen('', `
    ${stepbar('photo', 3)}
    <h1 class="title-l" style="margin-bottom:18px">Vérifie tes mesures</h1>
    <div class="row gap-16" style="align-items:flex-start;margin-bottom:24px">
      <div class="card" style="width:104px;height:120px;padding:6px;flex-shrink:0;display:flex;justify-content:center;overflow:hidden">${photo(SHOTS.add || IMG.jean, { alt: 'Ton vêtement' })}</div>
      <div class="stack gap-10"><span class="chip sm" style="align-self:flex-start;font-weight:600">Confiance : bonne</span>
        <p class="small">Mesures calculées par ton téléphone, sans objet de référence. Corrige si besoin.</p></div>
    </div>
    <div class="stack gap-8">
      ${[['Taille', 82], ['Cuisse', 30], ['Entrejambe', 78], ['Longueur', 104]].map(([k, v], i) => `
        <div class="mrow"><label for="m${i}">${k}</label><span><input id="m${i}" inputmode="decimal" value="${v}"> cm</span></div>`).join('')}
    </div>
    <div class="stack gap-8" style="margin-top:16px">
      <div class="mrow" style="box-shadow:none;border:1px solid var(--line);background:transparent"><label for="nom">Nom :</label><input id="nom" value="${curCat().item}" style="width:200px;text-align:left"></div>
      <div class="row gap-8"><div class="mrow" style="flex:1;box-shadow:none;border:1px solid var(--line);background:transparent;font-size:13px">Matière : coton</div>
        <div class="mrow" style="flex:1;box-shadow:none;border:1px solid var(--line);background:transparent;font-size:13px">Extensible : peu</div></div>
    </div>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/ad4" data-action="added">Ajouter à ma garde-robe</a></div>`);

  SCREENS.ad1 = () => SCREENS.photo(new URLSearchParams('mode=tag'));

  SCREENS.ad2 = () => screen('', `
    ${topbar('photo?mode=tag', 'Étiquette lue')}
    <div class="card row gap-16" style="padding:16px">
      ${SHOTS.tag ? `<img src="${SHOTS.tag}" alt="Étiquette photographiée" style="width:96px;height:96px;object-fit:cover;border-radius:14px;flex-shrink:0">` : '<span class="tint" style="width:96px;height:96px;flex-shrink:0"></span>'}
      <div class="stack gap-4"><b style="font-size:15px">Pantalon · Taille 32/32</b><span class="small">Coton 98 %, élasthanne 2 %</span><span class="small">Lavage 30 °C</span></div>
    </div>
    <p class="small" style="margin-top:16px;padding:16px;border:1.5px dashed #2A4DA0;border-radius:16px">Les tailles d’étiquette varient selon les marques. Pour un guide fiable, ajoute aussi une photo à plat.</p>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/photo">Ajouter une photo à plat</a><a class="btn ghost" href="#/verif">Continuer sans photo</a></div>`);

  SCREENS.ad3 = () => screen('white', `
    <header class="topbar">${back('photo')}</header>
    <div class="frame-dashed" style="width:200px;height:260px;margin:24px auto 40px;border-radius:24px;overflow:hidden;position:relative">
      <img src="${IMG.jean}" alt="" style="position:absolute;width:190px;left:5px;top:70px;filter:blur(2px)"></div>
    <div class="card err-card"><h2>Vêtement coupé</h2><p class="small">Recule pour que le vêtement soit en entier dans le cadre, bien à plat, puis reprends la photo.</p></div>
    <div class="spacer"></div>
    <div class="actions"><a class="btn ghost" href="#/photo">Reprendre la photo</a></div>`);

  SCREENS.ad4 = params => screen('', `
    <div class="big-icon dark">${icon('check', 44, '#fff', 2.4)}</div>
    <h1 class="title-xl center">${params && params.get('scanned') ? state.wardrobe[state.wardrobe.length - 1].name + ' ajouté' : curCat().item + ' ajouté' + (curCat().fem ? 'e' : '')}</h1>
    <p class="body center" style="margin-top:12px">${curCat().fem ? 'Elle' : 'Il'} sert maintenant de repère pour comparer ${curCat().plural.replace('les ', 'tous les ').replace('tous les vestes', 'toutes les vestes').replace('tous les jupes', 'toutes les jupes')}.</p>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/garderobe">Voir ma garde-robe</a><a class="btn ghost" href="#/cat">Ajouter un autre vêtement</a></div>`);

  /* --- Comparer en magasin --- */
  SCREENS.scan = params => {
    const code = params && params.get('mode') === 'code';
    const c = CATS.find(x => x.id === state.cmpCat) || CATS[2];
    const have = state.wardrobe.filter(w => typeOf(w) === c.id).length;
    const to = !have ? 'cp2' : 'resultat';
    const T = code
      ? { intro: `Vise le code produit sur l’étiquette ou la boîte. Trace retrouve la pièce et la compare à tous ${c.plural.replace(/^les /, 'tes ')}.`, label: 'Scanner le code produit', msg: 'Recherche du produit…' }
      : { intro: `Prends la pièce en photo, tenue devant toi. Trace la compare à tous ${c.plural.replace(/^les /, 'tes ')}.`, label: 'Comparer', msg: `Comparaison avec ${c.plural.replace(/^les /, 'tes ')}…` };
    const mode = code ? '?mode=code' : '';
    return screen('white', `
    <header class="topbar">${back('cmpcat')}<a class="pill-glass" href="#/cmpcat" style="margin:0 0 0 auto">${shape(c.id, 18, '#2A4DA0', false)}${c.label}</a></header>
    ${camView(guideShape(c.id, 210, 220), 440, `<div class="seg on-cam" role="tablist"><a role="tab" ${code ? '' : 'aria-current="true"'} href="#/scan">Vêtement</a><a role="tab" ${code ? 'aria-current="true"' : ''} href="#/scan?mode=code">Code produit</a></div>`)}
    <div class="spacer"></div>
    <p style="font-size:14px;font-weight:500;line-height:1.45;margin:0 0 16px">${T.intro}</p>
    <button class="shutter" aria-label="${T.label}" data-action="shoot" data-shot="store" data-to="${to}" data-msg="${T.msg}"></button>`);
  };

  function resultOther(params) {
    const c = CATS.find(x => x.id === state.cmpCat);
    const refs = state.wardrobe.filter(w => typeOf(w) === c.id);
    const i = Math.min(refs.length - 1, Math.max(0, +(params.get('i') || 0)));
    const ref = refs[i];
    const verdict = i % 2 ? 'try' : 'take';
    const top = !['jupe', 'short'].includes(c.id);
    const zones = (top ? TOP_ZONES : BOTTOM_ZONES)[i % 2];
    const nm = ref.name.toLowerCase(), pl = c.plural.replace(/^les /, 'tes ');
    const buttons = `<button class="btn" data-action="decide" data-d="take">Je le prends</button><button class="btn ghost" data-action="decide" data-d="pass">Je passe</button>`;
    const clip = `clip-path:path('${scalePath(SHAPE[c.id].split(' M')[0], 200 / 64, 200 / 64)}')`;
    return screen('', `
      ${topbar('scan', 'Résultat', '<span class="chip sm" style="font-weight:500">Confiance moyenne · ± 1 cm</span>')}
      <div class="bubble">Proche de ${Math.ceil(refs.length / 2)} de ${pl.replace(/^tes /, 'tes ' + refs.length + ' ')}</div>
      <div class="card trace-card"><div class="trace-other">
        <img src="${SHOTS.store || STORE_IMG[c.id]}" alt="Pièce photographiée en magasin" style="${SHOTS.store ? clip : ''}">
        <svg viewBox="0 0 64 64" aria-hidden="true"><path d="${SHAPE[c.id]}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" opacity=".95"/><path d="${SHAPE[c.id]}" fill="none" stroke="#265CF2" stroke-width=".8" stroke-dasharray="2.4 1.7" stroke-linejoin="round"/></svg>
      </div></div>
      <div class="legend" aria-hidden="true"><span><i class="photo"></i>Pièce en magasin (photo)</span><span><i class="trace"></i>Ton ${nm} (tracé)</span></div>
      <div class="verdict ${verdict}" role="status"><small>Notre avis, comparé à ton ${nm}</small><strong>${VERDICT[verdict]}</strong></div>
      <p style="font-size:13px;font-weight:600;margin:18px 0 10px">Comparé à tous ${pl} · fais défiler</p>
      <div class="refs" role="group" aria-label="Choisir le vêtement de référence">
        ${refs.map((r, j) => `<a class="card ref" href="#/resultat?i=${j}" aria-pressed="${j === i}" data-keep-scroll><div class="ph">${photo(r.img)}</div><b>${r.name}</b></a>`).join('')}
      </div>
      <h2 style="font-size:15px;margin:22px 0 12px">Comparé avec ton ${nm}</h2>
      <div class="zones">${zones.map(([k, kind, t]) => `<div class="zone"><b>${k}</b>${badge(kind)}<span>${t}</span></div>`).join('')}</div>
      <div class="actions row-2">${buttons}</div>
      <button class="btn soft" style="margin-top:12px" data-action="cabine" data-ref="" data-name="${esc(ref.name)}" data-v="${verdict}">Ajouter à ma cabine</button>`);
  }
  function result(noMatch, params) {
    if (state.cmpCat && state.cmpCat !== 'pantalon' && !noMatch) return resultOther(params);
    const i = Math.max(0, REFS.findIndex(r => r.id === params.get('ref')));
    const ref = REFS[i];
    const verdict = noMatch ? 'pass' : ref.verdict;
    const zones = (noMatch && NO_MATCH[ref.id]) || ref.zones;
    const route = noMatch ? 'aucun' : 'resultat';
    const p = noMatch ? { x: 27.5, y: 17, w: 100, h: 206 } : { x: 19, y: 15, w: 117.07, h: 208.21 };
    const buttons = verdict === 'pass'
      ? `<button class="btn" data-action="decide" data-d="pass">Je passe</button><button class="btn ghost" data-action="decide" data-d="take">L’essayer</button>`
      : `<button class="btn" data-action="decide" data-d="take">Je le prends</button><button class="btn ghost" data-action="decide" data-d="pass">Je passe</button>`;
    return screen('', `
      ${topbar('scan', 'Résultat', '<span class="chip sm" style="font-weight:500">Confiance moyenne · ± 1 cm</span>')}
      <div class="bubble">${noMatch ? 'Aucun de tes 5 pantalons ne correspond' : 'Proche de 2 de tes 5 pantalons'}</div>
      <div class="card trace-card">
        <div class="trace-stage">
          <img src="${SHOTS.store || IMG.piece}" alt="Pièce photographiée en magasin" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;object-fit:${SHOTS.store ? 'cover' : 'fill'};${SHOTS.store ? `clip-path:path('${scalePath(PATH.jean, p.w / 117.07, p.h / 208.21)}')` : ''}">
          ${traceSvg(ref, ref.x, ref.y || 15)}
        </div>
      </div>
      <div class="legend" aria-hidden="true"><span><i class="photo"></i>Pièce en magasin (photo)</span><span><i class="trace"></i>Ton ${ref.name.toLowerCase()} (tracé)</span></div>
      <div class="verdict ${verdict}" role="status"><small>Notre avis, comparé à ton ${ref.name.toLowerCase()}</small><strong>${VERDICT[verdict]}</strong></div>
      <p style="font-size:13px;font-weight:600;margin:18px 0 10px">Comparé à tous tes pantalons · fais défiler</p>
      <div class="refs" role="group" aria-label="Choisir le pantalon de référence">
        ${REFS.map((r, j) => `<a class="card ref" href="#/${route}?ref=${r.id}" aria-pressed="${j === i}" data-keep-scroll><div class="ph">${photo(r.img, r)}</div><b>${r.name}</b></a>`).join('')}
      </div>
      <h2 style="font-size:15px;margin:22px 0 12px">Comparé avec ton ${ref.name.toLowerCase()}</h2>
      <div class="zones">${zones.map(([k, kind, t]) => `<div class="zone"><b>${k}</b>${badge(kind)}<span>${t}</span></div>`).join('')}</div>
      <div class="actions row-2">${buttons}</div>
      <button class="btn soft" style="margin-top:12px" data-action="cabine" data-ref="${ref.id}" data-v="${verdict}">Ajouter à ma cabine</button>`);
  }
  SCREENS.resultat = p => result(false, p);
  SCREENS.aucun = p => result(true, p);

  SCREENS.cp2 = () => {
    const c = CATS.find(x => x.id === state.cmpCat) || CATS[2];
    const un = c.fem ? 'une' : 'un', lbl = c.label.toLowerCase();
    return screen('', `
    <header class="topbar">${back('scan')}</header>
    <div class="card" style="width:200px;height:200px;margin:10px auto 26px;display:flex;align-items:center;justify-content:center">${shape(c.id, 130, '#2A4DA0')}</div>
    <h1 class="title-m center">Tu n’as pas encore de ${lbl} préféré${c.fem ? 'e' : ''}</h1>
    <p class="body center" style="margin-top:14px">Trace compare une pièce à tes vêtements du même type. Ajoute ${un} ${lbl} qui te va bien, puis reviens.</p>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/cat" data-action="setcat" data-c="${c.id}">Ajouter ${un} ${lbl}</a><a class="btn ghost" href="#/cmpcat">Comparer un autre type</a></div>`);
  };

  SCREENS.cp3 = () => screen('white', `
    <header class="topbar">${back('scan')}</header>
    <div class="frame-dashed" style="width:200px;height:260px;margin:24px auto 40px;border-radius:24px;display:flex;align-items:center;justify-content:center;overflow:hidden">
      <img src="${IMG.piece}" alt="" style="width:110px;transform:rotate(-16deg);filter:blur(1.5px)"></div>
    <div class="card err-card"><h2>La pièce est trop inclinée</h2><p class="small">Tiens-la bien droite, à bout de bras, entièrement dans le cadre. Évite les reflets.</p></div>
    <div class="spacer"></div>
    <div class="actions"><a class="btn ghost" href="#/scan">Reprendre la photo</a></div>`);

  SCREENS.cp4 = () => screen('', `
    <div class="big-icon dark">${icon('check', 44, '#fff', 2.4)}</div>
    <h1 class="title-xl center">Bon choix</h1>
    <p class="body center" style="margin-top:12px">Tu l’as déjà scanné : ajoute-le à ta garde-robe en un geste, il deviendra un nouveau repère.</p>
    <div class="card" style="padding:16px;margin-top:28px"><b style="font-size:14px">Conseil d’entretien</b><p class="small" style="margin-top:6px">Coton rigide : lave-le à l’envers, à froid, pour garder la coupe.</p></div>
    <div class="spacer"></div>
    <div class="actions"><button class="btn" data-action="addscanned">L’ajouter à ma garde-robe</button><a class="btn soft" href="#/accueil">Plus tard</a></div>`);

  SCREENS.cp5 = () => screen('', `
    <div class="big-icon light">+1</div>
    <h1 class="title-xl center">C’est noté</h1>
    <p class="body center" style="margin-top:12px">Pas ton fit : tu passes. Ton bilan est mis à jour.</p>
    <div class="card" style="padding:18px 16px;margin-top:28px;font-size:15px;font-weight:600">${state.laisses} vêtements laissés : pas ton fit</div>
    <div class="spacer"></div>
    <div class="actions"><a class="btn" href="#/accueil">Retour à l’accueil</a><a class="btn ghost" href="#/scan">Comparer une autre pièce</a></div>`);

  SCREENS.cabine = () => screen('', `
    ${topbar('accueil', 'Ma cabine')}
    <p class="small" style="font-size:14px;margin:-6px 0 22px">Les pièces déjà comparées, à essayer avant de décider.</p>
    <div class="stack gap-12">
      ${state.cabine.length ? '' : '<p class="small center" style="margin-top:30px">Rien à essayer pour l’instant.</p>'}
      ${state.cabine.map((c, i) => `<a class="card row gap-16" style="padding:12px 14px" href="#/essai?i=${i}">
        <span style="width:84px;height:84px;display:flex;align-items:center;justify-content:center;flex-shrink:0">${photo(c.img)}</span>
        <span class="stack gap-4" style="flex:1"><b style="font-size:15px">${c.name}</b><span class="tiny">${c.when}</span></span>
        ${icon('chev', 20)}</a>`).join('')}
    </div>`);

  // Mesures à plat des pièces en cabine (exemples)
  const DIMS = {
    pantalon: [['Taille', '40 cm'], ['Hanches', '52 cm'], ['Cuisse', '32 cm'], ['Entrejambe', '77 cm'], ['Bas', '19 cm']],
    tshirt: [['Épaules', '47 cm'], ['Poitrine', '54 cm'], ['Manches', '22 cm'], ['Longueur', '70 cm']],
    chandail: [['Épaules', '48 cm'], ['Poitrine', '56 cm'], ['Manches', '63 cm'], ['Longueur', '68 cm']],
    veste: [['Épaules', '49 cm'], ['Poitrine', '58 cm'], ['Manches', '64 cm'], ['Longueur', '70 cm']],
    jupe: [['Taille', '36 cm'], ['Hanches', '50 cm'], ['Longueur', '62 cm']],
    short: [['Taille', '40 cm'], ['Hanches', '53 cm'], ['Cuisse', '33 cm'], ['Longueur', '45 cm']],
  };
  // Une pièce de la cabine : déjà comparée, il reste à dire si on la garde
  SCREENS.essai = params => {
    const i = +(params.get('i') || 0), c = state.cabine[i];
    if (!c) return SCREENS.cabine();
    return screen('', `
      ${topbar('cabine', 'À essayer')}
      <h1 class="title-m">${c.name}</h1>
      <p class="small" style="margin:4px 0 16px">${c.when}</p>
      <div class="card row gap-16" style="padding:14px">
        <div style="width:150px;height:190px;display:flex;align-items:center;justify-content:center">${photo(c.img)}</div>
        <dl class="measures" style="flex:1;margin:0">${(DIMS[c.type || typeOf(c)] || DIMS.pantalon).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
      </div>
      <p class="tiny" style="margin:10px 0 0">Mesures à plat · ± 1 cm</p>
      <p class="body" style="margin-top:18px">Tu l’as essayé ? Dis-le à Trace : il apprend de chaque essayage.</p>
      <div class="spacer"></div>
      <div class="actions row-2"><button class="btn" data-action="keep" data-i="${i}">Je le garde</button><button class="btn ghost" data-action="giveback" data-i="${i}">Je le retourne</button></div>
      <p class="tiny center" style="margin:12px 0 4px">Gardé : il rejoint ta garde-robe. Retourné : il va au grenier.</p>`);
  };

  let period = 'Depuis le début';
  SCREENS.bilan = () => {
    const wait = state.cabine.length, total = state.gardes + state.laisses + wait;
    const pct = v => (total ? v / total * 100 : 0).toFixed(1);
    const cats = ['Hauts', 'Bas', 'Vestes'].map(c => [c, state.wardrobe.filter(w => w.cat === c).length]);
    const why = [['Trop serré à la taille', 2], ['Trop court', 1], ['Coupe trop ample', 1]];
    return screen('', `
      ${topbar('accueil', 'Mon bilan')}
      <p class="small" style="font-size:14px;margin:-4px 0 14px">Ce que tes traces et tes comparaisons t’ont évité.</p>
      <div class="seg lg-tabs" style="margin-bottom:16px" role="tablist" aria-label="Période">
        ${['Ce mois-ci', '3 mois', 'Depuis le début'].map(x => `<button role="tab" aria-selected="${period === x}" aria-current="${period === x}" data-action="period" data-f="${x}">${x}</button>`).join('')}
      </div>
      <section class="bilan"><div class="row gap-8">
        <div class="glass"><strong>${state.wardrobe.length}</strong><span>traces actives</span></div>
        <div class="glass"><strong>2</strong><span>retours évités</span></div>
        <div class="glass"><strong>${state.compares}</strong><span>comparés</span></div>
      </div></section>
      <div class="card bcard">
        <b>Tes comparaisons</b><span class="small">${total} pièces comparées en magasin</span>
        <div class="stackbar" aria-hidden="true"><i class="c-g" style="width:${pct(state.gardes)}%"></i><i class="c-r" style="width:${pct(state.laisses)}%"></i><i class="c-y" style="width:${pct(wait)}%"></i></div>
        <a class="brow" href="#/garderobe"><i class="c-g"></i>Achetés et gardés<b>${state.gardes}</b>${icon('chev', 18, '#6B6F7A')}</a>
        <div class="brow"><i class="c-r"></i>Laissés : pas ton fit<b>${state.laisses}</b><span style="width:18px"></span></div>
        <a class="brow" href="#/cabine"><i class="c-y"></i>En attente d’essayage<b>${wait}</b>${icon('chev', 18, '#6B6F7A')}</a>
      </div>
      <div class="card bcard">
        <b>Pourquoi tu les as laissés</b>
        ${why.map(([l, v]) => `<div class="hbar"><span>${l}</span><b>${v}</b><div><i style="width:${v / 4 * 100}%"></i></div></div>`).join('')}
      </div>
      <div class="card bcard">
        <b>Ta garde-robe</b><span class="small">${state.wardrobe.length} traces servent de repère</span>
        <div class="tiles">${cats.map(([c, v]) => `<div><strong>${v}</strong><span>${c}</span></div>`).join('')}</div>
        <a class="brow" href="#/grenier">${icon('box', 18, '#2A4DA0')}Au grenier : ${state.grenier.length} vêtements archivés<b></b>${icon('chev', 18, '#6B6F7A')}</a>
      </div>
      <div class="card impact"><b>Ton impact</b><div class="row"><div><strong>2</strong><span>colis en moins sur la route</span></div><div><strong>${state.laisses}</strong><span>achats évités : pas ton fit</span></div></div></div>
      <p class="tiny" style="margin:12px 0 20px">Valeurs fictives.</p>`);
  };

  SCREENS.param = () => screen('', `
    ${topbar('accueil', 'Paramètres')}
    <div class="card row gap-16" style="padding:18px 16px;margin-bottom:20px"><span class="avatar" style="width:56px;height:56px" aria-hidden="true">${esc((state.profile.prenom || '?')[0].toUpperCase())}</span><span class="stack gap-4"><b style="font-size:16px">${esc(state.profile.prenom + ' ' + state.profile.nom)}</b><span class="small" style="font-size:12px">@${esc(state.profile.user)}</span><span class="small" style="font-size:12px">${state.traces} traces enregistrées</span></span></div>
    <div class="stack gap-10">
      ${[['Langue · Français'], ['Accessibilité'], ['Confidentialité et données', 'o4'], ['Notifications'], ['Aide et nous joindre'], ['À propos de Trace']].map(([t, to]) => to
        ? `<a class="list-row" href="#/${to}">${t}${icon('chev', 20)}</a>`
        : `<button class="list-row" data-action="toast" data-msg="« ${t} » n’est pas encore prototypé.">${t}${icon('chev', 20)}</button>`).join('')}
    </div>
    <p class="small" style="font-size:12px;margin-top:20px">Accessibilité : taille du texte et contraste élevé.</p>`);

  /* ------------------------------------------------------------------ */
  /* Caméra (vraie caméra du téléphone ou de l’ordinateur)              */
  /* ------------------------------------------------------------------ */
  const SHOTS = {}; // photos prises pendant la séance (gardées en mémoire seulement)
  let stream = null;
  const camOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext;
  async function openStream() {
    if (stream && stream.getVideoTracks().some(t => t.readyState === 'live')) return stream;
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    return stream;
  }
  function stopCamera() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
  async function startCamera(video) {
    const box = video.closest('.cam'), status = box.querySelector('.cam-status');
    if (!camOK()) { box.classList.add('off'); status.textContent = 'Caméra indisponible ici : la photo est simulée.'; return; }
    try {
      const s = await openStream();
      if (!document.body.contains(video)) return;
      video.srcObject = s; await video.play();
      box.classList.add('live'); status.hidden = true;
    } catch (e) {
      box.classList.add('off');
      status.textContent = e && e.name === 'NotAllowedError'
        ? 'Caméra refusée : autorise-la dans les réglages du navigateur. En attendant, la photo est simulée.'
        : 'Caméra indisponible : la photo est simulée.';
    }
  }
  function capture() {
    const v = app.querySelector('video[data-cam]');
    if (!v || !v.videoWidth) return null;
    const max = 1000, r = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * r); c.height = Math.round(v.videoHeight * r);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const box = v.closest('.cam'); box.classList.add('flash'); setTimeout(() => box.classList.remove('flash'), 250);
    return c.toDataURL('image/jpeg', 0.85);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); else { const v = app.querySelector('video[data-cam]'); if (v) startCamera(v); } });

  /* ------------------------------------------------------------------ */
  /* Routeur et interactions                                            */
  /* ------------------------------------------------------------------ */
  const app = document.getElementById('app');
  let lastRoute = '';

  function render() {
    const raw = (location.hash || '#/o1').slice(2);
    const [name, query] = raw.split('?');
    const key = SCREENS[name] ? name : 'o1';
    const params = new URLSearchParams(query || '');
    const prev = app.querySelector('.screen');
    const keep = lastRoute.split('?')[0] === key && prev ? prev.scrollTop : 0;
    const refsScroll = prev && prev.querySelector('.refs') ? prev.querySelector('.refs').scrollLeft : 0;
    if (key !== 'garderobe' && key !== 'fiche') sheet = null;
    app.innerHTML = SCREENS[key](params);
    const scr = app.querySelector('.screen');
    if (keep) { scr.scrollTop = keep; scr.style.animation = 'none'; const r = scr.querySelector('.refs'); if (r) r.scrollLeft = refsScroll; }
    lastRoute = raw;
    document.title = 'Trace · ' + (scr.querySelector('h1') ? scr.querySelector('h1').textContent : 'Prototype');
    markScenario(key);
    const v = app.querySelector('video[data-cam]');
    if (v) startCamera(v); else stopCamera();
  }

  function go(route) { location.hash = '#/' + route; }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    app.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function analyse(msg, to) {
    const o = document.createElement('div'); o.className = 'analyse'; o.innerHTML = `<div class="spinner" aria-hidden="true"></div><span>${msg}</span>`;
    app.appendChild(o); setTimeout(() => go(to), 900);
  }

  app.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.bind) { P()[t.dataset.bind] = t.value; save(); }
    if (t.dataset.local === 'id') LOGIN.id = t.value;
    if (t.dataset.local === 'pw') LOGIN.pw = t.value;
  });
  app.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) {
      const f = e.target.closest('[data-filter]');
      if (f) { state.filter = f.dataset.filter; save(); }
      return;
    }
    const a = el.dataset.action;
    if (a === 'already') { state.hasWardrobe = true; save(); }
    if (a === 'reveal') { const i = el.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.textContent = show ? 'Masquer' : 'Afficher'; }
    if (a === 'login') {
      if (!LOGIN.id.trim() || !LOGIN.pw.trim()) { go('c1?erreur=1'); return; }
      state.hasWardrobe = true; save(); go('accueil');
    }
    if (a === 'sso') { state.hasWardrobe = true; save(); toast('Connexion simulée.'); setTimeout(() => go('accueil'), 700); }
    if (a === 'reset') { const v = (app.querySelector('[data-local="reset"]') || {}).value || 'ton courriel'; toast(`Lien envoyé à ${v}. Vérifie aussi tes courriels indésirables.`); setTimeout(() => go('c1'), 1800); }
    if (a === 'cgu') { P().cgu = !P().cgu; save(); render(); }
    if (a === 'pick') {
      const k = el.dataset.key, v = el.dataset.v, p = P();
      if (el.dataset.multi) {
        const i = p[k].indexOf(v);
        if (i >= 0) p[k].splice(i, 1);
        else if (el.dataset.max && p[k].length >= +el.dataset.max) { toast(`Maximum ${el.dataset.max} choix.`); return; }
        else p[k].push(v);
      } else p[k] = p[k] === v && k !== 'coupe' && k !== 'unit' ? '' : v;
      save(); render();
    }
    if (a === 'next') {
      const n = +el.dataset.step;
      if (n === 1) {
        if (!P().prenom.trim()) { toast('Entre ton prénom pour continuer.'); return; }
        if (!P().cgu) { toast('Accepte les conditions pour continuer.'); return; }
      }
      if (n === 5) { state.hasWardrobe = false; save(); go('c9'); return; }
      go('c' + (n + 4));
    }
    if (a === 'onboarded') { state.hasWardrobe = false; save(); }
    if (a === 'added') { state.hasWardrobe = true; state.traces += 1; save(); }
    if (a === 'setcat') { state.cat = el.dataset.c; save(); }
    if (a === 'toggle') { const i = +el.dataset.i; state.toggles[i] = !state.toggles[i]; el.setAttribute('aria-checked', state.toggles[i]); save(); }
    if (a === 'filter') { state.filter = el.dataset.f; save(); render(); }
    if (a === 'addscanned') {
      const ct = state.cmpCat || 'pantalon', cc = CATS.find(x => x.id === ct);
      state.wardrobe.push(ct === 'pantalon' ? { name: 'Pantalon kaki à pinces', meta: 'Bas · scanné en magasin', img: SHOTS.store || IMG.piece, cat: 'Bas', type: 'pantalon' }
        : { name: cc.label + ' scanné' + (cc.fem ? 'e' : ''), meta: 'Scanné en magasin', img: SHOTS.store || STORE_IMG[ct], cat: { tshirt: 'Hauts', chandail: 'Hauts', veste: 'Vestes', jupe: 'Bas', short: 'Bas' }[ct], type: ct });
      state.traces += 1; state.cat = ct; save(); go('ad4?scanned=1');
    }
    if (a === 'keep' || a === 'giveback') {
      const [c] = state.cabine.splice(+el.dataset.i, 1); const t = c.type || typeOf(c);
      const item = { name: c.name.replace(/ · friperie$/, ''), meta: 'Essayé et ' + (a === 'keep' ? 'gardé' : 'retourné'), img: c.img, type: t, cat: { tshirt: 'Hauts', chandail: 'Hauts', veste: 'Vestes' }[t] || 'Bas' };
      if (a === 'keep') { state.wardrobe.push(item); state.gardes += 1; save(); toast(`« ${item.name} » rejoint ta garde-robe.`); go('garderobe'); }
      else { state.grenier.unshift(Object.assign(item, { why: 'Retourné après essayage', kind: 'ligne' })); state.laisses += 1; save(); toast(`« ${item.name} » est au grenier.`); go('grenier'); }
    }
    if (a === 'grfilter') { state.grFilter = el.dataset.f; save(); render(); }
    if (a === 'period') { period = el.dataset.f; render(); }
    if (a === 'trash') { e.preventDefault(); sheet = +el.dataset.i; sheetWhy = WHY[0]; render(); }
    if (a === 'why') { sheetWhy = el.dataset.v; render(); }
    if (a === 'closesheet') { sheet = null; render(); }
    if (a === 'archive' && sheet !== null) {
      const [w] = state.wardrobe.splice(sheet, 1); const [why, kind] = WHY_TAG[sheetWhy];
      state.grenier.unshift(Object.assign({}, w, { why, kind })); sheet = null; save(); toast(`« ${w.name} » est au grenier.`); go('grenier');
    }
    if (a === 'restore') {
      const [g] = state.grenier.splice(+el.dataset.i, 1); const w = Object.assign({}, g); delete w.why; delete w.kind;
      state.wardrobe.push(w); save(); render(); toast(`« ${g.name} » est de retour dans ta garde-robe.`);
    }
    if (a === 'like') { const k = el.dataset.k; state.likes[k] = !state.likes[k]; save(); render(); }
    if (a === 'cat') { state[el.dataset.k || 'cat'] = el.dataset.c; save(); render(); }
    if (a === 'toast') { toast(el.dataset.msg); }
    if (a === 'shoot') {
      if (el.dataset.shot) { const img = capture(); if (img) SHOTS[el.dataset.shot] = img; }
      analyse(el.dataset.msg, el.dataset.to);
    }
    if (a === 'askcam') {
      if (!camOK()) { toast('Caméra indisponible sur ce navigateur : les photos seront simulées.'); go('o4'); return; }
      openStream().then(() => { stopCamera(); go('o4'); })
        .catch(() => { toast('Caméra refusée : tu pourras l’autoriser plus tard.'); setTimeout(() => go('o4'), 1200); });
    }
    if (a === 'decide') {
      state.compares += 1;
      if (el.dataset.d === 'pass') { state.laisses += 1; save(); go('cp5'); } else { state.gardes += 1; save(); go('cp4'); }
    }
    if (a === 'cabine') {
      const ref = REFS.find(r => r.id === el.dataset.ref);
      const other = !ref, c = CATS.find(x => x.id === state.cmpCat);
      state.cabine.unshift({ name: SHOTS.store ? 'Pièce photographiée' : other ? c.label + ' en magasin' : 'Pantalon kaki à pinces', img: SHOTS.store || (other ? STORE_IMG[c.id] : IMG.piece), verdict: `${VERDICT[el.dataset.v]} · vs ton ${(other ? el.dataset.name : ref.name).toLowerCase()}`, when: 'À l’instant', ref: other ? '' : ref.id, type: other ? c.id : 'pantalon' });
      save(); go('cabine');
    }
  });

  /* Panneau de scénarios (bureau) */
  const SCENARIOS = [
    ['o1', 'Premier lancement', 'Bienvenue → données'],
    ['c1', 'Connexion', 'J’ai déjà mes traces'],
    ['c4', 'Créer un compte', '5 étapes'],
    ['accueil', 'Accueil', 'garde-robe remplie'],
    ['vide', 'Accueil vide', 'après l’onboarding'],
    ['cat', 'Ajouter un vêtement', '3 étapes'],
    ['photo?mode=tag', 'Ajouter par l’étiquette', ''],
    ['cmpcat', 'Comparer : choisir le type', ''],
    ['scan', 'Comparer en magasin', 'résultat jean droit brun'],
    ['aucun', 'Aucune correspondance', 'verdict Passe'],
    ['cp2', 'Aucun vêtement de ce type', ''],
    ['ad3', 'Photo à reprendre', 'ajout'],
    ['cp3', 'Photo à reprendre', 'en magasin'],
    ['cabine', 'Ma cabine', ''],
    ['bilan', 'Mon bilan', 'données'],
    ['grenier', 'Le grenier', 'vêtements archivés'],
    ['garderobe', 'Mettre au grenier', 'poubelle sur une carte'],
    ['param', 'Paramètres', ''],
  ];
  const list = document.getElementById('scenarios');
  list.innerHTML = SCENARIOS.map(([r, t, d], i) => `<li><a href="#/${r}" data-r="${r}"><b>${i + 1}.</b><span>${t}${d ? ` <small>· ${d}</small>` : ''}</span></a></li>`).join('');
  function markScenario(key) { list.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.r === key)); }
  document.getElementById('reset').addEventListener('click', () => { state = clone(DEFAULT_STATE); save(); render(); toast('Données de test réinitialisées.'); });

  window.addEventListener('hashchange', render);
  render();
})();
