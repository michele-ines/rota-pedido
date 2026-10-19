CREATE TABLE delivery_orders (
    id UUID PRIMARY KEY,
    customer VARCHAR(100) NOT NULL,
    delivery_address VARCHAR(500) NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('RECEBIDO', 'EM_PREPARO', 'SAIU_PARA_ENTREGA', 'ENTREGUE', 'CANCELADO')),
    created_at TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0
);
CREATE TABLE order_items (
    order_id UUID NOT NULL REFERENCES delivery_orders(id) ON DELETE CASCADE,
    item_index INTEGER NOT NULL,
    description VARCHAR(150) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    PRIMARY KEY (order_id, item_index)
);
CREATE INDEX idx_orders_created_at ON delivery_orders(created_at);
