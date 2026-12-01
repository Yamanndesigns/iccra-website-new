/* ICCR Academy — main.js
   Scroll reveals, FAQ accordion, faculty modal, newsletter form, tabs,
   and the small render* helpers that turn data/*.json into markup.
   Each render* function is written so a future Sanity-backed fetch can
   drop straight in without touching the markup templates. */

/* ---------- Scroll-triggered reveals (call after dynamic content renders) ---------- */
function initReveals() {
  const revealEls = document.querySelectorAll('.reveal:not([data-observed])');
  if (!revealEls.length) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => { el.dataset.observed = 'true'; observer.observe(el); });
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }
}

/* ---------- FAQ accordion (works on static or freshly-rendered items) ---------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item:not([data-bound])');
  faqItems.forEach(item => {
    item.dataset.bound = 'true';
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !isOpen);
      question.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}

function renderFaq(faqItems, mountSelector) {
  const mount = document.querySelector(mountSelector);
  if (!mount) return;
  mount.innerHTML = faqItems.map(item => `
    <div class="faq-item">
      <button class="faq-question" aria-expanded="false">
        ${item.question}
        <span class="faq-icon" aria-hidden="true"></span>
      </button>
      <div class="faq-answer"><p>${item.answer}</p></div>
    </div>
  `).join('');
  initFaqAccordion();
}

/* ---------- Faculty modal ---------- */
function initFacultyModal() {
  const overlay = document.getElementById('facultyModal');
  if (!overlay) return;

  const closeBtn = overlay.querySelector('.modal-close');
  const body = overlay.querySelector('.modal-body-content');
  const photo = overlay.querySelector('.modal-photo');

  function open(person) {
    photo.innerHTML = person.photo
      ? `<img src="${person.photo}" alt="${person.name}">`
      : `<div class="avatar" aria-hidden="true">${person.initials}</div>`;
    body.innerHTML = `
      <h3>${person.name}</h3>
      <p class="role">${person.role}</p>
      ${person.credentials ? `<p class="credentials">${person.credentials}</p>` : ''}
      ${(person.bio || '').split(/\n\s*\n/).map(para => `<p class="bio">${para}</p>`).join('')}
    `;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  document.addEventListener('faculty:open', (e) => open(e.detail));
}

function bindFacultyCards() {
  document.querySelectorAll('[data-person]').forEach(card => {
    card.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('faculty:open', { detail: JSON.parse(card.dataset.person) }));
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });
}

/* ---------- Newsletter → Mailchimp list ----------
   Subscribers are added to the Mailchimp audience set in data/site.json
   (newsletter.mailchimpFormAction). Mailchimp's JSONP endpoint lets a static
   site subscribe people without a server, and visitors stay on the page.
   Emails to everyone are then sent from Mailchimp (Campaigns → Create → Email). */
function mailchimpSubscribe(formAction, email) {
  return new Promise((resolve, reject) => {
    const callback = `mcCallback_${Date.now()}`;
    const url = formAction.replace('/subscribe/post?', '/subscribe/post-json?') +
      `&EMAIL=${encodeURIComponent(email)}&c=${callback}`;
    const script = document.createElement('script');
    const cleanup = () => { delete window[callback]; script.remove(); clearTimeout(timer); };
    const timer = setTimeout(() => { cleanup(); reject(new Error('timeout')); }, 10000);
    window[callback] = (data) => { cleanup(); resolve(data); };
    script.onerror = () => { cleanup(); reject(new Error('network')); };
    script.src = url;
    document.body.appendChild(script);
  });
}

