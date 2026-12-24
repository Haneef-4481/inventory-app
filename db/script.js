import { Client } from "pg";

const query = `
CREATE TABLE IF NOT EXISTS categories (
category_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
category VARCHAR(30) NOT NULL,
description VARCHAR(50),
date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products(
product_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
name VARCHAR(30) NOT NULL,
description VARCHAR(30),
product_code VARCHAR(32) NOT NULL UNIQUE,
price INTEGER CHECK (price >= 0) NOT NULL,
quantity INTEGER CHECK (quantity >= 0) NOT NULL,
category_id INTEGER REFERENCES categories(category_id),
date TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO categories (category, description)
VALUES
('Electronics', 'Electronic devices and accessories'),
('Clothing', 'Clothing and apparel'),
('Furniture', 'Home and office furniture'),
('Stationery', 'Office and school supplies'),
('Groceries', 'Food and household essentials');

WITH prods (name, description, product_code, price, quantity, category_name) AS (
VALUES ('Wireless Mouse', 'Bluetooth mouse', 'ELEC001', 799, 25, 'Electronics'),
    ('Mechanical Keyboard', 'RGB gaming keyboard', 'ELEC002', 2499, 12, 'Electronics'),
    ('USB Cable', 'Type C charging cable', 'ELEC003', 299, 40, 'Electronics'),
    ('Power Bank', '10000mAh power bank', 'ELEC004', 1499, 15, 'Electronics'),
    ('Bluetooth Speaker', 'Portable speaker', 'ELEC005', 1999, 10, 'Electronics'),
    ('Laptop Stand', 'Adjustable laptop stand', 'ELEC006', 999, 18, 'Electronics'),

    ('Cotton T-Shirt', 'Casual cotton shirt', 'CLO001', 499, 30, 'Clothing'),
    ('Denim Jeans', 'Blue denim jeans', 'CLO002', 1299, 20, 'Clothing'),
    ('Hoodie', 'Cotton winter hoodie', 'CLO003', 1499, 15, 'Clothing'),
    ('Formal Shirt', 'Office formal shirt', 'CLO004', 899, 22, 'Clothing'),
    ('Sports Shoes', 'Running shoes', 'CLO005', 1999, 10, 'Clothing'),
    ('Baseball Cap', 'Adjustable cotton cap', 'CLO006', 399, 25, 'Clothing'),

    ('Office Chair', 'Ergonomic office chair', 'FUR001', 5999, 8, 'Furniture'),
    ('Study Table', 'Wooden study table', 'FUR002', 4499, 6, 'Furniture'),
    ('Bookshelf', 'Wooden bookshelf', 'FUR003', 2999, 9, 'Furniture'),
    ('Computer Desk', 'Compact computer desk', 'FUR004', 3999, 7, 'Furniture'),
    ('Dining Chair', 'Wooden dining chair', 'FUR005', 1499, 12, 'Furniture'),
    ('Storage Cabinet', 'Multipurpose cabinet', 'FUR006', 3499, 5, 'Furniture'),

    ('Notebook', '200 page notebook', 'STA001', 99, 100, 'Stationery'),
    ('Ball Pen', 'Blue ink ball pen', 'STA002', 20, 200, 'Stationery'),
    ('Pencil Set', 'Pack of pencils', 'STA003', 50, 80, 'Stationery'),
    ('Eraser', 'Rubber eraser', 'STA004', 10, 150, 'Stationery'),
    ('Marker Set', 'Colour marker set', 'STA005', 199, 45, 'Stationery'),
    ('Stapler', 'Desktop stapler', 'STA006', 149, 35, 'Stationery'),

    ('Rice Bag', '5kg rice bag', 'GRO001', 350, 40, 'Groceries'),
    ('Wheat Flour', '5kg wheat flour', 'GRO002', 250, 30, 'Groceries'),
    ('Cooking Oil', '1 litre cooking oil', 'GRO003', 150, 50, 'Groceries'),
    ('Sugar Pack', '1kg sugar pack', 'GRO004', 50, 60, 'Groceries'),
    ('Tea Powder', '250g tea powder', 'GRO005', 120, 35, 'Groceries'),
    ('Salt Pack', '1kg salt pack', 'GRO006', 25, 70, 'Groceries')) 
INSERT INTO products( name, description, product_code, price,
    quantity, category_id)
SELECT p.name,
p.description,
p.product_code,
p.price,
p.quantity,
(SELECT category_id from categories WHERE categories.category=p.category_name)
FROM prods AS p;
`;

async function main() {
  const client = new Client({
    connectionString: process.env.connectionString,
  });
  await client.connect();
  await client.query(query);
  await client.end();
}

main();
