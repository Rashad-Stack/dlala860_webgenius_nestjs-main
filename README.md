# The Virtual Study Hall — NestJS Backend API

A real-time collaborative study platform backend built with **NestJS**, **TypeScript**, **PostgreSQL**, and **Prisma**. The Virtual Study Hall enables learners to create study rooms, manage goals and tasks, track progress, connect with friends, and access AI-powered coaching — all backed by a scalable, modular server architecture.

> 🔗 ERD diagram: https://dbdiagram.io/d/Dlala860-Night-oror-Webgenius0-68e4526cd2b621e4228d2bc2

---

## Description

**The Virtual Study Hall** is a backend API for a social learning platform where students and learners can study together in virtual rooms, set and track academic goals, complete tasks, earn achievements, and receive AI-driven coaching. The platform supports real-time messaging, subscription plans via Stripe, admin dashboards, and role-based access control.

### What it does
- Provides REST and WebSocket APIs for a collaborative study application
- Manages users, authentication, roles, and permissions
- Hosts public and private study rooms with real-time chat
- Tracks goals, tasks, progress, and leaderboard metrics
- Processes Stripe subscriptions and payments
- Serves an AdminJS admin panel for platform moderation
- Integrates AI coaching via LangChain / LangGraph / OpenAI

### Who it's for
- Students and lifelong learners seeking structured, social study environments
- Educators and study-group organizers managing rooms and participants
- Platform administrators overseeing users, plans, and content

### Problem it solves
Learners often study in isolation without structure, accountability, or peer support. The Virtual Study Hall addresses this by combining virtual study rooms, goal/task tracking, streaks, leaderboards, and AI coaching into one platform — with a robust backend handling auth, real-time communication, payments, and administration.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **NestJS** | Progressive Node.js framework for building efficient, scalable server-side applications with a modular architecture |
| **TypeScript** | Static typing for safer, more maintainable backend code |
| **PostgreSQL** | Relational database for users, rooms, goals, subscriptions, and more |
| **Prisma** | Type-safe ORM and database migrations |
| **Redis** | Caching and session storage |
| **Socket.io** | Real-time WebSocket communication for chat and room presence |
| **Stripe** | Subscription billing and payment processing |
| **AdminJS** | Auto-generated admin dashboard for platform management |
| **Swagger** | Interactive API documentation |
| **AWS S3** | File/media storage |
| **Nodemailer / Handlebars** | Transactional email delivery |
| **LangChain / LangGraph / OpenAI** | AI coach and recommendations |
| **Bun** | Fast JavaScript runtime and package manager |
| **Docker** | Containerized deployment |

---

## ✨ Features

- **Authentication & Authorization** — JWT-based auth, bcrypt password hashing, role-based access control (USER, MODERATOR, ADMIN, SUPER_ADMIN)
- **Study Rooms** — Public/private rooms, multiple room types (solo, open, group, Pomodoro), access codes, memberships, and join requests
- **Real-Time Chat** — WebSocket-powered messaging within rooms and direct conversations
- **Goals & Tasks** — Create goals, track progress, assign tasks, and mark completions
- **Leaderboard & Metrics** — Study streaks, focus minutes, task completion, and ranking across daily/weekly/monthly periods
- **Friendship System** — Send/accept friend requests, block users, manage connections
- **Notifications** — In-app notifications for reminders, achievements, tasks, and system alerts
- **AI Coach** — AI-powered study coaching and recommendations via LangChain/LangGraph
- **Subscriptions & Payments** — Stripe integration with trial, active, past-due, and canceled subscription states
- **Admin Panel** — AdminJS dashboard for managing users, plans, rooms, and platform metrics
- **Media Management** — AWS S3 integration for file and image uploads
- **Email** — Transactional emails via Nodemailer with Handlebars templates
- **API Documentation** — Swagger/OpenAPI docs at `/api-docs`
- **Server-Rendered Pages** — HBS views for welcome, checkout, and success pages
- **Seed Data** — Database seeding for plans, users, and test data

---

## 📂 Project Structure

