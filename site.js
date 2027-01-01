const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

function setMenuOpen(open) {
  navToggle.setAttribute('aria-expanded', String(open));
  mobileMenu.classList.toggle('hidden', !open);
}

navToggle.addEventListener('click', () => {
  setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
});

mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    setMenuOpen(false);
    const target = document.querySelector(link.hash);
    target.focus({ preventScroll: true });
  });
});

navToggle.closest('nav').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    navToggle.focus();
  }
});

document.getElementById('year').textContent = new Date().getFullYear();

function enableFormSubmission(formId, statusId, confirmation) {
  const form = document.getElementById(formId);
  const status = document.getElementById(statusId);
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const data = new FormData(form);
    button.disabled = true;
    status.className = 'form-status';
    status.textContent = 'Sending your request…';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(form.action, {
        method: form.method,
        headers: { Accept: 'application/json' },
        body: data,
        signal: controller.signal
      });

      if (!response.ok) {
        status.className = 'form-status form-error';
        status.textContent = response.status === 429
          ? 'Too many requests. Please wait and try again, or use the email link above.'
          : 'Your request could not be sent. Please try again or use the email link above.';
        return;
      }

      form.reset();
      status.className = 'form-status form-success';
      status.textContent = confirmation;
    } catch {
      status.className = 'form-status form-error';
      status.textContent = 'We could not confirm your submission. Please try again or use the email link above.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
}

enableFormSubmission('contact-form', 'contact-status', 'Thanks. We received your consultation request.');

const heroVideo = document.getElementById('hero-video');
const heroBackground = heroVideo.parentElement;
const hero = heroVideo.closest('section');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animationFrame = 0;

function updateParallax() {
  animationFrame = 0;
  if (reducedMotion.matches) return;
  const offset = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight) * 0.55;
  heroBackground.style.transform = `translateY(${offset}px)`;
}

function scheduleParallax() {
  if (!animationFrame && !reducedMotion.matches) {
    animationFrame = requestAnimationFrame(updateParallax);
  }
}

function syncHeroMotion() {
  if (reducedMotion.matches) {
    heroVideo.pause();
    heroVideo.removeAttribute('src');
    heroVideo.load();
    heroBackground.style.transform = '';
    return;
  }

  if (!heroVideo.getAttribute('src')) heroVideo.src = heroVideo.dataset.src;
  heroVideo.play().catch(() => {
    // The poster remains visible if the browser blocks autoplay.
  });
  scheduleParallax();
}

reducedMotion.addEventListener('change', syncHeroMotion);
window.addEventListener('scroll', scheduleParallax, { passive: true });
syncHeroMotion();

const consultationCard = document.querySelector('.consultation-card');
if (consultationCard && 'IntersectionObserver' in window) {
  const consultationObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (reducedMotion.matches || consultationCard.contains(document.activeElement)) return;
    consultationCard.animate([
      { transform: 'translateY(18px)', opacity: 0.88 },
      { transform: 'translateY(0)', opacity: 1 }
    ], { duration: 520, easing: 'ease-out' });
  }, { threshold: 0.12 });
  consultationObserver.observe(consultationCard);
}
