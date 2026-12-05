#Also you can use this repo to create same thing for your shop as well don't forget to share about credit and all things i have mentoined how you can run the project what things happens and how it happens
# ShopReady – pick from home, collect in a minute

React + Tailwind frontend · Spring Boot (Java 17) backend · H2 database · everything free, no API keys.

## Run it

You need **Java 17+**, **Maven 3.9+** and **Node 18+**.

```bash
# 1) backend  (http://localhost:8080)
cd backend
mvn spring-boot:run

# 2) frontend (http://localhost:5173) – in a second terminal
cd frontend
npm install
npm run dev
```

First start creates the database in `backend/data/`, loads all 225 items from the CSV and creates the shopkeeper account:

| | |
|---|---|
| Shopkeeper login | email / Pass |
| Login page | http://localhost:5173/admin/login |

**Change these before real use.** Set env vars before starting the backend:
`ADMIN_EMAIL`, `ADMIN_PASSWORD` (only read the first time, when the account is created), and `JWT_SECRET` (any random string of 32+ characters).
To change the password later, delete `backend/data/` (this wipes the database) or update `admin_users` in the DB with a BCrypt hash.

## How it works

**Customer (no login):** browse → search/filter → add to basket → enter name + phone → place order → gets a pickup code (e.g. `SR-K7M2QX`). Pays at the shop, or by UPI (QR code, or buttons for any UPI app / GPay / PhonePe / Paytm). Order history is kept in the browser's localStorage and statuses refresh from the server.

**Shopkeeper (login, JWT):** `/admin` has
- **Orders** – every customer's orders; mark *Ready* / *Collected* / *Cancel*, confirm payment received.
- **Products** – add (with photo), edit, change price, **delete**.
- **Payment & shop** – set the UPI ID and payee name; live QR preview.

**Product pictures:** items from the CSV get an automatic illustration (emoji on a coloured tile, no downloads). When the shopkeeper adds or edits a product they can upload a real photo (shrunk in the browser to 800px, stored in `backend/data/uploads/`).

**Security:** passwords hashed with BCrypt, stateless JWT (12 h), everything under `/api/admin/**` requires the admin role on the server, prices are always recomputed on the server, uploads are limited to JPG/PNG/WebP ≤ 3 MB and saved under random names.

## About UPI payments (important)
Without a payment gateway, an app cannot know that money arrived. So: customer pays → taps **I have paid** (optionally enters the UPI reference) → order shows *"Paid? checking"* → the shopkeeper checks their bank/UPI app and taps **Confirm payment received**. Also, some UPI apps limit or reject deep-link payments to personal UPI IDs; a merchant UPI ID works most reliably. Automatic confirmation needs a gateway such as Razorpay (free to sign up, per-transaction fees).

## Switch to PostgreSQL (for production)
In `backend/src/main/resources/application.properties` replace the datasource lines:
```
spring.datasource.url=jdbc:postgresql://localhost:5432/shopready
spring.datasource.username=postgres
spring.datasource.password=yourpassword
```
(the PostgreSQL driver is already in `pom.xml`).

## Production build
`cd frontend && npm run build` creates `dist/`. Serve it with any static host and reverse-proxy `/api` and `/uploads` to the backend (same idea as the proxy in `vite.config.js`). Use HTTPS, and add your site's address to `app.cors.origins` if front and back are on different domains.

## Project layout
```
backend/src/main/java/com/shopready/
  model/ entities      repo/ Spring Data      dto/ request+response shapes
  security/ JWT + rules   service/ orders, images, CSV seeding   web/ REST controllers
frontend/src/
  pages/ Shop, Cart, OrderPage, MyOrders, AdminLogin, AdminDashboard (+ admin/ tabs)
  components/ lib/ context/
```
