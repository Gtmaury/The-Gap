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
  const root = document.querySelector("[data-carousel]");
  if (!root) return;
  const slides = [...root.querySelectorAll(".slide")];
  const next = root.querySelector("[data-carousel-next]");
  const prev = root.querySelector("[data-carousel-prev]");
  const desktop = window.matchMedia("(min-width: 721px)");
  let index = 0;

  function visibleCount() {
    return desktop.matches ? 3 : 1;
  }

  function render() {
    const count = visibleCount();
    slides.forEach((slide, i) => {
      const pos = (i - index + slides.length) % slides.length;
      slide.hidden = pos >= count;
      slide.style.order = String(pos);
    });
  }

  function step(delta) {
    index = (index + delta + slides.length) % slides.length;
    render();
  }

  next.addEventListener("click", () => step(1));
  prev.addEventListener("click", () => step(-1));
  desktop.addEventListener("change", render);
  render();
}

wireWhatsApp();
wireNav();
wireCarousel();
