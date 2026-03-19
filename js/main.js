
// ── HAMBURGER MENU ────────────────────────────────
(function() {
  var btn      = document.getElementById('hamburgerBtn');
  var menu     = document.getElementById('mobileMenu');
  var backdrop = document.getElementById('mmBackdrop');
  if (!btn || !menu) return;

  function openMobileMenu() {
    btn.classList.add('open');
    menu.classList.add('open');
    backdrop.classList.add('show');
    btn.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  window.closeMobileMenu = function() {
    btn.classList.remove('open');
    menu.classList.remove('open');
    backdrop.classList.remove('show');
    btn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  btn.addEventListener('click', function() {
    if (menu.classList.contains('open')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  // Close on any nav link click
  menu.querySelectorAll('.mm-link, .mm-cta').forEach(function(link) {
    link.addEventListener('click', function() {
      closeMobileMenu();
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      closeMobileMenu();
      btn.focus();
    }
  });

  // Sync country badge inside mobile menu
  var observer = new MutationObserver(function() {
    var egp = document.getElementById('navFlagEGP');
    var sar = document.getElementById('navFlagSAR');
    var lbl = document.getElementById('navCountryLabel');
    var mmEgp = document.getElementById('mmFlagEGP');
    var mmSar = document.getElementById('mmFlagSAR');
    var mmLbl = document.getElementById('mmCountryLabel');
    if (egp && mmEgp) mmEgp.style.display = egp.style.display;
    if (sar && mmSar) mmSar.style.display = sar.style.display;
    if (lbl && mmLbl) mmLbl.textContent    = lbl.textContent;
  });
  var navBadge = document.getElementById('countryBadge');
  if (navBadge) observer.observe(navBadge, { childList: true, subtree: true, attributes: true, characterData: true });
})();

// ── DEBOUNCE UTILITY ──────────────────────────────
// Wraps any function so it only fires after `ms` ms of silence.
// Used by resize handler and any other high-frequency event.
function debounce(fn, ms) {
  var timer;
  return function() {
    var args = arguments;
    clearTimeout(timer);
    timer = setTimeout(function() { fn.apply(null, args); }, ms);
  };
}

// ── ACTIVE NAV STATE (Intersection Observer) ──────
// Highlights the nav link matching whichever section
// is most visible in the viewport while scrolling.
(function() {
  var sections  = document.querySelectorAll('section[id]');
  var navLinks  = document.querySelectorAll('.nmenu a[href^="#"]');
  var mmLinks   = document.querySelectorAll('.mm-link[href^="#"]');

  function setActive(id) {
    var allLinks = Array.prototype.slice.call(navLinks)
      .concat(Array.prototype.slice.call(mmLinks));
    allLinks.forEach(function(a) {
      if (a.getAttribute('href') === '#' + id) {
        a.classList.add('nav-active');
      } else {
        a.classList.remove('nav-active');
      }
    });
  }

  // rootMargin pushes the trigger line ~30% down from top
  // so the active link changes when the section is well visible
  var navObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        setActive(entry.target.id);
      }
    });
  }, { threshold: 0, rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(function(s) { navObs.observe(s); });
})();

// ── TABS ──────────────────────────────────────────
document.querySelectorAll('.tab').forEach(function(btn) {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.tab').forEach(function(b) { b.classList.remove('on'); });
    document.querySelectorAll('.pane').forEach(function(p) { p.classList.remove('on'); });
    btn.classList.add('on');
    var el = document.getElementById('tab-' + btn.getAttribute('data-tab'));
    if (el) el.classList.add('on');
  });
});

// ── SLIDER ────────────────────────────────────────
(function() {
  var track  = document.getElementById('strack');
  var dotsEl = document.getElementById('sdots');
  var prevBtn = document.getElementById('sprev');
  var nextBtn = document.getElementById('snext');
  if (!track) return;

  var slides = track.children;
  var N = slides.length;
  var cur = 0;
  var autoTimer = null;

  function pv() {
    return window.innerWidth < 660 ? 1 : window.innerWidth < 1020 ? 2 : 3;
  }
  function maxI() { return Math.max(0, N - pv()); }

  function setSizes() {
    var n = pv(), gap = 20;
    var w = (track.parentElement.offsetWidth - gap * (n - 1)) / n;
    for (var i = 0; i < N; i++) {
      slides[i].style.width = w + 'px';
      slides[i].style.marginLeft = (i === 0 ? 0 : gap) + 'px';
    }
  }

  function renderDots() {
    dotsEl.innerHTML = '';
    for (var i = 0; i <= maxI(); i++) {
      var d = document.createElement('button');
      d.className = 'sdot' + (i === cur ? ' on' : '');
      d.setAttribute('data-i', i);
      dotsEl.appendChild(d);
    }
  }

  dotsEl.addEventListener('click', function(e) {
    var btn = e.target.closest('.sdot');
    if (!btn) return;
    goTo(parseInt(btn.getAttribute('data-i')));
    startAuto();
  });

  function goTo(i) {
    cur = Math.max(0, Math.min(i, maxI()));
    var gap = 20;
    var sw = slides[0].offsetWidth + gap;
    track.style.transform = 'translateX(' + (cur * sw) + 'px)';
    dotsEl.querySelectorAll('.sdot').forEach(function(d, idx) {
      d.classList.toggle('on', idx === cur);
    });
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(function() { goTo(cur >= maxI() ? 0 : cur + 1); }, 5000);
  }

  prevBtn.addEventListener('click', function() { goTo(cur - 1); startAuto(); });
  nextBtn.addEventListener('click', function() { goTo(cur + 1); startAuto(); });

  // ── Pause on hover ────────────────────────────
  var sliderOuter = track.closest('.slider-outer') || track.parentElement;
  sliderOuter.addEventListener('mouseenter', function() { clearInterval(autoTimer); });
  sliderOuter.addEventListener('mouseleave', function() { startAuto(); });

  var tx = 0;
  track.addEventListener('touchstart', function(e) { tx = e.touches[0].clientX; clearInterval(autoTimer); }, {passive:true});
  track.addEventListener('touchend', function(e) {
    var diff = e.changedTouches[0].clientX - tx;
    if (Math.abs(diff) > 50) { goTo(diff < 0 ? cur + 1 : cur - 1); }
    startAuto();
  }, {passive:true});

  // ── Debounced resize ──────────────────────────
  window.addEventListener('resize', debounce(function() {
    setSizes();
    renderDots();
    goTo(Math.min(cur, maxI()));
  }, 150));

  setSizes();
  renderDots();
  goTo(0);
  startAuto();
})();

// ── REVEAL ────────────────────────────────────────
var obs = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) { e.target.classList.add('show'); obs.unobserve(e.target); }
  });
}, {threshold: 0.12});
document.querySelectorAll('.rv').forEach(function(el) { obs.observe(el); });


