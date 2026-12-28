// Barra de rolagem da página: só o marcador amarelo, sobreposto ao conteúdo e sem trilho.
// A barra nativa reservaria uma faixa clara ao lado das seções escuras.
(() => {
  const root = document.documentElement;
  const thumb = document.createElement("div");
  thumb.className = "page-scrollbar";
  thumb.setAttribute("aria-hidden", "true");
  document.body.append(thumb);

  let frame = 0;
  let travel = 0;
  let drag = null;

  function update() {
    frame = 0;
    const view = window.innerHeight;
    const range = root.scrollHeight - view;
    thumb.hidden = range <= 1;
    if (thumb.hidden) return;

    const height = Math.max(56, (view * view) / root.scrollHeight);
    travel = view - height;
    thumb.style.height = `${height}px`;
    thumb.style.transform = `translateY(${(Math.min(Math.max(window.scrollY, 0), range) / range) * travel}px)`;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  new ResizeObserver(schedule).observe(document.body);

  thumb.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    drag = { pointer: event.clientY, scroll: window.scrollY };
    thumb.setPointerCapture(event.pointerId);
    thumb.classList.add("is-dragging");
  });
  thumb.addEventListener("pointermove", (event) => {
    if (!drag || !travel) return;
    const range = root.scrollHeight - window.innerHeight;
    window.scrollTo({ top: drag.scroll + ((event.clientY - drag.pointer) / travel) * range, behavior: "instant" });
  });
  thumb.addEventListener("lostpointercapture", () => {
    drag = null;
    thumb.classList.remove("is-dragging");
  });

  update();
})();
