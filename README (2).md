# Ponto de IA — API-IA

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

Aplicação web de conversação com inteligência artificial, desenvolvida com Angular e FastAPI e integrada à API de inferência da NVIDIA.

O projeto tem como objetivo explorar a comunicação entre frontend e backend, requisições HTTP assíncronas, integração com serviços externos de IA e execução de aplicações em contêineres.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Instalação e execução](#instalação-e-execução)
- [Documentação da API](#documentação-da-api)
- [Limitações atuais](#limitações-atuais)
- [Possíveis melhorias](#possíveis-melhorias)

## Funcionalidades

- Envio de mensagens a um modelo de inteligência artificial da NVIDIA.
- Criação e alternância entre conversas.
- Persistência do histórico no armazenamento local do navegador (`localStorage`).
- Indicadores de carregamento e mensagens de erro.
- Envio pelo Enter e quebra de linha com Shift + Enter.
- Validação de mensagens vazias no backend.
- Execução local com Docker Compose.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | Angular 22, TypeScript 6, Tailwind CSS 4, RxJS |
| Backend | Python 3.12+, FastAPI, Pydantic, HTTPX, python-dotenv |
| Inteligência artificial | NVIDIA API — Nemotron 3 Nano Omni |
| Gerenciamento de dependências | npm, uv |
| Infraestrutura | Docker e Docker Compose |

## Arquitetura

```mermaid
flowchart LR
    U[Usuário] --> F[Angular]
    F <-->|Histórico| L[localStorage]
    F -->|POST /mensagem| B[FastAPI]
    B -->|HTTPX assíncrono| N[NVIDIA API]
    N -->|Resposta do modelo| B
    B -->|JSON| F
```

O frontend envia a mensagem ao backend por meio de uma requisição HTTP. O FastAPI valida o conteúdo e realiza uma requisição assíncrona à API da NVIDIA utilizando HTTPX. A resposta é devolvida ao frontend em JSON e adicionada ao histórico local.

A chave de acesso à API externa permanece no backend, em uma variável de ambiente.

## Estrutura do projeto

```text
API-IA/
├── back/
│   ├── src/back/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── .env.example
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── uv.lock
├── front/
│   ├── src/app/
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.css
│   │   └── app.config.ts
│   ├── Dockerfile
│   ├── angular.json
│   └── package.json
├── compose.yaml
└── README.md
```

## Instalação e execução

### Pré-requisitos

- Git.
- Uma chave de acesso à [NVIDIA API](https://build.nvidia.com/).
- Docker com Docker Compose, ou Python 3.12+, uv e Node.js 24 para execução sem contêineres.

### Configuração inicial

```bash
git clone https://github.com/IsackPerovano/API-IA.git
cd API-IA
cp back/.env.example back/.env
```

No PowerShell, utilize `Copy-Item back/.env.example back/.env` em vez de `cp`, se necessário.

Preencha o arquivo `back/.env`:

```dotenv
NVIDIA_API_KEY=sua_chave_aqui
NVIDIA_API_URL=https://integrate.api.nvidia.com/v1/chat/completions
```

Confirme no portal da NVIDIA o endpoint e a disponibilidade do modelo utilizado. Não publique o arquivo `.env` nem compartilhe a chave de acesso.

### Opção 1 — Docker Compose

Na raiz do projeto:

```bash
docker compose up --build
```

| Serviço | Endereço |
| --- | --- |
| Frontend | http://localhost:4200 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |

Para encerrar os serviços:

```bash
docker compose down
```

### Opção 2 — Execução local

Em um terminal, inicie o backend:

```bash
cd back
uv sync --locked
uv run fastapi dev src/back/main.py
```

Em outro terminal, a partir da raiz do repositório, inicie o frontend:

```bash
cd front
npm ci
npm start
```

Acesse http://localhost:4200 no navegador.

## Documentação da API

### Rotas disponíveis

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/` | Rota de demonstração |
| GET | `/items/{item_id}` | Rota de demonstração com parâmetro de caminho e consulta opcional `q` |
| POST | `/mensagem` | Envia uma mensagem ao modelo de IA |

### POST `/mensagem`

**Corpo da requisição:**

```json
{
  "mensagem": "O que é Python?"
}
```

**Exemplo ilustrativo de resposta — HTTP 200:**

```json
{
  "resposta": "Python é uma linguagem de programação de propósito geral."
}
```

**Exemplo com cURL:**

```bash
curl -X POST http://localhost:8000/mensagem \
  -H 'Content-Type: application/json' \
  -d '{"mensagem":"O que é Python?"}'
```

### Tratamento de erros

| Código HTTP | Descrição |
| --- | --- |
| 422 | Dados inválidos ou mensagem vazia |
| 502 | Falha na comunicação ou resposta inválida do serviço de IA |
| 503 | Variáveis de configuração da NVIDIA ausentes |
| 504 | Tempo limite da requisição externa excedido |

O backend utiliza o modelo `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` e um timeout de 90 segundos para a requisição externa.

A documentação interativa gerada pelo FastAPI está disponível em http://localhost:8000/docs.

## Limitações atuais

- O histórico fica armazenado no navegador, sem banco de dados ou sincronização entre dispositivos.
- Apenas a mensagem atual é enviada ao modelo; o histórico não compõe o contexto da IA.
- A aplicação não possui autenticação de usuários.
- A inferência depende de conexão com a internet e da disponibilidade da API da NVIDIA.
- A configuração atual do Docker Compose é voltada ao desenvolvimento local, com portas vinculadas a `127.0.0.1`.

## Possíveis melhorias

- [ ] Enviar o histórico da conversa como contexto para o modelo.
- [ ] Renderizar respostas em Markdown com destaque de sintaxe.
- [ ] Permitir renomear e excluir conversas.
- [ ] Adicionar testes automatizados para a integração com a API externa.
- [ ] Configurar o endereço do backend por ambiente.

## Autor

**Isack Perovano dos Santos** — [GitHub](https://github.com/IsackPerovano)
