KOVA — Full-Stack MERN E-Commerce Application

KOVA is a full-stack e-commerce web application built with MongoDB, Express, React (Vite), and Node.js, styled with Tailwind CSS v4 and React Router.

PROJECT STRUCTURE

ecommerce/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # API client helpers (/api)
│       ├── components/     # Navbar, HeroBanner, ProtectedRoute, Icons
│       ├── context/        # AuthContext, CartContext
│       └── pages/          # HomePage, ShopPage, ProductDetailPage, CartPage,
│                         # CheckoutPage, OrdersPage, AdminDashboardPage,
│                         # LoginPage, RegisterPage
└── server/                 # Express + MongoDB backend
├── routes/           # Auth, product, and order routes
└── server.js         # Express entry point & seed script

PREREQUISITES

Node.js (v18+ recommended) and npm

MongoDB (local MongoDB service or MongoDB Atlas connection string)

ENVIRONMENT SETUP

Create a .env file inside server/ with your MongoDB connection URI, JWT secret, and port (typically 5000 to match the Vite /api proxy):

PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/kova
JWT_SECRET=replace_with_a_strong_secret

INSTALLATION

Install dependencies in both server/ and client/:

cd server
npm install

cd ../client
npm install

SEED THE DATABASE

Populate MongoDB with sample products and demo user accounts before testing login, cart checkout, and order/admin flows:

cd server
npm run seed

DEMO CREDENTIALS

Customer: customer@kova.store / Customer@123

Admin: admin@kova.store / Admin@123

RUNNING THE APPLICATION

Run the backend and frontend in separate terminals.

Start the Backend Server

cd server
npm run dev
(If "dev" is not defined in server/package.json, run: node server.js or npm start)

Start the Frontend Dev Server

cd client
npm run dev

Open the local URL printed by Vite in your browser (typically http://localhost:5173).

TROUBLESHOOTING

{ message: "Route not found" } on login or API calls: Confirm the Express server is running on the expected port, routes like /api/auth are mounted before the 404 catch-all handler in server/server.js, and Vite's /api proxy points to the backend port.

Missing frontend imports (CartContext, ProtectedRoute, HeroBanner): Check exact file names and extensions inside client/src/context/ and client/src/components/