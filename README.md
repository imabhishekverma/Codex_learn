# Game Marketplace Starter

A small full-stack starter project with a React frontend, native Node backend, and SQLite database.

## Features

- Browse seeded game listings
- Register and log in
- Add games to cart
- Change quantities or delete cart items
- Checkout and create an order
- View order history

## Project Structure

```text
client/              React + Vite frontend
server/              Node HTTP API and SQLite data layer
scripts/             Local development helper scripts
data/                Runtime SQLite database, created automatically
```

## Run Locally

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Backend API: `http://localhost:4000/api`

The server uses Node's built-in SQLite module, so it runs with `node --experimental-sqlite`.

## Test

```bash
npm run test:e2e
```

The e2e script starts the API on `http://127.0.0.1:4100`, creates an isolated SQLite
database under `data/`, tests auth, password validation, cart, checkout, and orders,
then removes the test database.