// ── CURRENCY DETECTION ──────────────────────────────────
var currentCurrency = 'EGP';

function setCurrency(cur) {
  currentCurrency = cur;
  var isEGP = (cur === 'EGP');

  // 1. Update every price tag on the page
  document.querySelectorAll('.price-tag').forEach(function(tag) {
    var egp   = tag.getAttribute('data-egp');
    var sar   = tag.getAttribute('data-sar');
    var amt   = tag.querySelector('.amt');
    var curEl = tag.querySelector('.cur');
    var flagEl = tag.querySelector('.pflag');
    if (isEGP) {
      amt.textContent  = egp;
      curEl.textContent = 'ج.م / حصة';
      tag.style.background = 'linear-gradient(135deg,#FF6B6B,#FF8E8E)';
      if (flagEl) flagEl.textContent = '🇪🇬';
    } else {
      amt.textContent  = sar;
      curEl.textContent = 'ر.س / حصة';
      tag.style.background = 'linear-gradient(135deg,#4ECDC4,#2EAF9F)';
      if (flagEl) flagEl.textContent = '🇸🇦';
    }
  });

  // 2. Update the desktop navbar country badge
  var navEGP   = document.getElementById('navFlagEGP');
  var navSAR   = document.getElementById('navFlagSAR');
  var navLabel = document.getElementById('navCountryLabel');
  var badge    = document.getElementById('countryBadge');
  if (navEGP && navSAR && navLabel) {
    navEGP.style.display  = isEGP ? 'block' : 'none';
    navSAR.style.display  = isEGP ? 'none'  : 'block';
    navLabel.textContent  = isEGP ? 'مصر' : 'السعودية';
    if (badge) {
      badge.style.borderColor = isEGP ? '#CE1126' : '#006C35';
      badge.style.color       = isEGP ? '#CE1126' : '#006C35';
      badge.style.background  = isEGP ? '#FFF5F5' : '#F0FDF4';
    }
  }

  // 3. Mirror update into the mobile menu badge (added with hamburger menu)
  var mmEGP   = document.getElementById('mmFlagEGP');
  var mmSAR   = document.getElementById('mmFlagSAR');
  var mmLabel = document.getElementById('mmCountryLabel');
  if (mmEGP && mmSAR && mmLabel) {
    mmEGP.style.display = isEGP ? 'block' : 'none';
    mmSAR.style.display = isEGP ? 'none'  : 'block';
    mmLabel.textContent = isEGP ? 'مصر' : 'السعودية';
  }
}

