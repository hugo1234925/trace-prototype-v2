/* Trace · plug-in navigateur (prototype cliquable)
   Même direction artistique que l'app : blanc et bleu nuit, verre liquide, tracés en pointillé bleu.
   La page « Maison Simons » est une maquette d’'étude : produits, prix et chiffres sont fictifs. */
(function () {
  'use strict';

  const KEY = 'trace-plugin-v1';
  const DEFAULT = { installed: false, connected: false, size: '32', ref: 'jean', panel: true, cart: null, removed: false };
  let state = load();
  function load() { try { return Object.assign({}, DEFAULT, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return Object.assign({}, DEFAULT); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* stockage indisponible */ } }

  /* ---------- Données ---------- */
  // Mesures à plat en cm (demi-tour de taille, demi-tour de hanches, longueur extérieure, demi-ouverture du bas)
  const MINE = {
    jean: { name: 'Jean droit brun', img: 'img/jean-droit.jpg', W: 39.5, H: 52, L: 104, O: 21 },
    chino: { name: 'Pantalon à pinces brun', img: 'img/chino-beige.jpg', W: 40.5, H: 53, L: 101, O: 20 },
    noir: { name: 'Jean noir', img: 'img/jean-noir.jpg', W: 38, H: 50.5, L: 102, O: 19 },
    large: { name: 'Pantalon large brun', img: 'img/cargo.jpg', W: 41.5, H: 55, L: 104, O: 24 },
    gris: { name: 'Jean gris', img: 'img/jogging.jpg', W: 39, H: 51.5, L: 103, O: 21 },
  };
  const SIZES = {
    '30': { W: 37, H: 49.5, L: 102, O: 20 },
    '31': { W: 38.25, H: 51, L: 103, O: 20.5 },
    '32': { W: 39.5, H: 52, L: 103.5, O: 20.5 },
    '33': { W: 41, H: 53.5, L: 104, O: 21 },
    '34': { W: 42.5, H: 55, L: 104.5, O: 21.5 },
  };
  const GRADED = ['31', '32', '33'];
  const PRODUCT = { name: 'Pantalon à pinces', color: 'Kaki', price: '98,00 $', img: 'img/piece-magasin.jpg', material: '98 % coton, 2 % élasthanne' };
  const VERDICT = { take: 'Prends-le', try: 'Essaie-le', pass: 'Passe' };
  // Fiabilité du guide des tailles de chaque boutique (écart entre le guide et les vêtements reçus, rapporté par les utilisateurs de Trace)
  const SHOPS = {
    sillon: { name: 'Maison Simons', url: 'maison-simons.exemple/pantalons/pinces-kaki', level: 'high', bars: 3, label: 'Fiables',
      detail: 'Les pièces reçues correspondent au guide : écart moyen de 0,5 cm, d’après 412 essayages d’utilisateurs Trace.', returns: 'Retours gratuits sous 30 jours' },
    express: { name: 'Mode Express', url: 'mode-express.exemple/pantalons/pinces-kaki', level: 'low', bars: 1, label: 'Peu fiables',
      detail: 'Le guide est le même pour toute la boutique et les pièces reçues s’en écartent souvent de 3 à 5 cm, d’après 168 essayages.', returns: 'Retours payants · 7,95 $' },
  };

  function compare(size, ref) {
    const s = SIZES[size], m = MINE[ref];
    const z = [
      ['Taille', (s.W - m.W) * 2, 2, 4],
      ['Hanches', (s.H - m.H) * 2, 2, 4],
      ['Longueur', s.L - m.L, 1.5, 3],
      ['Bas de jambe', (s.O - m.O) * 2, 2, 4],
    ].map(([k, d, ok, warn]) => {
      const a = Math.abs(d), kind = a <= ok * 0.5 ? 'ok' : a <= ok ? 'minor' : a <= warn ? 'warn' : 'bad';
      const v = Math.round(d * 2) / 2, t = v === 0 ? '= 0 cm' : (v > 0 ? '+' : '−') + String(Math.abs(v)).replace('.', ',') + ' cm';
      const why = kind === 'ok' || kind === 'minor' ? (v === 0 ? '' : ' · dans ta marge') : k === 'Longueur' ? (v < 0 ? ' · plus court' : ' · ourlet possible') : v < 0 ? ' · plus serré' : ' · plus ample';
      return [k, kind, t + why];
    });
    const verdict = z.some(x => x[1] === 'bad') ? 'pass' : z.some(x => x[1] === 'warn') ? 'try' : 'take';
    return { zones: z, verdict };
  }
  function bestSize(ref) {
    const rank = { take: 0, try: 1, pass: 2 };
    const gap = sz => { const a = SIZES[sz], m = MINE[ref]; return Math.abs(a.W - m.W) * 2 + Math.abs(a.H - m.H) * 2 + Math.abs(a.L - m.L) + Math.abs(a.O - m.O) * 2; };
    return Object.keys(SIZES).sort((a, b) => (rank[compare(a, ref).verdict] - rank[compare(b, ref).verdict]) || gap(a) - gap(b))[0];
  }

  /* ---------- Dessin ---------- */
  const S = 2.2; // px par cm
  function pantsPath(p, cx, top) {
    const W = p.W * S / 2, H = p.H * S / 2, R = 30 * S, L = p.L * S, O = p.O * S, xo = H * 0.98;
    const pts = [[-W, 0], [W, 0], [H, R], [xo, L], [xo - O, L], [0, R], [-(xo - O), L], [-xo, L], [-H, R]];
    return 'M' + pts.map(([x, y]) => `${(cx + x).toFixed(1)} ${(top + y).toFixed(1)}`).join(' L') + ' Z';
  }
  function nesting(size, ref) {
    const w = 300, h = 268, cx = w / 2, top = 10, m = MINE[ref];
    // Écarts entre la taille et ton vêtement grossis ×2,5 pour qu'ils restent lisibles à cette échelle
    const amp = {}; for (const k of ['W', 'H', 'L', 'O']) amp[k] = m[k] + (SIZES[size][k] - m[k]) * 2.5;
    const piece = pantsPath(amp, cx, top), mine = pantsPath(m, cx, top);
    const pw = amp.H * S, ph = amp.L * S;
    return `<svg class="nest" viewBox="0 0 ${w} ${h}" role="img" aria-label="Photo du pantalon en taille ${size}, avec le tracé de ton ${m.name.toLowerCase()} et sa marge par-dessus">
      <defs><clipPath id="cut"><path d="${piece}"/></clipPath></defs>
      <image href="${PRODUCT.img}" x="${(cx - pw / 2).toFixed(1)}" y="${top}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" preserveAspectRatio="none" clip-path="url(#cut)"/>
      <path d="${mine}" fill="none" stroke="rgba(38,92,242,.22)" stroke-width="${2 * 1 * S * 2}" stroke-linejoin="round"/>
      <path d="${mine}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <path d="${mine}" fill="none" stroke="#265CF2" stroke-width="2.2" stroke-dasharray="7 5" stroke-linejoin="round"/>
    </svg>`;
  }

  /* ---------- Petits éléments ---------- */
  const ICON = {
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    fwd: '<path d="M9 5l7 7-7 7"/>',
    reload: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
    lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z"/>',
    puzzle: '<path d="M10 4h4v3a2 2 0 1 0 4 0V4h2v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6h3a2 2 0 1 0 0-4H4V4z"/>',
    bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    trash: '<path fill="{c}" stroke="none" d="M2.8 3.5h18.4a.8.8 0 0 1 .8.8v4.2H2V4.3a.8.8 0 0 1 .8-.8Z"/><path fill="{c}" stroke="none" fill-rule="evenodd" d="M2.9 9.6h18.2v12.1a.8.8 0 0 1-.8.8H3.7a.8.8 0 0 1-.8-.8Zm7.4 3.3h3.5v1.7h2.9L12 19.2l-4.6-4.6h2.9Z"/>',
    ruler: '<path d="M4 15 15 4l5 5L9 20zM8 11l2 2M11 8l2 2M14 5l2 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    sync: '<path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    box: '<path fill="{c}" stroke="none" d="M2.8 3.5h18.4a.8.8 0 0 1 .8.8v4.2H2V4.3a.8.8 0 0 1 .8-.8Z"/><path fill="{c}" stroke="none" fill-rule="evenodd" d="M2.9 9.6h18.2v12.1a.8.8 0 0 1-.8.8H3.7a.8.8 0 0 1-.8-.8Zm7.4 3.3h3.5v1.7h2.9L12 19.2l-4.6-4.6h2.9Z"/>',
    hanger: '<path d="M10 6a2 2 0 1 1 2 2v2.2L20.5 17a1 1 0 0 1-.6 1.8H4.1a1 1 0 0 1-.6-1.8L12 10.2"/>',
  };
  const icon = (n, s = 20, c = 'currentColor', w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n].replace(/\{c\}/g, c)}</svg>`;
  const logo = (s = 28) => `<img src="img/favicon.svg?v=2" alt="" width="${s}" height="${s}" style="border-radius:${s * 0.24}px">`;
  function badge(kind) {
    const c = kind === 'ok' || kind === 'bad' ? '#fff' : '#3A2E00';
    const g = { ok: '<path d="M5.4 9.4l2.4 2.4 4.8-5.2"/>', minor: '<path d="M5.2 9.8c1.1-1.5 2.4-1.5 3.8 0s2.7 1.5 3.8 0"/>', warn: `<path d="M9 5.2v4.6"/><circle cx="9" cy="12.6" r="1" fill="${c}" stroke="none"/>`, bad: '<path d="M6.2 6.2l5.6 5.6M11.8 6.2l-5.6 5.6"/>' };
    return `<span class="pbadge ${kind}"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${g[kind]}</svg></span>`;
  }

  /* ---------- Fenêtre de navigateur ---------- */
  function browser(url, page, opts = {}) {
    const ext = state.installed
      ? `<button class="ext ${state.panel && opts.panel ? 'on' : ''}" data-action="panel" aria-label="Ouvrir Trace" aria-pressed="${!!(state.panel && opts.panel)}">${logo(22)}${opts.badge ? `<i>${opts.badge}</i>` : ''}</button>`
      : `<span class="ext ghost" aria-hidden="true">${icon('puzzle', 18, '#6B6F7A')}</span>`;
    return `<div class="win">
      <div class="win-bar">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="tab">${opts.tab || 'Maison Simons'}</span>
      </div>
      <div class="win-tools">
        <span class="nav-btns">${icon('back', 18, '#6B6F7A')}${icon('fwd', 18, '#B5B9C2')}${icon('reload', 17, '#6B6F7A')}</span>
        <span class="url">${icon('lock', 14, '#6B6F7A')}${url}</span>
        ${ext}
      </div>
      <div class="win-body">
        <div class="page">${page}</div>
        ${opts.panel && state.installed && state.panel ? `<aside class="tpanel" aria-label="Trace">${opts.panel}</aside>` : ''}
        ${opts.overlay || ''}
      </div>
    </div>`;
  }
  function panelHead(sub) {
    return `<header class="tp-head">${logo(30)}<div><b>Trace</b><span>${sub}</span></div><button class="tp-x" data-action="panel" aria-label="Fermer Trace">${icon('close', 18)}</button></header>`;
  }
  const shopHead = (cart = 0, name = 'Maison Simons') => `<header class="shop-head"><span class="shop-logo">${name}</span>
    <nav><a>Nouveautés</a><a class="on">Pantalons</a><a>Hauts</a><a>Vestes</a></nav>
    <span class="shop-icons">${icon('heart', 20)}<a href="#/panier" class="cart-ico" aria-label="Panier">${icon('bag', 20)}${cart ? `<i>${cart}</i>` : ''}</a></span></header>`;

  /* ---------- Écrans ---------- */
  const SCREENS = {};

  // 1. Installer le plug-in
  SCREENS.installer = () => {
    const page = `<div class="ext-page">
      <div class="ext-hero">
        <div class="app-icon big">${logo(112)}</div>
        <div>
          <p class="eyebrow">Extension de navigateur</p>
          <h1>Trace pour ton navigateur</h1>
          <p class="lead">Quand tu magasines en ligne, Trace compare la pièce à un vêtement qui te va déjà. Avant de commander, pas après le retour.</p>
          <button class="pbtn" data-action="install">${state.installed ? icon('check', 18, '#fff', 2.2) + 'Ajouté à ton navigateur' : 'Ajouter au navigateur'}</button>
          <p class="fine">Gratuit · fonctionne sur les boutiques qui publient un guide des tailles.</p>
        </div>
      </div>
      <div class="ext-feats">
        ${[['ruler', 'Le guide des tailles, traduit', 'Trace lit le guide de la boutique et dessine chaque taille par-dessus le tracé de ton vêtement préféré.'],
           ['bag', 'Une seule taille dans le panier', 'Tu hésites entre deux tailles ? Trace te dit laquelle garder, pour éviter un colis de retour.'],
           ['shield', 'Rien sur ton corps', 'Trace ne mesure jamais ton corps : il compare des vêtements à des vêtements. Il ne lit ni tes paiements ni tes adresses.']]
          .map(([i, t, d]) => `<div class="feat">${icon(i, 24, '#2A4DA0')}<b>${t}</b><p>${d}</p></div>`).join('')}
      </div></div>`;
    const overlay = state.installing ? `<div class="veil"></div><div class="dialog glass" role="dialog" aria-modal="true" aria-label="Ajouter Trace">
        <div class="row">${logo(40)}<div><b>Ajouter « Trace » ?</b><span class="muted">L’extension pourra :</span></div></div>
        <ul class="perm"><li>${icon('ruler', 18, '#2A4DA0')}Lire les guides des tailles des boutiques que tu visites</li><li>${icon('sync', 18, '#2A4DA0')}Synchroniser tes traces avec l’app Trace</li></ul>
        <p class="fine">Elle ne pourra pas lire tes paiements, tes mots de passe ni tes adresses.</p>
        <div class="row end"><button class="pbtn ghost sm" data-action="cancel">Annuler</button><button class="pbtn sm" data-action="confirm-install">Ajouter l’extension</button></div>
      </div>` : '';
    return browser('extensions · Trace', page, { tab: 'Trace · extension', overlay });
  };

  // 2. Connecter son compte (fenêtre qui s'ouvre sous l'icône)
  SCREENS.connexion = () => {
    const pop = state.connected
      ? `<div class="pop glass" role="dialog" aria-label="Trace est prêt">
          <div class="pop-ok">${icon('check', 28, '#fff', 2.4)}</div>
          <b class="center">Trace est prêt</b>
          <p class="muted center">6 traces synchronisées depuis ton app : 2 pantalons, 3 hauts, 1 veste.</p>
          <div class="mini-traces">${['jean-droit', 'chino-beige', 'tshirt-creme', 'chandail-marine', 'demi-zip-creme', 'surchemise-grise'].map(f => `<span><img src="img/${f}.jpg" alt=""></span>`).join('')}</div>
          <a class="pbtn" href="#/produit">Essayer sur une boutique</a>
        </div>`
      : `<div class="pop glass" role="dialog" aria-label="Connecter Trace">
          <b>Relie l’extension à ton app</b>
          <p class="muted">Tes traces restent sur ton compte : l’extension les utilise pour comparer.</p>
          <label class="pfield"><span>Courriel du compte Trace</span><input type="email" value="alex@exemple.ca" aria-label="Courriel du compte Trace"></label>
          <button class="pbtn" data-action="connect">Connecter</button>
          <p class="fine center">Pas encore de compte ? Crée-le dans l’app Trace.</p>
        </div>`;
    const page = `<div class="ext-page dim">${shopHead()}<div class="blank-hero"><p class="eyebrow">Maison Simons</p><h1>Collection automne</h1></div></div>`;
    state.panel = true;
    return browser('maison-simons.exemple', page, { overlay: `<div class="pop-anchor">${pop}</div>` });
  };

  // 3. Fiche produit + panneau Trace (tailles imbriquées)
  function productPage(shopKey) {
    const shop = SHOPS[shopKey], sure = shop.level !== 'low';
    const best = bestSize(state.ref), r = compare(state.size, state.ref), m = MINE[state.ref];
    const sizes = Object.keys(SIZES).map(s => `<button class="size ${s === state.size ? 'on' : ''}" data-action="size" data-s="${s}" aria-pressed="${s === state.size}">${s}${s === best && state.installed && sure ? '<i class="dot" title="Conseillée par Trace"></i>' : ''}</button>`).join('');
    const page = `${shopHead(state.cart ? state.cart.length : 0, shop.name)}
      <div class="pdp">
        <div class="gallery"><div class="main-img"><img src="${PRODUCT.img}" alt="${PRODUCT.name} ${PRODUCT.color}"></div>
          <div class="thumbs">${[0, 1, 2].map(i => `<span class="${i ? '' : 'on'}"><img src="${PRODUCT.img}" alt="" style="${i ? `transform:scale(${1.4 + i * .3});object-position:${i === 1 ? 'top' : 'bottom'}` : ''}"></span>`).join('')}</div></div>
        <div class="buy">
          <p class="eyebrow">Pantalons coupe droite</p>
          <h1>${PRODUCT.name}</h1>
          <p class="price">${PRODUCT.price}</p>
          <p class="muted">Couleur : ${PRODUCT.color}</p>
          <div class="size-row"><span>Taille (tour de taille, po)</span><a class="link" data-action="panel">Guide des tailles</a></div>
          <div class="sizes">${sizes}</div>
          ${state.installed ? `<button class="trace-hint" data-action="panel">${logo(20)}<span>${!sure ? 'Tailles peu fiables : Trace ne peut pas comparer exactement' : compare(best, state.ref).verdict === 'pass' ? `Aucune taille n’a le fit de ton ${m.name.toLowerCase()}` : `La <b>${best}</b> te va comme ton ${m.name.toLowerCase()}`}</span>${icon('fwd', 16)}</button>` : ''}
          <button class="pbtn wide" data-action="add-cart">Ajouter au panier · ${state.size}</button>
          <p class="fine">${PRODUCT.material} · ${shop.returns}</p>
        </div>
      </div>`;
    const panel = `${panelHead('Comparé à tes pantalons')}
      <div class="tp-body">
        <div class="tp-refs" role="radiogroup" aria-label="Vêtement de référence · fais défiler">${Object.entries(MINE).map(([k, v]) => `<button class="tp-ref" role="radio" aria-checked="${k === state.ref}" data-action="ref" data-r="${k}"><span><img src="${v.img}" alt=""></span>${v.name}</button>`).join('')}</div>
        <div class="tp-card rel ${shop.level}">
          <div class="rel-top">${icon(sure ? 'shield' : 'info', 20, sure ? '#2A4DA0' : '#8A5A00')}<b>Tailles de ${shop.name}</b><span class="rel-tag">${shop.label}</span></div>
          <div class="rel-meter" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= shop.bars ? 'on' : ''}"></i>`).join('')}</div>
          <span class="muted">${shop.detail}</span>
        </div>
        <div class="tp-card nest-card">
          ${nesting(state.size, state.ref)}
          <div class="grades" role="group" aria-label="Taille affichée">${GRADED.map(g => `<button class="${g === state.size ? 'on' : ''}" data-action="size" data-s="${g}">${g}</button>`).join('')}</div>
        </div>
        <div class="plegend"><span><i class="l-photo"></i>Le pantalon en ${state.size} (photo)</span><span><i class="l-trace"></i>Ton ${m.name.toLowerCase()} (tracé)</span><span><i class="l-margin"></i>Ta marge ± 1 cm</span></div>
        ${sure ? `<div class="pverdict ${r.verdict}" role="status"><small>Taille ${state.size}, comparée à ton ${m.name.toLowerCase()}</small><strong>${VERDICT[r.verdict]}</strong></div>
        <div class="pzones">${r.zones.map(([k, kind, t]) => `<div class="pzone"><b>${k}</b>${badge(kind)}<span>${t}</span></div>`).join('')}</div>`
        : `<div class="pverdict unsure" role="status"><small>Taille ${state.size}, comparée à ton ${m.name.toLowerCase()}</small><strong>Comparaison incertaine</strong></div>
        <div class="pzones">${r.zones.map(([k]) => `<div class="pzone"><b>${k}</b>${badge('minor')}<span>écart inconnu · jusqu’à ± 4 cm</span></div>`).join('')}</div>
        <p class="tp-lead">Les vêtements reçus de cette boutique s’écartent souvent de son guide. Trace préfère ne pas promettre un fit : commande seulement si le retour est simple, ou mesure la pièce à la réception.</p>`}
        ${sure && compare(best, state.ref).verdict === 'pass' ? `<p class="tp-lead">Aucune taille de ce pantalon n’a le fit de ton ${m.name.toLowerCase()} : la coupe est différente. La plus proche est la ${best}.</p>` : ''}
        ${sure && state.size !== best ? `<button class="pbtn soft wide" data-action="size" data-s="${best}">Voir la taille ${best}, ${compare(best, state.ref).verdict === 'pass' ? 'la plus proche' : 'conseillée'}</button>` : ''}
        <p class="fine">Mesures du guide de ${shop.name} (écarts grossis pour la lecture). Trace conseille, tu décides : toutes les tailles restent disponibles.</p>
      </div>`;
    return browser(shop.url, page, { panel, badge: state.installed ? (sure ? best : '!') : '', tab: PRODUCT.name + ' · ' + shop.name });
  }
  SCREENS.produit = () => productPage('sillon');
  SCREENS.peufiable = () => productPage('express');


  // 4. Panier avec deux tailles
  SCREENS.panier = () => {
    if (!state.cart) state.cart = ['31', '32'];
    const lines = state.cart.map(s => {
      const r = compare(s, state.ref);
      return `<div class="line">
        <span class="line-img"><img src="${PRODUCT.img}" alt=""></span>
        <div><b>${PRODUCT.name}</b><span class="muted">${PRODUCT.color} · taille ${s}</span>
          ${state.installed ? `<span class="tchip ${r.verdict}">${logo(14)}${VERDICT[r.verdict]}</span>` : ''}</div>
        <span class="price">${PRODUCT.price}</span>
        <button class="icon-btn" data-action="remove" data-s="${s}" aria-label="Retirer la taille ${s}">${icon('trash', 18)}</button>
      </div>`;
    }).join('');
    const two = state.cart.length > 1, keep = bestSize(state.ref), drop = state.cart.find(s => s !== keep);
    const page = `${shopHead(state.cart.length)}
      <div class="cart">
        <div><h1>Ton panier</h1>${lines || '<p class="muted">Ton panier est vide.</p>'}</div>
        <div class="summary"><b>Récapitulatif</b>
          <div class="sum-row"><span>Sous-total</span><span>${(98 * state.cart.length).toFixed(2).replace('.', ',')} $</span></div>
          <div class="sum-row"><span>Livraison</span><span>Gratuite</span></div>
          <a class="pbtn wide" href="#/commande">Passer la commande</a></div>
      </div>`;
    const panel = two
      ? `${panelHead('Deux tailles, un seul fit')}
        <div class="tp-body">
          <p class="tp-lead">Tu as mis la <b>${state.cart.join('</b> et la <b>')}</b> du même pantalon. Une seule te va comme ton ${MINE[state.ref].name.toLowerCase()} :</p>
          ${state.cart.map(s => { const r = compare(s, state.ref); const bad = r.zones.filter(z => z[1] === 'warn' || z[1] === 'bad')[0];
            return `<div class="tp-card size-card ${s === keep ? 'keep' : ''}"><div class="sc-top"><b>Taille ${s}</b><span class="tchip ${r.verdict}">${VERDICT[r.verdict]}</span></div><span class="muted">${bad ? bad[0] + ' ' + bad[2] : 'Toutes les zones dans ta marge'}</span></div>`; }).join('')}
          <button class="pbtn wide" data-action="remove" data-s="${drop}">Retirer la taille ${drop}</button>
          <p class="fine">Commander une seule taille, c’est un colis de retour en moins.</p>
        </div>`
      : `${panelHead('Ton panier')}
        <div class="tp-body">
          ${state.removed ? `<div class="tp-win"><div class="pop-ok">${icon('check', 26, '#fff', 2.4)}</div><b>Un retour évité</b><span class="muted">Un colis de moins sur la route. Ton bilan est mis à jour.</span></div>` : ''}
          ${state.cart.length ? `<div class="tp-card size-card keep"><div class="sc-top"><b>Taille ${state.cart[0]}</b><span class="tchip ${compare(state.cart[0], state.ref).verdict}">${VERDICT[compare(state.cart[0], state.ref).verdict]}</span></div><span class="muted">Comparée à ton ${MINE[state.ref].name.toLowerCase()}</span></div>` : ''}
        </div>`;
    return browser('maison-simons.exemple/panier', page, { panel, badge: two ? '2' : '', tab: 'Panier · Maison Simons' });
  };

  // 5. Commande confirmée : la suite dans l'app
  SCREENS.commande = () => {
    const s = (state.cart && state.cart[0]) || bestSize(state.ref);
    const page = `${shopHead(0)}<div class="confirm"><div class="pop-ok big">${icon('check', 40, '#fff', 2.4)}</div><h1>Merci, ta commande est confirmée</h1><p class="muted">${PRODUCT.name} · ${PRODUCT.color} · taille ${s} · livraison en 3 à 5 jours ouvrables.</p></div>`;
    const panel = `${panelHead('Après la livraison')}
      <div class="tp-body">
        <div class="tp-card row-card">${icon('hanger', 22, '#2A4DA0')}<div><b>Dans Ma cabine</b><span class="muted">Le pantalon t’attend dans l’app, à essayer à la réception.</span></div></div>
        <p class="tp-lead">Quand tu l’auras essayé, dis-le à Trace :</p>
        <div class="tp-card row-card">${icon('check', 22, '#2A4DA0')}<div><b>Il me va</b><span class="muted">Il rejoint ta garde-robe et devient un repère.</span></div></div>
        <div class="tp-card row-card">${icon('box', 22, '#2A4DA0')}<div><b>Il ne me va pas</b><span class="muted">Tu le retournes : il va au grenier avec la raison, pour mieux conseiller la prochaine fois.</span></div></div>
        <a class="pbtn soft wide" href="index.html#/cabine">Ouvrir Ma cabine dans l’app</a>
      </div>`;
    return browser('maison-simons.exemple/commande/confirmee', page, { panel, tab: 'Commande confirmée · Maison Simons' });
  };

  // 6. Boutique sans guide des tailles : Trace reste honnête
  SCREENS.sansguide = () => {
    const page = `${shopHead(0, 'Studio Larch')}
      <div class="pdp">
        <div class="gallery"><div class="main-img"><img src="img/cargo.jpg" alt="Pantalon large brun"></div></div>
        <div class="buy"><p class="eyebrow">Pantalons coupe large</p><h1>Pantalon large</h1><p class="price">84,00 $</p><p class="muted">Couleur : Brun</p>
          <div class="size-row"><span>Taille</span></div>
          <div class="sizes">${['XS', 'S', 'M', 'L', 'XL'].map(s => `<button class="size ${s === 'M' ? 'on' : ''}">${s}</button>`).join('')}</div>
          <button class="pbtn wide">Ajouter au panier · M</button></div>
      </div>`;
    const panel = `${panelHead('Pantalon large')}
      <div class="tp-body">
        <div class="tp-card honest">${icon('info', 26, '#2A4DA0')}<b>Pas assez d’infos pour te conseiller</b><span class="muted">Cette boutique ne publie pas les mesures de ses tailles. Plutôt que de deviner, Trace préfère ne rien dire.</span></div>
        <p class="tp-lead">Ce que tu peux faire :</p>
        <button class="tp-card row-card as-btn" data-action="toast" data-msg="Demande envoyée à la boutique.">${icon('ruler', 22, '#2A4DA0')}<div><b>Demander les mesures</b><span class="muted">Trace écrit à la boutique pour toi.</span></div></button>
        <a class="tp-card row-card" href="index.html#/scan">${icon('hanger', 22, '#2A4DA0')}<div><b>Le comparer en magasin</b><span class="muted">Avec l’app, s’il est vendu près de chez toi.</span></div></a>
      </div>`;
    return browser('studio-larch.exemple/cargo', page, { panel, badge: '?', tab: 'Pantalon large · Studio Larch' });
  };

  /* ---------- Routeur ---------- */
  const app = document.getElementById('browser');
  function current() { return (location.hash.replace(/^#\/?/, '').split('?')[0]) || 'installer'; }
  function go(r) { location.hash = '#/' + r; }
  function render() {
    const key = current();
    if (!SCREENS[key]) return go('installer');
    // Les étapes après l'installation supposent l'extension installée
    if (key !== 'installer' && !state.installed) { state.installed = true; save(); }
    if (['produit', 'peufiable', 'panier', 'commande', 'sansguide'].includes(key) && !state.connected) { state.connected = true; save(); }
    app.innerHTML = SCREENS[key]();
    markScenario(key);
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'ptoast'; t.textContent = msg;
    app.querySelector('.win-body').appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  app.addEventListener('click', e => {
    const el = e.target.closest('[data-action]'); if (!el) return;
    const a = el.dataset.action;
    if (a === 'install') { if (!state.installed) { state.installing = true; render(); } else go('connexion'); }
    if (a === 'cancel') { state.installing = false; render(); }
    if (a === 'confirm-install') { state.installing = false; state.installed = true; save(); go('connexion'); }
    if (a === 'connect') { state.connected = true; save(); render(); }
    if (a === 'panel') { state.panel = !state.panel; save(); render(); }
    if (a === 'size') { state.size = el.dataset.s; state.panel = true; save(); render(); }
    if (a === 'ref') { state.ref = el.dataset.r; save(); render(); }
    if (a === 'add-cart') { state.cart = state.cart || []; if (!state.cart.includes(state.size)) state.cart.push(state.size); state.removed = false; save(); go('panier'); }
    if (a === 'remove') { state.cart = state.cart.filter(s => s !== el.dataset.s); state.removed = true; save(); render(); }
    if (a === 'toast') toast(el.dataset.msg);
  });
  window.addEventListener('hashchange', render);

  /* ---------- Panneau des scénarios ---------- */
  const SCENARIOS = [
    ['installer', 'Installer le plug-in', 'page de l’extension'],
    ['connexion', 'Relier à l’app', 'synchroniser ses traces'],
    ['produit', 'Fiche produit', 'tailles fiables'],
    ['peufiable', 'Boutique aux tailles peu fiables', 'comparaison incertaine'],
    ['panier', 'Panier', 'deux tailles, un seul fit'],
    ['commande', 'Commande confirmée', 'la suite dans l’app'],
    ['sansguide', 'Boutique sans guide', 'Trace reste honnête'],
  ];
  const list = document.getElementById('scenarios');
  list.innerHTML = SCENARIOS.map(([r, t, d], i) => `<li><a href="#/${r}" data-r="${r}"><b>${i + 1}.</b><span>${t}${d ? ` <small>· ${d}</small>` : ''}</span></a></li>`).join('');
  list.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.r === 'installer') { state.installed = false; state.connected = false; }
    if (a.dataset.r === 'connexion') state.connected = false;
    if (a.dataset.r === 'panier') { state.cart = ['31', '32']; state.removed = false; }
    state.panel = true; save();
    if (current() === a.dataset.r) { e.preventDefault(); render(); }
  });
  function markScenario(key) { list.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.r === key)); }
  document.getElementById('reset').addEventListener('click', () => { state = Object.assign({}, DEFAULT); save(); go('installer'); render(); });

  render();
})();
