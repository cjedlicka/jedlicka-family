const langBtn = document.getElementById('langBtn');
let lang = 'en';
function setLang(next){
  lang = next;
  document.documentElement.lang = lang === 'en' ? 'en' : 'cs';
  document.querySelectorAll('[data-en][data-cz]').forEach(el => { el.textContent = el.dataset[lang]; });
  if(langBtn) langBtn.textContent = lang === 'en' ? 'CZ' : 'EN';
  localStorage.setItem('jedlickaLang', lang);
}
if(langBtn) langBtn.addEventListener('click', () => setLang(lang === 'en' ? 'cz' : 'en'));
const saved = localStorage.getItem('jedlickaLang');
if(saved === 'cz') setLang('cz');

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, {threshold:.08});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
function closeMobileMenu(){
  if(!menuToggle || !mobileMenu) return;
  mobileMenu.hidden = true;
  menuToggle.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
}
if(menuToggle && mobileMenu){
  menuToggle.addEventListener('click', () => {
    const opening = mobileMenu.hidden;
    mobileMenu.hidden = !opening;
    menuToggle.classList.toggle('open', opening);
    menuToggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));
  window.addEventListener('resize', () => { if(window.innerWidth > 900) closeMobileMenu(); });
}

// Local CZ / EN switch for the O Barboro transcription.
document.querySelectorAll('.lyrics-panel').forEach(panel => {
  const buttons = panel.querySelectorAll('.lyrics-lang-btn');
  const copies = panel.querySelectorAll('.lyrics-copy');
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const target = button.dataset.lyricsTarget;
      panel.dataset.lyricsLang = target;
      buttons.forEach(btn => btn.classList.toggle('active', btn === button));
      copies.forEach(copy => copy.classList.toggle('active', copy.classList.contains(`lyrics-${target}`)));
    });
  });
});

// The four selected discography records swap in-place between cover and detail.
const discTriggers = [...document.querySelectorAll('.disc-record-trigger')];
const discPopovers = [...document.querySelectorAll('[data-record-popover]')];
function closeDiscCards(){
  document.querySelectorAll('.disc-record-wrap.record-open').forEach(wrap => wrap.classList.remove('record-open'));
  discTriggers.forEach(trigger => {
    trigger.classList.remove('active');
    trigger.setAttribute('aria-expanded','false');
  });
  discPopovers.forEach(popover => popover.hidden = true);
}
discTriggers.forEach(trigger => {
  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    const wrap = trigger.closest('.disc-record-wrap');
    const record = trigger.dataset.record;
    const detail = document.querySelector(`[data-record-popover="${record}"]`);
    const alreadyOpen = wrap && wrap.classList.contains('record-open');
    closeDiscCards();
    if(!alreadyOpen && wrap && detail){
      wrap.classList.add('record-open');
      trigger.classList.add('active');
      trigger.setAttribute('aria-expanded','true');
      detail.hidden = false;
    }
  });
});
document.querySelectorAll('.disc-popover-close').forEach(button => {
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const wrap = button.closest('.disc-record-wrap');
    const trigger = wrap && wrap.querySelector('.disc-record-trigger');
    const detail = button.closest('.disc-popover');
    if(wrap) wrap.classList.remove('record-open');
    if(trigger){
      trigger.classList.remove('active');
      trigger.setAttribute('aria-expanded','false');
      trigger.focus({preventScroll:true});
    }
    if(detail) detail.hidden = true;
  });
});
document.addEventListener('keydown', (event) => {
  if(event.key === 'Escape'){ closeDiscCards(); closeMobileMenu(); }
});


// Embedded Pelz-style fullscreen presentation.
const presentation = document.getElementById('storyPresentation');
const presentationOpeners = [...document.querySelectorAll('[data-presentation-open]')];
const presentationClose = document.getElementById('presentationClose');
const presentationReturn = document.getElementById('presentationReturn');
const presentationPrev = document.getElementById('presentationPrev');
const presentationNext = document.getElementById('presentationNext');
const presentationSlides = presentation ? [...presentation.querySelectorAll('.story-slide')] : [];
const presentationCurrent = document.getElementById('presentationCurrent');
const presentationTotal = document.getElementById('presentationTotal');
const presentationProgress = document.getElementById('presentationProgress');
const presentationDots = document.getElementById('presentationDots');
const presentationLangBtn = document.getElementById('presentationLangBtn');
let presentationIndex = 0;
let presentationTouchStartX = null;

function syncPresentationLang(){
  if(presentationLangBtn) presentationLangBtn.textContent = lang === 'en' ? 'CZ' : 'EN';
}
const originalSetLang = setLang;
setLang = function(next){ originalSetLang(next); syncPresentationLang(); };
syncPresentationLang();

