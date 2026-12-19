# Locadora de Filmes

Aplicação Angular v20 (standalone + signals) com Tailwind CSS e backend Node com SQLite (`better-sqlite3`), com migrações SQL versionadas em `server/migrations/`.

## Como rodar

Pré-requisito: Node `^20.19`, `^22.12` ou `>=24`.

```bash
npm install
npm run test
npm run build
npm run start:server   # API em http://localhost:3000 (GET /api/health)
npm start              # Angular em http://localhost:4200
```

## Testes

```bash
npm test               # testes do servidor (node:test) + testes do Angular (Vitest, jsdom)
npm run test:server
npm run test:front
```

O banco é criado pelas migrações em ordem numérica. Para usar um arquivo SQLite específico: `DB_PATH=./locadora.db npm run start:server`.
