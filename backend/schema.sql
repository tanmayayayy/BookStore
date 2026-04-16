-- Online Book Store Database System Schema (PostgreSQL)

-- CLEANUP: Remove everything if it already exists
DROP VIEW IF EXISTS order_summary_view;
DROP VIEW IF EXISTS book_details_view;
DROP TABLE IF EXISTS Payment CASCADE;
DROP TABLE IF EXISTS Order_Item CASCADE;
DROP TABLE IF EXISTS Orders CASCADE;
DROP TABLE IF EXISTS Customer CASCADE;
DROP TABLE IF EXISTS Book_Author CASCADE;
DROP TABLE IF EXISTS Book CASCADE;
DROP TABLE IF EXISTS Category CASCADE;
DROP TABLE IF EXISTS Publisher CASCADE;
DROP TABLE IF EXISTS Author CASCADE;

-- 1. Author Table
CREATE TABLE Author (
    Author_ID SERIAL PRIMARY KEY,
    Name VARCHAR(255) NOT NULL
);

-- 2. Category Table
CREATE TABLE Category (
    Category_ID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL UNIQUE
);

-- 3. Publisher Table
CREATE TABLE Publisher (
    Publisher_ID SERIAL PRIMARY KEY,
    Name VARCHAR(255) NOT NULL
);

-- 4. Book Table (3NF)
CREATE TABLE Book (
    Book_ID SERIAL PRIMARY KEY,
    Title VARCHAR(255) NOT NULL,
    Price DECIMAL(10, 2) NOT NULL CHECK (Price > 0),
    Stock INT NOT NULL DEFAULT 0 CHECK (Stock >= 0),
    Category_ID INT REFERENCES Category(Category_ID) ON DELETE SET NULL,
    Publisher_ID INT REFERENCES Publisher(Publisher_ID) ON DELETE SET NULL
);

-- 5. Book_Author Relationship (M:N Relationship)
CREATE TABLE Book_Author (
    Book_ID INT REFERENCES Book(Book_ID) ON DELETE CASCADE,
    Author_ID INT REFERENCES Author(Author_ID) ON DELETE CASCADE,
    PRIMARY KEY (Book_ID, Author_ID)
);

-- 6. Customer Table (With UNIQUE Email Constraint)
CREATE TABLE Customer (
    Customer_ID SERIAL PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) UNIQUE NOT NULL,
    Phone VARCHAR(20)
);

-- 7. Orders Table (Aggregation base)
CREATE TABLE Orders (
    Order_ID SERIAL PRIMARY KEY,
    Customer_ID INT REFERENCES Customer(Customer_ID) ON DELETE CASCADE,
    Order_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Status VARCHAR(50) DEFAULT 'Pending' CHECK (Status IN ('Pending', 'Shipped', 'Delivered', 'Cancelled'))
);

-- 8. Order_Item Table (Order Details)
CREATE TABLE Order_Item (
    Order_ID INT REFERENCES Orders(Order_ID) ON DELETE CASCADE,
    Book_ID INT REFERENCES Book(Book_ID) ON DELETE CASCADE,
    Quantity INT NOT NULL CHECK (Quantity > 0),
    Price DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (Order_ID, Book_ID)
);

-- 9. Payment Table
CREATE TABLE Payment (
    Payment_ID SERIAL PRIMARY KEY,
    Order_ID INT REFERENCES Orders(Order_ID) ON DELETE CASCADE,
    Amount DECIMAL(10, 2) NOT NULL CHECK (Amount > 0),
    Method VARCHAR(50) NOT NULL,
    Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --- VIEWS ---
CREATE VIEW book_details_view AS
SELECT b.Book_ID, b.Title, b.Price, b.Stock, c.Name as Category, p.Name as Publisher
FROM Book b
JOIN Category c ON b.Category_ID = c.Category_ID
JOIN Publisher p ON b.Publisher_ID = p.Publisher_ID;

CREATE VIEW order_summary_view AS
SELECT 
    o.Order_ID, 
    c.Name as Customer_Name, 
    o.Order_Date, 
    o.Status, 
    COALESCE(SUM(oi.Quantity * oi.Price), 0) as Total_Amount
FROM Orders o
JOIN Customer c ON o.Customer_ID = c.Customer_ID
LEFT JOIN Order_Item oi ON o.Order_ID = oi.Order_ID
GROUP BY o.Order_ID, c.Name, o.Order_Date, o.Status;

-- --- INDEXES ---
CREATE INDEX idx_book_title ON Book(Title);
CREATE INDEX idx_customer_email ON Customer(Email);

-- --- TRIGGERS ---

-- 1. Function to update stock
CREATE OR REPLACE FUNCTION update_stock_fn()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE Book
    SET Stock = Stock - NEW.Quantity
    WHERE Book_ID = NEW.Book_ID;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Trigger to monitor order items
CREATE TRIGGER trg_update_stock
AFTER INSERT ON Order_Item
FOR EACH ROW
EXECUTE FUNCTION update_stock_fn();

-- 3. Function to prevent negative stock (Constraint Check)
CREATE OR REPLACE FUNCTION check_stock_fn()
RETURNS TRIGGER AS $$
DECLARE
    available_stock INT;
BEGIN
    SELECT Stock INTO available_stock FROM Book WHERE Book_ID = NEW.Book_ID;
    IF available_stock < NEW.Quantity THEN
        RAISE EXCEPTION 'Transaction Aborted: Insufficient stock for Book ID %', NEW.Book_ID;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_stock
BEFORE INSERT ON Order_Item
FOR EACH ROW
EXECUTE FUNCTION check_stock_fn();

-- --- PROCEDURES / FUNCTIONS ---

-- Get all orders of a customer with book titles
CREATE OR REPLACE FUNCTION get_customer_orders(cust_id INT)
RETURNS TABLE(Order_ID INT, Order_Date TIMESTAMP, Status VARCHAR, Total_Amount DECIMAL, Book_Titles TEXT) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        o.Order_ID, 
        o.Order_Date, 
        o.Status, 
        COALESCE(SUM(oi.Quantity * oi.Price), 0) as Total_Amount,
        STRING_AGG(b.Title, ', ') as Book_Titles
    FROM Orders o
    JOIN Order_Item oi ON o.Order_ID = oi.Order_ID
    JOIN Book b ON oi.Book_ID = b.Book_ID
    WHERE o.Customer_ID = cust_id
    GROUP BY o.Order_ID, o.Order_Date, o.Status;
END;
$$ LANGUAGE plpgsql;
