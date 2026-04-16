-- Seed Data for Online Book Store

-- 1. Authors
INSERT INTO Author (Name) VALUES 
('J.K. Rowling'), ('George R.R. Martin'), ('Stephen King'), 
('Agatha Christie'), ('Ernest Hemingway');

-- 2. Categories
INSERT INTO Category (Name) VALUES 
('Fantasy'), ('Mystery'), ('Horror'), ('Classic'), ('Sci-Fi');

-- 3. Publishers
INSERT INTO Publisher (Name) VALUES 
('Penguin Random House'), ('HarperCollins'), ('Simon & Schuster');

-- 4. Books (Note Price and Stock Constraints)
INSERT INTO Book (Title, Price, Stock, Category_ID, Publisher_ID) VALUES 
('Harry Potter & the Philosopher''s Stone', 29.99, 100, 1, 1),
('A Game of Thrones', 25.50, 50, 1, 2),
('The Shining', 19.99, 30, 3, 3),
('Murder on the Orient Express', 15.00, 40, 2, 2),
('The Old Man and the Sea', 12.99, 25, 4, 1),
('1984', 14.50, 45, 4, 1),
('The Hobbit', 18.00, 80, 1, 2);

-- 5. Book_Author Linking
INSERT INTO Book_Author (Book_ID, Author_ID) VALUES 
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 5), (7, 2);

-- 6. Customers
INSERT INTO Customer (Name, Email, Phone) VALUES 
('Tanmay Gupta', 'tanmay@example.com', '1234567890'),
('John Doe', 'john@example.com', '9876543210'),
('Jane Smith', 'jane@example.com', '555-0123');

-- 7. Orders
INSERT INTO Orders (Customer_ID, Status) VALUES 
(1, 'Delivered'), (2, 'Pending'), (3, 'Shipped');

-- 8. Order Items (This will trigger the stock update automatically)
INSERT INTO Order_Item (Order_ID, Book_ID, Quantity, Price) VALUES 
(1, 1, 1, 29.99), (1, 4, 1, 15.00), (2, 3, 1, 19.99), (3, 7, 2, 18.00);

-- 9. Payments
INSERT INTO Payment (Order_ID, Amount, Method) VALUES 
(1, 44.99, 'Credit Card'), (3, 36.00, 'PayPal');
