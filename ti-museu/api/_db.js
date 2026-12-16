import { neon } from "@neondatabase/serverless";
import { createHash, timingSafeEqual } from "node:crypto";

export const conectar = () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");
  return neon(process.env.DATABASE_URL);
};

let pronto;
export function schema(sql) {
  pronto ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS erros (
      id SERIAL PRIMARY KEY, categoria TEXT NOT NULL, caminho TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendente', ip_hash TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS contratar_ajuda (
      id SERIAL PRIMARY KEY, nome TEXT NOT NULL, telefone TEXT NOT NULL, email TEXT NOT NULL, motivo TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendente', ip_hash TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS senhas_resetadas (
      email TEXT PRIMARY KEY, senha_hash TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  })().catch(e => { pronto = undefined; throw e; });
  return pronto;
}

export const ipHash = req => createHash("sha256")
  .update(String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() + (process.env.ADMIN_PASSWORD || "")).digest("hex").slice(0, 32);

export function isAdmin(req) {
  const a = Buffer.from(String(req.headers["x-admin-password"] || "")), b = Buffer.from(process.env.ADMIN_PASSWORD || "");
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

export const falha = (res, e) => { console.error(e); return res.status(500).json({ error: "Erro no servidor. Tente novamente em instantes." }); };
