import express from "express";
import { databaseConnection } from "./database/connection.js";
import userRouter from "./module/users/user.controller.js";
import bookRouter from "./module/books/book.controller.js";
import transactionRouter from "./module/transactions/transaction.controller.js";

export const bootstrap = async () => {
  const app = express();

  app.use(express.json());
  databaseConnection();

  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/books", bookRouter);
  app.use("/api/v1/transactions", transactionRouter);

  app.listen(3000, () => {
    console.log("listening on port 3000");
  });
};
