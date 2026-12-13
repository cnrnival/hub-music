# 🏗️ Arquitetura do Hub Music

## Visão Geral

```
hub-music/
├── backend/              # API Node.js + Fastify + TypeScript + Prisma + PostgreSQL
├── frontend/             # Interface React 18 + Vite + Tailwind CSS
└── package.json          # Root - workspaces monorepo
```

---

## Backend (`/backend`)

### Stack
- **Runtime:** Node.js 20+
- **Framework:** Fastify 4.x
- **Banco:** PostgreSQL 15+ (via Prisma ORM)
- **Autenticação:** JWT em cookies HttpOnly (@fastify/jwt, @fastify/cookie)
- **Segurança:** @fastify/helmet, @fastify/csrf-protection, @fastify/rate-limit
- **Validação:** Zod
- **Cache:** @vercel/kV (opcional) + memória
- **Docs:** Swagger/OpenAPI (@fastify/swagger, @fastify/swagger-ui)
- **Testes:** vitest + supertest

### Estrutura de Pastas

```
backend/
├── prisma/
│   ├── schema.prisma    # Modelo de dados
│   └── seed.ts          # Dados de demonstração
├── src/
│   ├── app.ts           # Configuração do Fastify, plugins, rotas
│   ├── routes/          # Rotas da API
│   │   ├── auth.ts          # Cadastro, login, logout, refresh, me
│   │   ├── tracks.ts        # CRUD de faixas, stream, waveform
│   │   ├── playlists.ts     # CRUD de playlists
│   │   ├── social.ts        # Likes, reposts, comentários, seguidores, feed
│   │   ├── search.ts        # Busca unificada + Deezer proxy
│   │   └── public-apis/     # Proxy para APIs públicas (Deezer, etc.)
│   ├── middleware/      # Middlewares
│   │   └── auth.ts          # Verificação de JWT, refresh de token
│   ├── services/        # Serviços externos
│   │   ├── cache.ts         # Cache em memória + Vercel KV
│   │   ├── deezer.ts        # Deezer API
│   │   ├── freetouse.ts     # Free To Use API
│   │   ├── jamendo.ts       # Jamendo API
│   │   ├── lrclib.ts        # Letras (LRCLIB)
│   │   ├── musicbrainz.ts   # MusicBrainz API
│   │   ├── radiobrowser.ts  # Rádios online
│   │   └── audio.ts         # Stream de áudio
│   ├── lib/             # Utilitários
│   │   ├── password.ts      # Hash scrypt
│   │   └── cookies.ts       # Opções de cookie
│   └── utils/           # Utilitários gerais
│       ├── prisma.ts        # Prisma Client singleton
│       └── errors.ts        # Classes de erro customizadas
└── .env                 # Variáveis de ambiente (não versionado)
```

### Modelo de Dados (Prisma)

| Modelo | Descrição |
|--------|-----------|
| `User` | Usuários (ouvinte/artista/ambos) |
| `Track` | Faixas de áudio (públicas/privadas) |
| `Playlist` | Playlists criadas por usuários |
| `PlaylistTrack` | Faixas dentro de playlists |
| `Like` | Curtidas em faixas |
| `Repost` | Reposts de faixas |
| `Comment` | Comentários em faixas |
| `Follow` | Seguir outros usuários |
| `Genre` | Gêneros musicais |

### Endpoints Principais

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| `POST` | `/api/auth/register` | Não | Cadastro |
| `POST` | `/api/auth/login` | Não | Login |
| `POST` | `/api/auth/logout` | Não | Logout |
| `POST` | `/api/auth/refresh` | Não | Renovar token |
| `GET` | `/api/auth/me` | Sim | Perfil atual |
| `GET` | `/api/tracks` | Não | Listar faixas públicas |
| `GET` | `/api/tracks/:id` | Não | Detalhes da faixa |
| `GET` | `/api/tracks/:id/stream` | Não | Stream de áudio (redirect) |
| `GET` | `/api/tracks/:id/waveform` | Não | Dados da waveform |
| `POST` | `/api/tracks/:id/like` | Sim | Curtir/descurtir |
| `POST` | `/api/tracks/:id/repost` | Sim | Repostar |
| `GET` | `/api/search` | Não | Busca unificada |

---

## Frontend (`/frontend`)

