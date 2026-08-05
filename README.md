# LECO Customer Bill Payment Lag / Gap Analytics Dashboard

Enterprise analytics platform for customer bill payment lag and gap analysis built with ASP.NET Core, Entity Framework Core, React, Tailwind CSS, Axios, Recharts, and JWT authentication.

## Project Overview

This application helps administrators and managers analyze customer billing behavior, payment delays, category distribution, customer-level payment history, and reporting/export workflows.

The system is organized as a clean architecture solution with separate API, Application, Domain, Infrastructure, and Tests projects on the backend, plus a React frontend for the dashboard, customer module, analytics charts, and reports.

## Features

- JWT-based authentication with protected application routes
- KPI dashboard with live metrics
- Weekly analytics charts and category drill-down
- Customer search and transaction analysis
- Reports dashboard with filtering and export controls
- Excel, CSV, and PDF export support
- Toast notifications, skeleton loaders, empty states, and error states
- Responsive UI for desktop, laptop, tablet, and mobile
- Environment-based API configuration for safer local and demo usage
- JWT session restoration with expired-token cleanup

## Technology Stack

### Backend

- ASP.NET Core 8
- Entity Framework Core
- SQL Server
- AutoMapper
- Swagger / OpenAPI
- EPPlus for Excel exports
- QuestPDF for PDF exports

### Frontend

- React 18
- React Router
- Axios
- Tailwind CSS
- Recharts
- Lucide React

## System Architecture

The solution follows a layered architecture:

- API: Controllers, middleware, auth, and HTTP responses
- Application: DTOs, service contracts, business services, and mapping profiles
- Domain: Entities and enums
- Infrastructure: DbContext, EF configurations, repositories, and seed data
- Tests: Backend verification using xUnit and in-memory EF Core

The frontend consumes the backend through the existing API client and keeps feature logic in reusable components and hooks.

## Database Description

The application is centered around the following domain entities:

- `Bill`: billing record details, dates, amounts, and statuses
- `Payment`: payment record details, receipt number, timing, and status
- `User`: authenticated application user records

Payment gap categories are derived from the difference between bill date and payment date, then classified into:

- 1st Week
- 2nd Week
- 3rd Week
- 4th Week
- Late

## API Documentation

### Authentication

- `POST /api/auth/login`

### Dashboard

- `GET /api/dashboard/metrics`
- `GET /api/dashboard/weekly-summary`
- `GET /api/dashboard/transactions`
- `GET /api/dashboard/transactions?category={category}`

### Customer

- `GET /api/customer/search/{accountNo}`
- `GET /api/customer/{accountNo}`

### Reports

- `GET /api/reports/summary`
- `GET /api/reports/transactions`
- `GET /api/reports/customer/{accountNo}`
- `GET /api/reports/transactions/export?format=csv|excel|pdf`
- `GET /api/reports/summary/export?format=csv|excel|pdf`
- `GET /api/reports/customer/{accountNo}/export?format=csv|excel|pdf`

Common filter query parameters supported by reporting endpoints:

- `startDate`
- `endDate`
- `category`
- `paymentStatus`
- `minAmount`
- `maxAmount`

## Installation Steps

### Backend

1. Open the `backend` solution in Visual Studio or VS Code.
2. Restore NuGet packages.
3. Ensure SQL Server is available and the connection string is configured in `appsettings.json`.
4. Build the solution.

### Frontend

1. Open the `frontend` folder.
2. Install npm dependencies.
3. Set `VITE_API_BASE_URL` if the backend host is not `http://localhost:5000/api`.

Example:

```bash
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running Instructions

### Backend

1. Start the ASP.NET Core API project.
2. Confirm Swagger is available in development mode.

### Frontend

1. Start the Vite development server.
2. Log in with valid credentials.
3. Navigate through Dashboard, Reports, Customer, and Transaction workflows.

## Testing

Backend verification is implemented with xUnit tests covering category classification, dashboard metrics, weekly summaries, customer profiles, transaction reporting, and customer profile bill matching behavior.

Frontend verification is centered on the existing guarded routes, loading/error states, and request interception in the shared API client.

## Notes

- All protected data endpoints are intended to be used with JWT authentication.
- Reporting exports are generated on demand from the existing analytics data.
- The UI is designed to remain responsive across common workstation and mobile sizes.