// Abre privacidade, termos e cookies em uma janela sobre a página atual.
// As páginas continuam existindo para links diretos e como alternativa se o carregamento falhar.
(() => {
  if (typeof HTMLDialogElement !== "function") return;

  const PAGES = /\/(privacidade|termos|cookies)\.html$/;
  const cache = new Map();
  let lastRequest = 0;

  const dialog = document.createElement("dialog");
  dialog.className = "legal-dialog";
  dialog.setAttribute("aria-labelledby", "legal-dialog-title");
  dialog.innerHTML = `
    <div class="legal-dialog-header">
      <div>
        <h2 id="legal-dialog-title"></h2>
        <p></p>
      </div>
      <button class="button button-amber" type="button" data-legal-close>Fechar</button>
    </div>
    <div class="legal-dialog-content legal-body" tabindex="0" role="region" aria-labelledby="legal-dialog-title"></div>`;
  document.body.append(dialog);

  const title = dialog.querySelector("h2");
  const updated = dialog.querySelector("p");
  const content = dialog.querySelector(".legal-dialog-content");

  async function load(url) {
    if (!cache.has(url)) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const body = page.querySelector(".legal-body");
      // Prefixo para não repetir os ids da página atual.
      body.querySelectorAll("[id]").forEach((element) => {
        element.id = `politica-${element.id}`;
      });
      preencherEmpresa(body);
      cache.set(url, {
        title: page.querySelector("h1").textContent,
        updated: page.querySelector(".legal-title p").textContent,
        html: body.innerHTML,
      });
    }
    return cache.get(url);
  }

  async function open(link) {
    const request = ++lastRequest;
    try {
      const page = await load(link.origin + link.pathname);
      if (request !== lastRequest) return;

      title.textContent = page.title;
      updated.textContent = page.updated;
      content.innerHTML = page.html;
      if (!dialog.open) dialog.showModal();

      const section = link.hash && document.getElementById(`politica-${link.hash.slice(1)}`);
      content.scrollTop = section ? section.offsetTop - content.offsetTop : 0;
      content.focus({ preventScroll: true });
    } catch {
      location.assign(link.href);
    }
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link) return;

    if (link.origin === location.origin && PAGES.test(link.pathname)) {
      event.preventDefault();
      open(link);
    } else if (dialog.contains(link) && link.origin === location.origin) {
      dialog.close();
    }
  });

  let pressedBackdrop = false;
  dialog.addEventListener("pointerdown", (event) => {
    pressedBackdrop = event.target === dialog;
  });
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-legal-close]") || (pressedBackdrop && event.target === dialog)) dialog.close();
  });
})();
