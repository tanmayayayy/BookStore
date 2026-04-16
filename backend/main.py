from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from db import execute_query, execute_transaction
import uvicorn

app = FastAPI(title="Online Book Store API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELS ---
class BookCreate(BaseModel):
    title: str
    price: float
    stock: int
    category_id: int
    publisher_id: int

class OrderItemCreate(BaseModel):
    book_id: int
    quantity: int

class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemCreate]

# --- ENDPOINTS ---

@app.get("/")
def read_root():
    return {"message": "Welcome to the Online Book Store API"}

# 1. Books Management
@app.get("/books")
def get_books():
    # JOIN query as requested
    query = """
    SELECT b.Book_ID, b.Title, b.Price, b.Stock, c.Name as Category, p.Name as Publisher,
           STRING_AGG(a.Name, ', ') as Authors
    FROM Book b
    JOIN Category c ON b.Category_ID = c.Category_ID
    JOIN Publisher p ON b.Publisher_ID = p.Publisher_ID
    LEFT JOIN Book_Author ba ON b.Book_ID = ba.Book_ID
    LEFT JOIN Author a ON ba.Author_ID = a.Author_ID
    GROUP BY b.Book_ID, c.Name, p.Name
    """
    return execute_query(query, fetch=True)

@app.get("/books/above-average")
def get_books_above_average():
    # Subquery as requested
    query = "SELECT * FROM Book WHERE Price > (SELECT AVG(Price) FROM Book)"
    return execute_query(query, fetch=True)

@app.post("/books")
def create_book(book: BookCreate):
    query = "INSERT INTO Book (Title, Price, Stock, Category_ID, Publisher_ID) VALUES (%s, %s, %s, %s, %s)"
    params = (book.title, book.price, book.stock, book.category_id, book.publisher_id)
    execute_query(query, params)
    return {"message": "Book created successfully"}

# 2. Customers Management
@app.get("/customers")
def get_customers():
    return execute_query("SELECT * FROM Customer", fetch=True)

# 3. Orders Management
@app.get("/orders")
def get_orders():
    # Use Complex VIEW
    return execute_query("SELECT * FROM order_summary_view", fetch=True)

@app.post("/orders")
def place_order(order: OrderCreate):
    # Demonstrate Transaction (TCL concepts)
    # 1. Insert into Orders
    # 2. Insert into OrderItems (Triggers will update stock)
    
    conn_raw = None
    try:
        from db import get_connection, release_connection
        conn_raw = get_connection()
        with conn_raw.cursor() as cursor:
            # Using SAVEPOINT for demonstration
            cursor.execute("SAVEPOINT before_order")
            
            # Start transaction
            cursor.execute("INSERT INTO Orders (Customer_ID, Status) VALUES (%s, 'Pending') RETURNING Order_ID", (order.customer_id,))
            order_id = cursor.fetchone()[0]
            
            # Calculate total for payment
            total_amount = 0
            for item in order.items:
                # Get current price
                cursor.execute("SELECT Price FROM Book WHERE Book_ID = %s", (item.book_id,))
                price = cursor.fetchone()[0]
                total_amount += (price * item.quantity)
                
                cursor.execute(
                    "INSERT INTO Order_Item (Order_ID, Book_ID, Quantity, Price) VALUES (%s, %s, %s, %s)",
                    (order_id, item.book_id, item.quantity, price)
                )
            
            # Record Payment (Demonstrating Transaction multi-step)
            cursor.execute(
                "INSERT INTO Payment (Order_ID, Amount, Method) VALUES (%s, %s, 'Card')",
                (order_id, total_amount)
            )
            
            conn_raw.commit()
            return {"message": "Order placed and paid successfully", "order_id": order_id}
    except Exception as e:
        if conn_raw:
            conn_raw.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        if conn_raw:
            release_connection(conn_raw)

# 4. Analytics
@app.get("/analytics/revenue")
def get_revenue():
    # Aggregate Query
    query = "SELECT SUM(Amount) as total_revenue FROM Payment"
    return execute_query(query, fetch=True)

@app.get("/analytics/most-sold")
def get_most_sold():
    # Aggregate + JOIN + Group By + Having
    query = """
    SELECT b.Title, SUM(oi.Quantity) as total_sold
    FROM Order_Item oi
    JOIN Book b ON oi.Book_ID = b.Book_ID
    GROUP BY b.Book_ID, b.Title
    HAVING SUM(oi.Quantity) > 0
    ORDER BY total_sold DESC
    LIMIT 5
    """
    return execute_query(query, fetch=True)

@app.get("/analytics/top-customers")
def get_top_customers():
    # Subquery + Aggregate
    query = """
    SELECT Name, Email FROM Customer 
    WHERE Customer_ID IN (
        SELECT Customer_ID FROM Orders 
        GROUP BY Customer_ID 
        ORDER BY COUNT(Order_ID) DESC 
        LIMIT 3
    )
    """
    return execute_query(query, fetch=True)

# 6. Delete/Update Book
@app.delete("/books/{book_id}")
def delete_book(book_id: int):
    execute_query("DELETE FROM Book WHERE Book_ID = %s", (book_id,))
    return {"message": "Book deleted successfully"}

@app.put("/books/{book_id}")
def update_book(book_id: int, book: BookCreate):
    query = """
    UPDATE Book 
    SET Title = %s, Price = %s, Stock = %s, Category_ID = %s, Publisher_ID = %s 
    WHERE Book_ID = %s
    """
    params = (book.title, book.price, book.stock, book.category_id, book.publisher_id, book_id)
    execute_query(query, params)
    return {"message": "Book updated successfully"}

# 7. Customer Specific Orders (Stored Procedure Demo)
@app.get("/customers/{customer_id}/orders")
def get_customer_orders_api(customer_id: int):
    # Demonstrating the use of the stored procedure 'get_customer_orders'
    query = "SELECT * FROM get_customer_orders(%s)"
    return execute_query(query, (customer_id,), fetch=True)

# 8. Helpers
@app.get("/authors")
def get_authors():
    return execute_query("SELECT * FROM Author", fetch=True)

@app.get("/categories")
def get_categories():
    return execute_query("SELECT * FROM Category", fetch=True)

@app.get("/publishers")
def get_publishers():
    return execute_query("SELECT * FROM Publisher", fetch=True)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