function toggleCurrency() {
  setCurrency(currentCurrency === 'EGP' ? 'SAR' : 'EGP');
}

// Auto-detect country via IP
(function detectCountry() {
  fetch('https://ipapi.co/json/')
    .then(function(r){ return r.json(); })
    .then(function(data) {
      var country = data.country_code || '';
      if (country === 'SA') {
        setCurrency('SAR');
      } else {
        setCurrency('EGP'); // default Egypt + all others
      }
    })
    .catch(function() {
      setCurrency('EGP'); // fallback if API fails
    });
})();

// ── VIDEO SLIDER POPUP ────────────────────────────
var VIDEOS = [
  { id: '1174891816', title: '📖 نموذج درس — اللغة العربية', teacher: 'أ. ابتهال أسامة • اللغة العربية' }
];
var currentVid = 0;

// ── Slide track to index (no 3D — pure translateX) ──
function vidUpdateTrack(i) {
  var track = document.getElementById('vid3dTrack');
  if (track) track.style.transform = 'translateX(-' + (i * 100) + '%)';
}

// ── Play a video (hide overlay, load iframe) ──
function vidActivate(i) {
  var overlay = document.querySelector('.vid-overlay[data-idx="'+i+'"]');
  var iframe  = document.querySelector('.vid3iframe[data-idx="'+i+'"]');
  var v = VIDEOS[i];
  if (overlay) { overlay.style.opacity = '0'; overlay.style.pointerEvents = 'none'; }
  if (iframe && v.id && v.id.indexOf('VIMEO_ID') !== 0) {
    iframe.src = 'https://player.vimeo.com/video/'+v.id
      + '?autoplay=1&color=FF6B6B&title=0&byline=0&portrait=0&dnt=1&transparent=0';
  }
}

// ── Go to slide i (stops current video, updates UI) ──
function vidGoTo(i) {
  if (i < 0 || i >= VIDEOS.length) return;

  // Stop all iframes & restore overlays
  document.querySelectorAll('.vid3iframe').forEach(function(f){ f.src=''; });
  document.querySelectorAll('.vid-overlay').forEach(function(o){
    o.style.opacity='1'; o.style.pointerEvents='auto';
  });

  currentVid = i;
  vidUpdateTrack(i);

  // Info bar
  var v = VIDEOS[i];
  document.getElementById('vidTitle').textContent   = v.title;
  document.getElementById('vidTeacher').textContent = v.teacher;

  // Counter
  var ctr = document.getElementById('vidCounter');
  if (ctr) ctr.textContent = 'درس ' + (i+1) + ' من ' + VIDEOS.length;

  // Pills (dot-bar style)
  document.querySelectorAll('.vpill').forEach(function(p, idx) {
    if (idx === i) {
      p.style.width = '28px'; p.style.borderRadius = '3px';
      p.style.background = 'linear-gradient(90deg,#FF6B6B,#FF8E8E)';
    } else {
      p.style.width = '6px'; p.style.borderRadius = '50%';
      p.style.background = 'rgba(255,255,255,.25)';
    }
  });

  // Boundary arrows
  var btnP = document.getElementById('vidBtnPrev');
  var btnN = document.getElementById('vidBtnNext');
  if (btnP) { btnP.style.opacity = i >= VIDEOS.length-1 ? '.25' : '1'; btnP.style.pointerEvents = i >= VIDEOS.length-1 ? 'none' : 'auto'; }
  if (btnN) { btnN.style.opacity = i <= 0 ? '.25' : '1'; btnN.style.pointerEvents = i <= 0 ? 'none' : 'auto'; }
}