```
dlala860_webgenius_nestjs-main/
├── src/
│   ├── admin/                 # AdminJS admin panel (resources, components, auth, controllers)
│   ├── ai-coach/              # AI coaching module (LangChain, LangGraph, OpenAI)
│   ├── common/                # Shared exception filters and utilities
│   ├── config/                # Environment config and Swagger setup
│   ├── decorators/            # Custom decorators (roles, query builder)
│   ├── mailer/                # Email service (Nodemailer, Handlebars)
│   ├── models/                # Domain modules (auth, user, room, message, goal, task, subscription, etc.)
│   ├── prisma/                # Prisma service and seed scripts
│   ├── services/              # Shared services (flag service, etc.)
│   ├── types/                 # TypeScript type declarations
│   ├── view/                  # HBS views, React components (AdminJS), assets
│   ├── app.controller.ts      # Root controller (welcome, checkout, Stripe webhook)
│   ├── app.module.ts          # Root application module
│   ├── app.service.ts         # Root application service
│   └── main.ts                # Application bootstrap (CORS, sessions, Swagger, static files)
├── prisma/
│   ├── schema.prisma          # Database schema (split across multiple .prisma files)
│   ├── seed.ts                # Main database seeder
│   └── *.seed-*.ts            # Individual seed scripts (achievements, plans, test data)
├── test/                      # End-to-end tests
├── meet-jitsi/                # Jitsi Meet configuration (video conferencing)
├── public/                    # Static public assets
├── .env.example               # Example environment variables
├── docker-compose.yml         # Docker Compose for local deployment
├── Dockerfile                 # Multi-stage Docker build (Bun)
├── nest-cli.json              # NestJS CLI configuration
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

### Key folders
- `src/models/` — Domain-driven modules, each containing its own controller, service, module, DTOs, and entities
- `src/admin/` — AdminJS-powered admin interface with custom React components and dashboard
- `src/ai-coach/` — AI coaching layer using LangChain, LangGraph, and OpenAI
- `src/view/` — Server-rendered HBS pages and AdminJS React components/assets
- `prisma/` — Database schema and seed files

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+) or [Bun](https://bun.sh/)
- [PostgreSQL](https://www.postgresql.org/) database
- [Redis](https://redis.io/) instance (for caching and sessions)
- A [Stripe](https://stripe.com/) account (for subscriptions)

### Clone the repository
```bash
git clone <repository-url>
cd dlala860_webgenius_nestjs-main
```

### Install dependencies
```bash
# Using Bun (recommended)
bun install

# Or using npm
npm install
```

### Configure environment
Copy the example environment file and fill in your values:
```bash
cp .env.example .env
```

Required variables include:
```env
PORT=5050
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
JWT_SECRET=your_jwt_secret
DEFAULT_ADMIN_EMAIL=admin@admin.com
DEFAULT_ADMIN_PASSWORD=admin
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=http://localhost:3000
```

### Set up the database
```bash
# Generate Prisma client
bunx prisma generate

# Run migrations
bunx prisma migrate deploy

# Seed the database
bun run seed:plans
bun run seed:testData
```

### Run the development server
```bash
# Watch mode (auto-restarts on changes)
bun run start:dev

# Or standard start
bun run start
```

The API will be available at `http://localhost:5050` with Swagger docs at `http://localhost:5050/api-docs`.

### Build for production
```bash
bun run build
bun run start:prod
```

### Docker deployment
```bash
docker-compose up -d
```

---

## 📜 Available Scripts

| Script | Description |
|---|---|
| `bun run start` | Start the production server |
| `bun run start:dev` | Start the development server with watch mode |
| `bun run start:debug` | Start in debug mode with watch |
| `bun run start:prod` | Start the compiled production server |
| `bun run build` | Compile TypeScript to JavaScript |
| `bun run lint` | Lint and fix source code with ESLint |
| `bun run format` | Format code with Prettier |
| `bun run test` | Run unit tests (Jest) |
| `bun run test:watch` | Run tests in watch mode |
| `bun run test:cov` | Run tests with coverage report |
| `bun run test:e2e` | Run end-to-end tests |
| `bun run seed:plans` | Seed subscription plans |
| `bun run seed:testData` | Seed test data |

---

## 🧩 Case Study

### 🎯 Project Goals & Context

**Motivation:** To build a complete backend for a social learning platform that combines virtual study rooms, goal tracking, real-time chat, and AI coaching — addressing the isolation and lack of structure many learners face when studying online.

**Gap addressed:** Most study tools focus on either individual productivity (todo lists, timers) or video conferencing, but few integrate rooms, goals, tasks, leaderboards, friendships, subscriptions, and AI coaching into a single cohesive platform.

**Success criteria:**
- Modular, maintainable NestJS architecture with clear domain boundaries
- Secure authentication and role-based authorization
- Real-time WebSocket communication for chat and presence
- Stripe subscription lifecycle management
- Admin panel for platform oversight
- Comprehensive API documentation via Swagger

### 🚧 Problems Faced

