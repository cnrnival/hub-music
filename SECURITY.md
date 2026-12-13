# 🔒 Política de Segurança

## 📌 Versões Suportadas

| Versão | Suportada |
|--------|-----------|
| 1.0.x  | ✅ Sim |

---

## 🚨 Reportando uma Vulnerabilidade

**Não abra issues públicas** para relatar vulnerabilidades de segurança.

Envie um relatório privado pelo [GitHub Security Advisory](https://github.com/cnrnival/hub-music/security/advisories/new). Não inclua credenciais ou tokens no relatório; use dados de teste para reproduzir o problema.

### O que incluir no relatório

1. Descrição da vulnerabilidade
2. Passos para reproduzir
3. Impacto potencial
4. Versão afetada
5. Possível correção (se souber)

---

## 🔐 Práticas de Segurança Implementadas

| Medida | Descrição |
|--------|-----------|
| JWT com expiração | Access token: 15 min, Refresh token: 7 dias |
| Cookies HttpOnly | Tokens armazenados em cookies HttpOnly |
| SameSite=Lax | Proteção contra CSRF |
| @fastify/helmet | Cabeçalhos de segurança (CSP, X-Frame-Options, etc.) |
| @fastify/csrf-proteção | Proteção contra CSRF em mutações |
| Rate limiting | Limite de requisições por usuário/IP |
| Senhas com scrypt | Hash seguro com custo computacional |
| Validação Zod | Validação de entrada em todas as rotas |
| CORS restrito | Apenas origins configurados |

---

## 🛡️ Boas Práticas para Contribuidores

1. Nunca commite secrets (`.env`, `.pem`, `.key`)
2. Não exponha tokens de API no frontend
3. Valide toda entrada do usuário com Zod
4. Use prepared statements (Prisma já faz isso)
5. Mantenha dependências atualizadas (`npm audit`)

---

## 📬 Contato de Segurança

- **Canal privado:** [GitHub Security Advisory](https://github.com/cnrnival/hub-music/security/advisories/new)
- **Prazo-alvo para primeira resposta:** até 72 horas