function vidSlide(dir) { vidGoTo(currentVid + dir); }

function openVideoPopup() {
  var popup = document.getElementById('videoPopup');
  popup.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  currentVid = 0;
  vidGoTo(0);
}

function closeVideoPopup(e) {
  if (e && e.target !== document.getElementById('videoPopup')) return;
  document.getElementById('videoPopup').style.display = 'none';
  document.querySelectorAll('.vid3iframe').forEach(function(f){ f.src=''; });
  document.querySelectorAll('.vid-overlay').forEach(function(o){ o.style.opacity='1'; o.style.pointerEvents='auto'; });
  document.body.style.overflow = '';
}

// Keyboard nav
document.addEventListener('keydown', function(e) {
  var popup = document.getElementById('videoPopup');
  if (!popup || popup.style.display === 'none') return;
  if (e.key === 'ArrowRight') vidSlide(-1);
  if (e.key === 'ArrowLeft')  vidSlide(1);
});

// Touch swipe
(function(){
  var stage = document.getElementById('vid3dStage');
  if (!stage) return;
  var startX = 0, startY = 0;
  stage.addEventListener('touchstart', function(e){ startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, {passive:true});
  stage.addEventListener('touchend', function(e){
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) vidSlide(dx > 0 ? 1 : -1);
  }, {passive:true});
})();

// ── FAQ ACCORDION ─────────────────────────────────
function faqToggle(btn) {
  var item = btn.closest('.faq-item');
  var isOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-item.open').forEach(function(el) {
    el.classList.remove('open');
  });
  // Open clicked if it was closed
  if (!isOpen) item.classList.add('open');
}

// ── SMOOTH SCROLL ─────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(function(a) {
  a.addEventListener('click', function(e) {
    e.preventDefault();
    var t = document.querySelector(a.getAttribute('href'));
    if (t) t.scrollIntoView({behavior:'smooth'});
  });
});

// ── HERO VIDEO SLIDER ──────────────────────────────
(function(){
  var cur = 0, total = 1, startX = 0, startY = 0, dragging = false;
  var track = document.getElementById('hvsTrack');
  var vp    = document.getElementById('hvsViewport');
  if(!track || !vp) return;

  function hvsRender(i){
    cur = i;
    track.style.transform = 'translateX('+(i*100)+'%)'; // RTL: positive = go right
    // Dots
    document.querySelectorAll('.hvs-dot').forEach(function(d,idx){
      d.classList.toggle('hvs-dot-active', idx===i);
    });
    // Arrows
    var p=document.getElementById('hvsP'), n=document.getElementById('hvsN');
    if(p) p.disabled = (i >= total-1);
    if(n) n.disabled = (i <= 0);
  }

  window.hvsGoTo  = function(i){ hvsRender(Math.max(0,Math.min(total-1,i))); };
  window.hvsSlide = function(d){ hvsGoTo(cur+d); };
  window.hvsOpenVideo = function(idx){
    openVideoPopup();        // open the existing popup
    vidGoTo(idx);            // jump to correct video
  };

  // Touch swipe (RTL aware)
  vp.addEventListener('touchstart', function(e){ startX=e.touches[0].clientX; startY=e.touches[0].clientY; dragging=true; },{passive:true});
  vp.addEventListener('touchend', function(e){
    if(!dragging) return;
    dragging = false;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) hvsGoTo(cur + (dx > 0 ? 1 : -1));
  }, {passive:true});

  // Initial render
  hvsRender(0);

})();

// ── FIX 5: سنة Copyright تلقائية ──────────────────
(function() {
  var el = document.getElementById('ftYear');
  if (el) el.textContent = new Date().getFullYear();
})();
