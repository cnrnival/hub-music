# 🤝 Contribuindo com o Hub Music

Obrigado por querer contribuir! O Hub Music é um projeto open source e toda contribuição é bem-vinda.

---

## 📋 Como Começar

1. **Faça um fork** de [cnrnival/hub-music](https://github.com/cnrnival/hub-music)
2. **Clone o seu fork**:
   ```bash
   git clone https://github.com/<seu-usuario>/hub-music.git
   cd hub-music
   ```
   Substitua `<seu-usuario>` pelo nome da sua conta depois de fazer o fork.
3. **Crie uma branch** para sua feature:
   ```bash
   git checkout -b feature/minha-feature
   ```
4. **Prepare o ambiente local** seguindo [Desenvolvimento Local no README](README.md). Essa seção cobre Node.js/npm, instalação das dependências, arquivos `.env`, PostgreSQL, migrações Prisma e seed.

---

## 🛠️ Scripts Úteis

### Backend (`/backend`)
| Script | Descrição |
|--------|-----------|
| `npm run dev` | Roda em modo desenvolvimento |
| `npm run build` | Compila TypeScript |
| `npm start` | Inicia em produção |
| `npm run lint` | Executa ESLint |
| `npm run test` | Executa testes (vitest) |
| `npm run prisma:generate` | Gera cliente Prisma |
| `npm run prisma:migrate` | Roda migrações |

### Frontend (`/frontend`)
| Script | Descrição |
|--------|-----------|
| `npm run dev` | Roda Vite dev server |
| `npm run build` | Build de produção |
| `npm run preview` | Preview do build |
| `npm run lint` | Executa ESLint |
| `npm run format` | Formata com Prettier |

---

## 📜 Convenções de Commit

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

```
tipo(escopo): descrição curta
```

**Tipos válidos:**
- `feat` — nova funcionalidade
- `fix` — correção de bug
- `docs` — documentação
- `style` — formatação, ponto e vírgula, etc.
- `refactor` — refatoração de código
- `perf` — melhoria de performance
- `test` — adicionar ou corrigir testes
- `chore` — tarefas de manutenção

**Exemplos:**
```
feat(tracks): add public stream endpoint
fix(auth): password validation too strict
docs(readme): add deploy instructions
```

---

## 🎯 Fluxo de Pull Request

1. Abra um PR do seu fork para a branch `main`
2. Descreva claramente o que mudou e por quê
3. Vincule issues relacionadas (ex: `Closes #123`)
4. Aguarde revisão de pelo menos um mantenedor
5. Após aprovação, o PR será mergeado

---

## 🔒 Segurança

Se você encontrar uma vulnerabilidade de segurança, **não abra uma issue pública**. Siga o processo privado descrito em [SECURITY.md](SECURITY.md).

---

## 📄 Licença

Este projeto está licenciado sob a [MIT License](LICENSE). Ao contribuir, você concorda que suas contribuições serão licenciadas sob os mesmos termos.

---

## 👥 Comunidade

- **Issues:** [cnrnival/hub-music/issues](https://github.com/cnrnival/hub-music/issues)

---

*Feito com ❤️ pela comunidade open source.*
