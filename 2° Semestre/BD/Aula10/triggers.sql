USE Pizzaria;

DROP TRIGGER IF EXISTS trg_atualiza_valor_pedido_insert;

DELIMITER //

CREATE TRIGGER trg_atualiza_valor_pedido_insert
AFTER INSERT ON Itens_Pedido
FOR EACH ROW
BEGIN
    UPDATE Pedidos
    SET valor = (
        SELECT SUM(quantidade * valor)
        FROM Itens_Pedido
        WHERE pedido_id = NEW.pedido_id
    )
    WHERE pedido_id = NEW.pedido_id;
END//

DELIMITER ;

INSERT INTO Pedidos (cliente_id, data, hora, valor)
VALUES ((SELECT Cliente_id FROM Clientes WHERE nome = 'Claudiane Mendes Trigueiro Silva'), CURDATE(), CURTIME(), NULL);

SET @ped_claudiane = LAST_INSERT_ID();

INSERT INTO Itens_Pedido (pedido_id, pizza_id, quantidade, valor)
VALUES
(@ped_claudiane, (SELECT pizza_id FROM Pizzas WHERE nome = 'Aliche'), 2, (SELECT valor FROM Pizzas WHERE nome = 'Aliche')),
(@ped_claudiane, (SELECT pizza_id FROM Pizzas WHERE nome = 'Firense'), 1, (SELECT valor FROM Pizzas WHERE nome = 'Firense'));

INSERT INTO Pedidos (cliente_id, data, hora, valor)
VALUES ((SELECT Cliente_id FROM Clientes WHERE nome = 'Diogo Matos da Silva'), CURDATE(), CURTIME(), NULL);

SET @ped_diogo = LAST_INSERT_ID();

INSERT INTO Itens_Pedido (pedido_id, pizza_id, quantidade, valor)
VALUES
(@ped_diogo, (SELECT pizza_id FROM Pizzas WHERE nome = 'Toscana'), 2, (SELECT valor FROM Pizzas WHERE nome = 'Toscana')),
(@ped_diogo, (SELECT pizza_id FROM Pizzas WHERE nome = 'Grega'), 1, (SELECT valor FROM Pizzas WHERE nome = 'Grega'));

INSERT INTO Pedidos (cliente_id, data, hora, valor)
VALUES ((SELECT Cliente_id FROM Clientes WHERE nome = 'Eder Almeida Batista de Oliveira'), CURDATE(), CURTIME(), NULL);

SET @ped_eder = LAST_INSERT_ID();

INSERT INTO Itens_Pedido (pedido_id, pizza_id, quantidade, valor)
VALUES
(@ped_eder, (SELECT pizza_id FROM Pizzas WHERE nome = 'Canadense'), 1, (SELECT valor FROM Pizzas WHERE nome = 'Canadense')),
(@ped_eder, (SELECT pizza_id FROM Pizzas WHERE nome = 'Margherita'), 2, (SELECT valor FROM Pizzas WHERE nome = 'Margherita'));

SELECT p.pedido_id, c.nome AS cliente, p.data, p.hora, p.valor
FROM Pedidos p
JOIN Clientes c ON c.Cliente_id = p.cliente_id
WHERE p.pedido_id IN (@ped_claudiane, @ped_diogo, @ped_eder);

SELECT ip.pedido_id, pz.nome AS pizza, ip.quantidade, ip.valor AS valor_unitario, (ip.quantidade * ip.valor) AS subtotal
FROM Itens_Pedido ip
JOIN Pizzas pz ON pz.pizza_id = ip.pizza_id
WHERE ip.pedido_id IN (@ped_claudiane, @ped_diogo, @ped_eder);