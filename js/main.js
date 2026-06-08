/* ═══════════════════════════════════════
   Marina Correa — Portfolio
   js/main.js
═══════════════════════════════════════ */

/* ── CAROUSEL STATE (declared early so all functions can share it) ── */
let carouselIdx  = 0;
const CARD_W     = 300;
const CARD_GAP   = 24;
const CARD_STEP  = CARD_W + CARD_GAP;

/* ── RENDER PORTFOLIO FROM LOCALSTORAGE ── */
(function initPortfolio() {
  const projects = mcLoad();
  renderFeaturedVideo(projects);
  renderVideoGallery(projects);
  renderPhotoCarousel(projects);
})();

function renderFeaturedVideo(projects) {
  const featured = projects.find(p => p.type === 'video' && p.featured && p.visible);
  const wrap     = document.getElementById('featuredWrap');
  if (!featured) { wrap.style.display = 'none'; return; }
  wrap.style.display = '';

  document.getElementById('featuredTitle').textContent    = featured.title;
  document.getElementById('featuredMeta').textContent     = featured.meta     || '';
  document.getElementById('featuredDuration').textContent = featured.duration || '';

  const btn = document.getElementById('featuredWatchBtn');
  if (featured.link) { btn.href = featured.link; btn.style.display = ''; }
  else { btn.style.display = 'none'; }

  const thumb = document.getElementById('featuredThumb');
  thumb.dataset.title = featured.title;
  thumb.dataset.meta  = featured.meta  || '';
  thumb.dataset.link  = featured.link  || '';
}

function renderVideoGallery(projects) {
  const gallery = document.getElementById('gallery');
  const videos  = projects.filter(p => p.type === 'video' && p.visible);

  gallery.innerHTML = videos.map(p => `
    <div class="video-card" data-cat="${mcEsc(p.category)}" data-id="${mcEsc(p.id)}"
         data-title="${mcEsc(p.title)}" data-meta="${mcEsc(p.meta || '')}"
         data-link="${mcEsc(p.link || '')}" role="button" tabindex="0">
      <div class="thumb">
        <span class="thumb-label">${mcEsc(MC_CAT_LABEL[p.category] || p.category)}</span>
        ${p.duration ? `<span class="thumb-duration">${mcEsc(p.duration)}</span>` : ''}
        <div class="play-circle">
          <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff"/></svg>
        </div>
      </div>
      <div class="video-info">
        <div class="video-title">${mcEsc(p.title)}</div>
        <div class="video-meta">${mcEsc(p.meta || '')}</div>
      </div>
    </div>`).join('');

  gallery.querySelectorAll('.video-card').forEach(card => {
    card.addEventListener('click', () =>
      openVideoModal(card.dataset.title, card.dataset.meta, card.dataset.link));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });
}

function renderPhotoCarousel(projects) {
  const track  = document.getElementById('carouselTrack');
  const dotsEl = document.getElementById('carouselDots');
  if (!track) return;

  const photos = projects.filter(p => p.type === 'photo' && p.visible);
  carouselIdx  = 0;

  track.innerHTML = photos.map((p, i) => {
    const hasImg = Boolean(p.imageData);
    const bg = hasImg
      ? `background-image:url('${p.imageData}');background-size:cover;background-position:center;`
      : '';
    return `
    <div class="carousel-card ${i === 0 ? 'is-active' : 'is-far'}" data-id="${mcEsc(p.id)}" data-index="${i}">
      <div class="carousel-card-inner" style="${bg}">
        ${!hasImg ? `
        <div class="carousel-placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          <span class="carousel-placeholder-label">${mcEsc(p.title)}</span>
        </div>` : ''}
      </div>
      <div class="carousel-card-info">
        <div class="carousel-card-title">${mcEsc(p.title)}</div>
      </div>
    </div>`;
  }).join('');

  /* dots */
  if (dotsEl) {
    dotsEl.innerHTML = photos.map((_, i) =>
      `<button class="carousel-dot ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="Foto ${i + 1}"></button>`
    ).join('');
    dotsEl.querySelectorAll('.carousel-dot').forEach(dot => {
      dot.addEventListener('click', () => goCarousel(parseInt(dot.dataset.idx)));
    });
  }

  bindCarouselUpload();

  /* position after layout settles */
  requestAnimationFrame(() => requestAnimationFrame(() => goCarousel(0)));
}

