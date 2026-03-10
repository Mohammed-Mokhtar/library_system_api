import mongoose, { Schema } from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    bookId: {
      type: Schema.Types.ObjectId,
      ref: "books",
      required: true,
    },
    borrowDate: {
      type: Date,
      required: true,
      default: new Date(),
    },
    returnDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["borrowed", "returned"],
      required: true,
    },
  },
  { timestamps: true },
);

export const Transaction = mongoose.model("transactions", transactionSchema);
