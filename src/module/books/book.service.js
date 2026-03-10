import { Book } from "../../database/model/book.model.js";

export const addBook = async (req, res) => {
  const { title, author, publishedYear, availableCopies } = req.body;

  if (!title || !author || !publishedYear || availableCopies == null)
    return res.json({
      message:
        "Please provide title, author, publishedYear, and availableCopies",
    });
  const addedBook = await Book.create({
    title,
    author,
    publishedYear,
    availableCopies,
  });

  return res.json({ message: "Book Added Successfully", addedBook });
};

export const getBooks = async (req, res) => {
  const { title, publishedYear } = req.query;
  let sort = {};
  let books;
  if (title) sort.title = title;
  if (publishedYear) sort.publishedYear = publishedYear;

  books = await Book.find({ isDeleted: false }).sort(sort);

  return res.json({ message: "books found", books });
};

export const updateBook = async (req, res) => {
  const { id } = req.params;
  const { title, author, publishedYear, availableCopies } = req.body;

  const updatedBook = await Book.findByIdAndUpdate(
    id,
    {
      title,
      author,
      publishedYear,
      availableCopies,
    },
    { new: true, runValidators: true },
  );

  res.json({ message: "book updated successfully", updatedBook });
};

export const deleteBook = async (req, res) => {
  let { id } = req.params;

  const deletedBook = await Book.findByIdAndDelete(id);
  if (!deletedBook) return res.json({ message: "this book is not exist" });

  return res.json({ message: "book deleted successfully", deletedBook });
};

export const searchBooks = async (req, res) => {
  let { author, title, page, limit } = req.query;
  let search = {};
  if (author) search.author = { $regex: author, $options: "i" };
  if (author) search.title = { $regex: title, $options: "i" };

  const skip = (+page - 1) * +limit;

  const booksFound = await Book.find(search).skip(skip).limit(+limit);

  res.json({ message: "books found", page, limit, booksFound });
};
