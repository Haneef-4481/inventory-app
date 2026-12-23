import { Router } from "express";
import { body, validationResult, matchedData } from "express-validator";
import pool from "../db/pool.js";

const productRoute = new Router();

const productValidatorArray = [
  body("name").notEmpty().withMessage("Name is required"),
  body("description")
    .optional({ falsy: true })
    .isLength({ min: 10 })
    .withMessage("A minimum length of 10 is must"),
  body("productCode")
    .isLength({ min: 3, max: 10 })
    .withMessage("Product code must be 3-10 characters")
    .matches(/^[A-Z]{3}\d{3}$/)
    .withMessage("Invalid product code format"),
  body("price")
    .isInt({ min: 1 })
    .withMessage("Price is expected to be a positive integer"),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity is expected to be a positive integer"),
  body("categoryId")
    .isInt({ min: 1 })
    .withMessage("Kindly use UI for input :) "),
];

productRoute.get("/", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM products AS p INNER JOIN categories AS c ON p.category_id = c.category_id",
  );
  const products = {};
  for (const row of rows) {
    if (row.category in products) {
      products[row.category].push(row);
    } else {
      products[row.category] = [row];
    }
  }
  res.render("products", { products });
});

productRoute.get("/create", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT category_id, category FROM categories",
  );
  res.render("createProduct", { categories: rows });
});

productRoute.post("/create", productValidatorArray, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.render("createProduct", { categories: rows, errors: errors.array() });
    return;
  }
  const data = matchedData(req);
  await pool.query(
    "INSERT INTO products (name, description, product_code, price, quantity, category_id) VALUES ($1, $2, $3, $4, $5, $6)",
    [
      data.name,
      data.description,
      data.productCode,
      data.price,
      data.quantity,
      data.categoryId,
    ],
  );
  res.redirect("/products");
});

productRoute.get("/update/:pid", async (req, res) => {
  const data = await pool.query(
    "SELECT product_id, name, description, product_code, price, quantity, category_id FROM products WHERE product_id = $1",
    [req.params.pid],
  );
  const categories = await pool.query(
    "SELECT category_id, category FROM categories",
  );
  res.render("updateProduct", {
    data: data.rows[0],
    categories: categories.rows,
  });
});

productRoute.post("/update/:pid", productValidatorArray, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const data = await getProductObject(req.params.pid);
    res.render("updateProduct", { errors: errors.array(), ...data });
    return;
  }
  const data = matchedData(req);
  await pool.query(
    "UPDATE products SET name=$1, description=$2, product_code=$3, price=$4, quantity=$5, category_id=$6, last_updated=CURRENT_TIMESTAMP WHERE product_id=$7",
    [
      data.name,
      data.description,
      data.productCode,
      data.price,
      data.quantity,
      data.categoryId,
      req.params.pid,
    ],
  );
  res.redirect("/products");
});

productRoute.get("/:pid", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM products WHERE product_id=$1",
    [req.params.pid],
  );
  res.render("product", { product: rows[0] });
});

async function getProductObject(id) {
  const data = await pool.query(
    "SELECT product_id, name, description, product_code, price, quantity, category_id FROM products WHERE product_id = $1",
    [id],
  );
  const categories = await pool.query(
    "SELECT category_id, category FROM categories",
  );
  return {
    data: data.rows[0],
    categories: categories.rows,
  };
}

export default productRoute;
