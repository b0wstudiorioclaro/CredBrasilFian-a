// O Live Server acrescenta uma barra ao abrir a pasta do login.
const loginPath = location.pathname.replace(/\/login\/(?:index\.html)?$/, "/login");
if (loginPath !== location.pathname && /^https?:$/.test(location.protocol)) {
  // Fixa a base antes de mudar o endereço, para os links relativos continuarem válidos.
  const base = document.querySelector("base");
  if (base) base.href = base.href;
  history.replaceState(history.state, "", `${loginPath}${location.search}${location.hash}`);
}

const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const passwordInput = document.getElementById("login-password");
const passwordToggle = document.getElementById("password-toggle");
const recoveryDialog = document.getElementById("recovery-dialog");
const recoveryForm = document.getElementById("recovery-form");
const recoveryEmail = document.getElementById("recovery-email");
const recoveryFeedback = document.getElementById("recovery-feedback");
const openRecovery = document.getElementById("open-recovery");
const closeRecovery = document.getElementById("close-recovery");

passwordToggle.addEventListener("click", () => {
  const showPassword = passwordInput.type === "password";
  passwordInput.type = showPassword ? "text" : "password";
  passwordToggle.setAttribute("aria-pressed", String(showPassword));
});
passwordToggle.disabled = false;

openRecovery.addEventListener("click", () => {
  recoveryForm.reset();
  recoveryEmail.value = loginEmail.value.trim();
  recoveryFeedback.textContent = "";
  recoveryDialog.showModal();
});
openRecovery.disabled = false;

closeRecovery.addEventListener("click", () => recoveryDialog.close());

let pointerOnBackdrop = false;
recoveryDialog.addEventListener("pointerdown", (event) => {
  pointerOnBackdrop = event.target === recoveryDialog;
});
recoveryDialog.addEventListener("click", (event) => {
  if (pointerOnBackdrop && event.target === recoveryDialog) recoveryDialog.close();
});

function bindSubmission(form, message) {
  const feedback = form.querySelector('[role="status"]');

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.textContent = message;
  });
  form.addEventListener("input", () => {
    feedback.textContent = "";
  });
  form.querySelector('[type="submit"]').disabled = false;
}

bindSubmission(loginForm, "O acesso à conta aguarda integração com a plataforma.");
bindSubmission(recoveryForm, "O envio do link aguarda integração com a plataforma.");
