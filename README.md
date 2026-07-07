# BusRoute — MVP

App web de rotas, horários, rastreamento e compra de passagem de ônibus urbano.
Este é o MVP das Semanas 4 e 5 do projeto, construído em cima da arquitetura e
das regras de negócio já definidas nas entregas anteriores.

## Funcionalidades implementadas (5+)

| # | Funcionalidade | Regra de Negócio | Onde está |
|---|----------------|-------------------|-----------|
| 1 | Cadastro / Login | Base para as demais | `backend/src/routes/auth.routes.ts`, `frontend/src/pages/LoginPage.tsx` e `RegisterPage.tsx` |
| 2 | Pesquisa de Rotas | RN01 | `backend/src/routes/routes.routes.ts` (`GET /routes/search`), `frontend/src/pages/SearchPage.tsx` |
| 3 | Consulta de Horários | RN02 | `GET /lines/:id`, `frontend/src/pages/LineDetailsPage.tsx` |
| 4 | Rastreamento em Tempo Real | RN03 | `backend/src/services/trackingSimulator.ts`, `frontend/src/pages/TrackingPage.tsx` |
| 5 | Compra de Passagem | RN05 | `POST /tickets`, painel "Comprar passagem" em `LineDetailsPage.tsx` |
| 6 | Histórico de Passagens | RN06 | `GET /tickets`, `frontend/src/pages/TicketsPage.tsx` |
| 7 | Favoritos | RN07 | `favorites.routes.ts`, `frontend/src/pages/FavoritesPage.tsx` |
| — | Acessibilidade (filtro PCD) | RN08 | filtro `accessible` na busca de rotas |

## Sobre as integrações externas (importante para a banca)

Este é um MVP acadêmico, então as integrações externas reais foram
**substituídas por simulações (mock)**, documentadas no código:

- **GTFS**: em vez de consumir o feed público real, os horários e linhas vêm
  de um *seed* de dados (`backend/src/data/seed.ts`) no mesmo formato que o
  GTFS real usaria.
- **GPS em tempo real**: `trackingSimulator.ts` move a posição dos ônibus
  aleatoriamente a cada 15 segundos (mesmo intervalo da RN03), simulando o
  que seria a API de GPS das operadoras.
- **Pagamento (PIX/Cartão)**: `mockProcessPayment()` em `tickets.routes.ts`
  simula uma chamada a um gateway (Stripe/PagSeguro) com latência e aprovação
  automática.

Isso é intencional e comum em MVPs: a arquitetura já foi desenhada para que,
depois, baste trocar essas funções mockadas pelas chamadas reais (GTFS feed,
Firebase RTDB, Stripe/PagSeguro) sem alterar o resto do sistema.

**Isso funciona normalmente no deploy** — não precisa de credenciais reais
de nenhuma operadora ou gateway de pagamento para rodar em produção.

## Estrutura do projeto

```
busroute/
├── backend/     # API Node.js + TypeScript + Express + Prisma
├── frontend/    # App web React + Vite
└── docker-compose.yml
```

## Rodando localmente (passo a passo)

Pré-requisitos: Node.js 18+ instalado.

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

A API sobe em `http://localhost:3333`. Teste com `http://localhost:3333/health`.

O `.env.example` já vem configurado com SQLite (`file:./dev.db`), então **não
precisa instalar Postgres** para desenvolver localmente. Um usuário de teste
já é criado pelo seed:
- E-mail: `demo@busroute.com`
- Senha: `123456`

### 2. Frontend

Em outro terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Acesse `http://localhost:5173`.

## Subindo para o GitHub (versionamento)

Como o projeto começou do zero, siga este passo a passo:

```bash
cd busroute
git init
git add .
git commit -m "MVP inicial: rotas, horários, rastreamento, passagens e favoritos"
```

Depois, crie um repositório vazio no GitHub (botão "New repository", **sem**
marcar README/gitignore) e rode:

```bash
git remote add origin https://github.com/SEU_USUARIO/busroute.git
git branch -M main
git push -u origin main
```

A partir daí, use branches/commits normalmente (ex: `feature/rastreamento`,
`fix/favoritos`) para documentar a evolução do desenvolvimento.

## Deploy

O jeito mais simples é usar **Render** ou **Railway** (grátis para projetos
pequenos), com Postgres gerenciado.

Passo a passo geral (Render como exemplo):

1. Suba o código para o GitHub (passo acima).
2. Crie um banco Postgres gerenciado (Render → New → PostgreSQL, ou
   Railway → New → Database → PostgreSQL). Copie a `DATABASE_URL` gerada.
3. **Backend**: New → Web Service → aponte para o repositório, root directory
   `backend`.
   - Build command: `npm install && npx prisma generate && npm run build`
   - Start command: `npx prisma migrate deploy && npm start`
   - Variáveis de ambiente: `DATABASE_URL` (a do passo 2), `JWT_SECRET`
     (qualquer string secreta), `PORT` (geralmente definido automaticamente
     pela plataforma).
   - **Importante**: antes do deploy, troque `provider = "sqlite"` para
     `provider = "postgresql"` em `backend/prisma/schema.prisma` (veja
     comentário no próprio arquivo), já que em produção usamos Postgres.
4. **Frontend**: New → Static Site (ou Web Service), root directory
   `frontend`.
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Variável de ambiente: `VITE_API_URL` apontando para a URL pública do
     backend (passo 3).
5. Acesse a URL pública do frontend e teste o fluxo completo.

Também é possível rodar tudo localmente com Docker via
`docker-compose up --build` (sobe Postgres + backend + frontend juntos),
útil para gravar um vídeo de demonstração do "registro dos procedimentos de
operação" pedido na entrega.

## Próximos passos sugeridos

- Trocar o rastreamento simulado pela integração real com a API de GPS de
  uma operadora, quando disponível.
- Trocar o pagamento mockado por um gateway real (Stripe/PagSeguro) em modo
  sandbox.
- Adicionar testes automatizados (Jest/Supertest no backend).
"# BusRoute" 
