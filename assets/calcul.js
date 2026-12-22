(() => {
  const SEUIL = [56, 51, 41, 36];
  const PRIME = [0, 20, 30, 40];
  const TAILLES = { 3: [0, 13, 15, 18], 4: [0, 10, 13, 15], 5: [0, 8, 10, 13] };

  function marque({ joueurs, coef, bouts, points, seul = joueurs !== 5, petit = 0, poignees = [], chelem = 0 }) {
    if (!Number.isFinite(points) || points < 0 || points > 91 || points * 2 % 1) return { erreur: 'Indique un total entre 0 et 91.' };
    if (joueurs === 4 && points % 1) return { erreur: 'À quatre, le total est toujours un nombre entier. Recompte les plis.' };
    if (points < bouts * 4.5 - .5) return { erreur: `Avec ${bouts} bout${bouts > 1 ? 's' : ''}, l’attaque a plus de points que ça. Vérifie les deux nombres.` };
    if (points > 91 - (3 - bouts) * 4.5 + .5) return { erreur: 'La défense a des bouts, l’attaque ne peut pas avoir autant de points. Vérifie les deux nombres.' };
    if (poignees.reduce((s, p) => s + TAILLES[joueurs][p], 0) > 22) return { erreur: 'Le jeu compte 22 atouts avec l’Excuse. Ces deux poignées ne peuvent pas exister ensemble.' };
    const seuil = SEUIL[bouts];
    const retenus = points % 1 ? (points > seuil ? points + .5 : points - .5) : points;
    const ecart = retenus - seuil;
    const signe = ecart < 0 ? -1 : 1;
    const contrat = signe * (25 + Math.abs(ecart)) * coef;
    const primePetit = petit * 10 * coef;
    const primePoignee = signe * poignees.reduce((s, p) => s + PRIME[p], 0);
    const parDefenseur = contrat + primePetit + primePoignee + chelem;
    const defenseurs = joueurs - (seul ? 1 : 2);
    return { seuil, retenus, ecart, contrat, primePetit, primePoignee, chelem, parDefenseur, defenseurs,
      preneur: parDefenseur * (seul ? defenseurs : 2), partenaire: seul ? null : parDefenseur };
  }
  if (typeof document === 'undefined') { globalThis.marque = marque; return; }

  const f = document.getElementById('calcul');
  const $ = id => document.getElementById(id);
  const nb = n => String(Math.abs(n)).replace('.', ',');
  const signe = n => (n < 0 ? '−' : n > 0 ? '+' : '') + nb(n);
  const pl = (n, mot) => `${nb(n)} ${mot}${n >= 2 ? 's' : ''}`;

  function lire() {
    const v = n => +f.elements[n].value;
    const saisie = f.elements.points.value.trim().replace(',', '.');
    const joueurs = v('joueurs');
    return { joueurs, coef: v('coef'), bouts: v('bouts'), points: saisie ? Number(saisie) : NaN,
      seul: joueurs !== 5 || f.elements.equipe.value === 'seul',
      petit: v('petit'), poignees: [v('poignee1'), v('poignee2')], chelem: v('chelem') };
  }

  function afficher(fini) {
    const joueurs = +f.elements.joueurs.value;
    $('equipe').hidden = joueurs !== 5;
    $('seconde').hidden = joueurs === 3 || f.elements.poignee1.value === '0';
    if ($('seconde').hidden) f.elements.poignee2.value = '0';
    for (const liste of [f.elements.poignee1, f.elements.poignee2])
      ['Simple', 'Double', 'Triple'].forEach((nom, i) => { liste.options[i + 1].text = `${nom}, ${TAILLES[joueurs][i + 1]} atouts`; });

    const d = lire(), r = marque(d);
    $('resultat').classList.toggle('attente', !!r.erreur);
    if (r.erreur) {
      if (fini) { $('erreur').textContent = r.erreur; f.elements.points.setAttribute('aria-invalid', 'true'); }
      for (const id of ['preneur', 'partenaire', 'defenseur']) $(id).textContent = '…';
      $('verdict').textContent = 'Total à vérifier';
      $('detail').textContent = '';
      return;
    }
    $('erreur').textContent = '';
    f.elements.points.removeAttribute('aria-invalid');
    $('verdict').textContent = r.ecart < 0 ? `Chute de ${pl(-r.ecart, 'point')}` : r.ecart ? `Contrat réussi de ${pl(r.ecart, 'point')}` : 'Contrat juste fait';
    $('preneur').textContent = signe(r.preneur);
    $('ligne-partenaire').hidden = r.partenaire === null;
    $('partenaire').textContent = r.partenaire === null ? '' : signe(r.partenaire);
    $('nb-defenseurs').textContent = `Chacun des ${['deux', 'trois', 'quatre'][r.defenseurs - 2]} défenseurs`;
    $('defenseur').textContent = signe(-r.parDefenseur);
    const etapes = [];
    if (r.retenus !== d.points) etapes.push(`Le demi-point va au camp gagnant : ${nb(d.points)} compte pour ${r.retenus}.`);
    etapes.push(`Objectif : ${r.seuil}. Contrat : (25 + ${Math.abs(r.ecart)}) × ${d.coef} = ${nb(r.contrat)}${r.contrat < 0 ? ', pour la défense' : ''}.`);
    const primes = [['Petit au bout', r.primePetit], ['Poignée', r.primePoignee], ['Chelem', r.chelem]].filter(p => p[1]);
    if (primes.length) etapes.push(primes.map(([nom, n]) => `${nom} : ${signe(n)}`).join('. ') + `. Total par défenseur : ${signe(r.parDefenseur)} pour l’attaque.`);
    $('detail').textContent = etapes.join(' ');
    if (fini) $('annonce').textContent = `${$('verdict').textContent}. Preneur ${signe(r.preneur)}${r.partenaire === null ? '' : `, partenaire ${signe(r.partenaire)}`}, chaque défenseur ${signe(-r.parDefenseur)}.`;
  }
  f.addEventListener('input', () => afficher(false));
  f.addEventListener('change', () => afficher(true));
  f.addEventListener('submit', e => { e.preventDefault(); afficher(true); });
  afficher(false); // Le navigateur peut avoir rétabli une saisie précédente.
})();
