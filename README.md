# Pastry Shop POS Grid View System

A responsive, full-stack Point of Sale (POS) prototype designed for a fast-paced bakery and pastry shop environment. Built with an **Angular 22** frontend, **ASP.NET Core 10 Web API** backend, and **Microsoft SQL Server** database.

## 📋 Table of Contents

* [Project Overview](#-project-overview)

* [System Architecture](#-system-architecture)

* [Tech Stack & Constraints](#-tech-stack--constraints)

* [Database Schema](#-database-schema)

* [API Endpoints](#-api-endpoints)

* [Getting Started](#-getting-started)

* [Submission Deliverables](#-submission-deliverables)

## 🎯 Project Overview

The objective of this project is to deliver an end-to-end POS grid view interface optimized for quick order entry, real-time inventory validation, and automated tax calculation (e.g., 6% SST in RM).

### Key Features

* **Touch-Friendly Grid UI:** Visual dashboard displaying pastry items as interactive cards with category filter tabs (Croissants, Tarts, Cakes, etc.).

* **Dynamic Cart Panel:** Real-time calculation of item quantities, subtotals, 6% SST tax, and grand totals.

* **Inventory Management:** Automatic stock checks upon order submission to prevent overselling, updating database quantities transactionally.

* **Reactive State Management:** Lightweight, scalable state handling using RxJS `BehaviorSubject` services (paired seamlessly with Angular 22 standalone components and modern control flow).

## 🏗 System Architecture

### 1. Database Layer (Microsoft SQL Server)

* **`PastryItems`**: Stores product catalog details (`Id`, `Name`, `Category`, `Price`, `StockQuantity`, `ImageUrl`).

* **`Orders` & `OrderDetails`**: Maintains completed sales records, transaction timestamps, line-item breakdowns, and tax computations.

### 2. Backend Layer (ASP.NET Core 10 Web API)

* Asynchronous RESTful endpoints built on .NET 10 with Entity Framework Core 10 (or Dapper/ADO.NET) handling catalog retrieval and atomic order processing.

### 3. Frontend Layer (Angular 22)

* Dual-pane responsive dashboard built with Angular 22 standalone architecture, separating the product selection grid from the active checkout cart.

## 🛠 Tech Stack & Constraints

| Development Area | Technical Target Specification | 
| ----- | ----- | 
| **Frontend** | Angular 22 (TypeScript, HTML5, Standalone Components) | 
| **State Management** | RxJS `BehaviorSubject` via clean Angular Service abstraction | 
| **UI Styling** | Angular Material, Tailwind CSS, or Bootstrap (Responsive Dual-Pane Layout) | 
| **Backend** | ASP.NET Core 10 Web API (.NET 10 / C# ) | 
| **Database** | Microsoft SQL Server (MSSQL) | 
| **Data Seeding** | Pre-seeded with 5–8 pastry menu items (e.g., *Almond Croissant - RM 12.00*) | 

## 🗄 Database Schema

### `PastryItems`

| Column | Type | Description | 
| ----- | ----- | ----- | 
| `Id` | `INT` (PK, Identity) | Unique identifier for the pastry item | 
| `Name` | `NVARCHAR(100)` | Display name (e.g., Almond Croissant) | 
| `Category` | `NVARCHAR(50)` | Category filter tag (Croissants, Tarts, Cakes) | 
| `Price` | `DECIMAL(10, 2)` | Unit price in RM | 
| `StockQuantity` | `INT` | Available inventory count | 
| `ImageUrl` | `NVARCHAR(255)` | Path or URL to product thumbnail | 

### `Orders` & `OrderDetails`

* **`Orders`**: `Id`, `OrderDate`, `SubTotal`, `TaxAmount` (6% SST), `GrandTotal`.

* **`OrderDetails`**: `Id`, `OrderId` (FK), `PastryItemId` (FK), `Quantity`, `UnitPrice`.

## 🔌 API Endpoints

### `GET /api/pastries`

* **Description:** Retrieves available pastry catalog items (filtered by `StockQuantity > 0` or returning stock status).

* **Response:** `200 OK` with a JSON array of `PastryItem` objects.

### `POST /api/orders`

* **Description:** Validates current inventory stock for all requested items, deducts purchased quantities, and persists the order and line items.

* **Request Body:**

  ```
  {
    "items": [
      { "pastryItemId": 1, "quantity": 2 },
      { "pastryItemId": 3, "quantity": 1 }
    ]
  }
  
  ```

* **Responses:**

  * `201 Created`: Order successfully processed and saved.

  * `400 Bad Request`: Insufficient stock or invalid payload.

## 🚀 Getting Started

### Prerequisites

* [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) (v10.0+)

* [Node.js & npm](https://nodejs.org/) (v20.19+ or v22 LTS)

* [Angular CLI v22](https://angular.dev/) (`npm install -g @angular/cli@22`)

* Microsoft SQL Server (LocalDB, Express, or Developer Edition)

### 1. Database Setup

1. Open SQL Server Management Studio (SSMS) or Azure Data Studio.

2. Execute the provided `schema_and_seed.sql` script to create the database, tables, and initial 5–8 menu items.

### 2. Backend Setup (ASP.NET Core 10)

1. Navigate to the API project directory:

   ```
   cd backend
   
   ```

2. Update the `DefaultConnection` string in `appsettings.json` to point to your MSSQL instance.

3. Restore dependencies and run the .NET 10 API:

   ```
   dotnet run
   
   ```

### 3. Frontend Setup (Angular 22)

1. Navigate to the Angular project directory:

   ```
   cd frontend
   
   ```

2. Install dependencies:

   ```
   npm install
   
   ```

3. Start the Angular 22 development server:

   ```
   ng serve
   
   ```

4. Open your browser and navigate to `http://localhost:4200`.

## 📦 Submission Deliverables

Per the assessment requirements, the repository includes:

1. **SQL Script:** Complete DDL schema creation and initial seed data (`INSERT` statements for 5–8 pastries).

2. **Web API Controller:** `PastriesController.cs` / `OrdersController.cs` (.NET 10) implementing async `GET` and `POST` workflows.

3. **Angular Elements:** Angular 22 component `.ts` logic coordinating RxJS event streams and the corresponding `.html` dual-pane layout template.
