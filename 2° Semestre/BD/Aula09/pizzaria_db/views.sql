USE Pizzaria;

SELECT * FROM pedidos;
SELECT p.*, c.nome FROM pedidos p INNER JOIN clientes c
ON p.cliente_id = c.cliente_id;

DROP VIEW IF EXISTS vw_pedidos1;
CREATE VIEW vw_pedidos1 AS
SELECT p.*, c.nome FROM pedidos p INNER JOIN clientes c
ON p.cliente_id = c.cliente_id;

SELECT * FROM vw_pedidos1;

DROP VIEW IF EXISTS vw_pedidos_itens;
CREATE VIEW vw_pedidos_itens AS
SELECT
    p.pedido_id,
    p.data,
    p.hora,
    c.nome AS cliente,
    pz.nome AS pizza,
    ip.quantidade,
    ip.valor AS preco_unitario,
    (ip.quantidade * ip.valor) AS subtotal
FROM Pedidos p
INNER JOIN Clientes c ON p.cliente_id = c.cliente_id
INNER JOIN Itens_Pedido ip ON p.pedido_id = ip.pedido_id
INNER JOIN Pizzas pz ON ip.pizza_id = pz.pizza_id;

DROP VIEW IF EXISTS vw_pedidos_agrupados;
CREATE VIEW vw_pedidos_agrupados AS
SELECT
    p.pedido_id,
    p.data,
    p.hora,
    c.nome AS cliente,
    SUM(ip.quantidade) AS qtd_pizzas,
    SUM(ip.quantidade * ip.valor) AS valor_total
FROM Pedidos p
INNER JOIN Clientes c ON p.cliente_id = c.cliente_id
INNER JOIN Itens_Pedido ip ON p.pedido_id = ip.pedido_id
GROUP BY p.pedido_id, p.data, p.hora, c.nome;

SELECT * FROM vw_pedidos_itens;
SELECT * FROM vw_pedidos_agrupados;