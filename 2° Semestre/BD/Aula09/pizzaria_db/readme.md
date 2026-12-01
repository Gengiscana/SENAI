# Banco de Dados Pizzaria

Repositório com os scripts SQL da disciplina de Banco de Dados utilizando o SGBD **MariaDB** e o banco relacional **Pizzaria**, abrangendo modelagem/DDL, população de dados (DML), consultas, índices, funções, procedimentos armazenados, gatilhos e views.

## Estrutura dos arquivos

- `script.sql`: criação do banco `Pizzaria`, tabelas (`Clientes`, `Pizzas`, `Telefones`, `Pedidos`, `Itens_Pedido`), chaves estrangeiras e carga inicial de registros.
- `queries.sql`: consultas de verificação e agregação (`COUNT`, `SUM`, `JOIN`, `DESCRIBE`).
- `index.sql`: testes de busca por nome e criação de índice (`CREATE INDEX`) na tabela de clientes, com observações de desempenho.
- `function.sql`: criação e evolução da função `moeda()` para formatação de valores monetários.
- `procedures.sql`: registro de pedidos, criação do procedimento `atulizaValorPedido`, procedimento `pedidoDeUmItem` e gatilho `trg_atualiza_valor_pedido`.
- `views.sql`: consulta de pedidos com clientes e criação da view `vw_pedidos1`.

## Como executar

1. Inicie o serviço do **MariaDB** (por exemplo, pelo XAMPP) e abra o terminal/shell.
2. Acesse o servidor:
   ```bash
   mysql -u root
   ```
3. Execute o script base para criar e popular o banco e, em seguida, rode os demais scripts conforme o tópico estudado:
   ```sql
   SOURCE script.sql;
   ```