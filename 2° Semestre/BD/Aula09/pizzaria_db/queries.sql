USE Pizzaria;

-- A
SHOW TABLES;
-- B
SELECT COUNT(*) AS 'total de clientes' FROM clientes;
-- C
SELECT COUNT(*) AS 'total de pizzas' FROM Pizzas;
-- D
SELECT SUM(quantidade) AS 'total pizzas pedido 3' FROM Itens_Pedido WHERE pedido_id = 3;
-- E
DESCRIBE pedidos;
DESCRIBE clientes;
SELECT * FROM pedidos WHERE pedido_id = 3;
SELECT * FROM clientes WHERE cliente_id = 2;
-- F
SELECT p.nome AS nome_pizza, ip.quantidade FROM Itens_Pedido ip JOIN Pizzas p ON ip.pizza_id = p.pizza_id WHERE ip.pedido_id = 3;

-- DML: Cadastro do cliente Gaspar Oliveira e telefone
INSERT INTO Clientes (nome, logradouro, numero, complemento, bairro, referencia)
VALUES ('Gaspar Oliveira', 'Rua Alcides Postali', 21, NULL, 'São Dimas', 'Ao lado da igreja');

SET @id_gaspar = LAST_INSERT_ID();

INSERT INTO Telefones (cliente_id, telefone)
VALUES (@id_gaspar, '19 99898-1141');

-- DML: Primeiro pedido do Gaspar (1 Margherita e 2 Napolitana)
INSERT INTO Pedidos (cliente_id, data, hora, valor)
VALUES (@id_gaspar, CURDATE(), CURTIME(), NULL);

SET @pedido1_gaspar = LAST_INSERT_ID();

INSERT INTO Itens_Pedido (pedido_id, pizza_id, quantidade, valor)
VALUES
(@pedido1_gaspar, (SELECT pizza_id FROM Pizzas WHERE nome = 'Margherita'), 1, (SELECT valor FROM Pizzas WHERE nome = 'Margherita')),
(@pedido1_gaspar, (SELECT pizza_id FROM Pizzas WHERE nome = 'Napolitana'), 2, (SELECT valor FROM Pizzas WHERE nome = 'Napolitana'));

UPDATE Pedidos
SET valor = (SELECT SUM(quantidade * valor) FROM Itens_Pedido WHERE pedido_id = @pedido1_gaspar)
WHERE pedido_id = @pedido1_gaspar;

-- DML: Cadastro da nova pizza no cardápio
INSERT INTO Pizzas (nome, descricao, valor)
VALUES ('A moda do chef', 'Molho de tomate, palmito macio em rodelas, coberto com catupiry, frango desfiado, ovos, carne seca, oregano e azeitonas', 41.90);

-- DML: Segundo pedido do Gaspar (2 A moda do chef)
INSERT INTO Pedidos (cliente_id, data, hora, valor)
VALUES (@id_gaspar, CURDATE(), CURTIME(), NULL);

SET @pedido2_gaspar = LAST_INSERT_ID();

INSERT INTO Itens_Pedido (pedido_id, pizza_id, quantidade, valor)
VALUES
(@pedido2_gaspar, (SELECT pizza_id FROM Pizzas WHERE nome = 'A moda do chef'), 2, (SELECT valor FROM Pizzas WHERE nome = 'A moda do chef'));

UPDATE Pedidos
SET valor = (SELECT SUM(quantidade * valor) FROM Itens_Pedido WHERE pedido_id = @pedido2_gaspar)
WHERE pedido_id = @pedido2_gaspar;

-- DML: Alteração do segundo pedido para 3 A moda do chef + 1 Margherita
UPDATE Itens_Pedido
SET quantidade = 3
WHERE pedido_id = @pedido2_gaspar
  AND pizza_id = (SELECT pizza_id FROM Pizzas WHERE nome = 'A moda do chef');

INSERT INTO Itens_Pedido (pedido_id, pizza_id, quantidade, valor)
VALUES
(@pedido2_gaspar, (SELECT pizza_id FROM Pizzas WHERE nome = 'Margherita'), 1, (SELECT valor FROM Pizzas WHERE nome = 'Margherita'));

UPDATE Pedidos
SET valor = (SELECT SUM(quantidade * valor) FROM Itens_Pedido WHERE pedido_id = @pedido2_gaspar)
WHERE pedido_id = @pedido2_gaspar;