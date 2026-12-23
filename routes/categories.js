import { Router } from "express";
import { body, validationResult, matchedData } from "express-validator";
import pool from "../db/pool.js";

const categoryValidatorArray = [
  body("category").notEmpty().withMessage("Category is required"),
  body("description")
    .optional({ falsy: true })
    .isLength({ min: 10, max: 200 })
    .withMessage("10 to 200 characters are expected in the description"),
];

const router = Router();

router.get("/", async (req, res) => {
  const data = (await pool.query("SELECT * FROM categories")).rows;
  res.render("categories", { data });
});

router.get("/:categoryId", async (req, res) => {
  const data = (
    await pool.query(
      "SELECT category, description, date FROM categories WHERE category_id=$1",
      [req.params.categoryId],
    )
  ).rows[0];
  res.render("category", { data });
});
router.get("/create", (req, res) => {
  res.render("createCategory");
});
router.post("/create", categoryValidatorArray, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.render("createCategory", { errors: errors.array() });
    return;
  }
  const data = matchedData(req);
  await pool.query(
    "INSERT INTO category (category, description) VALUES ($1, $2)",
    [data.category, data.description],
  );
  res.redirect("/categories");
});
router.get("/update/:categoryId", async (req, res) => {
  const data = (
    await pool.query("SELECT * FROM categories where category_id=$1", [
      req.params.categoryId,
    ])
  ).rows[0];
  res.render("updateCategory", { data });
});

router.post("/update/:categoryId", categoryValidatorArray, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const data = (
      await pool.query("SELECT * FROM categories where category_id=$1", [
        req.params.categoryId,
      ])
    ).rows[0];
    res.render("updateCategory", { data, errors: errors.array() });
    return;
  }
  const data = matchedData(req);
  await pool.query(
    "UPDATE categories SET category=$1, description=$2 WHERE category_id=$3",
    [data.category, data.description, req.params.categoryId],
  );
  res.redirect("/categories");
});

export default router;
