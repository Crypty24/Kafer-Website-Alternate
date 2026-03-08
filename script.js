const i18nUrl = "i18n.json";
let dict = null;
let current = localStorage.getItem("lang") || "fr";

function applyLang(lang) {
  current = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    const v = dict?.[lang]?.[k];
    if (v) {
      if (k === 'actors_list') {
        const items = v.split(/, |,\n/).filter(Boolean);
        el.innerHTML = items.map(item => `<li><span style="color: var(--gold);">•</span> ${item}</li>`).join('');
      } else {
        el.textContent = v;
      }
    }
  });
  const sw = document.getElementById("langSwitch");
  if (sw) {
    sw.classList.toggle("fr", lang === "fr");
    sw.classList.toggle("en", lang === "en");
  }
}

fetch(i18nUrl)
  .then(r => r.json())
  .then(j => {
    dict = j;
    applyLang(current);
  });

const langSwitch = document.getElementById("langSwitch");
if (langSwitch) {
  let langStartX = 0;

  langSwitch.addEventListener("click", () => {
    const newLang = current === "fr" ? "en" : "fr";
    applyLang(newLang);
  });

  // Touch swipe for language switch
  langSwitch.addEventListener("touchstart", (e) => {
    langStartX = e.touches[0].clientX;
  }, { passive: true });

  langSwitch.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const deltaX = endX - langStartX;
    if (Math.abs(deltaX) > 15) {
      const targetLang = deltaX > 0 ? "en" : "fr";
      if (targetLang !== current) applyLang(targetLang);
    }
  });

  // Mouse drag for language switch
  langSwitch.addEventListener("mousedown", (e) => {
    const startX = e.clientX;
    const onMouseUp = (upEvent) => {
      const deltaX = upEvent.clientX - startX;
      if (Math.abs(deltaX) > 15) {
        const targetLang = deltaX > 0 ? "en" : "fr";
        if (targetLang !== current) applyLang(targetLang);
      }
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mouseup", onMouseUp);
  });
}

// Mobile Menu Toggle
const hamburger = document.getElementById('hamburgerBtn');
const menu = document.getElementById('navMenu');

if (hamburger && menu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    menu.classList.toggle('open');
    document.body.classList.toggle('menu-open');
  });

  // Close menu when clicking on a link (mobile)
  document.querySelectorAll('.menu a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && 
        !menu.contains(e.target) && 
        !hamburger.contains(e.target)) {
      hamburger.classList.remove('open');
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
    }
  });

  // Swipe to close mobile menu
  let menuStartX = 0;
  menu.addEventListener("touchstart", (e) => {
    menuStartX = e.touches[0].clientX;
  }, { passive: true });

  menu.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const deltaX = endX - menuStartX;
    if (deltaX > 50 && menu.classList.contains("open")) {
      hamburger.classList.remove("open");
      menu.classList.remove("open");
      document.body.classList.remove('menu-open');
    }
  });
}

// Modal Logic for Services
const modal = document.createElement('div');
modal.className = 'modal-overlay';
modal.innerHTML = `
  <div class="modal-content">
    <button class="modal-close">×</button>
    <h3 class="modal-title"></h3>
    <p class="modal-text"></p>
  </div>
`;
document.body.appendChild(modal);

document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const h3 = header.querySelector('h3');
      const p = header.parentElement.querySelector('.accordion-content p');
      if(h3 && p) openModal(h3.textContent, p.textContent);
    });
  });

const modalTitle = modal.querySelector('.modal-title');
const modalText = modal.querySelector('.modal-text');
const modalClose = modal.querySelector('.modal-close');

function openModal(title, text) {
  modalTitle.textContent = title;
  modalText.textContent = text;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});

// Scroll Reveal Header
const header = document.querySelector('header');
if (header) {
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    if (window.scrollY > lastScrollY && window.scrollY > 80) {
      header.classList.add('nav-hidden');
      if (menu && menu.classList.contains('open')) {
        hamburger.classList.remove('open');
        menu.classList.remove('open');
        document.body.classList.remove('menu-open');
      }
    } else {
      header.classList.remove('nav-hidden');
    }
    lastScrollY = window.scrollY;
  });
}
