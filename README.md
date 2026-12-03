# armazem-aventureiro

## 1. A Forja & o Frasco

Em **Valed'água**, cidade comercial costeira por onde passam aventureiros de todas as origens, existe um armazém conhecido por abastecer desde o viajante iniciante até o explorador veterano: **A Forja & o Frasco**.

Por trás do balcão está **Nilo Ferrabrasa**, um velho amante de histórias de aventura que, na juventude, partiu em jornada — mas voltou cedo demais, depois de uma flechada no joelho. Hoje, Nilo leva outros ao tesouro que não pôde possuir. Seus conselhos são levados a sério pelo entusiasmo e pelo conhecimento que acumulou sobre os mais variados tópicos do mundo.

O armazém reúne armas, armaduras, poções, acessórios mágicos e relíquias, organizados em **cinco classificações de raridade**: comum, incomum, raro, épico e lendário. Cada mercadoria tem seu próprio registro, com nome, raridade, preço em Peças de Ouro (PO) e nível mínimo necessário para utilizá-la.

Para não perder o controle do estoque, Nilo mantém cuidadosamente o **livro de registros do armazém** — e é ele que esta API representa. Aqui, mercadorias podem ser cadastradas, consultadas, atualizadas e retiradas de circulação, sempre com as regras do Armazém.

## 2. Estrutura do repositório

- `backend/`: projeto Java (Spring Boot).
  - Pacote `model`: Entidades (`Item`, `TipoItem`, `Raridade`).
  - Pacote `repository`: Interfaces JPA (`ItemRepository`, `TipoItemRepository`).
  - Pacote `controller`: Endpoints REST (`ItemController`, `TipoItemController`).
  - Pacote `exception`: Tratamento de erros (`GlobalExceptionHandler` e exceções customizadas).
  - Pacote `config`: Configurações (CORS).
- `frontend/`: interface web (HTML, CSS e JavaScript).
- `evidencias/`: capturas de tela do funcionamento.

## 3. Como rodar a API (backend)

### Requisitos

- **Java 17** ou superior.
- O **Maven Wrapper** já está incluído no projeto (`mvnw` / `mvnw.cmd`).

### Subir a API

Na raiz do projeto:

**Windows:**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**
```bash
cd backend
./mvnw spring-boot:run
```

A aplicação sobe em **http://localhost:8080**.

### Console do H2

- **URL:** http://localhost:8080/h2-console
- **JDBC URL:** `jdbc:h2:mem:armazem`
- **User Name:** `sa`
- **Password:** (em branco)

### Rodar os testes

**Windows:**
```powershell
cd backend
.\mvnw.cmd clean test
```

## 4. Como abrir a interface (frontend)

A interface é uma página HTML com CSS e JavaScript puro, que conversa com a API apenas por requisições HTTP (`fetch`). Ela fica na pasta `frontend/`.

### Requisitos

- A API rodando em **http://localhost:8080** (veja a seção 3).
- **Visual Studio Code** com a extensão **Live Server**.

### Abrir a interface

1. Com a API no ar, abra o repositório no VS Code.
2. Clique com o botão direito em `frontend/index.html` e escolha **Open with Live Server**.
3. O navegador abre em `http://127.0.0.1:5500/frontend/index.html`.

> Não abra o `index.html` com duplo clique. A API só aceita chamadas vindas de `http://localhost:5500` e `http://127.0.0.1:5500` (CORS), que são os endereços do Live Server.

## 5. Entidades e relacionamento

O sistema tem duas entidades, `TipoItem` e `Item`. **1 `TipoItem` possui N `Item`**: cada mercadoria pertence a exatamente um tipo, e um tipo reúne várias mercadorias.

### Item

A entidade `Item` representa uma mercadoria do Armazém. A tabela no banco se chama `item`.

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `id` | `Long` | Gerado | Chave primária, auto-incrementada |
| `nome` | `String` | Sim | Até 100 caracteres, único |
| `raridade` | `Enum` (`Raridade`) | Sim | `COMUM`, `INCOMUM`, `RARO`, `EPICO` ou `LENDARIO` |
| `preco` | `BigDecimal` | Sim | Maior ou igual a zero |
| `nivelMinimo` | `Integer` | Não | Entre 1 e 100 |
| `tipo` | `TipoItem` | Sim | Relacionamento `@ManyToOne`, coluna `tipo_id` |

