# Bailord

<div align="center">
  <p align="center">
    <strong>A modern, premium lifestyle and tech storefront engineered for speed, elegance, and real-time reliability.</strong>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon Postgres" />
    <img src="https://img.shields.io/badge/Google-OAuth_2.0-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Google OAuth" />
    <img src="https://img.shields.io/badge/Mailgun-Email_API-FF3838?style=for-the-badge&logo=mailgun&logoColor=white" alt="Mailgun" />
  </p>
</div>

---

## Overview

**Bailord** is a high-performance e-commerce web application featuring a curated catalog of premium goods. It integrates a serverless **Neon PostgreSQL** database for real-time order and inventory management, **Google OAuth 2.0** for secure authentication, **Mailgun** for transactional order receipts, and **Google Gemini** for intelligent storefront features.

---

## Key Features

- **Interactive Slide Screen & Storefront Discovery**:
  - Multi-slide interactive showcase (`SlideScreen`) styled in Bailord's `#007FC7` and white theme, featuring auto-advance with pause-on-hover, arrow navigation, indicator pills, touch swipe support, and direct category/bestseller actions.
  - Filter by curated categories: *Tech & Audio*, *Bags & Travel*, *Accessories*, *Home & Living*, and *Apparel*.
  - Live keyword search and client-side sorting (Featured Curations, Highest Rated, Price: Low to High / High to Low).
- **Product Experience**:
  - Interactive product modals with finish/colorway selectors, architectural feature highlights, and quantity controls.
  - Real-time customer review system persisted in Neon PostgreSQL with star ratings.
- **Shopping Cart & Checkout**:
  - Slide-out cart drawer with live `$150` complimentary shipping progress indicator and cross-device cart synchronization.
  - Multi-step checkout with real-time 8% sales tax calculation, promo code validation (`BAILORD15` for 15% off, `WELCOME20` for 20% off), and Express Google Checkout autofill.
  - Instant order confirmation modal (`BLD-XXXXXX` order numbers) with embedded HTML Mailgun receipt preview and order history tracking.
- **Neon Serverless PostgreSQL Persistence**:
  - Provisioned tables (`royto_products`, `royto_orders`, `royto_users`, `royto_reviews`, `royto_carts`).
  - Automatic schema initialization and catalog seeding on boot, with resilient DNS resolution.
- **Authentication (Email/Password & Google OAuth 2.0)**:
  - Email/password registration and sign-in alongside Google Cloud OAuth 2.0 redirect & token exchange.
  - Fallback OAuth setup modal with copy-to-clipboard redirect URI helpers.
- **Automated Order Receipts (Mailgun)**:
  - Generates responsive `#007FC7` and white HTML confirmation emails sent via Mailgun REST API (with built-in simulation preview when Mailgun keys are omitted).
- **Mobile Companion App**:
  - Expo React Native app in [`mobile/`](mobile/README.md) sharing `/api/auth/*`, `/api/products`, `/api/cart/:email`, and `/api/orders/*` for live account and cart synchronization.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion (Framer Motion) |
| **Build & Dev Tooling** | Vite 8, Rolldown native bindings, TypeScript Compiler |
| **Backend & API** | Node.js, Express, TSX, Vite Express middleware integration |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`) |
| **Authentication** | Google Cloud OAuth 2.0 Web Client |
| **Email Deliverability** | Mailgun REST API |
| **AI Capabilities** | Google Gemini (`@google/genai`) |

---

<!-- ## Architecture & Data Flow

```mermaid
flowchart LR
    subgraph Client [Browser / React 19 Frontend]
        UI[Storefront & Checkout]
        AuthCtx[Auth Context]
        CartCtx[Cart Context]
    end

    subgraph Server [Express / Vite API Middleware]
        APIRouter[/api routes]
        NeonPool[Neon Client Pool]
        MailgunSvc[Mailgun Service]
    end

    subgraph Cloud [External Cloud Services]
        NeonDB[(Neon PostgreSQL 18)]
        GoogleAuth[Google Accounts OAuth]
        MailgunAPI[Mailgun API]
    end

    UI --> APIRouter
    AuthCtx <--> GoogleAuth
    APIRouter --> NeonPool --> NeonDB
    APIRouter --> MailgunSvc --> MailgunAPI