### Stack
- **Framework:** React 18
- **Build:** Vite 5
- **Estilização:** Tailwind CSS 3.x
- **Componentes:** shadcn/ui pattern (componentes próprios)
- **State Management:** Zustand (player, UI)
- **Data Fetching:** TanStack Query (React Query)
- **Roteamento:** React Router DOM 6
- **Player:** Howler.js + Wavesurfer.js
- **Formulários:** React Hook Form + Zod
- **Ícones:** Lucide React

### Estrutura de Pastas

```
frontend/
├── src/
│   ├── app/                 # Arquitetura moderna (feature-based)
│   │   ├── hooks/           # Hooks customizados
│   │   │   ├── auth/useAuth.tsx
│   │   │   └── player/usePlayer.tsx
│   │   ├── layout/          # Layout da aplicação
│   │   │   ├── PanelSection.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TopBar.tsx
│   │   │   ├── NowPlayingBar.tsx
│   │   │   └── PipMiniPlayer.tsx
│   │   ├── routes/          # Páginas (rotas)
│   │   │   ├── home/
│   │   │   ├── library/
│   │   │   │   ├── tabs/      # 6 abas da biblioteca
│   │   │   │   └── LibraryHub.tsx
│   │   │   ├── track/
│   │   │   ├── playlist/
│   │   │   ├── artist/
│   │   │   ├── album/
│   │   │   ├── search/
│   │   │   ├── auth/
│   │   │   └── profile/
│   │   ├── state/           # Stores Zustand
│   │   │   ├── playerStore.ts
│   │   │   ├── uiStore.ts
│   │   │   ├── libraryStore.ts
│   │   │   └── searchStore.ts
│   │   ├── components/      # Componentes compartilhados
│   │   │   ├── player/
│   │   │   ├── track/
│   │   │   ├── playlist/
│   │   │   ├── artist/
│   │   │   ├── album/
│   │   │   ├── social/
│   │   │   └── common/
│   │   ├── lib/             # Utilitários
│   │   │   ├── api.ts       # Axios client
│   │   │   ├── constants.ts
│   │   │   └── utils.ts
│   │   └── types/           # TypeScript types
│   │       └── player.ts
│   ├── components/          # (Legado - mantido para referência)
│   ├── hooks/               # (Legado - mantido para referência)
│   ├── pages/               # (Legado - mantido para referência)
│   ├── public/              # Assets estáticos
│   │   ├── sw.js            # Service Worker
│   │   ├── pwa-register.js  # Registro PWA
│   │   ├── manifest.json    # Manifesto PWA
│   │   └── icons/           # Ícones PWA
│   ├── index.html
│   ├── vite.config.ts
│   └── tailwind.config.js
```

### Player (Zustand Store)

O `playerStore` gerencia todo o estado do player:
- Reprodução (play/pause/seek/volume)
- Fila de reprodução + histórico
- Modos (shuffle, repeat, crossfade)
- Picture-in-Picture (PIP)
- Snapshot/restore (persistência no localStorage)

### Fluxo de Autenticação

```
Usuário acessa app
    │
    ▼
AuthProvider verifica cookie accessToken
    │
    ├─ Tem token válido ──► App principal (sem tela de login)
    │
    └─ Sem token ────────► Pode navegar publicamente (home, biblioteca)
                             Login é opcional
```

---

## PWA (Progressive Web App)

- Service Worker em `frontend/public/sw.js`
- Estratégia: **rede primeiro, cache como reserva**
- Atualização imediata via `skipWaiting()` + `clients.claim()`
- Limpeza de caches antigos na ativação (versão v3)
- Manifesto em `frontend/public/manifest.json`

---

## Deploy

### Backend (Render)
- Web Service + PostgreSQL gerenciado
- Build: `npm install && npm run build && npx prisma generate && npx prisma migrate deploy`
- Start: `npm start`

### Frontend (Vercel)
- Build: `npm run build`
- Output: `dist`
- Variável: `VITE_API_URL`

---

## Segurança

- JWT secrets obrigatórios (sem fallback hardcoded)
- Password policy: 12+ chars, maiúscula, minúscula, número, especial
- Rate limiting por usuário/IP
- CSRF protection em mutações
- Helmet com Content Security Policy
- Cookies HttpOnly, Secure (produção), SameSite=Lax
