// Categorias de erro. Edite à vontade: texto simples = opção final (grava o erro);
// { n: "Nome", f: [...] } = categoria com subcategorias. Use "s" para fixar o endereço (URL).
export const WHATSAPP = ""; // ex.: "5519999999999" (vazio = mostra só o texto, sem link)

const paginas = ["Página Inicial", "Exposições", "Atividades Culturais", "Oficinas", "Notícias", "História do Museu"];
const RAW = [
  { n: "Falta de Informações ou Demorando para Abrir o Site", s: "falta-de-informacoes-ou-demorando-pra-abrir-o-site", f: [
    { n: "Falta de Informações", f: [...paginas, "Horário de Funcionamento", "Endereço e Contatos"] },
    { n: "Site Demorando para Abrir", f: [...paginas, "O Site Inteiro"] } ] },
  { n: "Imagens, Vídeos ou Textos com Problema", f: [
    "Imagem não carrega", "Vídeo não reproduz", "Texto cortado ou com erro de português", "Conteúdo desatualizado" ] },
  { n: "Problemas no Agendamento de Visitas", f: [
    "Formulário não envia", "Datas indisponíveis incorretas", "Não recebi a confirmação" ] },
  { n: "Problemas no Formulário de Contato", f: ["Formulário não envia", "Mensagem não chegou ao museu"] },
  { n: "Problemas na Área do Funcionário", f: [
    "Não consigo entrar", "Não consigo publicar notícia", "Não consigo registrar exposição",
    "Não consigo registrar oficina", "Não consigo registrar atividade cultural" ] },
  { n: "Problemas no Celular ou no Layout", f: ["Página desformatada", "Menu não abre", "Botões não funcionam"] },
  "Outro Erro"
];

export const slugify = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const prep = l => l.map(i => { i = typeof i === "string" ? { n: i } : i;
  return { n: i.n, s: i.s || slugify(i.n), f: i.f && prep(i.f) }; });
export const CATEGORIAS = prep(RAW);

// slugs -> { nodes, node, filhos, leaf } ou null se o caminho não existir
export function resolver(slugs) {
  let lista = CATEGORIAS; const nodes = [];
  for (const s of slugs) { const n = lista?.find(c => c.s === s); if (!n) return null; nodes.push(n); lista = n.f; }
  const node = nodes.at(-1) || null;
  return { nodes, node, filhos: node ? node.f : CATEGORIAS, leaf: !!node && !node.f };
}
