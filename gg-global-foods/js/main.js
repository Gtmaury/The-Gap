const WHATSAPP_E164 = ""; // digits only, country code, no plus. Not provided in the copy deck.

const WA_MESSAGES = {
  general: "¡Hola, GG Global Foods! Me gustaría recibir información sobre sus productos.",
  producto: "¡Hola! Quisiera conocer las presentaciones y precios de sus papas fritas congeladas.",
  distribucion: "¡Hola! Estoy interesado en comercializar las papas GG en mi negocio. Quisiera recibir información sobre las condiciones de compra al mayor."
};

function wireWhatsApp() {
  document.querySelectorAll("[data-wa]").forEach((link) => {
    const message = WA_MESSAGES[link.getAttribute("data-wa")];
    if (!message) return;
    if (WHATSAPP_E164) {
      link.href = "https://wa.me/" + WHATSAPP_E164 + "?text=" + encodeURIComponent(message);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.href = "contacto.html";
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  });
}

function isHomePath(pathname) {
  return pathname === "/" || pathname.endsWith("/index.html");
}

function wireActiveSection() {
  const header = document.querySelector(".site-header");
  const here = window.location.pathname;
  const items = [...document.querySelectorAll(".site-nav a")].flatMap((link) => {
    const href = link.getAttribute("href");
    if (!href || !href.includes("#")) return [];
    const url = new URL(href, window.location.href);
    const samePage = url.pathname === here || (isHomePath(url.pathname) && isHomePath(here));
    const section = samePage ? document.getElementById(url.hash.slice(1)) : null;
    return section ? [{ link, section }] : [];
  });
  if (items.length < 2) return;
  items.sort((a, b) => a.section.offsetTop - b.section.offsetTop);

  function setActive(current) {
    items.forEach((item) => {
      const on = item === current;
      item.link.classList.toggle("is-active", on);
      if (on) item.link.setAttribute("aria-current", "page");
      else item.link.removeAttribute("aria-current");
    });
  }

  function update() {
    const offset = (header ? header.offsetHeight : 0) + 32;
    const y = window.scrollY + offset;
    let current = items[0];
    items.forEach((item) => {
      if (item.section.offsetTop <= y) current = item;
    });
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    setActive(atBottom ? items[items.length - 1] : current);
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function wireNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

function wireCarousel() {
  document.querySelectorAll("[data-carousel]").forEach(wireOneCarousel);
}

function wireOneCarousel(root) {
  const slides = [...root.querySelectorAll(".slide")];
  const next = root.querySelector("[data-carousel-next]");
  const prev = root.querySelector("[data-carousel-prev]");
  if (!slides.length || !next || !prev) return;
  let index = 0;

  function visibleCount() {
    const preferred = Number(root.dataset.visible) || 3;
    if (window.innerWidth < 721) return 1;
    if (window.innerWidth < 980) return Math.min(2, preferred);
    return preferred;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function render() {
    const count = visibleCount();
    const reduce = reduceMotion.matches;
    slides.forEach((slide, i) => {
      const pos = (i - index + slides.length) % slides.length;
      const show = pos < count;
      slide.hidden = !show;
      slide.style.order = String(pos);
      slide.querySelectorAll("video").forEach((video) => {
        if (!show || reduce) {
          video.pause();
          return;
        }
        video.play().catch(() => {});
      });
    });
  }

  function step(delta) {
    index = (index + delta + slides.length) % slides.length;
    render();
  }

  next.addEventListener("click", () => step(1));
  prev.addEventListener("click", () => step(-1));
  window.addEventListener("resize", render);
  render();
}

function wireHeroVideo() {
  const video = document.querySelector(".hero-video");
  if (!video) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.removeAttribute("autoplay");
    video.pause();
  }
}

wireWhatsApp();
wireNav();
wireActiveSection();
wireCarousel();
wireHeroVideo();
