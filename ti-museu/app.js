import { CATEGORIAS, WHATSAPP, resolver } from "/categorias.js";

const app = document.querySelector("#app");
const page = document.body.dataset.page;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hero = html => { app.innerHTML = `<section class="hero"><div class="box">${html}</div></section>`; };
const voltar = '<a class="btn solid" href="/">Voltar ao início</a>';
const post = async (url, dados) => {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Não foi possível enviar agora. Tente novamente.");
  return j;
};

if (page === "home") {
  hero(`<h1>Como podemos te ajudar?</h1>
    <a class="btn" href="/reportar-erro">Reportar Erro</a>
    <a class="btn" href="/erro-sso">Pedir Ajuda sobre SSO</a>
    <a class="btn" href="/contratar-ajuda">Contatar Ajuda</a>`);
}

if (page === "sso") {
  hero(`<p>Olá, com certeza se você está aqui você é da Administração Executiva, se você está com problemas procure pessoalmente o Departamento de Tecnologia da Informação da Sede Administrativa.</p>
    <p class="nota">* Agradecemos sua compreensão, esperamos você</p>${voltar}`);
}

if (page === "erro") {
  const partes = location.pathname.replace(/\/+$/, "").split("/").slice(2);
  const sucesso = partes.at(-1) === "sucess";
  if (sucesso) partes.pop();
  const r = resolver(partes);
  const base = "/reportar-erro" + partes.map(p => "/" + p).join("");
  const pai = "/reportar-erro" + partes.slice(0, -1).map(p => "/" + p).join("");
  if (!r || (r.leaf && !sucesso) || (sucesso && (!r.leaf || sessionStorage.getItem("enviado") !== location.pathname))) {
    location.replace(r && r.leaf ? pai : r && sucesso ? pai : "/reportar-erro");
  } else if (sucesso) {
    const zap = WHATSAPP ? `<a href="https://wa.me/${esc(WHATSAPP)}" target="_blank" rel="noopener" style="text-decoration:underline">WhatsApp</a>` : "WhatsApp";
    hero(`<p>Você reportou um erro para o Departamento de Tecnologia da Informação do Museu Municipal Gustavo Teixeira. Iremos arrumar esse erro em até 24 horas, caso não seja arrumado, entre em contato com nosso ${zap}.</p>${voltar}`);
  } else {
    const trilha = ['<a href="/reportar-erro">Reportar Erro</a>', ...r.nodes.map((n, i) => `<a href="/reportar-erro${partes.slice(0, i + 1).map(p => "/" + p).join("")}">${esc(n.n)}</a>`)].join(" › ");
    const itens = r.filhos.map(c => c.f
      ? `<a class="btn" href="${base}/${c.s}">${esc(c.n)}</a>`
      : `<button class="btn" type="button" data-s="${c.s}">${esc(c.n)}</button>`).join("");
    app.innerHTML = `<section class="hero"><div class="box wide"><p class="crumb">${trilha}</p><h1>Qual erro foi encontrado?</h1><div id="msg"></div>${itens}
      <a class="crumb" href="${partes.length ? pai : "/"}">← Voltar</a></div></section>`;
    app.addEventListener("click", async e => {
      const b = e.target.closest("button[data-s]"); if (!b) return;
      app.querySelectorAll("button").forEach(x => (x.disabled = true));
      try {
        await post("/api/erros", { caminho: [...partes, b.dataset.s] });
        const destino = `${base}/${b.dataset.s}/sucess`;
        sessionStorage.setItem("enviado", destino);
        location.href = destino;
      } catch (err) {
        document.querySelector("#msg").innerHTML = `<p class="msg erro">${esc(err.message)}</p>`;
        app.querySelectorAll("button").forEach(x => (x.disabled = false));
      }
    });
  }
}

if (page === "ajuda") {
  app.innerHTML = `<section class="page"><h1>Contatar Ajuda</h1><div id="msg"></div>
    <form class="form" id="f" novalidate>
      <label>Nome Completo<input name="nome" required maxlength="120" autocomplete="name" /></label>
      <label>Telefone<input name="telefone" required inputmode="tel" placeholder="(19) 99999-9999" autocomplete="tel" /></label>
      <label>E-mail<input name="email" type="email" required maxlength="160" autocomplete="email" /></label>
      <label>Motivo do Contato<textarea name="motivo" required maxlength="2000"></textarea></label>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <button class="btn solid" type="submit">Enviar</button>
    </form></section>`;
  const f = document.querySelector("#f"), msg = document.querySelector("#msg");
  f.telefone.addEventListener("input", () => {
    const d = f.telefone.value.replace(/\D/g, "").slice(0, 11);
    f.telefone.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = f.querySelector("button"); btn.disabled = true; msg.innerHTML = "";
    try {
      await post("/api/contratar-ajuda", Object.fromEntries(new FormData(f)));
      hero(`<h1>Mensagem enviada</h1><p>Recebemos seu contato. O Departamento de Tecnologia da Informação responderá em breve.</p>${voltar}`);
    } catch (err) {
      msg.innerHTML = `<p class="msg erro">${esc(err.message)}</p>`; btn.disabled = false;
    }
  });
}
