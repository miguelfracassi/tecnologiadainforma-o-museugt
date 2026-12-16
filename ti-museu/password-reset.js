const box = document.getElementById("reset-box");
const EMAILS = ["museugustavoteixeira@saopedro.sp.gov.br", "sso.secretaria@gt.com"];
const caminho = decodeURIComponent(location.pathname).replace(/\/$/, "");
const alvo = caminho.startsWith("/password-reset/") ? caminho.slice("/password-reset/".length) : "";

async function api(body) {
  const r = await fetch("/api/password-reset", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Erro no servidor. Tente novamente.");
  return data;
}
const erro = msg => `<p class="msg erro">${msg}</p>`;

function telaCodigo(depois) {
  box.innerHTML = `
    <h1>Para continuarmos, preciso que você diga o código de três dígitos</h1>
    <div id="msg"></div>
    <form id="form-codigo">
      <div class="codigo">
        <input inputmode="numeric" maxlength="1" aria-label="Primeiro dígito" />
        <input inputmode="numeric" maxlength="1" aria-label="Segundo dígito" />
        <input inputmode="numeric" maxlength="1" aria-label="Terceiro dígito" />
      </div>
      <button class="btn solid" type="submit">Continuar</button>
    </form>`;
  const inputs = [...box.querySelectorAll(".codigo input")];
  inputs[0].focus();
  inputs.forEach((inp, i) => inp.addEventListener("input", () => {
    inp.value = inp.value.replace(/\D/g, "").slice(-1);
    if (inp.value && i < 2) inputs[i + 1].focus();
  }));
  box.querySelector("#form-codigo").addEventListener("submit", async e => {
    e.preventDefault();
    const code = inputs.map(i => i.value).join("");
    try {
      await api({ action: "verify", code });
      sessionStorage.setItem("reset-code", code);
      depois();
    } catch (err) { box.querySelector("#msg").innerHTML = erro(err.message); }
  });
}

function telaEscolha() {
  box.innerHTML = `
    <h1>Qual acesso você quer resetar?</h1>
    ${EMAILS.map(e => `<a class="btn" href="/password-reset/${e}">Resetar a senha de ${e}</a>`).join("")}`;
}

function telaNovaSenha(email) {
  box.innerHTML = `
    <h1>Qual sua nova senha?</h1>
    <p>Resetar a senha de <strong>${email}</strong></p>
    <div id="msg"></div>
    <form class="form" id="form-senha" style="text-align:left">
      <label>Nova Senha<input type="password" id="nova" autocomplete="new-password" required /></label>
      <label>Confirmar Senha<input type="password" id="confirma" autocomplete="new-password" required /></label>
      <button class="btn solid" type="submit">Resetar senha</button>
    </form>`;
  box.querySelector("#form-senha").addEventListener("submit", async e => {
    e.preventDefault();
    const password = box.querySelector("#nova").value;
    const confirm = box.querySelector("#confirma").value;
    const msg = box.querySelector("#msg");
    if (password.length < 6) { msg.innerHTML = erro("A nova senha precisa ter pelo menos 6 caracteres."); return; }
    if (password !== confirm) { msg.innerHTML = erro("As senhas não são iguais."); return; }
    try {
      const data = await api({ action: "reset", code: sessionStorage.getItem("reset-code") || "", email, password, confirm });
      sessionStorage.setItem("reset-feito", JSON.stringify({ email: data.email, updated_at: data.updated_at }));
      location.href = "/password-reset/sucesso";
    } catch (err) { msg.innerHTML = erro(err.message); }
  });
}

function telaSucesso() {
  const feito = JSON.parse(sessionStorage.getItem("reset-feito") || "null");
  const quando = feito ? new Date(feito.updated_at).toLocaleString("pt-BR") : "";
  box.innerHTML = `
    <h1>Senha resetada</h1>
    <p>A senha desse acesso foi resetada e restaurada, por favor, avise quem utiliza esse acesso sair da conta e logar com essa nova senha.</p>
    <button class="btn cinza" id="ver-mudanca" type="button">Ver Mudança</button>
    <div class="detalhes" id="detalhes" hidden>
      ${feito ? `<p><strong>Acesso:</strong> ${feito.email}</p><p><strong>Data e hora:</strong> ${quando}</p>`
              : `<p>Nenhuma mudança recente nesta aba.</p>`}
    </div>
    <a class="btn cinza" href="https://museugustavoteixeira.com.br/bemvindo-funcionario">Ir para a Página de Login do Funcionário</a>`;
  const btn = box.querySelector("#ver-mudanca"), det = box.querySelector("#detalhes");
  btn.addEventListener("click", () => {
    det.hidden = !det.hidden;
    btn.textContent = det.hidden ? "Ver Mudança" : "Mostrar Menos";
  });
}

if (alvo === "sucesso") telaSucesso();
else if (EMAILS.includes(alvo)) {
  if (sessionStorage.getItem("reset-code")) telaNovaSenha(alvo);
  else telaCodigo(() => telaNovaSenha(alvo));
} else if (alvo) {
  box.innerHTML = `<h1>Acesso não encontrado</h1><p>Esse acesso não pode ser resetado por aqui.</p>
    <a class="btn cinza" href="/password-reset">Voltar</a>`;
} else {
  if (sessionStorage.getItem("reset-code")) telaEscolha();
  else telaCodigo(telaEscolha);
}
