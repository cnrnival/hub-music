# 🎯 Hub Music - Cloud Deployment Review

## Status: Pronto para Deploy

O backend está configurado para deploy no Render usando o arquivo `render.yaml`.

## Arquitetura
Render (frontend + backend) -> PostgreSQL (Render Managed)

## Checklist antes do deploy

- [ ] Banco PostgreSQL criado no Render (`hub-music-db`)
- [ ] `DATABASE_URL` configurada no painel do Render
- [ ] `FRONTEND_URL` configurada (URL do frontend no Vercel/Render)
- [ ] `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` configuradas
- [ ] `npm run build` testado localmente (`cd backend && npm run build`)
- [ ] `npx prisma migrate deploy` testado com banco real
- [ ] `npx tsx prisma/seed.ts` rodado com sucesso

## Como fazer o deploy

1. No Render, crie um novo **Web Service** conectando seu GitHub `cnrnival/hub-music`
2. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npx prisma generate && npm run build && npx prisma migrate deploy`
   - **Start Command:** `npm start`
3. Adicione as variáveis de ambiente no painel do Render:
   - `DATABASE_URL`: Internal Database URL do banco `hub-music-db`
   - `FRONTEND_URL`: `https://hub-music.vercel.app` (ou sua URL do frontend)
   - `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`: gere valores longos e aleatórios
   - `API_URL`: `https://hub-music.onrender.com` (ou a URL que o Render atribuir)
4. Faça o **Manual Deploy** no Render
5. Aguarde a mensagem "Server running on port 10000"

## Credenciais de teste (após rodar o seed)

- Email: `demo@hubmusic.local` | Senha: `demo1234`
- Email: `artist@hubmusic.local` | Senha: `demo1234`
