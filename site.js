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

    try {
      const response = await fetch(form.action, {
        method: form.method,
        headers: { Accept: 'application/json' },
        body: data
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
      button.disabled = false;
    }
  });
}

enableFormSubmission('diagnostic-form', 'diagnostic-status', 'Thanks. We received your diagnostic request.');
enableFormSubmission('contact-form', 'contact-status', 'Thanks. We received your consultation request.');
