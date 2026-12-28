# Smart Krishi AI â€” Web Frontend

Next.js 16 web application for **Smart Krishi AI**, an AI-powered agricultural assistant providing crop guidance, disease diagnostics, weather insights, farm tracking, and market profit analytics.

## Ecosystem Repositories

- **Web Frontend:** [smart-krishi-frontend](https://github.com/TanvirAhmed-1/smart-krishi-frontend) *(this repo)*
- **Backend API:** [smart-krishi-backend](https://github.com/TanvirAhmed-1/smart-krishi-backend)
- **Mobile App:** [smart-krishi-mobile](https://github.com/TanvirAhmed-1/smart-krishi-mobile)

## Features & App Modules

- **AI Agricultural Assistant (`/ai-assistant`):** Interactive Gemini-powered assistant built with `@ai-sdk/google` and `@ai-sdk/react`
- **Crop & Variety Explorer (`/crops`, `/varieties`, `/recommendations`):** Crop details, variety lookup, and tailored recommendations
- **Disease Diagnostics (`/diseases`):** Plant disease identification and guidance
- **Farm & Market Analytics (`/farms`, `/market-profit`, `/weather`, `/dashboard`):** Farm management, weather tracking, and market profit visualization with Recharts
- **Admin & Auth (`/admin`, `/login`, `/register`):** Role-aware authentication and administration

## Tech Stack

- **Framework:** Next.js 16 (App Router), React, TypeScript
- **State & Validation:** Redux Toolkit (`redux-persist`), Zod
- **UI & Charts:** Tailwind CSS, Radix UI Dialog, Lucide Icons, Recharts
- **AI Integration:** Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/react`)

## Environment Variables

Configure `.env.local` using `.env.example`:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `GOOGLE_AI_MODEL`
- `NEXT_PUBLIC_BACKEND_URL`
- `BACKEND_INTERNAL_URL`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SITE_URL`

## Getting Started

```bash
git clone https://github.com/TanvirAhmed-1/smart-krishi-frontend.git
cd smart-krishi-frontend
npm install
npm run dev
```

Available scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.