# The Apex Club

**A private track-day booking platform.** Drivers browse a fleet of classic, sports and supercars, book an exclusive one-hour session on a private circuit, pay online and receive an email confirmation. An AI concierge helps them choose a car, and an AI lap coach rates their level after the session. Admins manage the fleet, bookings and blocked dates from a dashboard.

**Live demo:** [The Apex Club]([https://YOUR-VERCEL-URL.vercel.app](https://the-apex-club.vercel.app/))

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)

## Table of contents

- [The problem it solves](#the-problem-it-solves)
- [Key features](#key-features)
- [AI features](#ai-features)
- [Tech stack](#tech-stack)
- [How booking and payment work](#how-booking-and-payment-work)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Dependencies](#dependencies)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [How to use the app](#how-to-use-the-app)
- [Deployment](#deployment)
- [Security notes](#security-notes)
- [Known limitations](#known-limitations)

## The problem it solves

Track days are usually organised over phone calls and messaging apps: availability is unclear, double bookings happen, payment is manual and drivers do not know which car suits their level.

The Apex Club replaces that with one platform:

- **No double bookings.** Only one car is on the track at any time, and the database enforces it.
- **Real-time availability.** Drivers only see free hours, in track time (Cairo).
- **Online payment and instant confirmation.** Pay with Stripe and get an email receipt.
- **Guidance for beginners.** An AI concierge recommends a car from the real fleet, and an AI coach gives feedback from a lap time.
- **Simple operations for the club.** One dashboard for cars, bookings, refunds, maintenance days and revenue.

## Key features

**For drivers**

- Browse the fleet with search, category filters, sorting and an image gallery for every car
- Pick a date and a one-hour slot; the slot is held for about 30 minutes while paying
- Pay securely with Stripe Checkout and receive a confirmation email
- Resume or cancel an unpaid booking from **My Bookings**
- Booking history, upcoming sessions and total spent
- Set a personal experience level (Novice, Intermediate, Pro)
- Light and dark mode
- Sign in with Google or email and password; guests who press **Book now** return to the same page after signing in

**For admins**

- Dashboard with revenue, today's sessions, pending payments and the most booked cars
- Fleet management: add, edit and delete cars, with multi-image upload, previews and a main image
- Bookings control with search, filters and sorting
- Automatic refund when a paid booking is cancelled
- Block full days or specific hours, for the whole track or for one car
- Role-based access control for every admin page and API

**Platform**

- Cairo-time scheduling that is correct regardless of the server timezone
- Skeleton loading states, error and not-found pages
- Cached public catalog, with fresh data for anything involving bookings or payments
- SEO: dynamic metadata, `sitemap.xml` and `robots.txt`
- Responsive layout with an animated, scroll-driven race track on the home page

## AI features

Both assistants use **Google Gemini** through the **Vercel AI SDK**.

**AI Track Concierge** (`/ai-suggestion`, open to guests and members)

- Answers questions about the fleet: categories, power, transmission, drive type and price
- Recommends the most suitable car for the user's level and goals
- Is grounded in the live fleet from the database, so it cannot recommend cars that do not exist
- Replies with clickable car cards that link to the car pages
- Protected by input limits, per-user and per-IP rate limiting and prompt-injection instructions

**AI Lap Coach** (inside **My Bookings**)

- Unlocks after a paid, completed session
- The driver enters a lap time; the driver level is calculated **deterministically** from the average speed compared with typical paces for the car's category, so the number is consistent and not invented by the model
- The model then explains the result and gives practical tips for the specific car (drive type, power and transmission) and the driver's level
- Supports follow-up questions in a small chat

## Tech stack

| Area                 | Technology                                                   |
| -------------------- | ------------------------------------------------------------ |
| Framework            | Next.js (App Router), React, TypeScript                      |
| Styling              | Tailwind CSS, shadcn/ui, Radix UI, next-themes               |
| Database             | MongoDB Atlas, Mongoose                                      |
| Authentication       | Auth.js (NextAuth v5), Google OAuth, credentials with bcrypt |
| Payments             | Stripe Checkout and webhooks                                 |
| Email                | Brevo transactional email API                                |
| AI                   | Vercel AI SDK, Google Gemini                                 |
| Forms and validation | React Hook Form, Zod                                         |
| UI feedback          | Sonner toasts, Lucide icons                                  |
| Hosting              | Vercel                                                       |

## How booking and payment work

```mermaid
sequenceDiagram
    actor D as Driver
    participant A as Next.js app
    participant DB as MongoDB
    participant S as Stripe
    participant B as Brevo

    D->>A: Choose a car, a date and a time slot
    A->>DB: Re-check availability and create a Pending booking (slot held)
    A->>S: Create a Checkout Session with the price from the database
    S-->>D: Hosted payment page
    D->>S: Pay
    S-->>A: Redirect to the success page (and a signed webhook)
    A->>S: Verify the session server-side
    A->>DB: Atomically change Pending to Confirmed and Unpaid to Paid
    A->>B: Send the confirmation email
```

Key design decisions:

- The price is always read from the database on the server, never from the browser.
- A unique partial index on date and slot guarantees one active booking per hour, even if two drivers click at the same moment.
- Confirmation is **idempotent**: the status change is a single conditional update, so the email is sent once even if the redirect and the webhook both arrive.
- A payment that arrives for a booking that was already cancelled is refunded automatically.

## Project structure

```text
src/
  app/
    (site)/            public site: home, cars, about, AI concierge, account, payment pages
    admin/             admin dashboard, fleet, bookings and blocked dates
    api/               route handlers: bookings, cars, AI, uploads, Stripe webhook
    login/ register/   authentication pages
  components/          UI building blocks grouped by feature (home, cars, booking, account, ai, Admin)
  lib/                 business logic: availability, payments, email, AI, validation, helpers
  models/              Mongoose models: User, Car, Booking, BlockedDate
  types/               shared TypeScript types
public/cars/           car photos, stored in the database as /cars/... paths
```

## Requirements

- Node.js 20.9 or later
- npm
- A MongoDB Atlas cluster (the free tier is enough)
- A Stripe account in test mode
- A Google Cloud project with an OAuth client
- A Brevo account with a verified sender email
- A Google AI Studio API key for Gemini
- Optional: the Stripe CLI to test webhooks locally

## Dependencies

**Runtime:** `next`, `react`, `react-dom`, `mongoose`, `mongodb`, `next-auth` (v5 beta), `@auth/mongodb-adapter`, `bcryptjs`, `stripe`, `ai`, `@ai-sdk/google`, `zod`, `react-hook-form`, `@hookform/resolvers`, `radix-ui`, `class-variance-authority`, `lucide-react`, `sonner`, `next-themes`, `tw-animate-css`

**Development:** `typescript`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`, `@types/*`

All of them are installed by `npm install`.

## Getting started

1. Clone and install

   ```bash
   git clone https://github.com/YOUR-USERNAME/the-apex-club.git
   cd the-apex-club
   npm install
   ```

2. Create `.env.local` in the project root and fill in the [environment variables](#environment-variables).

3. Start the development server

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

4. Create an admin account

   Register a normal account in the app, then open the `users` collection in MongoDB Atlas, set that user's `role` to `Admin`, and sign out and in again.

5. Add cars

   Open **Admin, Manage Cars, Add New Car**. Images are saved into `public/cars` when running locally.

6. (Optional) Test Stripe webhooks locally

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   Copy the `whsec_...` value into `STRIPE_WEBHOOK_SECRET` and restart the server. Payments are also verified when the driver returns from Stripe, so the webhook is a safety net.

7. Production build

   ```bash
   npm run build
   npm start
   ```

Use the Stripe test card `4242 4242 4242 4242` with any future date and any CVC.

## Environment variables

| Variable                       | Required    | Description                                                    |
| ------------------------------ | ----------- | -------------------------------------------------------------- |
| `MONGODB_URI`                  | Yes         | MongoDB connection string, including the database name         |
| `NEXT_PUBLIC_APP_URL`          | Yes         | Public URL of the app, used for Stripe return links and emails |
| `AUTH_SECRET`                  | Yes         | Random secret for Auth.js (generate with `npx auth secret`)    |
| `AUTH_GOOGLE_ID`               | Yes         | Google OAuth client ID                                         |
| `AUTH_GOOGLE_SECRET`           | Yes         | Google OAuth client secret                                     |
| `STRIPE_SECRET_KEY`            | Yes         | Stripe secret key (use a test key)                             |
| `STRIPE_WEBHOOK_SECRET`        | Recommended | Signing secret of the Stripe webhook endpoint                  |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Yes         | Gemini API key                                                 |
| `GEMINI_MODEL`                 | No          | Overrides the Gemini model (default `gemini-2.5-flash`)        |
| `BREVO_API_KEY`                | Yes         | Brevo API key                                                  |
| `BREVO_SENDER_EMAIL`           | Yes         | Verified sender email in Brevo                                 |
| `BREVO_SENDER_NAME`            | No          | Sender display name (default `The Apex Club`)                  |

Never commit `.env.local`. It is ignored by Git.

## How to use the app

**As a guest:** browse the home page, the cars and the circuit information, and chat with the AI concierge. Pressing **Book now** asks you to sign in and then brings you back.

**As a driver:**

1. Open a car and press **Book now**
2. Choose a date and an available hour, then continue to payment
3. Pay on Stripe; you return to a confirmation page and receive an email
4. Follow your sessions in **My Bookings**; pay or cancel an unpaid booking there
5. After a completed session, open the **AI Lap Coach**, enter your lap time and read your level and tips

**As an admin:** open the **Dashboard** from the navbar to see revenue and top cars, manage the fleet, change booking statuses (cancelling a paid booking refunds it), and block days or hours for maintenance.

## Deployment

1. Push the repository to GitHub and import it in Vercel.
2. Add every variable from the table above in **Project Settings, Environment Variables**, and set `NEXT_PUBLIC_APP_URL` to the deployed URL.
3. In MongoDB Atlas, allow network access from anywhere (`0.0.0.0/0`), because Vercel uses changing IP addresses.
4. In Google Cloud Console, add `https://YOUR-VERCEL-URL.vercel.app/api/auth/callback/google` to the authorised redirect URIs.
5. (Recommended) In Stripe, add a webhook endpoint at `/api/webhooks/stripe` for `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed`, then set `STRIPE_WEBHOOK_SECRET` and redeploy.

## Security notes

- Role-based access control is enforced in the middleware, the layouts and every API route
- Stripe webhooks are verified with the signature on the raw request body
- Prices and ownership checks happen on the server; request bodies are validated with Zod
- Redirect targets after login are validated to prevent open redirects
- Uploaded images are validated by their file signature, not by the declared type
- AI endpoints are rate limited and have strict input limits
- Security headers are set for every response

## Known limitations

- Uploading car images from the admin panel works in local development only, because the serverless filesystem is read-only. Add images locally, commit them and deploy.
- The AI rate limiter is stored in memory, so each serverless instance keeps its own counters.
- Rated lap levels are estimates based on the circuit length and typical paces, not professional timing.

## Author

Built by **Abdullah Sawan** as a full-stack learning project.
