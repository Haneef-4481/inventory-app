import { Router } from "express";
import { body, validationResult, matchedData } from "express-validator";
import pool from "../db/pool.js";
import {resourceNotFoundError, invalidOpError, serverError, badRequestError} from "../errors.js";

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

router.get("/create", (req, res) => {
  res.render("createCategory");
});

router.post("/create", categoryValidatorArray, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.render("createCategory", { errors: errors.array() });
    return;
  }
  try {
  const data = matchedData(req);
  await pool.query(
    "INSERT INTO categories (category, description) VALUES ($1, $2)",
    [data.category, data.description],
  );
  res.redirect("/categories");
} catch (error) {
  switch (error.code){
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

router.get("/update/:categoryId", async (req, res) => {
  const data = (
    await pool.query("SELECT * FROM categories where category_id=$1", [
      req.params.categoryId,
    ])
  ).rows;
  if (!data.length){
    throw new resourceNotFoundError("Category not found");
  }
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
  try {
  const data = matchedData(req);
  await pool.query(
    "UPDATE categories SET category=$1, description=$2 WHERE category_id=$3",
    [data.category, data.description, req.params.categoryId],
  );
  res.redirect("/categories");
} catch (error){
  switch (error.code){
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

router.get("/:categoryId", async (req, res) => {
  const data = (
    await pool.query(
      "SELECT category, description, date FROM categories WHERE category_id=$1",
      [req.params.categoryId],
    )
  ).rows;
  if (!data.length){
    throw new resourceNotFoundError("Invalid category requested");
  }
  res.render("category", { data: data[0] });
});

router.use(async (err, req, res, next) => {
  if (err.statusCode === 404){
      res.status(404).render("resourceNotFound", {message: err.getMessage()});
      return;
    }
  if (req.path.startsWith("/create")){
    res.render("createCategory", {errors: [{msg: err.getMessage()}]});
  } else if (req.path.startsWith("/update")){
    const data = (
    await pool.query("SELECT * FROM categories where category_id=$1", [
      req.path.split("/")[2],
    ])
  ).rows[0];
    res.status(err.statusCode).render("updateCategory", {data, errors: [{msg: err.getMessage()
    }]});
  }
});

export default router;
