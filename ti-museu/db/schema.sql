-- Opcional: as tabelas são criadas sozinhas no primeiro uso. Rode no SQL Editor do Neon se preferir criar antes.
CREATE TABLE IF NOT EXISTS erros (
  id SERIAL PRIMARY KEY, categoria TEXT NOT NULL, caminho TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente', ip_hash TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS contratar_ajuda (
  id SERIAL PRIMARY KEY, nome TEXT NOT NULL, telefone TEXT NOT NULL, email TEXT NOT NULL, motivo TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente', ip_hash TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS senhas_resetadas (
  email TEXT PRIMARY KEY, senha_hash TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
