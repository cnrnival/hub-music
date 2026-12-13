# Hub Music - Resumo de Deploy

## Arquitetura recomendada

- **Frontend:** um projeto no Vercel, com Root Directory `frontend`.
- **API:** um Web Service no Render, configurado pelo `render.yaml` na raiz.
- **Banco:** um PostgreSQL gerenciado no Render. O `render.yaml` não cria o banco.

Não são necessários dois projetos Vercel nem dois Web Services Render. O banco PostgreSQL é um recurso separado do serviço da API.

## Passos

1. Crie um PostgreSQL no Render e copie a Internal Database URL.
2. Crie um Blueprint no Render usando este repositório e informe as variáveis `DATABASE_URL`, `FRONTEND_URL` e `API_URL` marcadas como `sync: false`.
3. Faça deploy do frontend no Vercel com Root Directory `frontend` e configure `VITE_API_URL` com a URL pública da API, sem `/api` no final.
4. Atualize `FRONTEND_URL` no Render para a URL final do frontend e faça novo deploy da API.
5. Valide o endpoint `https://<api-render>/health` e teste cadastro/login no site publicado.

O `render.yaml` configura Node.js, segredos JWT/cookie gerados pelo Render, build, migrações Prisma e start. A migração precisa acessar o banco durante o build, então `DATABASE_URL` deve estar definida antes do deploy.

## Status da revisão

A configuração e as instruções foram alinhadas à arquitetura Vercel + Render + PostgreSQL. O build local não foi validado neste ambiente porque `npm` não está disponível; faça a validação de build nos logs do deploy ou em uma máquina com Node.js/npm instalado.
