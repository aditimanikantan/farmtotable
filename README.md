# Farm-to-Table E-commerce Website

Developer:
- Full Stack: ADITI MANIKANTAN

![Farm-to-Table landing page](public/landing.png)

## Project Overview

Farm-to-Table is an e-commerce platform connecting farmers directly with consumers. Customers browse fresh produce, manage a cart and place orders; the merchant (admin) manages the catalogue, confirms orders and views sales reports.

## Features

### Customers
- Sign up and sign in (passwords hashed with bcrypt, sessions use signed JWTs that expire after 1 hour)
- Browse and sort products, see live stock levels
- Shopping cart with item counts and total price
- Place orders and cancel them while they are still unconfirmed

### Administrator / Merchant
- View registered users
- Add products and edit prices and stock
- Confirm orders, which marks them delivered and reduces stock
- Weekly, monthly and annual sales reports (income and quantity per product)

### Security and data integrity
- Every protected route **verifies** the JWT signature; roles come from the signed token, so users can't make themselves admins
- Customers can only see and cancel their own orders
- Prices and order totals are calculated on the server, so they can't be changed from the browser
- Stock is reduced atomically, so confirming an order twice can't reduce stock twice, and stock can't go negative
- Secrets live in environment variables, never in the code

## Tech Stack

- **Front end:** React, React Router, Axios
- **Back end:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Auth:** JSON Web Tokens, bcrypt
- **Testing:** Node's built-in test runner and Supertest

## Getting Started

### Prerequisites
- Node.js 18 or newer
- MongoDB, either installed locally ([download](https://www.mongodb.com/try/download/community)) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone and install
```bash
git clone https://github.com/aditimanikantan/Farm-to-table.git
cd Farm-to-table
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```
Open `.env` and set `MONGODB_URI`, a long random `JWT_SECRET`, and the admin email and password.

### 3. Create the admin account and sample products
```bash
npm run seed
```

### 4. Run the app
```bash
npm run dev
```
This starts the API on http://localhost:3001 and the website on http://localhost:3000.
(You can also run them separately with `npm run server` and `npm start`.)

Sign in with the admin email and password from `.env` to open the admin dashboard, or sign up as a new customer to shop.

### 5. Run the tests
```bash
npm run test:api
```

## API Overview

| Method | Route | Access |
|---|---|---|
| POST | `/signup` | Public |
| POST | `/signin` | Public |
| GET | `/products` | Public |
| POST | `/add-order` | Signed in |
| GET | `/orders/:userId` | Owner or admin |
| DELETE | `/orders/:orderId` | Owner (unconfirmed orders) or admin |
| GET | `/users` | Admin |
| GET | `/orders` | Admin |
| POST | `/add-product` | Admin |
| PUT | `/products/:productId` | Admin |
| PUT | `/orders/:orderId` | Admin (confirm and deliver) |
| GET | `/sales-report/:period` | Admin (`weekly`, `monthly`, `annually`) |

## Project Structure

```
api/          Route handlers (business logic)
models/       Mongoose schemas: User, Product, OrderTransaction
router/       Routes and auth middleware
server/       Express app, config and entry point
scripts/      Seed script (admin account and sample products)
src/          React front end
tests/        API tests
```
