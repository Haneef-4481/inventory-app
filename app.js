import express from "express";
import pool from "./db/pool.js";
import productRouter from "./routes/products.js";
import categoryRouter from "./routes/categories.js";

const app = express();
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static("./assets"));

app.use("/products", productRouter);
app.use("/categories", categoryRouter);
app.get("/", async (req, res) => {
  const { rows } = await pool.query("SELECT category_id, name FROM categories");
  res.render("home");
});

app.listen(3000);
