{
const $ = s => document.querySelector(s), racine = document.documentElement;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte) e.textContent = String(texte).replace(/ (?=[:;?!»])/g, '\u00a0').replace(/« /g, '«\u00a0'); return e };

/* ---------- Couleur principale : elle se règle dans couleurs.css ---------- */
const variable = nom => getComputedStyle(racine).getPropertyValue(nom).trim();

/* ---------- Accueil : la pièce en perspective ---------- */
const accueil = $('#accueil'), piece = $('#piece'), bombe = $('#spray'), corps = $('#corps');
let pret = false, L = 0, H = 0, dx = 0, dy = 0, cx = 0, cy = 0, visible = true, avance = 0, encre = '';
const dimensionner = () => {
  L = accueil.clientWidth; H = accueil.clientHeight;
  const d = Math.min(devicePixelRatio || 1, 2);
  for (const c of [piece, bombe]) { c.width = L * d; c.height = H * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0) }
};
const dessinerPiece = () => {
  const c = piece.getContext('2d'); encre = variable('--sur-principale');
  c.clearRect(0, 0, L, H); c.strokeStyle = encre; c.lineWidth = 1;
  const x = L * (.5 + cx * .06), y = H * (.47 + cy * .06), f = .13, n = 9;
  const bords = [[-x, -y], [L - x, -y], [L - x, H - y], [-x, H - y]];
  c.globalAlpha = .5; c.beginPath();
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = bords[i], [bx, by] = bords[(i + 1) % 4];
    for (let k = 0; k < n; k++) { const t = k / n, px = ax + (bx - ax) * t, py = ay + (by - ay) * t; c.moveTo(x + px * f, y + py * f); c.lineTo(x + px * 1.02, y + py * 1.02) }
  }
  const prof = 8;
  for (let k = 0; k < prof; k++) {
    const s = f * Math.pow(1 / f, (k + avance % 1) / prof);
    bords.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](x + px * s, y + py * s)); c.closePath();
  }
  c.stroke(); c.globalAlpha = 1; c.fillStyle = encre;
  c.fillRect(x - x * f, y - y * f, L * f, H * f);
};

/* ---------- Accueil : le coup de bombe ---------- */
let sprayEnCours = 0;
const lancerSpray = () => {
  cancelAnimationFrame(sprayEnCours);
  const c = bombe.getContext('2d'), m = Math.min(L, H * 1.3), e = m * .052;
  c.clearRect(0, 0, L, H); c.fillStyle = variable('--spray');
  let graine = 7; const alea = () => (graine = graine * 16807 % 2147483647) / 2147483647;
  const P = [[-.46, .20], [-.30, -.14], [-.20, .20], [.02, -.30], [.03, .16], [.30, -.24], [.24, .20], [.52, -.02]].map(([a, b]) => [L / 2 + a * m * 1.05, H * .5 + b * m * 1.1]);
  const point = u => { // courbe de Catmull-Rom qui passe par tous les points
    const i = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), t = u * (P.length - 1) - i;
    const [a, b, d, g] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];
    return [0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - g[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + g[k]) * t * t * t));
  };
  const N = 620, coulures = [];
  const poser = i => {
    const [x, y] = point(i / N), r = e * (.62 + .25 * Math.sin(i / 60));
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.beginPath();
    for (let k = 0; k < 28; k++) { const a = alea() * 6.3, d = r * (.9 + Math.pow(alea(), 3) * 1.7), t = .4 + alea() * 1.3, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; c.moveTo(px + t, py); c.arc(px, py, t, 0, 7) }
    c.fill();
    if (i % 88 === 40) coulures.push({ x: x + (alea() - .5) * r, y, w: e * (.09 + alea() * .1), l: m * (.1 + alea() * .16) });
  };
  const couler = t => coulures.forEach(g => { const l = g.l * t; c.fillRect(g.x - g.w, g.y, g.w * 2, l); c.beginPath(); c.arc(g.x, g.y + l, g.w, 0, 7); c.fill() });
  if (calme) { for (let i = 0; i <= N; i++) poser(i); couler(1); return }
  let i = 0, debut = 0;
  const pas = h => {
    debut ||= h; const cible = Math.min(N, (h - debut) / 1000 * N);
    while (i < cible) poser(i++);
    const t = (h - debut - 900) / 900; if (t > 0) couler(1 - Math.pow(1 - Math.min(1, t), 2));
    if (t < 1) sprayEnCours = requestAnimationFrame(pas);
  };
  sprayEnCours = requestAnimationFrame(pas);
};

