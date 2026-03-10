# Library Management System (MongoDB)

A backend API for users, books, and borrowing transactions using Node.js, Express, MongoDB, Mongoose, JWT, Bcrypt, and express-rate-limit.

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- jsonwebtoken
- bcrypt
- express-rate-limit

## Project Structure

```text
src/
  app.controller.js
  main.js
  database/
    connection.js
    model/
      user.model.js
      book.model.js
      transaction.model.js
  middleware/
    auth.js
  module/
    users/
      user.controller.js
      user.service.js
    books/
      book.controller.js
      book.service.js
    transactions/
      transaction.controller.js
      transaction.service.js
```

## Setup

1. Make sure MongoDB is running locally on port `27017`.
2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm start
```

Server URL: `http://localhost:3000`

## Database Connection

Current connection string in `src/database/connection.js`:

- `mongodb://localhost:27017/library-nti`

## Authentication Format (Current Code)

This project currently uses a custom header in `src/middleware/auth.js`.

- Header key: `token`
- Header value: `<key> <jwt>`

Example:

```http
token: bearer <JWT_TOKEN>
```

## Base Routes

- `/api/v1/users`
- `/api/v1/books`
- `/api/v1/transactions`

---

## Users APIs

### 1. Register User

- Method/Route: `POST /api/v1/users/register`
- Auth: Public
- Body:

```json
{
  "email": "user@mail.com",
  "password": "123456",
  "name": "User Name",
  "role": "member"
}
```

- Logic:
1. Validates required fields (`email`, `password`, `name`, `role`).
2. Checks if a user already exists by email.
3. Hashes password with bcrypt.
4. Creates user document.
5. Removes password from returned object.
6. Returns success message with created user data.

### 2. Login User

- Method/Route: `POST /api/v1/users/login`
- Auth: Public
- Extra: Rate limited (2 requests per 15 minutes per IP).
- Body:

```json
{
  "email": "user@mail.com",
  "password": "123456"
}
```

- Logic:
1. Validates `email` and `password`.
2. Finds user by email and explicitly includes password.
3. Compares plain password with hashed one using bcrypt.
4. Generates JWT using `generateToken`.
5. Returns token.

### 3. Get Profile

- Method/Route: `GET /api/v1/users/profile`
- Auth: `checkAuth`

- Logic:
1. `checkAuth` verifies token and loads user into `req.user`.
2. Returns `req.user` as profile.

### 4. Delete User

- Method/Route: `DELETE /api/v1/users/:id`
- Auth: `checkAuth`
- Role: `admin` only (`checkRole("admin")`)

- Logic:
1. Reads `id` from params.
2. Deletes user with `findByIdAndDelete`.
3. If not found, returns "User not found".
4. Otherwise returns deleted user.

---

## Books APIs

### 1. Add Book

- Method/Route: `POST /api/v1/books/`
- Auth: `checkAuth`
- Role: `admin` only
- Body:

```json
{
  "title": "Book Name",
  "author": "Author",
  "publishedYear": 2020,
  "availableCopies": 5
}
```

- Logic:
1. Validates required fields.
2. Creates book document.
3. Returns created book.

### 2. Get All Books

- Method/Route: `GET /api/v1/books/`
- Auth: `checkAuth`
- Query params (optional):
- `title` (sort direction)
- `publishedYear` (sort direction)

- Logic:
1. Builds dynamic sort object from query params.
2. Fetches non-deleted books only (`isDeleted: false`).
3. Applies sorting and returns results.

### 3. Update Book

- Method/Route: `PUT /api/v1/books/:id`
- Auth: `checkAuth`
- Role: `admin` only

- Logic:
1. Reads `id` from params.
2. Updates fields (`title`, `author`, `publishedYear`, `availableCopies`).
3. Uses `{ new: true, runValidators: true }`.
4. Returns updated document.

### 4. Delete Book

- Method/Route: `DELETE /api/v1/books/:id`
- Auth: `checkAuth`
- Role: `admin` only

- Logic:
1. Reads `id` from params.
2. Deletes by id.
3. Returns not-found message if missing.
4. Returns deleted book if success.

### 5. Search Books

- Method/Route: `GET /api/v1/books/search`
- Auth: `checkAuth`
- Query params:
- `author`
- `title`
- `page`
- `limit`

- Logic:
1. Builds regex search object for partial matching.
2. Calculates pagination skip: `(page - 1) * limit`.
3. Executes paginated query.
4. Returns books with `page` and `limit`.

---

## Transactions APIs

### 1. Borrow Book

- Method/Route: `POST /api/v1/transactions/borrow`
- Auth: `checkAuth`
- Body:

```json
{
  "bookId": "<book_object_id>"
}
```

- Logic:
1. Validates `bookId` exists in body.
2. Gets authenticated user from `req.user`.
3. Finds book by id and checks availability (`!isDeleted`).
4. Creates transaction with:
- `userId`
- `bookId`
- `status: "borrowed"`
5. Decreases `availableCopies` by 1.
6. Marks `isDeleted = true` when copies reach 0.
7. Saves book and returns transaction.

### 2. Return Book

- Method/Route: `POST /api/v1/transactions/return/:id`
- Auth: `checkAuth`

