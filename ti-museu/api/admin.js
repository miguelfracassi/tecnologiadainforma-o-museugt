import { conectar, schema, isAdmin, falha } from "./_db.js";

// GET ?type=erros|contratar-ajuda · PATCH {type,id,status} · DELETE ?type=&id=
export default async function handler(req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Senha incorreta." });
  const q = req.method === "PATCH" ? req.body || {} : req.query;
  const erros = q.type === "erros";
  if (!erros && q.type !== "contratar-ajuda") return res.status(400).json({ error: "Tipo inválido." });
  const id = Number(q.id);
  try {
    const sql = conectar(); await schema(sql);
    if (req.method === "GET") {
      const items = erros
        ? await sql`SELECT id, categoria, status, created_at FROM erros ORDER BY created_at DESC LIMIT 500`
        : await sql`SELECT id, nome, telefone, email, motivo, status, created_at FROM contratar_ajuda ORDER BY created_at DESC LIMIT 500`;
      return res.status(200).json({ items });
    }
    if (!Number.isInteger(id)) return res.status(400).json({ error: "ID inválido." });
    if (req.method === "PATCH") {
      const status = q.status === "resolvido" ? "resolvido" : "pendente";
      if (erros) await sql`UPDATE erros SET status = ${status} WHERE id = ${id}`;
      else await sql`UPDATE contratar_ajuda SET status = ${status} WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }
    if (req.method === "DELETE") {
      if (erros) await sql`DELETE FROM erros WHERE id = ${id}`;
      else await sql`DELETE FROM contratar_ajuda WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "Método não permitido." });
  } catch (e) { return falha(res, e); }
}
