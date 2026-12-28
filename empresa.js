// Dados oficiais da CredBrasil usados nas páginas legais.
// Preencha os campos vazios: enquanto estiverem assim, as páginas mostram um aviso destacado.
const empresa = {
  razaoSocial: "",
  cnpj: "",
  endereco: "",
  emailPrivacidade: "",
  encarregado: "",
};

const rotulos = {
  razaoSocial: "razão social",
  cnpj: "CNPJ",
  endereco: "endereço",
  emailPrivacidade: "e-mail de privacidade",
  encarregado: "nome do encarregado",
};

function preencherEmpresa(root) {
  root.querySelectorAll("[data-empresa]").forEach((element) => {
    const campo = element.dataset.empresa;
    const valor = empresa[campo].trim();

    if (!valor) {
      element.textContent = `[preencher ${rotulos[campo]}]`;
      element.classList.add("legal-missing");
    } else if (campo === "emailPrivacidade") {
      const link = document.createElement("a");
      link.href = `mailto:${valor}`;
      link.textContent = valor;
      element.replaceChildren(link);
    } else {
      element.textContent = valor;
    }
  });
}

preencherEmpresa(document);
