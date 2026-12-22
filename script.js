// Adapted from the supplied MotionSites HTML implementation.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const row1El = document.getElementById('marqueeRow1');
const row2El = document.getElementById('marqueeRow2');
const textContainer = document.getElementById('animatedText');
let chars = [];
function renderLanguageMotion() {
 const t = translations[document.documentElement.lang] || translations.en;
 const topics = [t.ai, t.robotics, t.systems];
 [row1El,row2El].forEach((row,index)=>{
  row.replaceChildren(); row.setAttribute('aria-hidden','true');
  const words=index?[...topics].reverse():topics;
  for(let copy=0;copy<4;copy++) words.forEach(text=>{
   const tile=document.createElement('span');tile.className='marquee-tile';tile.textContent=text;row.append(tile);
  });
 });
 textContainer.setAttribute('aria-label',t.bio);textContainer.replaceChildren();
 t.bio.split(/(\s+)/).forEach(word=>{
  if(/^\s+$/.test(word)){textContainer.append(document.createTextNode(word));return;}
  const wrapper=document.createElement('span');wrapper.className='word';wrapper.setAttribute('aria-hidden','true');
  for(const character of word){const span=document.createElement('span');span.className='char';span.textContent=character;wrapper.append(span);}
  textContainer.append(wrapper);
 });
 chars=[...textContainer.querySelectorAll('.char')];
}
renderLanguageMotion();
document.addEventListener('languagechange',()=>{renderLanguageMotion();scheduleScroll();updateVideoStatus();});
document.documentElement.classList.add('motion-ready');
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.style.transitionDelay = motionPreference.matches ? '0ms' : `${entry.target.dataset.delay || 0}ms`;
    entry.target.classList.add('visible');
    fadeObserver.unobserve(entry.target);
  });
}, { rootMargin: '50px', threshold: 0 });
document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));
const marqueeSection = document.getElementById('marqueeSection');
const projectsSection = document.getElementById('focus');
const cards = [...document.querySelectorAll('.project-card')];
const clamp = value => Math.max(0, Math.min(1, value));
function handleMarqueeScroll() {
  const rect = marqueeSection.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return;
  const offset = (innerHeight - rect.top) * 0.3;
  // Start one copy off-screen so the right-moving row never exposes a blank edge.
  const cycle = row1El.scrollWidth / 4;
  row1El.style.transform = `translateX(${-cycle + offset % cycle}px)`;
  row2El.style.transform = `translateX(${-offset % cycle}px)`;
}
function handleTextScroll() {
  const rect = textContainer.getBoundingClientRect();
  const progress = clamp((innerHeight * .8 - rect.top) / (rect.height + innerHeight * .3));
  chars.forEach((char, i) => { char.style.opacity = .25 + .75 * clamp((progress - i / chars.length + .1) / .15); });
}
function handleProjectScale() {
  const rect = projectsSection.getBoundingClientRect();
  const progress = clamp(-rect.top / Math.max(1, projectsSection.scrollHeight - innerHeight));
  cards.forEach((card, index) => {
    const start = index / cards.length;
    const target = 1 - (cards.length - 1 - index) * .03;
    card.style.transform = `scale(${1 - (1 - target) * clamp((progress - start) / (1 - start))})`;
  });
}
let scheduled = false;
function updateScroll() {
  scheduled = false;
  if (motionPreference.matches) return;
  handleMarqueeScroll(); handleTextScroll(); handleProjectScale();
}
function scheduleScroll() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
}
const magnetWrap = document.getElementById('magnetWrap');
const magnetInner = document.getElementById('magnetInner');
function resetMagnet() { magnetInner.style.transform = ''; }
window.addEventListener('pointermove', e => {
  if (motionPreference.matches || !finePointer.matches || e.pointerType !== 'mouse') return;
  const rect = magnetWrap.getBoundingClientRect();
  if (rect.bottom < 0) return;
  const x = e.clientX - (rect.left + rect.width / 2);
  const y = e.clientY - (rect.top + rect.height / 2);
  const active = Math.abs(x) < rect.width / 2 + 150 && Math.abs(y) < rect.height / 2 + 150;
  magnetInner.style.transition = active ? 'transform .3s ease-out' : 'transform .6s ease-in-out';
  magnetInner.style.transform = active ? `translate3d(${x / 3}px,${y / 3}px,0)` : '';
}, { passive: true });
document.documentElement.addEventListener('pointerleave', resetMagnet);
window.addEventListener('blur', resetMagnet);
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', scheduleScroll, { passive: true });
motionPreference.addEventListener('change', () => {
  resetMagnet();
  chars.forEach(char => char.style.opacity = '');
  cards.forEach(card => card.style.transform = '');
  row1El.style.transform = row2El.style.transform = 'translateX(0)';
  scheduleScroll();
});
document.fonts.ready.then(scheduleScroll);
scheduleScroll();

