import { conectar, schema, ipHash, falha } from "./_db.js";

const txt = (v, max) => String(v ?? "").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot (robôs)
  const nome = txt(b.nome, 120), telefone = txt(b.telefone, 20), email = txt(b.email, 160), motivo = txt(b.motivo, 2000);
  const digitos = telefone.replace(/\D/g, "");
  if (nome.length < 3) return res.status(400).json({ error: "Informe o nome completo." });
  if (digitos.length < 10 || digitos.length > 13) return res.status(400).json({ error: "Informe um telefone válido com DDD." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Informe um e-mail válido." });
  if (motivo.length < 5) return res.status(400).json({ error: "Descreva o motivo do contato." });
  try {
    const sql = conectar(); await schema(sql);
    const ip = ipHash(req);
    const [{ c }] = await sql`SELECT count(*)::int AS c FROM contratar_ajuda WHERE ip_hash = ${ip} AND created_at > now() - interval '1 minute'`;
    if (c >= 3) return res.status(429).json({ error: "Muitos envios seguidos. Aguarde um minuto." });
    await sql`INSERT INTO contratar_ajuda (nome, telefone, email, motivo, ip_hash) VALUES (${nome}, ${telefone}, ${email}, ${motivo}, ${ip})`;
    return res.status(201).json({ ok: true });
  } catch (e) { return falha(res, e); }
}