/* ---------- Boucle d'animation, seulement quand l'accueil est à l'écran ---------- */
let boucle = 0, avant = 0;
const image = h => {
  boucle = 0; if (!visible || document.hidden) return;
  const dt = Math.min(50, h - avant); avant = h;
  avance += dt * .00022; cx += (dx - cx) * .06; cy += (dy - cy) * .06;
  dessinerPiece();
  const s = scrollY / H;
  corps.style.transform = `translate3d(${cx * 26}px, ${cy * 20 + Math.sin(h / 1500) * 9 - s * 90}px, 0) rotate(${Math.sin(h / 2300) * 1.6 + s * 14}deg)`;
  boucle = requestAnimationFrame(image);
};
const relancer = () => { if (!calme && !boucle && visible) { avant = performance.now(); boucle = requestAnimationFrame(image) } };
const surveilleAccueil = new IntersectionObserver(([e]) => { visible = e.isIntersecting; relancer() }); surveilleAccueil.observe(accueil);
document.addEventListener('visibilitychange', relancer);
addEventListener('pointermove', e => { dx = e.clientX / innerWidth * 2 - 1; dy = e.clientY / innerHeight * 2 - 1 }, { passive: true });

/* Ajuste le nom pour qu'il remplisse la largeur */
const ajusterNom = () => document.querySelectorAll('.nom').forEach(n => {
  n.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(n);
  const large = innerWidth >= 860, l = r.getBoundingClientRect().width;
  n.style.fontSize = Math.min(100 * L * (large ? .93 : .95) / l, H * (large ? .36 : .34)) + 'px';
});
const ajuster = () => { if (!accueil.clientWidth) return; dimensionner(); ajusterNom(); dessinerPiece(); lancerSpray() };
let largeur = 0, attente;
const tailleAccueil = new ResizeObserver(() => { if (!accueil.clientWidth || accueil.clientWidth === largeur && Math.abs(accueil.clientHeight - H) < 90) return; largeur = accueil.clientWidth; clearTimeout(attente); attente = setTimeout(ajuster, pret ? 150 : 0); pret = true });

/* ---------- Scan : image en caractères et détection d'objets ----------
   Chaque repère : nom, pourcentage (décoratif), puis gauche, haut, largeur, hauteur en % de la photo.
   Les liens relient les repères par leur numéro. */
