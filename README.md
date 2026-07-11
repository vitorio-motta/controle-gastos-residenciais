# Controle de Gastos Residenciais

Sistema de controle de gastos residenciais, desenvolvido como teste técnico.

- **Back-end**: .NET 8 / ASP.NET Core Web API (C#) + Entity Framework Core + SQLite
- **Front-end**: React + TypeScript (Vite)
- **Persistência**: banco de dados SQLite em arquivo local (`controlegastos.db`), garantindo que os dados sobrevivam ao fechamento da aplicação.

## Estrutura do repositório

```
├── backend/
│   └── ControleGastos.Api/     # API .NET (controllers, models, DTOs, DbContext)
└── frontend/                   # Aplicação React + TypeScript (Vite)
```

## Regras de negócio implementadas

1. **Pessoas**: cadastro com criação, listagem e exclusão. Identificador (GUID) gerado automaticamente.
2. **Exclusão em cascata**: ao excluir uma pessoa, todas as suas transações são automaticamente excluídas (configurado via `OnDelete(DeleteBehavior.Cascade)` no `AppDbContext`).
3. **Transações**: cadastro com criação e listagem (sem edição/exclusão, conforme especificado). Identificador (GUID) gerado automaticamente.
4. **Validação de pessoa existente**: uma transação só pode ser criada referenciando uma pessoa já cadastrada.
5. **Menores de idade**: se a pessoa informada tiver menos de 18 anos, apenas transações do tipo **Despesa** podem ser cadastradas para ela. Essa regra é validada tanto no back-end (fonte da verdade) quanto refletida na interface do front-end (campo "Receita" desabilitado no formulário).
6. **Consulta de totais**: lista todas as pessoas com total de receitas, despesas e saldo (receita − despesa) de cada uma, e exibe ao final o total geral (soma de todas as pessoas).

## Como executar

### Pré-requisitos
- [.NET SDK 8.0+](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)

### 1. Back-end (API)

```bash
cd backend/ControleGastos.Api
dotnet restore
dotnet run
```

A API sobe em `http://localhost:5100` (porta fixada em `Properties/launchSettings.json`).
O banco SQLite (`controlegastos.db`) é criado automaticamente na primeira execução, na pasta do projeto.

Documentação interativa (Swagger) disponível em `http://localhost:5100/swagger`.

### 2. Front-end (React)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173` e já está configurada (CORS + URL base) para conversar com a API em `http://localhost:5100`.

> Importante: suba o back-end antes do front-end, pois a tela inicial já busca as pessoas cadastradas.

## Endpoints da API

| Método | Rota                        | Descrição                                             |
|--------|-----------------------------|---------------------------------------------------------|
| GET    | `/api/pessoas`              | Lista todas as pessoas                                  |
| POST   | `/api/pessoas`               | Cadastra uma nova pessoa (`{ nome, idade }`)             |
| DELETE | `/api/pessoas/{id}`          | Remove uma pessoa e todas as suas transações             |
| GET    | `/api/transacoes`            | Lista todas as transações (aceita `?pessoaId=` opcional) |
| POST   | `/api/transacoes`             | Cadastra uma nova transação (`{ descricao, valor, tipo, pessoaId }`) |
| GET    | `/api/totais`                 | Retorna totais por pessoa e o total geral                |

## Decisões técnicas

- **SQLite** foi escolhido por não exigir instalação de servidor de banco de dados separado, mantendo a persistência em arquivo simples de rodar em qualquer máquina, cumprindo o requisito de os dados sobreviverem ao fechamento da aplicação.
- O schema do banco é criado automaticamente via `EnsureCreated()` no startup da API (abordagem code-first simples, sem necessidade de arquivos de migration para o escopo deste desafio).
- **DTOs** são usados nas requisições/respostas da API para não expor diretamente as entidades do Entity Framework, mantendo um contrato de API mais limpo e desacoplado do modelo de dados interno.
- O valor de cada transação é armazenado sempre positivo; o **tipo** (`Despesa`/`Receita`) é o que determina se ele soma ou subtrai no cálculo de saldo — feito no endpoint de totais.
- No front-end, a regra de "menor de idade só pode despesa" é replicada na UI (desabilitando a opção "Receita") apenas como conveniência de experiência do usuário; a validação de negócio real acontece no back-end.

## Possíveis melhorias futuras (fora do escopo mínimo)

- Autenticação/autorização.
- Edição e exclusão de transações.
- Paginação e filtros mais avançados na listagem de transações.
- Testes automatizados (unitários e de integração).