function initNewsletterForms(site) {
  const formAction = site && site.newsletter && site.newsletter.mailchimpFormAction;
  const contactEmail = site && site.contact && site.contact.email;

  document.querySelectorAll('.newsletter-form:not([data-bound])').forEach(form => {
    form.dataset.bound = 'true';
    const wrapper = form.closest('.newsletter');
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const errorEl = document.createElement('p');
    errorEl.className = 'newsletter-error';
    errorEl.setAttribute('role', 'alert');
    form.after(errorEl);

    const showError = (msg) => { errorEl.textContent = msg; };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');
      if (!formAction) {
        showError(`Email sign-up is almost ready. For now, write to ${contactEmail || 'the school office'} to be added to the list.`);
        return;
      }
      button.disabled = true;
      const label = button.textContent;
      button.textContent = 'Subscribing…';
      try {
        const res = await mailchimpSubscribe(formAction, input.value.trim());
        if (res.result === 'success' || /already subscribed/i.test(res.msg || '')) {
          wrapper.classList.add('submitted');
        } else {
          // Mailchimp returns HTML-ish messages like "0 - Please enter a valid email"
          showError((res.msg || 'Something went wrong. Please try again.').replace(/^\d+\s*-\s*/, '').replace(/<[^>]+>/g, ''));
        }
      } catch {
        showError('We couldn\'t reach the sign-up service. Please try again in a moment.');
      } finally {
        button.disabled = false;
        button.textContent = label;
      }
    });
  });
}

/* ---------- Tabs (used on the Calendar page) ---------- */
function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    const buttons = tabGroup.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        tabGroup.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        tabGroup.querySelector(`#${btn.dataset.tab}`).classList.add('active');
      });
    });
  });
}

/* ---------- Testimonials ---------- */
function renderTestimonials(items, featureSelector, sideSelector) {
  const featureMount = document.querySelector(featureSelector);
  const sideMount = document.querySelector(sideSelector);
  const featured = items.find(t => t.featured) || items[0];
  const rest = items.filter(t => t !== featured);
  const paras = q => (Array.isArray(q) ? q : [q]);

  if (featureMount) {
    const body = paras(featured.quote);
    if (featured.highlight) {
      // Long story: a pull quote up top, the first paragraph, and the rest behind "Read more"
      featureMount.innerHTML = `
        <svg class="quote-mark" viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V22C0 9 7 1.5 19 0l2 5.5C13.5 7.5 10 12 10 18h9v18H0zm27 0V22c0-13 7-20.5 19-22l2 5.5C40.5 7.5 37 12 37 18h9v18H27z"/></svg>
        <p class="testimonial-highlight">${featured.highlight}</p>
        <div class="testimonial-story" id="testimonialStory">
          ${body.map(p => `<p>${p}</p>`).join('')}
        </div>
        <button type="button" class="testimonial-more" aria-expanded="false" aria-controls="testimonialStory">Read the full story</button>
        <footer>${featured.attribution}</footer>`;
      const btn = featureMount.querySelector('.testimonial-more');
      btn.addEventListener('click', () => {
        const open = featureMount.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? 'Show less' : 'Read the full story';
      });
    } else {
      featureMount.innerHTML = `<p>&ldquo;${body.join(' ')}&rdquo;</p><footer>${featured.attribution}</footer>`;
    }
  }
  if (sideMount) {
    sideMount.innerHTML = rest.slice(0, 3).map(t => `
      <blockquote class="testimonial-small">
        <p>&ldquo;${paras(t.quote).join(' ')}&rdquo;</p>
        <footer>${t.attribution}</footer>
      </blockquote>
    `).join('');
  }
}

/* ---------- Photo carousel ---------- */
function initCarousels() {
  document.querySelectorAll('.carousel').forEach(carousel => {
    if (carousel.dataset.ready) return;
    carousel.dataset.ready = '1';
    const track = carousel.querySelector('.carousel-track');
    const slides = [...track.querySelectorAll('.carousel-slide')];
    const dotsWrap = carousel.querySelector('.carousel-dots');
    let current = 0;

    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'carousel-dot'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', `Photo ${i + 1} of ${slides.length}`);
      b.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(b);
      return b;
    });

    function goTo(i) {
      i = (i + slides.length) % slides.length;
      const s = slides[i];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2 });
    }
    function setActive(i) {
      current = i;
      slides.forEach((s, j) => s.classList.toggle('is-active', j === i));
      dots.forEach((d, j) => d.setAttribute('aria-selected', j === i ? 'true' : 'false'));
    }
    function nearest() {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, dist = Infinity;
      slides.forEach((s, j) => {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < dist) { dist = d; best = j; }
      });
      return best;
    }

    let raf;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setActive(nearest())); }, { passive: true });
    carousel.querySelector('.carousel-prev').addEventListener('click', () => goTo(current - 1));
    carousel.querySelector('.carousel-next').addEventListener('click', () => goTo(current + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
    });
    // Clicking a faded side photo brings it to the centre
    slides.forEach((s, j) => s.addEventListener('click', () => { if (j !== current) goTo(j); }));

    // Pad the ends so the first and last photos can sit in the centre too
    function padEnds() {
      const w = track.clientWidth;
      track.style.paddingLeft = Math.max(24, (w - slides[0].offsetWidth) / 2) + 'px';
      track.style.paddingRight = Math.max(24, (w - slides[slides.length - 1].offsetWidth) / 2) + 'px';
    }
    padEnds();
    setActive(0);
    window.addEventListener('resize', () => { padEnds(); goTo(current); });
  });
}