function renderPresentationDots(){
  if(!presentationDots) return;
  presentationDots.innerHTML = '';
  presentationSlides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Slide ${index + 1}`);
    dot.addEventListener('click', () => showPresentationSlide(index));
    presentationDots.appendChild(dot);
  });
}
function pausePresentationAudio(){
  if(!presentation) return;
  presentation.querySelectorAll('audio').forEach(audio => { if(!audio.paused) audio.pause(); });
}
function showPresentationSlide(index){
  if(!presentationSlides.length) return;
  const bounded = Math.max(0, Math.min(index, presentationSlides.length - 1));
  if(bounded !== presentationIndex) pausePresentationAudio();
  presentationIndex = bounded;
  presentationSlides.forEach((slide, i) => slide.classList.toggle('active', i === presentationIndex));
  if(presentationCurrent) presentationCurrent.textContent = String(presentationIndex + 1).padStart(2,'0');
  if(presentationTotal) presentationTotal.textContent = String(presentationSlides.length).padStart(2,'0');
  if(presentationProgress) presentationProgress.style.width = `${((presentationIndex + 1) / presentationSlides.length) * 100}%`;
  if(presentationDots){ [...presentationDots.children].forEach((dot,i) => dot.classList.toggle('active', i === presentationIndex)); }
  if(presentationPrev) presentationPrev.disabled = presentationIndex === 0;
  if(presentationNext) presentationNext.disabled = presentationIndex === presentationSlides.length - 1;
}
function openPresentation(start = 0){
  if(!presentation) return;
  closeMobileMenu();
  presentation.classList.add('open');
  presentation.setAttribute('aria-hidden','false');
  document.body.classList.add('presentation-open');
  showPresentationSlide(start);
  presentationClose?.focus({preventScroll:true});
}
function closePresentation(){
  if(!presentation) return;
  pausePresentationAudio();
  presentation.classList.remove('open');
  presentation.setAttribute('aria-hidden','true');
  document.body.classList.remove('presentation-open');
}
renderPresentationDots();
presentationOpeners.forEach(button => button.addEventListener('click', () => openPresentation(0)));
presentationClose?.addEventListener('click', closePresentation);
presentationReturn?.addEventListener('click', closePresentation);
presentationPrev?.addEventListener('click', () => showPresentationSlide(presentationIndex - 1));
presentationNext?.addEventListener('click', () => showPresentationSlide(presentationIndex + 1));
presentationLangBtn?.addEventListener('click', () => setLang(lang === 'en' ? 'cz' : 'en'));

if(presentation){
  presentation.addEventListener('touchstart', e => { presentationTouchStartX = e.changedTouches[0]?.clientX ?? null; }, {passive:true});
  presentation.addEventListener('touchend', e => {
    if(presentationTouchStartX == null) return;
    const end = e.changedTouches[0]?.clientX ?? presentationTouchStartX;
    const delta = end - presentationTouchStartX;
    presentationTouchStartX = null;
    if(Math.abs(delta) < 55) return;
    showPresentationSlide(presentationIndex + (delta < 0 ? 1 : -1));
  }, {passive:true});
}

document.addEventListener('keydown', event => {
  if(!presentation?.classList.contains('open')) return;
  if(event.key === 'Escape'){ event.preventDefault(); closePresentation(); return; }
  if(['ArrowRight','PageDown'].includes(event.key)){ event.preventDefault(); showPresentationSlide(presentationIndex + 1); }
  if(['ArrowLeft','PageUp'].includes(event.key)){ event.preventDefault(); showPresentationSlide(presentationIndex - 1); }
  if(event.key === 'Home'){ event.preventDefault(); showPresentationSlide(0); }
  if(event.key === 'End'){ event.preventDefault(); showPresentationSlide(presentationSlides.length - 1); }
});

// Persistent mobile navigation: keep the burger available and show the current section.
(() => {
  const currentLabel = document.getElementById('mobileCurrentSection');
  const menuLinks = [...document.querySelectorAll('#mobileMenu a[href^="#"]')];
  const sectionMap = menuLinks
    .map(link => ({ link, id: link.getAttribute('href').slice(1), el: document.getElementById(link.getAttribute('href').slice(1)) }))
    .filter(item => item.el);

  function labelFor(link){
    if(!link) return lang === 'cz' ? 'Úvod' : 'Home';
    return link.dataset[lang] || link.textContent.trim();
  }

  function setActiveMobileSection(id){
    let activeLink = null;
    menuLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', active);
      if(active) activeLink = link;
    });
    if(currentLabel) currentLabel.textContent = labelFor(activeLink);
  }

  if(sectionMap.length){
    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a,b) => Math.abs(a.boundingClientRect.top - 90) - Math.abs(b.boundingClientRect.top - 90));
      if(visible[0]) setActiveMobileSection(visible[0].target.id);
    }, { rootMargin:'-72px 0px -62% 0px', threshold:[0,.08,.2] });
    sectionMap.forEach(item => sectionObserver.observe(item.el));
  }

  menuLinks.forEach(link => link.addEventListener('click', () => {
    const id = link.getAttribute('href').slice(1);
    setActiveMobileSection(id);
  }));

  // Close the sheet when tapping outside; burger itself remains fixed and available.
  document.addEventListener('click', e => {
    if(!mobileMenu || mobileMenu.hidden) return;
    if(mobileMenu.contains(e.target) || menuToggle?.contains(e.target)) return;
    closeMobileMenu();
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMobileMenu(); });

  // Keep the current-section label in sync with the global CZ/EN switch.
  if(langBtn){
    langBtn.addEventListener('click', () => {
      requestAnimationFrame(() => {
        const active = menuLinks.find(link => link.classList.contains('active'));
        if(currentLabel) currentLabel.textContent = labelFor(active);
      });
    });
  }

  const menuPresent = document.querySelector('.mobile-menu-present');
  if(menuPresent) menuPresent.addEventListener('click', closeMobileMenu);
})();