| Problem | Description |
|---|---|
| **Real-time synchronization** | Keeping room membership, presence, and chat in sync across connected clients via WebSockets |
| **Subscription lifecycle** | Handling Stripe webhooks, trial periods, renewals, cancellations, and payment failures reliably |
| **Role-based access control** | Ensuring users can only access resources appropriate to their role (USER, MODERATOR, ADMIN, SUPER_ADMIN) |
| **Database schema complexity** | Managing a large, interconnected Prisma schema with users, rooms, goals, tasks, friendships, messages, and metrics |
| **Admin panel customization** | Tailoring AdminJS with custom React components, dashboards, and theming |
| **AI integration** | Wiring LangChain/LangGraph/OpenAI into a NestJS service with proper tooling and session management |
| **File/media handling** | Integrating AWS S3 for uploads with signed URLs and proper access control |
| **Email deliverability** | Setting up Nodemailer with Handlebars templates for transactional emails |

### 💡 How the Problems Were Solved

| Problem | Solution |
|---|---|
| **Real-time synchronization** | Implemented Socket.io gateways for rooms and messages, with auth middleware to validate connections |
| **Subscription lifecycle** | Created a dedicated Stripe service with webhook signature verification and a subscription service to handle status transitions |
| **Role-based access control** | Built an `AuthMiddleware` and `RolesGuard` to protect routes based on user roles |
| **Database schema complexity** | Split the Prisma schema into multiple `.prisma` files by domain (user, room, message, goal, task, subscription, etc.) and added strategic indexes |
| **Admin panel customization** | Used AdminJS component loader with custom React components (dashboard, top bar, sidebar, resource sections) and theming |
| **AI integration** | Encapsulated LangChain/LangGraph logic in an `AiCoachService` and `AiCoachToolService`, exposed via a NestJS controller with JWT auth |
| **File/media handling** | Integrated `@aws-sdk/client-s3` with presigned URLs for secure uploads and downloads |
| **Email deliverability** | Configured Nodemailer with Handlebars templates in a dedicated `MailerModule` |

### 📚 What I Learned

**Technical takeaways:**
- NestJS module system and dependency injection for large-scale backends
- Prisma schema modeling, relations, and performance indexing
- WebSocket gateways with authentication in NestJS
- Stripe webhook handling and subscription state machines
- AdminJS customization with React components
- LangChain/LangGraph agent patterns for AI coaching
- Docker multi-stage builds with Bun for Node.js applications

**Process lessons:**
- Domain-driven module organization keeps the codebase maintainable as it grows
- Seed scripts are essential for consistent local development and testing
- Swagger documentation early helps frontend teams integrate faster
- Environment validation at startup prevents missing-config issues in production

**If starting over:**
- Add API versioning from day one
- Implement more comprehensive unit and integration test coverage earlier
- Use a feature-flag system for gradual rollouts
- Add structured logging and request tracing

---

## 🔮 Future Improvements

- **Video conferencing** — Deeper Jitsi Meet integration for study room video calls
- **Mobile apps** — React Native or Flutter clients consuming this API
- **Push notifications** — Firebase/APNs integration for mobile and web push
- **Advanced analytics** — Deeper learning analytics and insights for users and admins
- **Pluggable AI providers** — Support for multiple LLM providers beyond OpenAI
- **Real-time collaborative documents** — Shared notes and whiteboards within study rooms
- **Test coverage** — Expand unit and e2e test coverage across all modules
- **Rate limiting** — API rate protection for auth and payment endpoints
- **CI/CD pipeline** — Automated testing, building, and deployment

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

Please follow the existing code style and run `bun run lint` and `bun run format` before submitting.

---

## 📄 License

This project is licensed under the **UNLICENSE** license (private repository). See `package.json` for details.

---

## 🙏 Acknowledgements

- [NestJS](https://nestjs.com/) — The progressive Node.js framework
- [Prisma](https://www.prisma.io/) — Type-safe ORM
- [AdminJS](https://adminjs.co/) — Admin panel framework
- [Stripe](https://stripe.com/) — Payment and subscription processing
- [LangChain](https://langchain.com/) / [LangGraph](https://langchain-ai.github.io/langgraph/) — AI agent framework
- [OpenAI](https://openai.com/) — AI language models
- [Socket.io](https://socket.io/) — Real-time WebSocket communication
- [AWS SDK](https://aws.amazon.com/sdk/) — Cloud file storage
- [Nodemailer](https://nodemailer.com/) — Email delivery
- [Bun](https://bun.sh/) — JavaScript runtime and package manager
- [Jitsi Meet](https://jitsi.org/) — Video conferencing integration
