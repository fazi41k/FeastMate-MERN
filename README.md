# FeastMate — Group Food Ordering Web App

FeastMate is a full-stack group food ordering platform. A group of friends can start one shared
order, everyone adds their own items, and the host places the order once. An intent-classifier
chatbot answers menu and ordering questions, and an admin dashboard manages dishes and orders.

**Stack:** React 19 + Vite · Node.js/Express 5 · MongoDB (Mongoose) · Python/Flask (chatbot) ·
JWT authentication · bcrypt password hashing

---

## Features

| Area | What it does |
| --- | --- |
| Auth | Register/login with hashed passwords, JWT-protected routes |
| Menu | Browse food cards by category, add single items to the cart |
| Group orders | Create a shared group order, invite by code, everyone adds items, host checks out |
| Orders | Customer order history and an admin dashboard to update order status |
| Chatbot | TF-IDF + logistic-regression intent classifier served by a Flask microservice |
| Admin | Add/edit dishes, review orders, manage users |

## Project layout

```
backend/        Express API, MongoDB models, JWT auth
frontend/       React + Vite single-page app
chatbot_model/  Python intent classifier (Flask) + training data and model artifacts
```

## Requirements

- Node.js 20+
- MongoDB 6+ (local `mongod` or a free Atlas cluster)
- Python 3.10+ (only for the chatbot service)

## 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # nodemon, http://localhost:5000
```

Environment variables (see `backend/.env.example`):

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default `5000` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Signing key for login tokens — use a long random value |
| `GEMINI_API_KEY` | Only needed by the optional Gemini-backed chat path |

Check it is up: `GET http://localhost:5000/` returns `FeastMateApp API is running successfully!`.

### API

```
POST   /api/auth/register          POST /api/auth/login
GET    /api/foods                  Food catalogue
POST   /api/orders                 Place an order
GET    /api/orders/user/:id        Orders for a user
PATCH  /api/orders/:id/status      Admin: change status
POST   /api/group-orders           Create a shared order
POST   /api/group-orders/:id/items Add an item to a shared order
POST   /api/chat/message           Chatbot reply
```

## 2. Frontend

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173, /api proxied to :5000
npm run build    # production bundle in dist/
```

## 3. Chatbot service (optional)

```bash
cd chatbot_model
pip install flask flask-cors scikit-learn pandas
python app.py    # http://localhost:5001/predict
```

Retrain after editing `dataset.csv`:

```bash
python build_dataset.py
python train_model.py
```

## Security notes

- `.env` files are git-ignored. Never commit real connection strings, JWT secrets or API keys.
- If a key was ever committed or shared, rotate it at the provider before going public.
- The API enables permissive CORS and no rate limiting; add both before a public deployment.
