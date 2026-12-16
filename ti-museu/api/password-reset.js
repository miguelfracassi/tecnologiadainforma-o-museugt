import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { conectar, schema, ipHash, falha } from "./_db.js";

// Só o hash do código de três dígitos fica aqui (conferido no servidor, nunca vai ao navegador).
const CODIGO_HASH = "2e3a268e8f0aa1bc1c510c33f2e6906aa603b16032a048aba0ea26ea4cb9b04f";
const EMAILS = ["museugustavoteixeira@saopedro.sp.gov.br", "sso.secretaria@gt.com"];

// Limite simples de tentativas por IP (em memória; zera quando a função reinicia).
const tentativas = new Map();
function bloqueado(ip) {
  const t = tentativas.get(ip);
  return t && t.n >= 10 && Date.now() - t.desde < 15 * 60 * 1000;
}
function errou(ip) {
  const t = tentativas.get(ip);
  if (!t || Date.now() - t.desde >= 15 * 60 * 1000) tentativas.set(ip, { n: 1, desde: Date.now() });
  else t.n++;
}

function codigoCerto(code) {
  const h = createHash("sha256").update("mgt-ti-reset-v1:" + String(code || "")).digest("hex");
  const a = Buffer.from(h), b = Buffer.from(CODIGO_HASH);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });
  const ip = ipHash(req);
  if (bloqueado(ip)) return res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos e tente de novo." });
  const { action, code, email, password, confirm } = req.body || {};
  if (!codigoCerto(code)) { errou(ip); return res.status(401).json({ error: "Código incorreto." }); }
  tentativas.delete(ip);
  if (action === "verify") return res.status(200).json({ ok: true });
  if (action !== "reset") return res.status(400).json({ error: "Ação inválida." });

  const mail = String(email || "").trim().toLowerCase();
  if (!EMAILS.includes(mail)) return res.status(400).json({ error: "Esse acesso não pode ser resetado por aqui." });
  if (!password || String(password).length < 6) return res.status(400).json({ error: "A nova senha precisa ter pelo menos 6 caracteres." });
  if (password !== confirm) return res.status(400).json({ error: "As senhas não são iguais." });

  try {
    const sql = conectar();
    await schema(sql);
    const salt = randomBytes(16).toString("hex");
    const hash = "scrypt$" + salt + "$" + scryptSync(String(password), salt, 64).toString("hex");
    const [row] = await sql`INSERT INTO senhas_resetadas (email, senha_hash, updated_at)
      VALUES (${mail}, ${hash}, now())
      ON CONFLICT (email) DO UPDATE SET senha_hash = EXCLUDED.senha_hash, updated_at = now()
      RETURNING email, updated_at`;
    return res.status(200).json({ ok: true, email: row.email, updated_at: row.updated_at });
  } catch (e) { return falha(res, e); }
}
