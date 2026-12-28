// Efeitos dos botões: o preenchimento nasce onde o cursor entra e o clique gera uma onda.
(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function position(button, event) {
    const bounds = button.getBoundingClientRect();
    return [event.clientX - bounds.left - button.clientLeft, event.clientY - bounds.top - button.clientTop];
  }

  function moveFill(event) {
    if (event.pointerType === "touch") return;
    const button = event.target.closest?.(".button");
    if (!button || button.contains(event.relatedTarget)) return;
    const [x, y] = position(button, event);
    button.style.setProperty("--fill-x", `${x}px`);
    button.style.setProperty("--fill-y", `${y}px`);
  }

  document.addEventListener("pointerover", moveFill);
  document.addEventListener("pointerout", moveFill);

  document.addEventListener("pointerdown", (event) => {
    const button = event.target.closest(".button");
    if (!button || button.disabled || event.button !== 0 || reducedMotion.matches) return;

    const [x, y] = position(button, event);
    const wave = document.createElement("span");
    wave.className = "button-wave";
    wave.setAttribute("aria-hidden", "true");
    wave.style.left = `${x}px`;
    wave.style.top = `${y}px`;
    button.append(wave);
    wave.animate([
      { transform: "translate(-50%, -50%) scale(0)", opacity: 0.45 },
      { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
    ], { duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).finished.finally(() => wave.remove());
  });
})();
