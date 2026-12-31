/* ============================================================
   LES STATISTIQUES DU SITE (GoatCounter, sans cookies)
   Écris ton code entre les guillemets, puis enregistre.
   Exemple : si ton tableau de bord est https://moncode.goatcounter.com
   écris  const CODE_STATS = 'moncode';
   Laisse vide pour ne rien compter.
   ============================================================ */
const CODE_STATS = 'hcadet';

/* La suite n'a pas besoin d'être modifiée. */
if (/^[a-z0-9-]+$/i.test(CODE_STATS)) {
  window.goatcounter = { no_onload: true };
  const compter = infos => window.goatcounter.count && window.goatcounter.count(infos);
  let derniere = '';
  const page = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const nom = document.querySelector('#maison').hidden ? id : 'accueil';
    if (nom === derniere) return;
    derniere = nom;
    const titre = document.querySelector('#page-projet:not([hidden]) h1');
    compter({ path: '/' + nom, title: nom === 'accueil' ? 'Accueil' : nom === 'a-propos' ? 'À propos' : titre ? titre.textContent : nom });
  };
  const script = document.createElement('script');
  script.async = true; script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `https://${CODE_STATS}.goatcounter.com/count`;
  // la première page est comptée une fois les projets chargés
  script.onload = () => { let essais = 0; const attendre = () => document.querySelector('.dossier') || essais++ > 30 ? page() : setTimeout(attendre, 100); attendre(); addEventListener('hashchange', page) };
  document.head.append(script);
  // les clics vers l'extérieur (Instagram, inspirations…)
  addEventListener('click', e => {
    const lien = e.target.closest('a[href^="https://"]');
    if (lien) compter({ path: 'clic : ' + lien.hostname.replace(/^www\./, '') + lien.pathname.replace(/\/$/, ''), title: 'Clic vers ' + lien.hostname, event: true });
  });
  // visiteurs prévenus en bas de page
  const mention = document.createElement('small');
  mention.className = 'mention'; mention.textContent = 'Visites comptées anonymement, sans cookies.';
  document.querySelector('footer').append(mention);
}
