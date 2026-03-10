import { Router } from "express";
import { checkAuth, checkRole } from "../../middleware/auth.js";
import {
  borrowBook,
  returnBook,
  getUserTransactions,
  getAllTransactions,
} from "./transaction.service.js";

const router = Router();

router.post("/borrow", checkAuth, borrowBook);
router.post("/return/:id", checkAuth, returnBook);
router.get("/user", checkAuth, getUserTransactions);
router.get("/all", checkAuth, checkRole("admin"), getAllTransactions);

export default router;
