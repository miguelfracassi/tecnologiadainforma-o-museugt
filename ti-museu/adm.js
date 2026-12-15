const type = document.body.dataset.type, app = document.querySelector("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const COLS = type === "erros"
  ? [["created_at", "Data"], ["categoria", "Erro reportado"]]
  : [["created_at", "Data"], ["nome", "Nome"], ["telefone", "Telefone"], ["email", "E-mail"], ["motivo", "Motivo"]];
let senha = sessionStorage.getItem("adm-senha") || "";

const api = async (metodo, params = {}, corpo) => {
  const qs = new URLSearchParams(params).toString();
  const r = await fetch(`/api/admin?${qs}`, { method: metodo, headers: { "Content-Type": "application/json", "x-admin-password": senha }, body: corpo && JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || "Erro."); e.status = r.status; throw e; }
  return j;
};

function login(erro = "") {
  app.innerHTML = `<section class="page"><h1>Área administrativa</h1>${erro ? `<p class="msg erro">${esc(erro)}</p>` : ""}
    <form class="form" id="f"><label>Senha<input type="password" name="s" required autofocus /></label>
    <button class="btn solid" type="submit">Entrar</button></form></section>`;
  document.querySelector("#f").addEventListener("submit", e => { e.preventDefault(); senha = e.target.s.value; carregar(); });
}

async function carregar() {
  try {
    const { items } = await api("GET", { type });
    sessionStorage.setItem("adm-senha", senha);
    const dt = v => new Date(v).toLocaleString("pt-BR");
    const linhas = items.map(i => `<tr>${COLS.map(([k]) => `<td>${esc(k === "created_at" ? dt(i[k]) : i[k])}</td>`).join("")}
      <td><span class="tag ${i.status === "resolvido" ? "ok" : ""}">${esc(i.status)}</span></td>
      <td style="white-space:nowrap"><button class="mini" data-a="s" data-id="${i.id}" data-st="${i.status === "resolvido" ? "pendente" : "resolvido"}">${i.status === "resolvido" ? "Reabrir" : "Marcar resolvido"}</button>
      <button class="mini del" data-a="d" data-id="${i.id}">Excluir</button></td></tr>`).join("");
    app.innerHTML = `<section class="adm"><nav><a href="/adm/erros" class="${type === "erros" ? "on" : ""}">Erros reportados</a>
      <a href="/adm/contratar-ajuda" class="${type === "erros" ? "" : "on"}">Pedidos de ajuda</a>
      <button class="mini" id="sair" style="margin-left:auto">Sair</button></nav>
      <p class="crumb">${items.length} registro(s)</p>
      <div class="tabela"><table><thead><tr>${COLS.map(c => `<th>${c[1]}</th>`).join("")}<th>Status</th><th></th></tr></thead>
      <tbody>${linhas || `<tr><td colspan="${COLS.length + 2}">Nada por aqui ainda.</td></tr>`}</tbody></table></div></section>`;
    document.querySelector("#sair").onclick = () => { sessionStorage.removeItem("adm-senha"); senha = ""; login(); };
    app.querySelector("tbody").onclick = async e => {
      const b = e.target.closest("button[data-a]"); if (!b) return;
      if (b.dataset.a === "d" && !confirm("Excluir este registro?")) return;
      try {
        if (b.dataset.a === "s") await api("PATCH", {}, { type, id: b.dataset.id, status: b.dataset.st });
        else await api("DELETE", { type, id: b.dataset.id });
        carregar();
      } catch (err) { alert(err.message); }
    };
  } catch (e) { e.status === 401 ? (senha = "", sessionStorage.removeItem("adm-senha"), login(senha ? "" : "Senha incorreta.")) : (app.innerHTML = `<section class="page"><p class="msg erro">${esc(e.message)}</p></section>`); }
}

senha ? carregar() : login();
