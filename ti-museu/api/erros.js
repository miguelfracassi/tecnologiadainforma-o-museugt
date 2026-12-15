import { conectar, schema, ipHash, falha } from "./_db.js";
import { resolver } from "../categorias.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });
  const caminho = (req.body || {}).caminho;
  const r = Array.isArray(caminho) && caminho.every(s => typeof s === "string") ? resolver(caminho) : null;
  if (!r || !r.leaf) return res.status(400).json({ error: "Categoria de erro inválida." });
  try {
    const sql = conectar(); await schema(sql);
    const ip = ipHash(req);
    const [{ c }] = await sql`SELECT count(*)::int AS c FROM erros WHERE ip_hash = ${ip} AND created_at > now() - interval '1 minute'`;
    if (c >= 5) return res.status(429).json({ error: "Muitos envios seguidos. Aguarde um minuto." });
    await sql`INSERT INTO erros (categoria, caminho, ip_hash) VALUES (${r.nodes.map(n => n.n).join(" › ")}, ${caminho.join("/")}, ${ip})`;
    return res.status(201).json({ ok: true });
  } catch (e) { return falha(res, e); }
}
