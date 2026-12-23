import { TRANSLATIONS } from './translations.js';

const STORAGE_LANG_KEY = 'consultant_lang';
const ALLOWED_LANGS = ['pt', 'en'];
const ALLOWED_SERVICES = ['commerce', 'erp', 'fullstack', 'architecture', 'audit', 'other'];
const CONTACT_EMAIL = 'tiago.tescaro@hotmail.com';
const WHATSAPP_NUMBER = '5511991910755';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let currentLang = 'pt';
let copyTimerId = null;

function readSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved && ALLOWED_LANGS.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors (e.g., restricted browsing modes).
  }
  return 'pt';
}

function saveLanguage(lang) {
  try {
    window.localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // Ignore storage access errors.
  }
}

function getDict(lang) {
  const safeLang = ALLOWED_LANGS.includes(lang) ? lang : 'pt';
  return TRANSLATIONS[safeLang];
}

function translate(key) {
  const dict = getDict(currentLang);
  return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
}

function updateHeroWhatsappHref() {
  const cta = document.getElementById('hero-whatsapp-cta');
  if (!cta) {
    return;
  }
  const message = translate('hero.whatsappMessage');
  cta.setAttribute('href', `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
}

function applyLanguage(lang) {
  const safeLang = ALLOWED_LANGS.includes(lang) ? lang : 'pt';
  currentLang = safeLang;
  const dict = getDict(safeLang);

  document.documentElement.lang = safeLang === 'en' ? 'en' : 'pt-BR';
  document.title = dict['meta.title'];

  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute('content', dict['meta.description']);
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
      el.setAttribute('aria-label', dict[key]);
    }
  });

  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const key = el.getAttribute('data-i18n-alt');
    if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
      el.setAttribute('alt', dict[key]);
    }
  });

  const nextCode = safeLang === 'pt' ? 'EN' : 'PT';
  const toggleLabel = document.getElementById('lang-toggle-label');
  const mobileToggleLabel = document.getElementById('lang-toggle-mobile-label');
  if (toggleLabel) {
    toggleLabel.textContent = nextCode;
  }
  if (mobileToggleLabel) {
    mobileToggleLabel.textContent = nextCode;
  }

  updateHeroWhatsappHref();
  clearFormFeedback();
  saveLanguage(safeLang);
}

function toggleLanguage() {
  const nextLang = currentLang === 'pt' ? 'en' : 'pt';
  applyLanguage(nextLang);
}

function setMobileMenuOpen(isOpen) {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('mobile-menu-btn');
  const iconOpen = document.getElementById('icon-menu');
  const iconClose = document.getElementById('icon-close');

  if (!menu || !btn) {
    return;
  }

  menu.classList.toggle('is-open', isOpen);
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

  if (iconOpen && iconClose) {
    iconOpen.toggleAttribute('hidden', isOpen);
    iconClose.toggleAttribute('hidden', !isOpen);
  }
}

function bindMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) {
    return;
  }

  btn.addEventListener('click', () => {
    const isCurrentlyOpen = menu.classList.contains('is-open');
    setMobileMenuOpen(!isCurrentlyOpen);
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMobileMenuOpen(false);
      btn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && menu.classList.contains('is-open')) {
      setMobileMenuOpen(false);
    }
  });
}

function bindServicePreselectors() {
  const selectEl = document.getElementById('briefing-service');
  if (!selectEl) {
    return;
  }

  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const value = trigger.getAttribute('data-select-service');
      if (value && ALLOWED_SERVICES.includes(value)) {
        selectEl.value = value;
      }
    });
  });
}

function showCopyFeedback(message) {
  const feedback = document.getElementById('copy-feedback');
  if (!feedback) {
    return;
  }

  feedback.textContent = message;
  feedback.classList.add('is-visible');

  if (copyTimerId !== null) {
    window.clearTimeout(copyTimerId);
  }

  copyTimerId = window.setTimeout(() => {
    feedback.classList.remove('is-visible');
    copyTimerId = null;
  }, 3200);
}

function bindCopyEmail() {
  const btn = document.getElementById('copy-email-btn');
  if (!btn) {
    return;
  }

  btn.addEventListener('click', async () => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        showCopyFeedback(translate('contact.copied'));
        return;
      } catch {
        // Fall through to user-friendly fallback message below.
      }
    }
    showCopyFeedback(translate('contact.copyError'));
  });
}

function clearFormFeedback() {
  const feedback = document.getElementById('form-feedback');
  if (!feedback) {
    return;
  }
  feedback.textContent = '';
  feedback.classList.remove('is-error', 'is-success');
}

function setFormFeedback(message, isError) {
  const feedback = document.getElementById('form-feedback');
  if (!feedback) {
    return;
  }
  feedback.textContent = message;
  feedback.classList.toggle('is-error', isError);
  feedback.classList.toggle('is-success', !isError);
}

function setFieldInvalid(field, isInvalid) {
  if (!field) {
    return;
  }
  field.classList.toggle('is-invalid', isInvalid);
  field.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
}

function validateBriefing() {
  const nameEl = document.getElementById('briefing-name');
  const emailEl = document.getElementById('briefing-email');
  const companyEl = document.getElementById('briefing-company');
  const serviceEl = document.getElementById('briefing-service');
  const messageEl = document.getElementById('briefing-message');

  [nameEl, emailEl, companyEl, serviceEl, messageEl].forEach((el) => setFieldInvalid(el, false));
  clearFormFeedback();

  const name = nameEl ? nameEl.value.trim() : '';
  const email = emailEl ? emailEl.value.trim() : '';
  const company = companyEl ? companyEl.value.trim() : '';
  const service = serviceEl ? serviceEl.value.trim() : '';
  const message = messageEl ? messageEl.value.trim() : '';

  if (name.length < 2 || name.length > 100) {
    setFieldInvalid(nameEl, true);
    setFormFeedback(translate('form.errName'), true);
    if (nameEl) {
      nameEl.focus();
    }
    return null;
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    setFieldInvalid(emailEl, true);
    setFormFeedback(translate('form.errEmail'), true);
    if (emailEl) {
      emailEl.focus();
    }
    return null;
  }

  if (company.length > 120) {
    setFieldInvalid(companyEl, true);
    setFormFeedback(translate('form.errCompany'), true);
    if (companyEl) {
      companyEl.focus();
    }
    return null;
  }

  if (!ALLOWED_SERVICES.includes(service)) {
    setFieldInvalid(serviceEl, true);
    setFormFeedback(translate('form.errService'), true);
    if (serviceEl) {
      serviceEl.focus();
    }
    return null;
  }

  if (message.length < 10 || message.length > 1200) {
    setFieldInvalid(messageEl, true);
    setFormFeedback(translate('form.errMessage'), true);
    if (messageEl) {
      messageEl.focus();
    }
    return null;
  }

  return { name, email, company, service, message };
}

function buildBriefingText(data) {
  const serviceLabel = translate(`form.service.${data.service}`);
  const lines = [
    translate('briefing.greeting'),
    '',
    `${translate('briefing.labelName')}: ${data.name}`,
    `${translate('briefing.labelEmail')}: ${data.email}`
  ];

  if (data.company) {
    lines.push(`${translate('briefing.labelCompany')}: ${data.company}`);
  }

  lines.push(`${translate('briefing.labelService')}: ${serviceLabel}`);
  lines.push('');
  lines.push(`${translate('briefing.labelDetails')}:`);
  lines.push(data.message);

  return lines.join('\n');
}

function launchExternalLink(href, openInNewTab) {
  const link = document.createElement('a');
  link.setAttribute('href', href);
  if (openInNewTab) {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  }
  link.click();
}

function handleBriefingChannel(channel) {
  const payload = validateBriefing();
  if (!payload) {
    return;
  }

  const summary = buildBriefingText(payload);

  if (channel === 'whatsapp') {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`;
    launchExternalLink(url, true);
    setFormFeedback(translate('form.okWhatsapp'), false);
    return;
  }

  if (channel === 'email') {
    const subject = `${translate('briefing.emailSubject')} — ${payload.name}`;
    const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
    launchExternalLink(url, false);
    setFormFeedback(translate('form.okEmail'), false);
  }
}

function bindBriefingForm() {
  const form = document.getElementById('briefing-form');
  const whatsappBtn = document.getElementById('send-whatsapp-btn');
  const emailBtn = document.getElementById('send-email-btn');

  if (!form || !whatsappBtn || !emailBtn) {
    return;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    handleBriefingChannel('whatsapp');
  });

  whatsappBtn.addEventListener('click', () => handleBriefingChannel('whatsapp'));
  emailBtn.addEventListener('click', () => handleBriefingChannel('email'));

  form.querySelectorAll('.form-control').forEach((field) => {
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) {
        setFieldInvalid(field, false);
        clearFormFeedback();
      }
    });
  });
}

function initYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function init() {
  initYear();
  applyLanguage(readSavedLanguage());

  const langToggle = document.getElementById('lang-toggle');
  const langToggleMobile = document.getElementById('lang-toggle-mobile');
  if (langToggle) {
    langToggle.addEventListener('click', toggleLanguage);
  }
  if (langToggleMobile) {
    langToggleMobile.addEventListener('click', () => {
      toggleLanguage();
      setMobileMenuOpen(false);
    });
  }

  bindMobileMenu();
  bindServicePreselectors();
  bindCopyEmail();
  bindBriefingForm();
}

init();