- Logic:
1. Validates transaction id format using `mongoose.Types.ObjectId.isValid`.
2. Finds transaction by id.
3. Checks authorization:
- Admin can return any transaction.
- Member can return only their own transaction (`ObjectId.equals`).
4. Prevents double return when status is already `returned`.
5. Finds related book and increments `availableCopies`.
6. Sets `book.isDeleted = false`.
7. Updates transaction:
- `status = "returned"`
- `returnDate = new Date()`
8. Saves transaction and book.

### 3. Get User Transactions

- Method/Route: `GET /api/v1/transactions/user`
- Auth: `checkAuth`

- Logic:
1. Reads authenticated user from `req.user`.
2. Finds all transactions by `userId`.
3. Populates `bookId` details.
4. Returns all matched transactions.

### 4. Get All Transactions (Admin)

- Method/Route: `GET /api/v1/transactions/all`
- Auth: `checkAuth`
- Role: `admin` only
- Query params (optional):
- `status`: `borrowed` or `returned`
- `sortByBorrowData`: `asc` or `desc`

- Logic:
1. Builds filter by status if provided.
2. Builds borrowDate sort order (`desc` => -1, otherwise 1).
3. Fetches all matching transactions.
4. Populates both `userId` and `bookId`.
5. Returns result list.

---

## Models

### User

- `email` (String, required, unique)
- `password` (String, required, `select: false`)
- `name` (String, required)
- `role` (enum: `admin`, `member`)

### Book

- `title` (String, required)
- `author` (String, required)
- `publishedYear` (Number, required)
- `availableCopies` (Number, required, default 1)
- `isDeleted` (Boolean, default false)

### Transaction

- `userId` (ObjectId -> users)
- `bookId` (ObjectId -> books)
- `borrowDate` (Date)
- `returnDate` (Date, optional)
- `status` (`borrowed` | `returned`)

---

## Notes

- Controllers are now clean and only wire routes to service functions.
- Business logic is implemented in service files.
- DB URI and JWT signing key are currently hardcoded in code.
- Responses are JSON and message-driven.

---

## Postman Examples

Base URL:
- `http://localhost:3000`

Header format for protected routes:
- Key: `token`
- Value: `bearer <JWT_TOKEN>`

### Users

1. Register
- Method: `POST`
- URL: `{{baseUrl}}/api/v1/users/register`
- Body (raw JSON):
```json
{
  "email": "member1@mail.com",
  "password": "123456",
  "name": "Member One",
  "role": "member"
}
```

2. Login
- Method: `POST`
- URL: `{{baseUrl}}/api/v1/users/login`
- Body (raw JSON):
```json
{
  "email": "member1@mail.com",
  "password": "123456"
}
```

3. Profile
- Method: `GET`
- URL: `{{baseUrl}}/api/v1/users/profile`
- Headers:
  - `token: bearer {{token}}`

4. Delete User (Admin)
- Method: `DELETE`
- URL: `{{baseUrl}}/api/v1/users/{{userId}}`
- Headers:
  - `token: bearer {{adminToken}}`

### Books

1. Add Book (Admin)
- Method: `POST`
- URL: `{{baseUrl}}/api/v1/books`
- Headers:
  - `token: bearer {{adminToken}}`
- Body (raw JSON):
```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "publishedYear": 2008,
  "availableCopies": 4
}
```

2. Get All Books
- Method: `GET`
- URL: `{{baseUrl}}/api/v1/books`
- Headers:
  - `token: bearer {{token}}`

3. Get All Books (sorted)
- Method: `GET`
- URL: `{{baseUrl}}/api/v1/books?title=asc&publishedYear=desc`
- Headers:
  - `token: bearer {{token}}`

4. Update Book (Admin)
- Method: `PUT`
- URL: `{{baseUrl}}/api/v1/books/{{bookId}}`
- Headers:
  - `token: bearer {{adminToken}}`
- Body (raw JSON):
```json
{
  "title": "Clean Code - Updated",
  "availableCopies": 6
}
```

5. Delete Book (Admin)
- Method: `DELETE`
- URL: `{{baseUrl}}/api/v1/books/{{bookId}}`
- Headers:
  - `token: bearer {{adminToken}}`

6. Search Books
- Method: `GET`
- URL: `{{baseUrl}}/api/v1/books/search?author=martin&title=clean&page=1&limit=10`
- Headers:
  - `token: bearer {{token}}`

### Transactions

1. Borrow Book
- Method: `POST`
- URL: `{{baseUrl}}/api/v1/transactions/borrow`
- Headers:
  - `token: bearer {{token}}`
- Body (raw JSON):
```json
{
  "bookId": "{{bookId}}"
}
```

2. Return Book
- Method: `POST`
- URL: `{{baseUrl}}/api/v1/transactions/return/{{transactionId}}`
- Headers:
  - `token: bearer {{token}}`

3. Get Current User Transactions
- Method: `GET`
- URL: `{{baseUrl}}/api/v1/transactions/user`
- Headers:
  - `token: bearer {{token}}`

4. Get All Transactions (Admin)
- Method: `GET`
- URL: `{{baseUrl}}/api/v1/transactions/all?status=borrowed&sortByBorrowData=desc`
- Headers:
  - `token: bearer {{adminToken}}`

### Suggested Postman Variables

- `baseUrl` = `http://localhost:3000`
- `token` = member JWT from login
- `adminToken` = admin JWT from login
- `userId` = target user id
- `bookId` = target book id
- `transactionId` = target transaction id
