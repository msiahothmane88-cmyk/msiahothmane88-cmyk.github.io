const translations = {
  "en": {
    "playDemo": "Play demo",
    "skip": "Skip to content",
    "aboutNav": "About",
    "focusNav": "Focus",
    "contactNav": "Contact",
    "hero": "Hi, I’m Othmane",
    "description": "AI, Robotics & Intelligent Systems",
    "call": "CALL ME",
    "about": "About me",
    "bio": "My focus is AI, robotics and intelligent systems — where software meets the physical world. Connect with me on LinkedIn, or discover 2Frames.",
    "focus": "My focus",
    "area1": "Area of interest / 01",
    "area2": "Area of interest / 02",
    "area3": "Area of interest / 03",
    "ai": "Artificial intelligence",
    "robotics": "Robotics",
    "systems": "Intelligent systems",
    "aiCopy": "Learning, perception and the possibilities of machine intelligence.",
    "roboticsCopy": "The intersection of software, movement and the physical world.",
    "systemsCopy": "Connecting perception, reasoning and action.",
    "location": "Creative agency · Morocco",
    "strategy": "Strategy. Creation. Technology.",
    "framesDescription": "A creative agency in Morocco bringing strategy, creation and technology together for brands — from digital presence and content to advertising and AI automation.",
    "explore": "Explore 2Frames",
    "services": "What they do",
    "social": "Social media strategy & management",
    "ads": "Advertising",
    "web": "Website creation",
    "video": "Video editing",
    "automation": "AI automation",
    "connect": "Let’s connect.",
    "top": "Back to top ↑",
    "project": "Featured project / Accessibility",
    "award": "2nd Prize — CNIORI 2026, Casablanca, Morocco.",
    "projectCopy": "SignBridge AI explores AI-powered sign language recognition to help bridge communication gaps. Its objective: make everyday interactions more accessible and inclusive for deaf and hard-of-hearing people.",
    "watch": "Project demonstration",
    "playerHint": "Press play to watch · 1 min 32 sec · Video available online",
    "videoFallback": "Your browser cannot play this video.",
    "offlineVideo": "You’re offline. Reconnect to watch the demo; the rest of the site remains available.",
    "videoError": "The video could not load. Please check your connection and try again.",
    "framesLine1": "Clear ideas.",
    "framesLine2": "Real impact."
  },
  "fr": {
    "playDemo": "Voir la démo",
    "skip": "Aller au contenu",
    "aboutNav": "À propos",
    "focusNav": "Domaines",
    "contactNav": "Contact",
    "hero": "Salut, moi c’est Othmane",
    "description": "IA, robotique & systèmes intelligents",
    "call": "APPELEZ-MOI",
    "about": "À propos",
    "bio": "Je m’intéresse à l’IA, à la robotique et aux systèmes intelligents, là où le logiciel rencontre le monde physique. Retrouvez-moi sur LinkedIn ou découvrez 2Frames.",
    "focus": "Mes domaines",
    "area1": "Centre d’intérêt / 01",
    "area2": "Centre d’intérêt / 02",
    "area3": "Centre d’intérêt / 03",
    "ai": "Intelligence artificielle",
    "robotics": "Robotique",
    "systems": "Systèmes intelligents",
    "aiCopy": "L’apprentissage, la perception et les possibilités de l’intelligence artificielle.",
    "roboticsCopy": "À la croisée du logiciel, du mouvement et du monde physique.",
    "systemsCopy": "Relier la perception, le raisonnement et l’action.",
    "location": "Agence créative · Maroc",
    "strategy": "Stratégie. Création. Technologie.",
    "framesDescription": "Une agence créative au Maroc qui réunit stratégie, création et technologie au service des marques : présence numérique, contenu, publicité et automatisation par l’IA.",
    "explore": "Découvrir 2Frames",
    "services": "Leurs services",
    "social": "Stratégie et gestion des réseaux sociaux",
    "ads": "Publicité",
    "web": "Création de sites web",
    "video": "Montage vidéo",
    "automation": "Automatisation par l’IA",
    "connect": "Échangeons.",
    "top": "Retour en haut ↑",
    "project": "Projet à la une / Accessibilité",
    "award": "2e prix — CNIORI 2026, Casablanca, Maroc.",
    "projectCopy": "SignBridge AI explore la reconnaissance de la langue des signes grâce à l’IA pour faciliter la communication. Son objectif : rendre les échanges du quotidien plus accessibles et inclusifs pour les personnes sourdes et malentendantes.",
    "watch": "Démonstration du projet",
    "playerHint": "Lancer la lecture · 1 min 32 s · Vidéo disponible en ligne",
    "videoFallback": "Votre navigateur ne peut pas lire cette vidéo.",
    "offlineVideo": "Vous êtes hors ligne. Reconnectez-vous pour voir la démonstration ; le reste du site reste accessible.",
    "videoError": "La vidéo n’a pas pu être chargée. Vérifiez votre connexion puis réessayez.",
    "framesLine1": "Des idées claires.",
    "framesLine2": "Un impact réel."
  }
};
let language = 'en';
try { if (localStorage.getItem('othmane-language') === 'fr') language = 'fr'; } catch {}
function setLanguage(next, remember = true) {
  language = next === 'fr' ? 'fr' : 'en';
  const t = translations[language];
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
  document.querySelectorAll('[data-language]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.language === language)));
  const labels = language === 'fr' ? {nav:'Navigation principale',connect:'Contacter Othmane',portrait:'Portrait stylisé d’Othmane',services:'Services de 2Frames',official:'Site officiel de 2Frames',demo:'Démonstration du projet SignBridge AI'} : {nav:'Main navigation',connect:'Connect with Othmane',portrait:'Stylized portrait of Othmane',services:'2Frames services',official:'2Frames official website',demo:'SignBridge AI project demonstration'};
  document.querySelector('.navbar').setAttribute('aria-label',labels.nav);
  document.querySelectorAll('.social-links').forEach(el=>el.setAttribute('aria-label',labels.connect));
  document.querySelector('.hero-portrait-inner img').alt=labels.portrait;
  document.querySelector('.frames-services ul').setAttribute('aria-label',labels.services);
  document.querySelector('.frames-logo').setAttribute('aria-label',labels.official);
  document.querySelector('#signbridge-video').setAttribute('aria-label',labels.demo);
  document.title = `Othmane — ${t.description}`;
  document.querySelector('meta[name="description"]').content = `Othmane Elmsiah — ${t.description}. SignBridge AI · 2Frames.`;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = document.querySelector('meta[name="description"]').content;
  if (remember) { try { localStorage.setItem('othmane-language', language); } catch {} }
  document.dispatchEvent(new CustomEvent('languagechange'));
}
document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click',()=>setLanguage(button.dataset.language)));
setLanguage(language,false);