// Cache the self-contained site after a successful online visit; links remain native.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .catch(error => console.warn('Offline support could not be initialized:', error));
  }, { once: true });
}

// The head remains the V1 portrait. Only the two separately clipped original iris
// textures move, over sclera layers; animated lids close inside the eye masks.
const avatarFloat=document.querySelector('.avatar-float');
const irises=[...document.querySelectorAll('.iris')];
const eyelids=[...document.querySelectorAll('.eye-open')];
let eyeFrame=0, gaze={x:0,y:0}, gazeTarget={x:0,y:0}, touchReset, blinkTimer;
avatarFloat.classList.add('eyes-ready');
function animateGaze(){
 gaze.x+=(gazeTarget.x-gaze.x)*.16;gaze.y+=(gazeTarget.y-gaze.y)*.16;
 irises.forEach(iris=>iris.setAttribute('transform',`translate(${gaze.x.toFixed(3)} ${gaze.y.toFixed(3)})`));
 if(Math.abs(gaze.x-gazeTarget.x)+Math.abs(gaze.y-gazeTarget.y)>.015)eyeFrame=requestAnimationFrame(animateGaze);else eyeFrame=0;
}
function setGaze(x,y){gazeTarget={x,y};if(!eyeFrame)eyeFrame=requestAnimationFrame(animateGaze);}
function neutralEyes(){clearTimeout(touchReset);setGaze(0,0);}
window.addEventListener('pointermove',event=>{
 if(motionPreference.matches||document.hidden)return;
 const rect=avatarFloat.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;
 if(event.pointerType!=='mouse'&&event.buttons===0)return;
 const originX=rect.left+rect.width*.5,originY=rect.top+rect.height*.465;
 setGaze(Math.max(-5,Math.min(5,(event.clientX-originX)/Math.max(1,innerWidth*.32)*5)),Math.max(-2.6,Math.min(2.6,(event.clientY-originY)/Math.max(1,innerHeight*.3)*2.6)));
},{passive:true});
window.addEventListener('pointerdown',event=>{
 if(event.pointerType==='mouse'||motionPreference.matches)return;
 const rect=avatarFloat.getBoundingClientRect();
 if(rect.bottom<0||rect.top>innerHeight)return;
 clearTimeout(touchReset);
 setGaze(Math.max(-5,Math.min(5,(event.clientX-(rect.left+rect.width/2))/innerWidth*10)),Math.max(-2.6,Math.min(2.6,(event.clientY-(rect.top+rect.height*.465))/innerHeight*5.2)));
 touchReset=setTimeout(neutralEyes,1800);
},{passive:true});
document.documentElement.addEventListener('pointerleave',neutralEyes);window.addEventListener('blur',neutralEyes);
function scheduleBlink(){
 clearTimeout(blinkTimer);
 blinkTimer=setTimeout(()=>{
  const rect=avatarFloat.getBoundingClientRect();
  if(!motionPreference.matches&&!document.hidden&&rect.bottom>0&&rect.top<innerHeight){
   eyelids.forEach(lid=>lid.animate([{transform:'scaleY(1)',offset:0},{transform:'scaleY(.025)',offset:.42},{transform:'scaleY(1)',offset:1}],{duration:190,easing:'ease-in-out'}));
  }
  scheduleBlink();
 },3500+Math.random()*3000);
}
scheduleBlink();
motionPreference.addEventListener('change',()=>{
 neutralEyes();eyelids.forEach(lid=>lid.getAnimations().forEach(animation=>animation.cancel()));
});
// No video fetch or caching on startup. Native controls initiate network playback.
const demoVideo=document.getElementById('signbridge-video');
const videoStatus=document.getElementById('video-status');
function updateVideoStatus(){
 const t=translations[document.documentElement.lang]||translations.en;
 videoStatus.hidden=navigator.onLine&&!demoVideo.error;
 videoStatus.textContent=!navigator.onLine?t.offlineVideo:demoVideo.error?t.videoError:'';
}
window.addEventListener('online',updateVideoStatus);window.addEventListener('offline',updateVideoStatus);
demoVideo.addEventListener('error',updateVideoStatus);
demoVideo.querySelector('source').addEventListener('error',()=>{videoStatus.hidden=false;videoStatus.textContent=translations[document.documentElement.lang].videoError;});
updateVideoStatus();

const demoPlay=document.querySelector('.video-play');
demoPlay.addEventListener('click',()=>{
 if(demoVideo.error)demoVideo.load();
 demoVideo.play().catch(()=>{videoStatus.hidden=false;videoStatus.textContent=translations[document.documentElement.lang][navigator.onLine?'videoError':'offlineVideo'];});
});
demoVideo.addEventListener('play',()=>{demoPlay.hidden=true;});
demoVideo.addEventListener('ended',()=>{demoPlay.hidden=false;});
