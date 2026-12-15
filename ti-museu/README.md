# TI · Museu Municipal Gustavo Teixeira

Site estático + funções da Vercel + banco **Neon (Postgres)**.

## Publicar
1. Neon: crie um projeto em https://neon.tech e copie a **connection string** (Postgres).
2. Vercel: importe esta pasta e cadastre em *Environment Variables*:
   - `DATABASE_URL` = connection string do Neon
   - `ADMIN_PASSWORD` = senha das páginas `/adm/erros` e `/adm/contratar-ajuda`
3. Deploy. As tabelas (`erros`, `contratar_ajuda`) são criadas sozinhas no primeiro envio (ou rode `db/schema.sql` no Neon).

## Ajustes
- Categorias de erro: `categorias.js` (texto simples = opção final; `{ n, f: [...] }` = tem subcategorias).
- Link do WhatsApp na mensagem de sucesso: `WHATSAPP` em `categorias.js` (ex.: `"5519999999999"`).
- Foto de fundo: `images/hero.webp`.

## Rotas
`/` · `/reportar-erro[/categoria/...]` · `/reportar-erro/.../sucess` · `/erro-sso` · `/contratar-ajuda` · `/adm/erros` · `/adm/contratar-ajuda`