function bindCarouselUpload() {
  document.querySelectorAll('.carousel-card').forEach(card => {
    const inner       = card.querySelector('.carousel-card-inner');
    const placeholder = card.querySelector('.carousel-placeholder');
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    card.appendChild(input);

    inner.addEventListener('click', () => input.click());

    input.addEventListener('change', () => {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = evt => {
        const result = evt.target.result;
        inner.style.backgroundImage    = `url(${result})`;
        inner.style.backgroundSize     = 'cover';
        inner.style.backgroundPosition = 'center';
        if (placeholder) placeholder.style.display = 'none';
        const id = card.dataset.id;
        if (id) {
          const ps  = mcLoad();
          const idx = ps.findIndex(p => p.id === id);
          if (idx !== -1) { ps[idx].imageData = result; mcSave(ps); }
        }
        showToast('Imagen cargada ✓');
      };
      reader.readAsDataURL(file);
    });
  });
}

/* ── PHOTO CAROUSEL NAVIGATION ────────── */
function goCarousel(idx) {
  const cards   = document.querySelectorAll('.carousel-card');
  const track   = document.getElementById('carouselTrack');
  const carousel = document.getElementById('photoCarousel');
  if (!cards.length || !track || !carousel) return;

  carouselIdx = Math.max(0, Math.min(idx, cards.length - 1));

  /* center the active card */
  const cw     = carousel.offsetWidth;
  const offset = Math.round((cw / 2) - (CARD_W / 2) - (carouselIdx * CARD_STEP));
  track.style.transform = `translateX(${offset}px)`;

  /* update card states */
  cards.forEach((card, i) => {
    const dist = Math.abs(i - carouselIdx);
    card.classList.remove('is-active', 'is-near', 'is-far');
    card.classList.add(dist === 0 ? 'is-active' : dist === 1 ? 'is-near' : 'is-far');
  });

  /* update dots */
  document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === carouselIdx);
  });

  /* update arrow buttons */
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  if (prevBtn) prevBtn.disabled = carouselIdx === 0;
  if (nextBtn) nextBtn.disabled = carouselIdx === cards.length - 1;
}

/* Arrow button clicks */
document.getElementById('carouselPrev')
  ?.addEventListener('click', () => goCarousel(carouselIdx - 1));
document.getElementById('carouselNext')
  ?.addEventListener('click', () => goCarousel(carouselIdx + 1));

/* Keyboard nav — fires when the carousel section is in the viewport */
document.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const wrap = document.getElementById('photoCarouselWrap');
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  if (rect.top < window.innerHeight && rect.bottom > 0) {
    e.preventDefault();
    goCarousel(carouselIdx + (e.key === 'ArrowRight' ? 1 : -1));
  }
});

/* Recalculate centering on resize */
window.addEventListener('resize', () => goCarousel(carouselIdx), { passive: true });

/* ── FADE-UP OBSERVER ─────────────────── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      e.target.querySelectorAll('.skill-bar[data-w]').forEach(bar => {
        bar.style.width = bar.dataset.w + '%';
      });
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

/* ── VIDEO FILTER ─────────────────────── */
function filterVideos(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.video-card').forEach(card => {
    card.style.display = (cat === 'todos' || card.dataset.cat === cat) ? '' : 'none';
  });
}

/* ── HAMBURGER MENU ───────────────────── */
const hamburger     = document.getElementById('hamburger');
const mobileNav     = document.getElementById('mobileNav');
const mobileOverlay = document.getElementById('mobileOverlay');

function openMobileNav() {
  mobileNav.classList.add('open');
  mobileOverlay.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  mobileNav.setAttribute('aria-hidden', 'false');
}
function closeMobileNav() {
  mobileNav.classList.remove('open');
  mobileOverlay.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileNav.setAttribute('aria-hidden', 'true');
}

