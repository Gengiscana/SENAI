# API de Gestão de Consumo

API REST em Node.js, Express e MySQL para gerenciar usuários e registros de consumo de energia (kWh).

## Tecnologias

- Node.js
- Express 5
- MySQL (`mysql2`)
- CORS

## Estrutura

```
├── server.js
├── package.json
└── src
    ├── config/db.js
    ├── controllers/
    ├── models/
    └── routes/
```

## Como rodar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Inicie o MySQL e crie o banco `gestao_consumo` com o código do script.sql.

3. Confira os dados de conexão em `src/config/db.js` (padrão: `localhost:3306`, usuário `root`, sem senha).

4. Inicie o servidor:

   ```bash
   npm run dev    # reinicia ao salvar
   npm start      # execução normal
   ```

O servidor fica em `http://localhost:3000`.

## Rotas

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| POST | `/usuarios/cadastrar` | Cadastra um usuário |
| GET | `/usuarios/listar` | Lista os usuários |
| GET | `/usuarios/buscar/:id` | Busca um usuário |
| PATCH | `/usuarios/atualizar/:id` | Atualiza os campos enviados |
| DELETE | `/usuarios/excluir/:id` | Exclui um usuário |

Exemplo de body para cadastrar:

```json
{
  "nome": "Ana Souza",
  "email": "ana.souza@email.com",
  "senha": "senha123"
}
```

Exemplo de body para atualizar:

```json
{
  "nome": "Ana Souza Lima"
}
```

### Consumos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/consumos/listar` | Lista os consumos |
| GET | `/consumos/buscar/:id` | Busca um consumo |
| DELETE | `/consumos/excluir/:id` | Exclui um consumo |

## Exemplos das rotas
### Consumo
<details>
<summary>Listar</summary>

Ao listar o consumo isso será mostrado:
![listar](docs/consumoListar.png)
</details>
<details>
<summary>Buscar</summary>

Ao buscar um consumo isso será mostrado:
![buscar](docs/buscarConsumo.png)
</details>
<details>
<summary>Excluir</summary>

Ao excluir um consumo isso será mostrado:
![excluir](docs/excluirConsumo.png)
Ao checar novamente a lista ele não estará mais lá.
</details>

### Usuario
<details>
<summary>Listar</summary>

Ao listar os usuários isso será mostrado:
![listar](docs/listarUsuarios.png)
</details>
<details>
<summary>Buscar</summary>

Ao buscar usuários isso será mostrado:
![buscar](docs/buscarUsuarios.png)
</details>
<details>
<summary>Cadastrar</summary>

Ao cadastrar um usuário isso será mostrado:
![cadastrar](docs/cadastrarUsuarios.png)
</details>
<details>
<summary>Excluir</summary>

Ao excluir um usuário isso será mostrado:
![excluir](docs/excluirUsuario.png)
Por configuração o banco não deixa excluir um usuário que tem consumos conectado nele. Aqui foi excluido o usuário criado anteriormente.
</details>
<details>
<summary>Atualizar</summary>

Ao atualizar um usuário isso será mostrado:
![atualizar](docs/atualizarUsuario.png)
</details>

## DER
![der](docs/der.png)

## MER
![mer](docs/mer.png)