# GramConnect — Rural Digital Commerce Ecosystem

> **Tagline:** Empowering Every Village Business Digitally.

GramConnect is a full-stack village-level digital commerce platform that connects rural vendors, customers, delivery partners, and administrators into a single ecosystem.

---

## Tech Stack

| Layer      | Technology |
|------------|-----------|
| Frontend   | React 18 + TypeScript, Vite, Tailwind CSS, Shadcn/Radix UI, TanStack Query, Zustand, React Hook Form + Zod |
| Backend    | Java 21, Spring Boot 3.2, Spring Security + JWT, Spring Data JPA, Spring WebSocket |
| Database   | PostgreSQL 16, Hibernate ORM, Flyway migrations |
| Storage    | MinIO (S3-compatible) for product images |
| Maps       | MapLibre GL JS + OpenStreetMap |
| Payments   | Razorpay (test mode) + Cash on Delivery fallback |
| Container  | Docker + Docker Compose |
| API Docs   | SpringDoc OpenAPI (Swagger UI at `/api/swagger-ui.html`) |

---

## Project Structure

```
GramConnect/
├── gramconnect-frontend/   # React + TypeScript frontend
│   ├── src/
│   │   ├── components/     # Reusable UI + layout components
│   │   ├── pages/          # Route pages (auth, marketplace, vendor, admin, customer, delivery)
│   │   ├── services/       # Axios API service layer
│   │   ├── store/          # Zustand stores (auth, cart)
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities, axios client
│   │   └── types/          # TypeScript type definitions
│   └── Dockerfile
├── gramconnect-backend/    # Spring Boot backend
│   ├── src/main/java/com/gramconnect/
│   │   ├── controller/     # REST controllers
│   │   ├── service/        # Business logic
│   │   ├── repository/     # JPA repositories
│   │   ├── entity/         # JPA entities
│   │   ├── dto/            # Data transfer objects
│   │   ├── security/       # JWT filter, UserDetailsService
│   │   ├── config/         # Security, WebSocket, CORS config
│   │   └── exception/      # Global exception handler
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/   # Flyway SQL migrations
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Quick Start (Docker Compose)

### Prerequisites
- Docker Desktop 4.x+
- Ports 80, 8080, 5432, 9000, 9001 available

### Steps

```bash
# 1. Clone and enter the project
cd "D:\volume E\PROJECT'S\GramConnect"

# 2. Create your .env file
copy .env.example .env
# Edit .env with your credentials (defaults work for local dev)

# 3. Start all services
docker compose up --build

# 4. Access the application
#    Frontend:   http://localhost
#    Backend API: http://localhost:8080/api
#    Swagger UI:  http://localhost:8080/api/swagger-ui.html
#    MinIO Console: http://localhost:9001  (minioadmin / minioadmin)
```

---

## Local Development (Without Docker)

### Prerequisites
- Java 21 (JDK)
- Maven 3.9+
- Node.js 20+
- PostgreSQL 16 running locally

### Backend

```bash
# 1. Create the database
psql -U postgres -c "CREATE DATABASE gramconnect;"

# 2. Set environment variables (or export them)
set DB_URL=jdbc:postgresql://localhost:5432/gramconnect
set DB_USERNAME=postgres
set DB_PASSWORD=postgres

# 3. Run the backend (Flyway runs migrations automatically)
cd gramconnect-backend
mvn spring-boot:run
# Backend starts at http://localhost:8080
```

### Frontend

```bash
cd gramconnect-frontend
npm install --legacy-peer-deps
npm run dev
# Frontend starts at http://localhost:5173 (proxies /api to localhost:8080)
```

---

## Demo Credentials

> ⚠️ These credentials are for **development only**. Never enable them in production.

| Role             | Email                | Password  |
|------------------|----------------------|-----------|
| Admin            | admin@demo.com       | Demo@123  |
| Vendor           | vendor@demo.com      | Demo@123  |
| Customer         | customer@demo.com    | Demo@123  |
| Delivery Partner | delivery@demo.com    | Demo@123  |

---

## API Reference

Base URL: `http://localhost:8080/api`

