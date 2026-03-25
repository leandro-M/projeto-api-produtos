# API de Produtos

Projeto benchmark da disciplina Programacao Web - FATEC.

API RESTful completa com Express, MongoDB, autenticacao JWT e front-end integrado.

## Como rodar

1. Clone o projeto e instale as dependencias:
```bash
npm install
```

2. Copie o arquivo de ambiente e preencha com seus dados:
```bash
cp .env.example .env
```

3. Edite o `.env` com sua connection string do MongoDB Atlas e um segredo JWT.

4. Inicie o servidor:
```bash
npm run dev
```

5. Acesse `http://localhost:3000` no navegador.

## Endpoints da API

### Autenticacao

| Metodo | Rota | Descricao |
|--------|------|-----------|
| POST | /api/auth/registrar | Criar conta |
| POST | /api/auth/login | Fazer login |

### Produtos

| Metodo | Rota | Auth | Descricao |
|--------|------|------|-----------|
| GET | /api/produtos | Nao | Listar produtos |
| GET | /api/produtos/:id | Nao | Buscar produto |
| POST | /api/produtos | Sim | Criar produto |
| PUT | /api/produtos/:id | Sim | Atualizar produto |
| DELETE | /api/produtos/:id | Sim | Remover produto |

### Query params (GET /api/produtos)

| Param | Tipo | Descricao |
|-------|------|-----------|
| categoria | string | Filtrar por categoria |
| ordem | string | `preco` para ordenar por preco |
| pagina | number | Numero da pagina (padrao: 1) |
| limite | number | Itens por pagina (padrao: 10) |

## Estrutura do projeto

```
projeto-api-produtos/
  controllers/     # Logica de negocio
  middleware/       # Auth e error handler
  models/           # Schemas Mongoose
  routes/           # Rotas Express
  public/           # Front-end (HTML/CSS/JS)
  index.js          # Servidor principal
  .env.example      # Variaveis de ambiente
```

## Tecnologias

- Node.js + Express
- MongoDB + Mongoose
- JWT + bcryptjs
- HTML + CSS + JavaScript (sem frameworks)
