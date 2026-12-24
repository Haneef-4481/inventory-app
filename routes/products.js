import { Router } from "express";
import { body, validationResult, matchedData } from "express-validator";
import pool from "../db/pool.js";
import {resourceNotFoundError, invalidOpError, serverError, badRequestError} from "../errors.js";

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
    const categories = (await pool.query(
    "SELECT category_id, category FROM categories",
  )).rows;
    res.render("createProduct", { categories, errors: errors.array() });
    return;
  }
  try {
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
  res.redirect("/products"); }
  catch (error) {
    switch (error.code){
      case "23505":
        throw new invalidOpError("product code already used");
      case "23503":
        throw new badRequestError("Invalid category id included");
      case "23514":
      case "23502":
      case "22P02":
      case "22003":
        throw new badRequestError("Invalid data");
      default:
        throw new serverError("Please try again later");

    }
  }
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
  try {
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
  res.redirect("/products"); }
  catch (error){
    switch (error.code) {
      case "23505":
        throw new invalidOpError("Product code already used");
      case "23503":
        throw new badRequestError("Invalid category id included");
      case "23514":
      case "23502":
      case "22P02":
      case "22003":
        throw new badRequestError("Invalid data");
      default:
        throw new serverError("Please try again");
    }
  }
});

productRoute.get("/:pid", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM products WHERE product_id=$1",
    [req.params.pid],
  );
  if (rows.length){
  res.render("product", { product: rows[0] });
  } else {
    throw new resourceNotFoundError("No such product in the inventory");
  }
});

productRoute.use(async (err, req, res, next) => {
  if (err.statusCode === 404){
    res.render("resourceNotFound", {message: err.getMessage()});
  }
  if (req.path.startsWith("/create")){
    const categories = (await pool.query(
      "SELECT category_id, category FROM categories",
    )).rows;
    res.status(err.statusCode).render("createProduct", { categories, errors:[ {msg: err.getMessage()}]});
    return;
  }
  else if (req.path.startsWith("/update")){
  const pid = req.path.split("/")[2];
  const data = await getProductObject(pid);
  res.status(err.statusCode).render("updateProduct", { errors: [{msg: err.getMessage()}], ...data });
}});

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