/* ---------- Slideshow (cross-fade, auto-advances, pauses on hover/focus) ---------- */
function initSlideshows() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.slideshow').forEach(show => {
    if (show.dataset.ready) return;
    show.dataset.ready = '1';
    const frame = show.querySelector('.slideshow-frame');
    const imgs = [...show.querySelectorAll('.slideshow-img')];
    const count = show.querySelector('.slideshow-count');
    const dotsWrap = show.querySelector('.slideshow-dots');
    let current = 0, timer = null, paused = false;

    const dots = imgs.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'slideshow-dot';
      b.setAttribute('aria-label', `Photo ${i + 1} of ${imgs.length}`);
      b.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(i) {
      current = (i + imgs.length) % imgs.length;
      [imgs[current], imgs[(current + 1) % imgs.length]].forEach(img => { if (img.loading === 'lazy') img.loading = 'eager'; }); // load this photo and the next one
      imgs.forEach((img, j) => img.classList.toggle('is-active', j === current));
      dots.forEach((d, j) => d.setAttribute('aria-current', j === current ? 'true' : 'false'));
      if (count) count.textContent = `${current + 1} / ${imgs.length}`;
    }
    function restart() {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(() => { if (!paused) go(current + 1); }, 4500);
    }

    show.querySelector('.slideshow-prev').addEventListener('click', () => { go(current - 1); restart(); });
    show.querySelector('.slideshow-next').addEventListener('click', () => { go(current + 1); restart(); });
    frame.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); restart(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); restart(); }
    });
    show.addEventListener('mouseenter', () => { paused = true; });
    show.addEventListener('mouseleave', () => { paused = false; });
    show.addEventListener('focusin', () => { paused = true; });
    show.addEventListener('focusout', () => { paused = false; });
    let x0 = null;
    frame.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    frame.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { go(current + (dx < 0 ? 1 : -1)); restart(); }
    });

    go(0);
    restart();
  });
}

/* ---------- Homepage banner slideshow ---------- */
function initHeroSlides() {
  const wrap = document.querySelector('.hero-slides');
  if (!wrap || wrap.dataset.ready) return;
  wrap.dataset.ready = '1';
  const slides = [...wrap.querySelectorAll('.page-hero-bg')];
  if (slides.length < 2) return;
  const dotsWrap = wrap.querySelector('.hero-dots');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null;

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hero-dot';
    b.setAttribute('aria-label', `Photo ${i + 1} of ${slides.length}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });
  function go(i) {
    current = (i + slides.length) % slides.length;
    [slides[current], slides[(current + 1) % slides.length]].forEach(img => { if (img.loading === 'lazy') img.loading = 'eager'; }); // load this photo and the next one
    slides.forEach((s, j) => s.classList.toggle('is-active', j === current));
    dots.forEach((d, j) => d.setAttribute('aria-current', j === current ? 'true' : 'false'));
  }
  function restart() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => { if (!document.hidden) go(current + 1); }, 6000);
  }
  go(0);
  restart();
}

/* ---------- Global init: call once site chrome has rendered ---------- */
document.addEventListener('chrome:ready', (e) => {
  initReveals();
  initFaqAccordion();
  initNewsletterForms(e.detail);
  initTabs();
  initCarousels();
  initSlideshows();
  initHeroSlides();
});
