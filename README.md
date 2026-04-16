# Online Book Store Database System 🚀

A full-stack web application demonstrating core DBMS concepts using FastAPI (Python) and PostgreSQL with **Raw SQL Queries**.

## ✨ Features
- **Book Management**: JOIN queries to link books, authors, and publishers.
- **Order System**: Real-time stock updates using PostgreSQL **Triggers**.
- **Customer Profiles**: View history and personal details.
- **Analytics**: Aggregate functions, subqueries, and GROUP BY for business insights.
- **DBMS Integrity**: Foreign keys, CHECK constraints, and NOT NULL enforcement.

## 🛠️ Tech Stack
- **Backend**: FastAPI, Psycopg2 (Connection Pooling), PostgreSQL.
- **Frontend**: React (Vite), Tailwind CSS (Dark Mode), Framer Motion.
- **Database**: 3NF Normalized Schema, Views, Stored Procedures, Indexes.

## 🗄️ DBMS Concepts Implemented
- **Schema Design**: 3NF normalization.
- **DDL/DML**: Tables created with complex constraints.
- **Joins**: INNER and LEFT JOINs for unified data views.
- **Subqueries**: Used for analytics (e.g., books above avg price).
- **Views**: 
  - `book_details_view` (Simple)
  - `order_summary_view` (Complex)
- **Triggers**: 
  - `trg_update_stock`: Automatically updates stock after an order.
  - `trg_check_stock`: Prevents orders if stock is insufficient.
- **Transactions**: Demonstrating COMMIT, ROLLBACK, and SAVEPOINT in the `/orders` endpoint.

## 🚀 Getting Started

### 1. Database Setup
1. Create a PostgreSQL database named `bookstore_db`.
2. Run the SQL scripts in `backend/` in this order:
   - `schema.sql` (Creates tables, triggers, views)
   - `seed.sql` (Injects sample data)

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```
*Note: Update `.env` with your PostgreSQL credentials.*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📐 ER Model
The system follows a relational model where:
- **Books** belong to **Categories** and **Publishers**.
- **Books** and **Authors** have a Many-to-Many relationship handled via `Book_Author`.
- **Customers** place **Orders**, which contain multiple **Order_Items** (Aggregation).
- **Payments** are linked to **Orders**.

---
Built with ❤️ for DBMS Academic Excellence.
