// Consentimento de cookies (LGPD).
//
// Hoje o site não usa cookies de análise nem de marketing. Ao instalar uma ferramenta,
// declare o script bloqueado; ele só roda depois da autorização da categoria:
//   <script type="text/plain" data-consent="analise" src="https://..."></script>
//   <script type="text/plain" data-consent="marketing">/* código */</script>
// Depois, descreva a ferramenta em cookies.html e aumente CONSENT_VERSION
// para pedir uma nova escolha aos visitantes.
(() => {
  const CONSENT_KEY = "credbrasil-consentimento";
  const CONSENT_VERSION = 1;
  const CONSENT_DAYS = 180;
  const CATEGORIES = ["analise", "marketing"];

  let current = read();
  const activated = new Set();

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONSENT_KEY));
      const age = Date.now() - Date.parse(saved.data);
      return saved.versao === CONSENT_VERSION && age < CONSENT_DAYS * 864e5 ? saved : null;
    } catch {
      return null;
    }
  }

  function activate() {
    CATEGORIES.filter((category) => current?.[category] === true).forEach((category) => {
      document.querySelectorAll(`script[type="text/plain"][data-consent="${category}"]`).forEach((blocked) => {
        const script = document.createElement("script");
        for (const { name, value } of blocked.attributes) {
          if (name !== "type" && name !== "data-consent") script.setAttribute(name, value);
        }
        script.textContent = blocked.textContent;
        blocked.replaceWith(script);
        activated.add(category);
      });
    });
  }

  function save(choice) {
    current = { versao: CONSENT_VERSION, data: new Date().toISOString(), ...choice };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(current));
    } catch {
      // Sem armazenamento, a escolha vale apenas para esta página.
    }
    banner.hidden = true;

    // Um script já carregado só para de rodar com a página recarregada.
    if ([...activated].some((category) => !current[category])) {
      location.reload();
      return;
    }
    activate();
  }

  const all = (value) => Object.fromEntries(CATEGORIES.map((category) => [category, value]));

  const banner = document.createElement("section");
  banner.className = "consent-banner";
  banner.hidden = true;
  banner.setAttribute("aria-labelledby", "consent-title");
  banner.innerHTML = `
    <h2 id="consent-title">Sua privacidade</h2>
    <p>Usamos só o armazenamento necessário para o site funcionar. Cookies de análise e marketing dependem da sua autorização. Saiba mais na <a href="cookies.html">Política de Cookies</a>.</p>
    <div class="consent-actions">
      <button class="button button-amber" type="button" data-consent-choice="reject">Rejeitar opcionais</button>
      <button class="button button-amber" type="button" data-consent-choice="accept">Aceitar todos</button>
      <button class="consent-customize" type="button" data-consent-open aria-haspopup="dialog">Personalizar</button>
    </div>`;

  const dialog = document.createElement("dialog");
  dialog.className = "consent-dialog";
  dialog.setAttribute("aria-labelledby", "consent-dialog-title");
  dialog.innerHTML = `
    <form method="dialog">
      <h2 id="consent-dialog-title">Preferências de cookies</h2>
      <p>Escolha o que autoriza. Você pode mudar de ideia a qualquer momento pelo link no rodapé.</p>
      <label class="consent-option">
        <span><strong>Necessários</strong><small>Guardam esta escolha e mantêm o site funcionando. Sempre ativos.</small></span>
        <input type="checkbox" role="switch" checked disabled>
      </label>
      <label class="consent-option">
        <span><strong>Análise</strong><small>Ajudam a entender como o site é usado. Nenhum em uso hoje.</small></span>
        <input type="checkbox" role="switch" name="analise">
      </label>
      <label class="consent-option">
        <span><strong>Marketing</strong><small>Medem campanhas e personalizam anúncios. Nenhum em uso hoje.</small></span>
        <input type="checkbox" role="switch" name="marketing">
      </label>
      <div class="consent-actions">
        <button class="button button-amber" type="submit" value="reject">Rejeitar opcionais</button>
        <button class="button button-amber" type="submit" value="accept">Aceitar todos</button>
        <button class="button button-outline-dark" type="submit" value="save">Salvar escolha</button>
      </div>
    </form>`;

  document.body.append(banner, dialog);
  const form = dialog.querySelector("form");

  form.addEventListener("submit", (event) => {
    const action = event.submitter?.value;
    if (action === "accept" || action === "reject") save(all(action === "accept"));
    else save(Object.fromEntries(CATEGORIES.map((category) => [category, form.elements[category].checked])));
  });

  banner.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-consent-choice]")?.dataset.consentChoice;
    if (choice) save(all(choice === "accept"));
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-consent-open]")) return;
    CATEGORIES.forEach((category) => {
      form.elements[category].checked = current?.[category] === true;
    });
    dialog.showModal();
  });

  activate();

  if (!current) {
    const show = () => {
      banner.hidden = Boolean(current);
    };
    const intro = document.getElementById("page-intro");
    if (intro?.open) intro.addEventListener("close", () => setTimeout(show, 900), { once: true });
    else setTimeout(show, 400);
  }
})();
