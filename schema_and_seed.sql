CREATE DATABASE PastryShopPosDb;
GO

USE PastryShopPosDb;
GO

-- 1. PastryItems Table
CREATE TABLE PastryItems (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Category NVARCHAR(50) NOT NULL,
    Price DECIMAL(10, 2) NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0,
    ImageUrl NVARCHAR(500) NULL
);

-- 2. Orders Table
CREATE TABLE Orders (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    OrderNumber NVARCHAR(20) NOT NULL UNIQUE,
    OrderDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    SubTotal DECIMAL(10, 2) NOT NULL,
    TaxAmount DECIMAL(10, 2) NOT NULL, -- 6% SST
    GrandTotal DECIMAL(10, 2) NOT NULL
);

-- 3. OrderDetails Table
CREATE TABLE OrderDetails (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL,
    PastryItemId INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10, 2) NOT NULL,
    LineTotal DECIMAL(10, 2) NOT NULL,
    CONSTRAINT FK_OrderDetails_Orders FOREIGN KEY (OrderId) REFERENCES Orders(Id) ON DELETE CASCADE,
    CONSTRAINT FK_OrderDetails_PastryItems FOREIGN KEY (PastryItemId) REFERENCES PastryItems(Id)
);

-- 4. Seed Menu Data (7 items across Croissants, Tarts, Cakes, and Beverages)
INSERT INTO PastryItems (Name, Category, Price, StockQuantity, ImageUrl)
VALUES 
    ('Almond Croissant', 'Croissants', 12.00, 25, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400'),
    ('Classic Butter Croissant', 'Croissants', 8.50, 30, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400'),
    ('Pain au Chocolat', 'Croissants', 10.50, 20, 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=400'),
    ('Salted Caramel Chocolate Tart', 'Tarts', 15.00, 15, 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=400'),
    ('Mixed Berry Custard Tart', 'Tarts', 14.50, 12, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400'),
    ('Burnt Cheesecake Slice', 'Cakes', 16.00, 18, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400'),
    ('Matcha Tiramisu Cup', 'Cakes', 17.50, 10, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400');
GO