import { Router } from "express";
import { checkAuth, checkRole } from "../../middleware/auth.js";
import {
  addBook,
  getBooks,
  updateBook,
  deleteBook,
  searchBooks,
} from "./book.service.js";

const router = Router();

router.post("/", checkAuth, checkRole("admin"), addBook);
router.get("/", checkAuth, getBooks);
router.put("/:id", checkAuth, checkRole("admin"), updateBook);
router.delete("/:id", checkAuth, checkRole("admin"), deleteBook);
router.get("/search", checkAuth, searchBooks);

export default router;