```

--- -->

## Database Schema

The application automatically provisions and maintains the following tables in **Neon PostgreSQL**:

- `royto_products`: Stores product metadata, pricing, inventory counts, categories, colors, and feature bullet points.
- `royto_orders`: Records completed orders with serialized JSONB line items, customer shipping details, order number, and Mailgun delivery status.
- `royto_users`: Stores customer accounts including email/password credentials and Google OAuth profiles (Google ID, name, email, avatar).
- `royto_reviews`: Captures customer reviews, ratings, and product associations.
- `royto_carts`: Persists per-user shopping cart items by email for cross-device synchronization between web and mobile.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended; Node 24+ supported)
- [Git](https://git-scm.com/)
- A free [Neon](https://neon.tech/) PostgreSQL database account
- *(Optional)* [Google Cloud Console](https://console.cloud.google.com/) OAuth 2.0 Credentials
- *(Optional)* [Mailgun](https://www.mailgun.com/) account for order confirmation emails

---

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Akinbewaji/Royto_Stores.git
   cd Royto_Stores
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory (refer to `.env.example`):
   ```env
   # Neon PostgreSQL Database Connection String
   DATABASE_URL="postgresql://username:password@ep-sample-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"

   # App Base URL (leave blank or set to http://localhost:3000 in local dev)
   APP_URL="http://localhost:3000"

   # Mailgun Configuration
   MAILGUN_API_KEY="your-mailgun-api-key"
   MAILGUN_DOMAIN="your-domain.mailgun.org"

   # Google OAuth 2.0 Credentials
   GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="your-client-secret"
   VITE_GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"

   # Gemini AI API Key
   GEMINI_API_KEY="your-gemini-api-key"
   ```

---

### Sync & Verify Database

Run the built-in database synchronization tool to test the live connection to Neon, run schema migrations, and verify seed data:

```bash
npm run db:sync
```

---

### Run Locally

Start the Vite development server with backend API middleware:

```bash
npm run dev
```

Open your browser and navigate to **`http://localhost:3000`**.

---

## Google OAuth Setup Guide

To enable Google Sign-In:

1. Go to the [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials).
2. Create or select an **OAuth 2.0 Client ID** (Web application).
3. Under **Authorized JavaScript origins**:
   - `http://localhost:3000`
   - `https://your-production-domain.com` *(no trailing slash, no path)*
4. Under **Authorized redirect URIs**:
   - `http://localhost:3000/auth/google/callback`
   - `https://your-production-domain.com/auth/google/callback`
5. Copy your **Client ID** and **Client Secret** into your `.env` file.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Launches the local development server on port 3000. |
| `npm run build` | Compiles and builds the production bundle into `dist/`. |
| `npm run start` | Starts the production Express server serving static assets and API. |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`). |
| `npm run db:sync` | Tests the Neon database connection, runs migrations, and checks real-time read/write. |
| `npm run preview` | Previews the production build locally. |
| `node scripts/e2e-auth-and-cart.mjs` | Runs end-to-end checks for shared auth, 401 on bad password, cart round-trip, and account isolation (requires `npm run dev`). |
| `node scripts/e2e-cart-sync-latency.mjs` | Measures cross-device cart sync latency between web and mobile (requires `npm run dev`). |

---

## Production Deployment

### Option 1: Node.js / Docker / Cloud Run
Build the production bundle and start the standalone server:
```bash
npm run build
npm start
```

### Option 2: Vercel
The repository includes [`vercel.json`](vercel.json) and [`api/index.ts`](api/index.ts) to build the Vite frontend (`dist/`) and route `/api/*` and `/auth/google/callback` to the Express serverless handler.

### Option 3: Environment Variables in Production
Ensure all variables defined in `.env` (`DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APP_URL`, `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`) are added to your hosting platform's environment settings.

---

## License

This project is licensed under the [MIT License](LICENSE).
# Royto_Bailord
# Royto_Bailord
# Royto_Bailord
