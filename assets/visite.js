// Une page ouverte sur un de nos sites = un signe à notre serveur. Ni cookie, ni stockage, ni identifiant, et jamais l'adresse d'où
// l'on vient : elle est réduite ICI à un mot d'une liste fermée (les mêmes listes que packages/server/src/site-visits.ts).
(() => {
  if (!/(^|\.)r3mberlabs\.com$/.test(location.hostname)) return; // copie locale ou ailleurs : rien ne part
  const SERVEUR = 'https://entame-tarot-prod.fly.dev';
  const chemin = location.pathname.replace(/^\/en\//, '/'), ua = navigator.userAgent;
  const page = /^\/(index\.html)?$/.test(chemin) ? 'accueil' : /^\/a\//.test(chemin) ? 'invitation' : /^\/t\//.test(chemin) ? 'table' : /^\/support/.test(chemin) ? 'aide'
    : /^\/(conditions|confidentialite|mentions|terms|privacy|legal|versions)/.test(chemin) ? 'legal' : /\.html$/.test(chemin) ? 'regles' : 'autre';
  const HOTES = [['nos-sites', /(^|\.)r3mberlabs\.com$/], ['google', /(^|\.)google\.[a-z.]+$|^com\.google\./], ['facebook', /(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$|^com\.facebook\./], ['instagram', /(^|\.)instagram\.com$|^com\.instagram\./],
    ['tiktok', /(^|\.)tiktok\.com$/], ['reddit', /(^|\.)(reddit\.com|redd\.it)$|^com\.reddit\./], ['youtube', /(^|\.)(youtube\.com|youtu\.be)$/], ['appstore', /(^|\.)apps\.apple\.com$/],
    ['moteur', /(^|\.)(bing\.com|duckduckgo\.com|qwant\.com|ecosia\.org|startpage\.com|search\.brave\.com|(search\.)?yahoo\.[a-z.]+|yandex\.[a-z.]+)$/]];
  const utm = { ig: 'instagram', fb: 'facebook' }, mot = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(), dit = utm[mot] || mot;
  let hote = ''; try { hote = new URL(document.referrer).hostname; } catch { /* pas de provenance */ }
  // Les apps n'envoient souvent aucune provenance : leur navigateur intégré se nomme lui-même.
  const source = ['google', 'facebook', 'instagram', 'tiktok', 'reddit', 'youtube', 'appstore'].includes(dit) ? dit
    : hote ? (HOTES.find(([, re]) => re.test(hote)) || ['autre'])[0]
      : /Instagram/.test(ua) ? 'instagram' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'facebook' : /musical_ly|Bytedance|TikTok/i.test(ua) ? 'tiktok' : 'direct';
  const l = (navigator.language || '').slice(0, 2), langue = l === 'fr' || l === 'en' ? l : 'autre';
  const appareil = /iPhone/.test(ua) ? 'iphone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ipad' : /Android/.test(ua) ? 'android' : 'ordinateur';
  const dire = () => {
    const nav = performance.getEntriesByType('navigation')[0];
    if (navigator.webdriver || (nav && /reload|back_forward/.test(nav.type))) return; // robot, page rechargée, retour en arrière : rien de neuf
    // `fetch` et non `sendBeacon` : les pages d'invitation taisent leur provenance, et sendBeacon y tairait aussi le nom du site.
    fetch(`${SERVEUR}/visite`, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', body: JSON.stringify({ page, source, langue, appareil }) }).catch(() => {});
  };
  if (document.prerendering) document.addEventListener('prerenderingchange', dire, { once: true }); else dire();
})();