| Endpoint Group | Prefix           | Auth Required |
|----------------|------------------|---------------|
| Authentication | `/auth`          | Public        |
| Marketplace    | `/marketplace`   | Public (GET)  |
| Customer       | `/customer`      | CUSTOMER role |
| Vendor         | `/vendor`        | VENDOR role   |
| Delivery       | `/delivery`      | DELIVERY_PARTNER role |
| Bulk Orders    | `/bulk-orders`   | Authenticated |
| Admin          | `/admin`         | ADMIN role    |

Full interactive documentation: **http://localhost:8080/api/swagger-ui.html**

---

## Key Features

### 🏪 Village Digital Marketplace
- Location-based product discovery by village
- Filter by category, price, vendor
- Full-text search
- Real product data from PostgreSQL (no hardcoded arrays)

### 📦 Order Management
- Complete lifecycle: PENDING → ACCEPTED → PREPARING → READY_FOR_PICKUP → OUT_FOR_DELIVERY → DELIVERED
- Atomic stock deduction to prevent overselling
- Order snapshots (price changes don't affect historical orders)
- Cancel with stock restoration

### 💳 Digital Credit Ledger
- Vendor-managed customer credit accounts
- CREDIT / REPAYMENT / ADJUSTMENT transaction types
- Immutable transaction history (no deletes)
- Balance tracking

### 🚚 Shared Delivery Network
- Delivery tasks auto-created for delivery-type orders
- Partners accept and update status (ASSIGNED → PICKED_UP → DELIVERED)
- 4-digit verification code required to complete delivery
- Real-time location updates via WebSocket

### 👥 Community Bulk Ordering
- Create campaigns for bulk product purchases
- Other customers join with their quantities
- Live progress tracking
- Auto-expire past deadline
- Vendor accepts when target is reached

### 🎙️ Tamil Voice Product Listing
- Microphone input on product creation form
- Supports Tamil and English speech
- Parses product name, quantity, unit, price
- Requires vendor confirmation before saving
- Text fallback when speech recognition unavailable

### 🔔 Real-time Notifications
- Spring WebSocket (STOMP)
- New order alerts for vendors
- Order status updates for customers
- Delivery assignment notifications
- Low stock alerts

---

## Security

- BCrypt password hashing (strength 12)
- JWT access tokens (24h) + refresh tokens (7 days) with rotation
- Role-based access control via Spring Security `@PreAuthorize`
- CSRF disabled (stateless JWT API)
- CORS configured for allowed origins
- SQL injection protection via JPA parameterized queries
- File upload validation (type + size)
- Ownership validation on all mutations

---

## Database Schema

**32 tables** including:
`users`, `vendor_profiles`, `delivery_partner_profiles`, `products`, `product_images`, `orders`, `order_items`, `payments`, `deliveries`, `credit_accounts`, `credit_transactions`, `bulk_order_campaigns`, `bulk_order_participants`, `inventory_transactions`, `notifications`, `villages`, `addresses`, `refresh_tokens`, `audit_logs`

Migrations managed by Flyway:
- `V1__init_schema.sql` — full schema with indexes and constraints
- `V2__seed_data.sql` — demo vendors, products, villages, users

---

## Running Tests

```bash
# Backend unit + integration tests
cd gramconnect-backend
mvn test

# Frontend component tests
cd gramconnect-frontend
npm run test
```

---

## Production Deployment Notes

1. Change all default passwords in `.env`
2. Set a strong `JWT_SECRET` (minimum 64 characters)
3. Enable HTTPS via reverse proxy (Nginx/Traefik)
4. Set `RAZORPAY_ENABLED=true` and add real Razorpay credentials
5. Configure a real SMTP server for password reset emails
6. Use a managed PostgreSQL service (AWS RDS, Supabase, etc.)
7. Replace MinIO with AWS S3 by updating `FileStorageService`
8. Set `spring.jpa.hibernate.ddl-auto=validate` (already set)

---

## License

MIT License — built for educational and demonstration purposes.