### TipoItem

A entidade `TipoItem` classifica as mercadorias. A tabela no banco se chama `tipo_item`.

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `id` | `Long` | Gerado | Chave primária, auto-incrementada |
| `nome` | `String` | Sim | Até 50 caracteres, único |

O catálogo inicial traz 5 tipos: Arma (1), Armadura (2), Poção (3), Acessório (4) e Relíquia (5).

### Relacionamento

- **1 `TipoItem` possui N `Item`.**
- Em `Item`, o campo `tipo` é um `@ManyToOne` obrigatório, mapeado na coluna `tipo_id`, que é chave estrangeira para `tipo_item(id)`.
- Em `TipoItem`, a lista `itens` é o lado `@OneToMany(mappedBy = "tipo")` e não aparece no JSON.
- Ao listar itens, o tipo vem dentro de cada item (`"tipo": {"id": 1, "nome": "Arma"}`).
- Ao criar ou editar um item, o tipo é informado só pelo id (`"tipo": {"id": 1}`); um id inexistente devolve `404`.

## 6. Rotas da API

| Método | Rota | Descrição | Status |
|---|---|---|---|
| `GET` | `/api/itens` | Lista os itens; aceita `?nome=` para buscar pelo nome | `200` |
| `GET` | `/api/itens/{id}` | Busca um item por id | `200`, `404` |
| `POST` | `/api/itens` | Cria um item | `201`, `400`, `404`, `409` |
| `PUT` | `/api/itens/{id}` | Atualiza um item por completo | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/itens/{id}` | Remove um item | `204`, `404` |
| `GET` | `/api/tipos` | Lista os tipos | `200` |
| `GET` | `/api/tipos/{id}` | Busca um tipo por id | `200`, `404` |
| `POST` | `/api/tipos` | Cria um tipo | `201`, `400`, `409` |

## 7. Exemplos de JSON

## 7. Exemplos de JSON

### POST `/api/itens` — criar (201)

Requisição:
```json
{
  "nome": "Machado de Batalha",
  "raridade": "RARO",
  "preco": 2000,
  "nivelMinimo": 15,
  "tipo": { "id": 1 }
}
```

Resposta (201):
```json
{
  "id": 21,
  "nome": "Machado de Batalha",
  "raridade": "RARO",
  "preco": 2000,
  "nivelMinimo": 15,
  "tipo": { "id": 1, "nome": "Arma" }
}
```

### GET `/api/itens` — listar (200)

Resposta (200): lista com os itens. Exemplo de um item:
```json
{
  "id": 1,
  "nome": "Poção de Cura Menor",
  "raridade": "COMUM",
  "preco": 10,
  "nivelMinimo": 1,
  "tipo": { "id": 3, "nome": "Poção" }
}
```

### GET `/api/itens?nome=machado` — busca por nome (200)

Resposta (200): retorna apenas os itens cujo nome contém "machado".

### GET `/api/itens/{id}` — buscar por id (200, 404)

Resposta (404):
```json
{
  "status": 404,
  "erro": "Item não encontrado",
  "mensagens": [
    "Nilo procurou nas prateleiras, mas não encontrou esse item no catálogo."
  ]
}
```

### PUT `/api/itens/{id}` — atualizar (200, 400, 404, 409)

Requisição:
```json
{
  "nome": "Machado de Batalha Reforçado",
  "raridade": "EPICO",
  "preco": 5000,
  "nivelMinimo": 20,
  "tipo": { "id": 1 }
}
```

Resposta (200): o item atualizado, com o mesmo `id`.

### DELETE `/api/itens/{id}` — remover (204, 404)

Resposta (204): sem corpo.

### GET `/api/tipos` — listar tipos (200)

Resposta (200):
```json
[
  { "id": 1, "nome": "Arma" },
  { "id": 2, "nome": "Armadura" },
  { "id": 3, "nome": "Poção" },
  { "id": 4, "nome": "Acessório" },
  { "id": 5, "nome": "Relíquia" }
]
```

### POST `/api/tipos` — criar tipo (201, 400, 409)

Requisição:
```json
{ "nome": "Ferramenta" }
```

Resposta (201):
```json
{ "id": 6, "nome": "Ferramenta" }
```

### Erro 400 — item sem tipo (400)

Requisição com `"tipo": {}` (sem o id):
```json
{
  "nome": "Machado sem Tipo",
  "raridade": "COMUM",
  "preco": 10,
  "nivelMinimo": 1,
  "tipo": {}
}
```

Resposta (400):
```json
{
  "status": 400,
  "erro": "Dados inválidos",
  "mensagens": [
    "Nilo precisa do número do tipo da mercadoria. Informe o tipo assim: \"tipo\": {\"id\": 1}."
  ]
}
```

### Erro 400 — validação (400)

Requisição com `nome` vazio:
```json
{
  "nome": "",
  "raridade": "COMUM",
  "preco": 10,
  "nivelMinimo": 1,
  "tipo": { "id": 1 }
}
```

Resposta (400):
```json
{
  "status": 400,
  "erro": "Dados inválidos",
  "mensagens": [
    "Nilo não consegue registrar uma mercadoria sem nome. Informe o nome do item."
  ]
}
```

### Erro 409 — nome duplicado (409)

Resposta (409):
```json
{
  "status": 409,
  "erro": "Nome duplicado",
  "mensagens": [
    "Esse item já está registrado no livro de Nilo: 'Machado de Batalha'. Cada mercadoria precisa de um nome exclusivo!"
  ]
}
```

## 8. Exemplos de cURL

## 8. Exemplos de cURL

> No Windows, use **`curl.exe`** (não `curl`, que ali é apelido de outro comando). Para o corpo JSON, grave-o num arquivo e use `--data-binary "@arquivo.json"`, fora da pasta do projeto.

### Listar itens e tipos

```powershell
curl.exe -i http://localhost:8080/api/itens
curl.exe -i http://localhost:8080/api/tipos
```

### Buscar item por nome e por id

```powershell
curl.exe -i "http://localhost:8080/api/itens?nome=machado"
curl.exe -i http://localhost:8080/api/itens/1
```

### Criar item

Arquivo `criar.json`:
```json
{"nome":"Machado de Batalha","raridade":"RARO","preco":2000,"nivelMinimo":15,"tipo":{"id":1}}
```

```powershell
curl.exe -i -X POST http://localhost:8080/api/itens -H "Content-Type: application/json" --data-binary "@criar.json"
```

### Atualizar item

Arquivo `atualizar.json`:
```json
{"nome":"Machado de Batalha Reforçado","raridade":"EPICO","preco":5000,"nivelMinimo":20,"tipo":{"id":1}}
```

```powershell
curl.exe -i -X PUT http://localhost:8080/api/itens/21 -H "Content-Type: application/json" --data-binary "@atualizar.json"
```

### Criar tipo

Arquivo `tipo.json`:
```json
{"nome":"Ferramenta"}
```

```powershell
curl.exe -i -X POST http://localhost:8080/api/tipos -H "Content-Type: application/json" --data-binary "@tipo.json"
```

### Remover item

```powershell
curl.exe -i -X DELETE http://localhost:8080/api/itens/21
```

## 9. A interface

A interface é uma página única em `frontend/`, que consome a API apenas por HTTP.

| Tela ou ação | O que faz |
|---|---|
| Lista | Tabela com Nome, Tipo (da entidade relacionada), Raridade, Preço e Nível mínimo |
| Busca | Filtra a lista pelo nome (`GET /api/itens?nome=`) |
| Cadastro | Formulário com o select de tipo alimentado por `GET /api/tipos` |
| Edição | Mesmo formulário, preenchido com o item (`PUT /api/itens/{id}`) |
| Exclusão | Botão Excluir, com confirmação (`DELETE /api/itens/{id}`) |
| Mensagens | Alerta vermelho para erros da API (400, 404, 409), verde para sucesso e amarelo quando a API não responde |

## 10. Evidências

As capturas de tela com as respostas de cada operação estão na pasta [`evidencias/`](evidencias/).