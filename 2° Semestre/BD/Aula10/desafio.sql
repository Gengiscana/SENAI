DELIMITER //

CREATE PROCEDURE pedidoDeUmItem(IN cli_id INT, IN piz_id INT, IN qtd INT)
BEGIN
    DECLARE v_pedido_id INT;

    INSERT INTO pedidos (pedido_id, cliente_id, data, hora, valor) 
    VALUES (default, cli_id, CURDATE(), CURTIME(), NULL);

    SET v_pedido_id = LAST_INSERT_ID();

    INSERT INTO itens_pedido (pedido_id, pizza_id, quantidade, valor)
    VALUES (
        v_pedido_id, 
        piz_id, 
        qtd, 
        (SELECT valor FROM pizzas WHERE pizza_id = piz_id)
    );

    UPDATE pedidos
    SET valor = (SELECT SUM(valor * quantidade) FROM itens_pedido WHERE pedido_id = v_pedido_id)
    WHERE pedido_id = v_pedido_id;

END//

DELIMITER ;

-- Primeiro caso

    CALL pedidoDeUmItem(
        (SELECT cliente_id FROM clientes WHERE nome LIKE 'Thamires de Campos Luz'),
        (SELECT pizza_id FROM pizzas WHERE nome = 'Vienense'),
        1
    );

-- Segundo caso

CALL pedidoDeUmItem(
    (SELECT cliente_id FROM clientes WHERE nome LIKE 'Everton Jose de Souza'),
    (SELECT pizza_id FROM pizzas WHERE nome = 'Toscana'),
    2
);

-- Terceiro caso

CALL pedidoDeUmItem(
    (SELECT cliente_id FROM clientes WHERE nome LIKE 'Silvia Roberta de Jesus Garcia'),
    (SELECT pizza_id FROM pizzas WHERE nome = 'Canadense'),
    1
);

CALL pedidoDeUmItem(
    (SELECT cliente_id FROM clientes WHERE nome LIKE 'Silvia Roberta de Jesus Garcia'),
    (SELECT pizza_id FROM pizzas WHERE nome = 'Cubana'),
    2
);


-- Usa esse comando pra verifica

SELECT * FROM pedidos ORDER BY pedido_id DESC LIMIT 5;
SELECT * FROM itens_pedido ORDER BY pedido_id DESC;