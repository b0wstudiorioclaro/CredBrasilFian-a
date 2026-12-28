// Preencha as URLs oficiais da CredBrasil nos destinos abaixo.
const destinations = {
  atendimento: {
    url: "",
    title: "Falar com a CredBrasil",
    message: "O canal oficial de atendimento está pendente de configuração.",
  },
  parceria: {
    url: "",
    title: "Quero ser parceiro",
    message: "O canal de atendimento para imobiliárias está pendente de configuração.",
  },
};

const header = document.querySelector(".site-header");
const navigation = document.getElementById("menu-principal");
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = window.matchMedia("(max-width: 64rem)");
const sections = Array.from(navigation.querySelectorAll("a"), (link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));

function setMenu(open) {
  const expanded = mobileMenu.matches && open;
  menuToggle.hidden = !mobileMenu.matches;
  menuToggle.setAttribute("aria-expanded", String(expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Fechar menu" : "Abrir menu");
  navigation.hidden = mobileMenu.matches && !expanded;
}

header.classList.add("menu-ready");
setMenu(false);

menuToggle.addEventListener("click", () => {
  header.classList.add("menu-animated");
  setMenu(navigation.hidden);
});
mobileMenu.addEventListener("change", () => {
  header.classList.remove("menu-animated");
  setMenu(false);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});

document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});

let activeLink;
let scrollFrame = 0;

function updateNavigation() {
  scrollFrame = 0;
  const marker = Math.max(header.offsetHeight + 16, window.innerHeight * 0.35);
  const currentLink = sections.findLast(({ section }) => section.getBoundingClientRect().top <= marker)?.link;

  if (currentLink !== activeLink) {
    activeLink?.removeAttribute("aria-current");
    activeLink = currentLink;
    activeLink?.setAttribute("aria-current", "location");
  }
}

function scheduleNavigationUpdate() {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
window.addEventListener("load", scheduleNavigationUpdate);
updateNavigation();

const dialog = document.getElementById("aviso-destino");
const dialogTitle = document.getElementById("aviso-titulo");
const dialogMessage = document.getElementById("aviso-mensagem");

document.querySelectorAll("[data-destino]").forEach((button) => {
  const destination = destinations[button.dataset.destino];
  if (!destination.url) button.setAttribute("aria-haspopup", "dialog");

  button.addEventListener("click", () => {
    if (destination.url) {
      window.location.assign(destination.url);
      return;
    }

    dialogTitle.textContent = destination.title;
    dialogMessage.textContent = destination.message;
    dialog.showModal();
  });
});

// Perguntas frequentes: abre e fecha com altura animada, uma por vez.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const questions = Array.from(document.querySelectorAll(".faq-list details"));
const questionAnimations = new Map();

function toggleQuestion(details, open) {
  const from = details.getBoundingClientRect().height;
  questionAnimations.get(details)?.cancel();
  details.classList.remove("is-animating", "is-closing");

  details.open = false;
  const closed = details.getBoundingClientRect().height;
  details.open = true;
  const to = open ? details.getBoundingClientRect().height : closed;

  if (reducedMotion.matches) {
    details.open = open;
    return;
  }

  details.classList.add("is-animating");
  details.classList.toggle("is-closing", !open);

  const animation = details.animate({ height: [`${from}px`, `${to}px`] }, {
    duration: open ? 480 : 360,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  });
  questionAnimations.set(details, animation);
  animation.onfinish = () => {
    questionAnimations.delete(details);
    if (!open) details.open = false;
    details.classList.remove("is-animating", "is-closing");
  };
}

questions.forEach((details) => {
  details.removeAttribute("name");
  details.querySelector("summary").addEventListener("click", (event) => {
    event.preventDefault();
    const open = !details.open || details.classList.contains("is-closing");

    if (open) {
      questions
        .filter((other) => other !== details && other.open && !other.classList.contains("is-closing"))
        .forEach((other) => toggleQuestion(other, false));
    }
    toggleQuestion(details, open);
  });
});
