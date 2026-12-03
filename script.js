// 1. Staggered silky scroll-reveal observer
const revealEls = document.querySelectorAll('.reveal');
const STAGGER_PARENTS = '.capabilities, .bento, .cards, .skill-grid, .service-grid';

revealEls.forEach((el) => {
  if (el.closest('.hero')) {
    const heroItems = Array.from(el.closest('.hero').querySelectorAll('.reveal'));
    el.style.transitionDelay = `${heroItems.indexOf(el) * 65}ms`;
  } else if (el.parentElement && el.parentElement.matches(STAGGER_PARENTS)) {
    const siblings = Array.from(el.parentElement.children);
    const colIdx = siblings.indexOf(el) % 4;
    el.style.transitionDelay = `${colIdx * 55}ms`;
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        // Release will-change after entrance completes to keep GPU memory lean
        setTimeout(() => {
          entry.target.style.willChange = 'auto';
        }, 900);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
);

revealEls.forEach((el) => revealObserver.observe(el));

// 2. Zero-scroll-listener sticky nav pill & active section observer
const heroSection = document.getElementById('top');
const navPill = document.querySelector('.nav-pill');
const navLinks = document.querySelectorAll('.nav-pill a');

if (heroSection && navPill) {
  const stickyObserver = new IntersectionObserver(
    ([entry]) => {
      const pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      navPill.classList.toggle('floating', pastHero);
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.remove('active'));
      }
    },
    { threshold: 0.72 }
  );
  stickyObserver.observe(heroSection);
}

const sections = ['experience', 'work', 'skills', 'services', 'education']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = `#${entry.target.id}`;
        navLinks.forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === id);
        });
      }
    });
  },
  { rootMargin: '-32% 0px -56% 0px' }
);

sections.forEach((sec) => navObserver.observe(sec));

// 3. Silky eased smooth anchor gliding (consistent 60/120fps across trackpads & mice)
let scrollAnimId = null;
const smoothScrollTo = (targetY, duration = 620) => {
  if (scrollAnimId) cancelAnimationFrame(scrollAnimId);
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 4) return;
  const startTime = performance.now();

  const step = (now) => {
    const t = Math.min((now - startTime) / duration, 1);
    // Quintic ease-out curve for effortless deceleration
    const eased = 1 - Math.pow(1 - t, 5);
    window.scrollTo(0, startY + diff * eased);
    if (t < 1) {
      scrollAnimId = requestAnimationFrame(step);
    } else {
      scrollAnimId = null;
    }
  };
  scrollAnimId = requestAnimationFrame(step);
};

// Cancel programmatic glide immediately if user scrolls manually
window.addEventListener('wheel', () => {
  if (scrollAnimId) {
    cancelAnimationFrame(scrollAnimId);
    scrollAnimId = null;
  }
}, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    const offset = hash === '#top' ? 0 : 86;
    const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
    smoothScrollTo(y);
    history.pushState(null, '', hash);
  });
});

// 4. Instant preloaded portrait toggle + 120fps rAF spring parallax (sleeps when idle)
const portraitImg = document.querySelector('.portrait[data-alt-src]');
if (portraitImg) {
  const preload = new Image();
  preload.src = portraitImg.dataset.altSrc;

  portraitImg.addEventListener('click', () => {
    const next = portraitImg.dataset.altSrc;
    portraitImg.dataset.altSrc = portraitImg.getAttribute('src');
    portraitImg.style.opacity = '0.4';
    setTimeout(() => {
      portraitImg.setAttribute('src', next);
      portraitImg.style.opacity = '1';
    }, 110);
  });
}

const glassCards = document.querySelectorAll('.glass');
if (heroSection && window.matchMedia('(pointer: fine)').matches) {
  let targetX = 0;
  let targetY = 0;
  let currX = 0;
  let currY = 0;
  let rafId = null;

  const tickParallax = () => {
    currX += (targetX - currX) * 0.09;
    currY += (targetY - currY) * 0.09;

    const px = currX.toFixed(2);
    const py = currY.toFixed(2);
    const pPortrait = (currX * 0.25).toFixed(2);

    if (portraitImg) portraitImg.style.translate = `${pPortrait}px 0px`;
    glassCards.forEach((card) => {
      card.style.translate = `${px}px ${py}px`;
    });

    if (Math.abs(targetX - currX) > 0.04 || Math.abs(targetY - currY) > 0.04) {
      rafId = requestAnimationFrame(tickParallax);
    } else {
      rafId = null;
    }
  };

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
    if (!rafId) rafId = requestAnimationFrame(tickParallax);
  }, { passive: true });

  heroSection.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
    if (!rafId) rafId = requestAnimationFrame(tickParallax);
  });
}

// 5. Interactive 3-Scenario Enterprise AI Copilot Demo (with smooth crossfade)
const SCENARIOS = {
  email: {
    mode: 'Voice Copilot · Active',
    scope: 'RBAC Scoped · 39 tools',
    prompt: 'Match incoming offer letter & post daily stand-up to #ops',
    badge: 'AI',
    title: 'Record #418 Matched',
    detail: 'Document verified · Status & task updated',
    tag: 'Audit ✓',
    footer: 'Status email + Slack summary queued',
    action: 'Confirm & Send ✓',
    blocked: false,
  },
  rbac: {
    mode: 'Policy Engine · Enforced',
    scope: 'Role: Back-Office · 14/39 tools',
    prompt: 'Export all billing records & send bulk WhatsApp blast',
    badge: '403',
    title: 'Tool Execution Blocked',
    detail: 'billing.export & whatsapp.broadcast restricted for role',
    tag: 'Logged',
    footer: 'Audit event recorded · Escalation offered',
    action: 'Requires Admin Sign-Off',
    blocked: true,
  },
  extract: {
    mode: 'URL Extractor · Pydantic v2',
    scope: 'Fallback: Claude → Search',
    prompt: 'Scrape https://catalogue.edu/msc-ai into structured schema',
    badge: 'JSON',
    title: '18 Schema Fields Validated',
    detail: 'Tuition, intakes & prerequisites normalized with 0 hallucinations',
    tag: 'Diff Ready',
    footer: 'Awaiting human review before DB commit',
    action: 'Accept & Save ✓',
    blocked: false,
  },
};