hamburger.addEventListener('click', () => {
  mobileNav.classList.contains('open') ? closeMobileNav() : openMobileNav();
});
mobileOverlay.addEventListener('click', closeMobileNav);
document.getElementById('mobileNavClose').addEventListener('click', closeMobileNav);
document.querySelectorAll('.mobile-nav a').forEach(a => a.addEventListener('click', closeMobileNav));

/* ── ACTIVE NAV + BACK TO TOP + SCROLL PROGRESS ── */
const sections       = document.querySelectorAll('section[id]');
const allNavLinks    = document.querySelectorAll('.nav-links a, .mobile-nav ul li a');
const backTop        = document.getElementById('backTop');
const scrollProgress = document.getElementById('scrollProgress');

window.addEventListener('scroll', () => {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0) + '%';

  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  allNavLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });

  backTop.classList.toggle('visible', window.scrollY > 500);
}, { passive: true });

backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── TOAST ────────────────────────────── */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ── COPY TO CLIPBOARD ────────────────── */
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = btn.dataset.copy;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showToast('Copiado al portapapeles ✓'));
    } else {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.cssText = 'position:absolute;left:-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showToast('Copiado al portapapeles ✓');
    }
  });
});

/* ── VIDEO MODAL ──────────────────────── */
const videoModal = document.getElementById('videoModal');
const modalTitle = document.getElementById('modalTitle');
const modalMeta  = document.getElementById('modalMeta');

function openVideoModal(title, meta, link) {
  modalTitle.textContent = title || 'Video';
  modalMeta.textContent  = meta  || '';
  const ytBtn = document.querySelector('.modal-yt-btn');
  ytBtn.href  = link || 'https://www.youtube.com/@mariicorrea6498';
  videoModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeVideoModal() {
  videoModal.classList.remove('open');
  document.body.style.overflow = '';
}

const featuredThumb = document.getElementById('featuredThumb');
featuredThumb.addEventListener('click', () =>
  openVideoModal(featuredThumb.dataset.title, featuredThumb.dataset.meta, featuredThumb.dataset.link));
featuredThumb.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); featuredThumb.click(); }
});

document.getElementById('modalClose').addEventListener('click', closeVideoModal);
videoModal.addEventListener('click', e => { if (e.target === videoModal) closeVideoModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideoModal(); });

/* ── CONTACT FORM ─────────────────────── */
const contactForm = document.getElementById('contactForm');

function setError(groupId, show) {
  document.getElementById(groupId).classList.toggle('has-error', show);
}
function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

['formName', 'formEmail', 'formMessage'].forEach(id => {
  const map = { formName: 'grp-name', formEmail: 'grp-email', formMessage: 'grp-message' };
  document.getElementById(id).addEventListener('input', () => setError(map[id], false));
});

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  const name    = document.getElementById('formName').value.trim();
  const email   = document.getElementById('formEmail').value.trim();
  const service = document.getElementById('formService').value;
  const message = document.getElementById('formMessage').value.trim();

  const nameOk    = Boolean(name);
  const emailOk   = isValidEmail(email);
  const messageOk = message.length >= 10;

  setError('grp-name',    !nameOk);
  setError('grp-email',   !emailOk);
  setError('grp-message', !messageOk);

  if (!nameOk || !emailOk || !messageOk) {
    showToast('Revisá los campos marcados en rojo');
    return;
  }

  const serviceText = service ? `\nServicio: ${service}` : '';
  const body = `Hola Marina,${serviceText}\n\n${message}\n\nContacto: ${email}`;
  window.location.href = `mailto:mari.yael.21@gmail.com?subject=${encodeURIComponent(`Consulta de ${name}`)}&body=${encodeURIComponent(body)}`;

  showToast('Abriendo tu cliente de correo…');
  contactForm.reset();
  ['grp-name', 'grp-email', 'grp-message'].forEach(id => setError(id, false));
});
