import { Book } from "../../database/model/book.model.js";
import { Transaction } from "../../database/model/transaction.model.js";
import mongoose from "mongoose";

export const borrowBook = async (req, res) => {
  const { bookId } = req.body;
  if (!bookId)
    return res.json({ message: "you have to include bookId to borrow it" });

  const user = req.user;

  const book = await Book.findById(bookId);
  if (!book || book.isDeleted)
    return res.json({
      message: "there is no available copies for this book check again soon",
    });

  const transactionAdded = await Transaction.create({
    userId: user._id,
    bookId: book._id,
    status: "borrowed",
  });

  book.availableCopies -= 1;
  if (book.availableCopies == 0) book.isDeleted = true;

  await book.save();

  return res.json({ message: "book borrowed successfully", transactionAdded });
};

export const returnBook = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.json({ message: "Invalid transaction id format" });
  }

  const transaction = await Transaction.findById(id);
  if (!transaction)
    return res.json({ message: "this transaction is not existed" });

  const user = req.user;

  console.log(user._id);
  console.log(transaction.userId);

  if (user.role != "admin") {
    if (!transaction.userId.equals(user._id)) {
      return res.json({ message: "you can't return a book you didn't borrow" });
    }
  }

  if (transaction.status == "returned")
    return res.json({
      message: "you can't return a book you already returned it",
    });

  const book = await Book.findById(transaction.bookId);
  book.availableCopies += 1;
  book.isDeleted = false;

  transaction.status = "returned";
  transaction.returnDate = new Date();

  await transaction.save();
  await book.save();

  return res.json({ message: "book returned successfully" });
};

export const getUserTransactions = async (req, res) => {
  const user = req.user;

  const allTransactions = await Transaction.find({ userId: user._id }).populate(
    "bookId",
  );

  if (!allTransactions)
    return res.json({ message: "you don't have any transactions for " });

  return res.json({ message: "transactions found", allTransactions });
};

export const getAllTransactions = async (req, res) => {
  const { status, sortByBorrowData } = req.query;

  const filter = status ? { status } : {};
  const sortOrder = sortByBorrowData === "desc" ? -1 : 1;

  const transactions = await Transaction.find(filter)
    .sort({
      borrowDate: sortOrder,
    })
    .populate("userId bookId");

  return res.json({ message: "transactions found", transactions });
};
