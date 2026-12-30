[README_Backend.md](https://github.com/user-attachments/files/37011509/README_Backend.md)
# 🩸 Blood Bond — Backend API

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Runtime-339933?logo=node.js" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635bff?logo=stripe" alt="Stripe" />
  <img src="https://img.shields.io/badge/Google_GenAI-Chatbot-4285F4?logo=google" alt="Google GenAI" />
</p>

<p align="center"><strong>REST API powering the Blood Bond blood donation platform.</strong></p>

<p align="center">
  <a href="https://blood-bond-gamma.vercel.app">🌐 Live Application</a> ·
  <a href="https://github.com/fuyad254/Blood_Bond">💻 Frontend Repository</a>
</p>

## 📖 Overview

This repository contains the **Blood Bond** backend API, built with Node.js, Express 5, TypeScript, and MongoDB. It provides endpoints for user administration, blood donation requests, funding records, and the AI-powered blood donation assistant.

The API is consumed by the [Blood Bond frontend](https://github.com/fuyad254/Blood_Bond).

## ✨ Key Features

- **Session token verification:** Validates bearer tokens against Better Auth session records stored in MongoDB.
- **Role-based authorization:** Middleware for donor, volunteer, admin, and admin-or-volunteer access.
- **User management:** Retrieve users, count donors, and update user roles or account status.
- **Donation request management:** Create, list, retrieve pending/recent requests, update request information/status, and delete requests.
- **Funding services:** Create funding records and retrieve funding history and total contributions.
- **AI chatbot:** Google Gemini-powered assistant with conversation history, onboarding, and tool support.
- **Modular architecture:** User, donation request, funding, and chatbot features are separated into modules.
- **CORS and JSON support:** Express middleware handles cross-origin requests and JSON payloads.

## 🧰 Tech Stack & Packages

| Package / Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | HTTP server and REST API |
| TypeScript | Static typing |
| MongoDB | Database and authentication session storage |
| Mongoose | MongoDB object modelling dependency |
| dotenv | Environment configuration |
| cors | Cross-origin request handling |
| Stripe | Payment/funding integration |
| `@google/genai` | Gemini AI integration |
| tsx | TypeScript execution in development |
| nodemon | Development server reloads |
| `@types/express`, `@types/cors`, `@types/node` | TypeScript definitions |

## 🌐 API

The API routes are mounted under:

```text
/api/v1
```

The current server entry point listens on port **5000**.

### Main route groups

| Route group | Description |
|---|---|
| `/api/v1/user` | User listing, role/status management, donor count |
| `/api/v1/donation` | Donation request creation, listing, updates, and deletion |
| `/api/v1/funding` | Funding creation, funding history, and total funding |
| `/api/v1/chatbot` | Start and continue AI chatbot conversations |

### Selected endpoints

| Method | Endpoint | Access configured in API |
|---|---|---|
| GET | `/api/v1/user` | Admin |
| PATCH | `/api/v1/user/role/status/:id` | Admin |
| GET | `/api/v1/user/donor/count` | Admin / Volunteer |
| POST | `/api/v1/donation/request` | Authenticated |
| GET | `/api/v1/donation/request/pending` | Public |
| GET | `/api/v1/donation/user/:id` | Donor |
| GET | `/api/v1/donation/all/request` | Admin / Volunteer |
| PATCH | `/api/v1/donation/update/:id` | Authenticated |
| PATCH | `/api/v1/donation/update/status/:id` | Authenticated |
| DELETE | `/api/v1/donation/delete/:id` | Authenticated |
| GET | `/api/v1/donation/count` | Public |
| POST | `/api/v1/funding/new` | Authenticated |
| GET | `/api/v1/funding` | Authenticated |
| GET | `/api/v1/funding/total` | Authenticated |
| POST | `/api/v1/chatbot/start` | Authenticated |
| POST | `/api/v1/chatbot` | Authenticated |

Protected requests must include the session token in the authorization header:

```http
Authorization: Bearer <better-auth-session-token>
```

## ⚙️ Getting Started

### Prerequisites

- Node.js (current LTS version recommended)
- npm
- MongoDB database
- Google Gemini API key (for chatbot functionality)
- Stripe account and secret key (for payment/funding functionality)

### 1. Clone the repository

```bash
git clone https://github.com/fuyad254/Blood_Bond_Server.git
cd Blood_Bond_Server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
# MongoDB connection string
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>

# Stripe server secret key
STRIPE_SECRET_KEY=<your-stripe-secret-key>

# Google Gemini API key (variable name is case-sensitive)
Gemini_API_Key=<your-google-gemini-api-key>

# Port setting (the current server entry point uses 5000)
PORT=5000
```

> Never commit your `.env` file or expose secret keys in frontend code. Configure these values in your production hosting environment too.

### 4. Run in development

```bash
npm run dev
```

The development script runs `src/server.ts` through `tsx` and restarts when watched source files change. The current server entry point uses port **5000**.

### 5. Build and run in production

```bash
npm run build
npm run start
```

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with nodemon and tsx |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm run start` | Run the compiled server |
| `npm run type-check` | Check TypeScript types without emitting files |

## 🗂️ Project Structure

```text
src/
├── app.ts                    # Express app and middleware setup
├── server.ts                 # Server entry point
└── app/
    ├── config/               # Database and environment configuration
    ├── middlewares/          # Token and role verification
    ├── modules/
    │   ├── chatbot/          # Gemini chatbot service, routes, and tools
    │   ├── donationRequest/  # Donation request module
    │   ├── funding/          # Funding module
    │   └── user/              # User module
    └── routes/
        └── index.ts          # API route registration
```

## 🔒 Authentication & Authorization

The API reads a bearer token from the request's `Authorization` header, looks up the matching Better Auth session in MongoDB, and loads the associated user record.

Role middleware is used to restrict privileged operations:

- **Admin:** User administration and admin-only endpoints.
- **Volunteer:** Shared donation-list and dashboard capabilities where permitted.
- **Donor:** Donor-specific request endpoints.
- **Authenticated:** A valid session is required.

**Important:** The frontend and backend must connect to the same MongoDB database for the session records used by token verification.

## 🔗 Project Links

- **Live application:** https://blood-bond-gamma.vercel.app
- **Frontend repository:** https://github.com/fuyad254/Blood_Bond
- **Backend repository:** https://github.com/fuyad254/Blood_Bond_Server

## 👨‍💻 Developer

Built and maintained by **Fuyad**.

- GitHub: [@fuyad254](https://github.com/fuyad254)

---

<p align="center">Built to connect blood donors with people in need. 🩸</p>