const demoWidget = document.getElementById('copilot-demo');
const demoTabs = document.querySelectorAll('.nio-tab[data-scenario]');
if (demoWidget && demoTabs.length) {
  const elMode = document.getElementById('demo-mode');
  const elScope = document.getElementById('demo-scope');
  const elPrompt = document.getElementById('demo-prompt');
  const elBadge = document.getElementById('demo-badge');
  const elTitle = document.getElementById('demo-title');
  const elDetail = document.getElementById('demo-detail');
  const elTag = document.getElementById('demo-tag');
  const elFooter = document.getElementById('demo-footer');
  const elAction = document.getElementById('demo-action');

  demoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.classList.contains('active')) return;
      const data = SCENARIOS[tab.dataset.scenario];
      if (!data) return;

      demoTabs.forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle('active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
      });

      demoWidget.classList.add('switching');
      setTimeout(() => {
        elMode.textContent = data.mode;
        elScope.textContent = data.scope;
        elPrompt.textContent = data.prompt;
        elBadge.textContent = data.badge;
        elTitle.textContent = data.title;
        elDetail.textContent = data.detail;
        elTag.textContent = data.tag;
        elFooter.textContent = data.footer;
        elAction.textContent = data.action;
        elAction.classList.toggle('blocked', data.blocked);
        demoWidget.classList.remove('switching');
      }, 140);
    });
  });
}

// 6. One-Click Copy Email Button
const copyBtn = document.getElementById('copy-email-btn');
const copyLabel = document.getElementById('copy-email-label');
if (copyBtn && copyLabel) {
  const defaultText = copyLabel.textContent;
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.classList.add('copied');
      copyLabel.textContent = 'Copied to clipboard ✓';
      setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyLabel.textContent = defaultText;
      }, 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

// 7. View-Only HTML Resume Modal
const resumeModal = document.getElementById('resume-modal');
const resumeTriggers = document.querySelectorAll('#view-resume-btn, [data-open-resume]');

if (resumeModal && resumeTriggers.length) {
  const openResume = () => {
    resumeModal.classList.add('open');
    resumeModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeResume = () => {
    resumeModal.classList.remove('open');
    resumeModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  resumeTriggers.forEach((btn) => btn.addEventListener('click', openResume));

  resumeModal.querySelectorAll('[data-close-resume]').forEach((el) => {
    el.addEventListener('click', closeResume);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resumeModal.classList.contains('open')) {
      closeResume();
    }
  });
}

// 8. Clickable Service Cards -> Direct Email Enquiry Modal
const bookingModal = document.getElementById('booking-modal');
const bookingForm = document.getElementById('booking-form');
const serviceSelect = document.getElementById('bf-service');
const statusEl = document.getElementById('bf-status');
const submitBtn = document.getElementById('bf-submit-btn');
const submitLabel = document.getElementById('bf-submit-label');

if (bookingModal && bookingForm) {
  const openBooking = (serviceName) => {
    if (statusEl) statusEl.hidden = true;
    if (serviceSelect && serviceName) {
      const match = Array.from(serviceSelect.options).find((o) => o.value === serviceName);
      serviceSelect.value = match ? match.value : 'Full-Time / Freelance Enquiry';
    }
    bookingModal.classList.add('open');
    bookingModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeBooking = () => {
    bookingModal.classList.remove('open');
    bookingModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-book-service]').forEach((el) => {
    el.addEventListener('click', () => openBooking(el.dataset.bookService));
  });

  bookingModal.querySelectorAll('[data-close-booking]').forEach((el) => {
    el.addEventListener('click', closeBooking);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bookingModal.classList.contains('open')) {
      closeBooking();
    }
  });

  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const service = serviceSelect.value;
    const name = document.getElementById('bf-name').value.trim();
    const email = document.getElementById('bf-email').value.trim();
    const notes = document.getElementById('bf-notes').value.trim();

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending...';
    if (statusEl) statusEl.hidden = true;

    try {
      const res = await fetch('https://formsubmit.co/ajax/muhammedilhaam68@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `Portfolio Enquiry: ${service} — from ${name}`,
          _replyto: email,
          _template: 'table',
          _captcha: 'false',
          Service: service,
          Name: name,
          Email: email,
          Message: notes,
        }),
      });

      if (!res.ok) throw new Error('Request failed');

      bookingForm.reset();
      if (statusEl) {
        statusEl.textContent = 'Enquiry sent! Your message has been delivered to Ilhaam’s email.';
        statusEl.hidden = false;
      }
      setTimeout(closeBooking, 1800);
    } catch {
      const subject = `Portfolio Enquiry: ${service} — from ${name}`;
      const body = `Service: ${service}\nName: ${name}\nEmail: ${email}\n\nMessage:\n${notes}`;
      window.location.href = `mailto:muhammedilhaam68@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      closeBooking();
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Send Enquiry';
    }
  });
}