const REPERES = [['tour', 98, 39, 31, 14.5, 24], ['tram', 96, 68, 42, 32, 40], ['passants', 91, 48, 61.5, 16, 31], ['feu', 87, 28.6, 57, 4, 3.4], ['lampadaire', 82, 2.6, 43, 5, 3.4]];
const LIENS = [[0, 1], [0, 2], [0, 3], [3, 4], [2, 1]];
const scan = $('#scan'), cliche = scan.querySelector('img'), signes = scan.querySelector('canvas'), reperes = $('#reperes');
let cellules = [], cL = 0, cH = 0, scanVu = false, scanFait = false, enPhoto = false, animScan = 0, posScan = 0;
const cadre = () => { // où tombe la photo dans la section (object-fit: cover)
  const w = scan.clientWidth, h = scan.clientHeight, k = Math.max(w / 729, h / 1300);
  return { w, h, x: (w - 729 * k) / 2, y: (h - 1300 * k) * .5, l: 729 * k, t: 1300 * k };
};
const tracerCellule = (c, [x, y, v]) => {
  c.clearRect(x, y, cL, cH);
  if (v > .8) { c.fillRect(x, y, cL + .5, cH + .5); return }
  const s = ' .:-=+x%o08#@'[Math.min(12, v / .8 * 13 | 0)]; if (s !== ' ') c.fillText(s, x + cL / 2, y + cH * .54);
};
const enCaracteres = () => {
  const f = cadre(); if (!f.w || !cliche.naturalWidth) return;
  const d = Math.min(devicePixelRatio || 1, 2), c = signes.getContext('2d');
  cL = f.w < 860 ? 7 : 10; cH = cL * 1.5;
  const nx = Math.ceil(f.w / cL), ny = Math.ceil(f.h / cH), petit = el('canvas'); petit.width = nx; petit.height = ny;
  const q = petit.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high';
  q.drawImage(cliche, f.x / cL, f.y / cH, f.l / cL, f.t / cH);
  const px = q.getImageData(0, 0, nx, ny).data;
  signes.width = f.w * d; signes.height = f.h * d; c.setTransform(d, 0, 0, d, 0, 0);
  signes.style.background = variable('--ascii-fond'); c.fillStyle = variable('--ascii-encre');
  c.font = `600 ${cH * .92}px ui-monospace, Menlo, Consolas, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
  cellules = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = (j * nx + i) * 4, g = (px[o] * .3 + px[o + 1] * .59 + px[o + 2] * .11) / 255;
    const m = [i * cL, j * cH, Math.min(1, Math.max(0, g - .07) * 1.75)]; cellules.push(m); tracerCellule(c, m);
  }
};
const placerReperes = () => {
  const f = cadre(), ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), centres = [];
  const boites = REPERES.map(([nom, pc, x, y, l, h]) => {
    const b = el('span', 'repere'), X = f.x + x * f.l / 100, Y = f.y + y * f.t / 100, W = l * f.l / 100, HH = h * f.t / 100;
    const droite = Math.min(X + W, f.w - 8); Object.assign(b.style, { left: X + 'px', top: Y + 'px', width: droite - X + 'px', height: HH + 'px' });
    b.append(el('b', '', `${nom} ${pc} %`)); centres.push([(X + droite) / 2, Y + HH / 2]); b.dataset.x = X / f.w;
    if (Y < 34) { b.classList.add('dedans'); b.style.setProperty('--h', 66 - Y + 'px') }
    return b;
  });
  for (const [a, b] of LIENS) { const t = document.createElementNS(ns, 'line'); [t.x1, t.y1, t.x2, t.y2].forEach((v, i) => v.baseVal.value = [...centres[a], ...centres[b]][i]); t.dataset.x = Math.max(centres[a][0], centres[b][0]) / f.w; svg.append(t) }
  for (const [x, y] of centres) { const e = document.createElementNS(ns, 'path'), r = 13, s = 2.5; e.setAttribute('d', `M${x} ${y - r}Q${x + s} ${y - s} ${x + r} ${y}Q${x + s} ${y + s} ${x} ${y + r}Q${x - s} ${y + s} ${x - r} ${y}Q${x - s} ${y - s} ${x} ${y - r}Z`); e.dataset.x = x / f.w; svg.append(e) }
  reperes.replaceChildren(svg, ...boites); poserScan(posScan);
};
const poserScan = p => {
  posScan = p; scan.style.setProperty('--p', p * 100 + '%'); $('#trait').hidden = p <= 0 || p >= 1;
  reperes.querySelectorAll('[data-x]').forEach(e => e.classList.toggle('off', !(p > 0 && p >= Math.min(.99, +e.dataset.x))));
};
const balayer = versPhoto => {
  cancelAnimationFrame(animScan); enPhoto = versPhoto; $('#bascule').textContent = versPhoto ? 'Revoir en caractères' : 'Révéler la photo';
  if (calme) return poserScan(+versPhoto);
  const de = posScan; let t0 = 0;
  const pas = h => { t0 ||= h; const t = Math.min(1, (h - t0) / 2200); poserScan(de + (+versPhoto - de) * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2)); if (t < 1) animScan = requestAnimationFrame(pas) };
  animScan = requestAnimationFrame(pas);
};
$('#bascule').addEventListener('click', () => { scanFait = true; balayer(!enPhoto) });
const preparerScan = () => { enCaracteres(); placerReperes() };
const surveilleScan = new IntersectionObserver(([e]) => {
  scanVu = e.isIntersecting;
  if (e.intersectionRatio > .45 && !scanFait) { scanFait = true; setTimeout(() => balayer(true), 900) }
}, { threshold: [0, .5] });
cliche.decode().catch(() => {}).then(() => { poserScan(calme ? 1 : 0); let l = 0; new ResizeObserver(() => { if (scan.clientWidth && scan.clientWidth !== l) { l = scan.clientWidth; preparerScan() } }).observe(scan); surveilleScan.observe(scan) });
if (!calme) setInterval(() => { // quelques signes scintillent
  if (!scanVu || posScan >= 1 || document.hidden || !cellules.length) return;
  const c = signes.getContext('2d');
  for (let k = 0; k < 70; k++) { const m = cellules[Math.random() * cellules.length | 0]; if (m[2] > .06) tracerCellule(c, [m[0], m[1], Math.min(.79, Math.max(.07, m[2] + Math.random() * .4 - .2))]) }
}, 90);

/* ---------- Projets : un fichier texte par projet ---------- */
const lire = async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return r.text() };
const analyser = (id, texte) => {
  const p = { id, titre: id, categorie: 'Divers', date: '', taille: 'normal', couverture: '', cadrage: '', blocs: [] };
  const [tete, ...reste] = texte.replace(/\r/g, '').split(/^---\s*$/m);
  for (const l of tete.split('\n')) { const m = l.match(/^\s*([a-zé]+)\s*:\s*(.+)$/i); if (m) p[m[1].toLowerCase().replace('é', 'e')] = m[2].trim() }
  for (const l of reste.join('---').split('\n').map(l => l.trim())) {
    const m = l.match(/^image\s*:\s*([^|]+)(?:\|\s*(.*))?$/i), v = l.match(/^provisoire\s*:\s*(.+)$/i), o = l.match(/^objet3d\s*:\s*([^|]+)(?:\|\s*(.*))?$/i), n = l.match(/^lien\s*:\s*([^|]+)\|\s*(https:\/\/\S+)$/i), d = p.blocs.at(-1);
    if (!l) { if (d) d.fini = true }
    else if (o) p.blocs.push({ type: 'objet3d', f: o[1].trim(), t: (o[2] || '').trim() });
    else if (m) { const i = { f: m[1].trim(), t: (m[2] || '').trim() }; d?.type === 'images' ? d.liste.push(i) : p.blocs.push({ type: 'images', liste: [i] }) }
    else if (l[0] === '#') p.blocs.push({ type: 'titre', texte: l.replace(/^#+\s*/, '') });
    else if (n) p.blocs.push({ type: 'lien', texte: n[1].trim(), url: n[2] });
    else if (v) p.blocs.push({ type: 'provisoire', texte: v[1] });
    else if (d?.type === 'texte' && !d.fini) d.texte += ' ' + l;
    else p.blocs.push({ type: 'texte', texte: l });
  }
  p.couverture ||= p.blocs.find(b => b.type === 'images')?.liste[0].f || '';
  return p;
};
const photo = (f, alt, paresse = true) => { const i = el('img'); if (paresse) i.loading = 'lazy'; i.decoding = 'async'; i.alt = alt; i.src = 'images/' + f; return i };
let projets = [];
/* Un dossier par catégorie, créé tout seul. Adresse : #dossier-photo ; #tous donne la liste de A à Z. */
const cleDossier = nom => 'dossier-' + nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const combien = n => n + (n > 1 ? ' projets' : ' projet');
let dossiers = [];
const rangerDossiers = () => {
  dossiers = [...new Set(projets.map(p => p.categorie))].map(nom => ({ nom, id: cleDossier(nom), liste: projets.filter(p => p.categorie === nom) }));
  dossiers.sort((a, b) => b.liste.length - a.liste.length);
};
const carteDossier = d => {
  const a = el('a', 'dossier'), feuilles = el('span', 'feuilles'), rabat = el('span', 'rabat'); a.href = '#' + d.id;
  const images = [...new Set([...d.liste.map(p => p.couverture), ...d.liste.flatMap(p => p.blocs.filter(b => b.type === 'images').flatMap(b => b.liste.map(i => i.f)))])];
  feuilles.append(...images.slice(0, 3).map(f => photo(f, '')));
  rabat.append(el('h3', '', d.nom), el('small', '', combien(d.liste.length))); a.append(feuilles, rabat); return a;
};
const surveilleDossiers = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); surveilleDossiers.unobserve(e.target) } }), { threshold: .5 });
const afficherDossiers = () => { const l = dossiers.map(carteDossier); $('#dossiers').replaceChildren(...l); l.forEach(d => surveilleDossiers.observe(d)) };
/* Carte blanche : la photo entière avec un bord blanc, le nom et la date dessous */
const proportions = {}, large = matchMedia('(min-width: 860px)');
const carteProjet = (p, k) => {
  const a = el('a', 'carte'), v = el('span', 'vue'), i = photo(p.couverture, ''), regler = () => v.style.aspectRatio = proportions[p.couverture];
  a.href = '#' + p.id; a.style.setProperty('--k', k); regler();
  i.addEventListener('load', () => { proportions[p.couverture] = i.naturalWidth / i.naturalHeight; regler() });
  v.append(i); a.append(v, el('h3', '', p.titre), el('small', '', p.date)); return a;
};
const poserCartes = (g, liste) => { // de gauche à droite, en colonnes, pour que chaque carte garde la hauteur de sa photo
  const colonnes = Array.from({ length: large.matches ? 4 : 2 }, () => el('div', 'colonne'));
  liste.forEach((p, k) => colonnes[k % colonnes.length].append(carteProjet(p, k))); g.replaceChildren(...colonnes);
};
large.addEventListener('change', () => { const d = dossiers.find(d => d.id === adresse()), g = $('.planche'); if (d && g && g.children.length !== (large.matches ? 4 : 2)) poserCartes(g, d.liste) });
const ouvrirDossier = d => {
  const tete = el('header', 'tete'), retour = el('a', 'retour', 'Tous les dossiers'), g = el('div', 'planche'), autres = el('div', 'onglets'); retour.href = '#projets';
  tete.append(retour, el('h1', '', d.nom), el('p', 'meta', combien(d.liste.length)));
  poserCartes(g, d.liste);
  autres.setAttribute('role', 'navigation'); autres.setAttribute('aria-label', 'Autres dossiers');
  autres.append(...dossiers.filter(o => o !== d).map(o => { const a = el('a', '', o.nom); a.href = '#' + o.id; return a }));
  $('#page-projet').replaceChildren(tete, g, autres);
};
const ouvrirListe = () => {
  const tete = el('header', 'tete'), retour = el('a', 'retour', 'Tous les dossiers'), s = el('section', 'inspi index'), u = el('ul', 'noms'); retour.href = '#projets';
  tete.append(retour, el('h1', '', 'De A à Z'), el('p', 'meta', combien(projets.length)));
  u.append(...[...projets].sort((a, b) => a.titre.localeCompare(b.titre, 'fr')).map(p => { const li = el('li'), a = el('a'), i = photo(p.couverture, ''); a.href = '#' + p.id; i.className = 'mini'; a.append(i, el('b', '', p.titre), el('small', '', [p.categorie, p.date].filter(Boolean).join(', '))); li.append(a); return li }));
  s.append(u); $('#page-projet').replaceChildren(tete, s);
};

const ouvrir = p => {
  const page = $('#page-projet'), tete = el('header', 'tete'), c = el('div', 'corps-projet'), d = dossiers.find(d => d.liste.includes(p)), k = d.liste.indexOf(p);
  const retour = el('a', 'retour', 'Dossier ' + d.nom); retour.href = '#' + d.id;
  tete.append(retour, el('h1', '', p.titre), el('p', 'meta', [p.categorie, p.date, p.technique].filter(Boolean).join(', ')));
  let premiere = true;
  for (const b of p.blocs) {
    if (b.type === 'titre') c.append(el('h2', '', b.texte));
    else if (b.type === 'objet3d') { const f = objet3d(b.f, b.t, p.titre); if (f) c.append(f) }
    else if (b.type === 'lien') { const a = el('a', '', b.texte), l = el('p'); a.href = b.url; a.target = '_blank'; a.rel = 'noopener'; l.append(a); c.append(l) }
    else if (b.type !== 'images') c.append(el('p', b.type === 'provisoire' ? 'provisoire' : '', b.texte));
    else { const s = el('div', 'serie' + (b.liste.length < 2 ? ' seule' : ''));
      for (const i of b.liste) { const f = el('figure'); f.append(photo(i.f, i.t || p.titre, !premiere)); premiere = false; if (i.t) f.append(el('figcaption', '', i.t)); s.append(f) } c.append(s) }
  }
  const barre = el('div', 'suite');
  const nb = d.liste.length, voisins = nb > 2 ? [['Projet précédent', d.liste.at(k - 1)], ['Projet suivant', d.liste[(k + 1) % nb]]] : nb > 1 ? [['Projet suivant', d.liste[1 - k]]] : [];
  for (const [n, q] of [...voisins, ...(nb > 2 ? [] : [['Projets', { id: 'projets', titre: 'Tous les dossiers' }]])]) { const a = el('a'); a.href = '#' + q.id; a.append(el('small', '', n), q.titre); barre.append(a) }
  page.replaceChildren(tete, c, barre);
};

/* ---------- Page Inspirations : tout vient de inspirations.txt ---------- */
let inspirations = [];
const analyserInspirations = texte => {
  const parties = [];
  for (const l of texte.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean)) {
    const s = parties.at(-1), m = l.match(/^([->])\s+([^|]+)(?:\|\s*([^|]*))?(?:\|\s*(https:\/\/\S+))?$/);
    if (l[0] === '#') parties.push({ titre: l.replace(/^#+\s*/, ''), texte: '', noms: [] });
    else if (!s) continue;
    else if (m) s.noms.push({ oeuvre: m[1] === '>', nom: m[2].trim(), mots: (m[3] || '').trim(), url: m[4], texte: '' });
    else { const d = s.noms.at(-1), cible = d?.oeuvre ? d : s; cible.texte += (cible.texte && ' ') + l }
  }
  return parties;
};
const ouvrirInspirations = () => {
  const tete = el('header', 'tete'), retour = el('a', 'retour', 'À propos'); retour.href = '#a-propos';
  tete.append(retour, el('h1', '', 'Inspirations'), el('p', 'meta', "Les gens, les lieux et les histoires qui nourrissent ce que je fais. Chaque nom mène vers son travail."));
  $('#page-projet').replaceChildren(tete, ...inspirations.map(s => {
    const b = el('section', 'inspi'), h = el('div', 'inspi-tete'), liste = el('ul', s.noms[0]?.oeuvre ? 'oeuvres' : 'noms');
    h.append(el('h2', '', s.titre)); if (s.texte) h.append(el('p', '', s.texte));
    liste.append(...s.noms.map(n => {
      const li = el('li'), a = el(n.url ? 'a' : 'span'); if (n.url) { a.href = n.url; a.target = '_blank'; a.rel = 'noopener' }
      a.append(picto(n.nom), el('b', '', n.nom), el('small', '', n.mots)); li.append(a); if (n.texte) li.append(el('p', '', n.texte)); return li;
    }));
    b.append(h, liste); return b;
  }));
};

/* ---------- Quelle page montrer, selon l'adresse ---------- */
// Les citations : un appui fait passer la carte du dessus derrière les autres
const cartesMots = [...document.querySelectorAll('.mot')], boutonMots = $('.suivante');
let motDevant = 0;
const rangerMots = () => {
  cartesMots.forEach((c, i) => { const r = (i - motDevant + cartesMots.length) % cartesMots.length; c.style.setProperty('--rang', r); c.setAttribute('aria-hidden', r > 0) });
  boutonMots.lastElementChild.textContent = `${motDevant + 1}/${cartesMots.length}`;
};
const motSuivant = () => {
  const c = cartesMots[motDevant]; motDevant = (motDevant + 1) % cartesMots.length;
  cartesMots.forEach(x => x.classList.remove('part')); void c.offsetWidth; c.classList.add('part'); rangerMots();
};
rangerMots(); boutonMots.addEventListener('click', motSuivant); $('.pile').addEventListener('click', motSuivant);

const positions = {}, adresse = () => decodeURIComponent(location.hash.slice(1));
let ici = null, dernier = '';
addEventListener('scroll', () => { if (ici === adresse()) positions[ici] = scrollY }, { passive: true });
const aller = () => {
  const id = adresse(), projet = projets.find(p => p.id === id), dossier = dossiers.find(d => d.id === id);
  const montrer = projet ? () => ouvrir(projet) : dossier ? () => ouvrirDossier(dossier) : id === 'tous' && projets.length ? ouvrirListe : id === 'inspirations' && inspirations.length ? ouvrirInspirations : null;
  const venait = dernier, etaitPage = $('#maison').hidden, apropos = id === 'a-propos';
  $('#maison').hidden = !!montrer || apropos; $('#page-projet').hidden = !montrer; $('#page-apropos').hidden = !apropos;
  if (apropos) scrollTo({ top: 0, behavior: 'instant' });
  else if (montrer) { // en revenant d'un projet, on retrouve sa place dans le dossier ou la liste
    montrer(); scrollTo({ top: !projet && venait === 'projet' && positions[id] || 0, behavior: 'instant' });
  } else if (etaitPage) { const cible = id && document.getElementById(id); cible ? cible.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: positions[id] || 0, behavior: 'instant' }) }
  ici = id; dernier = projet ? 'projet' : '';
};
addEventListener('hashchange', aller);

const depart = async () => {
  try {
    const ids = (await lire('projets/liste.txt')).split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#');
    const lus = await Promise.allSettled(ids.map(async id => analyser(id, await lire(`projets/${id}.txt`))));
    lus.forEach((r, i) => r.status === 'rejected' && console.warn('Projet introuvable :', ids[i]));
    projets = lus.filter(r => r.value).map(r => r.value);
    inspirations = analyserInspirations(await lire('inspirations.txt').catch(() => ''));
    rangerDossiers(); afficherDossiers(); aller();
  } catch (e) { console.warn(e); $('#dossiers').replaceChildren(el('p', '', "Les projets n'ont pas pu être chargés. Recharge la page.")) }
};
try { localStorage.removeItem('couleur') } catch {} // ancien choix vert/bleu des visiteurs
Promise.race([document.fonts.load('900 100px Anybody', 'HERMÈS'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => tailleAccueil.observe(accueil));
depart();
}
