# ExpenseTrack – Personal Expense Management System

ExpenseTrack is a full-stack web application designed to help users manage their personal finances and keep track of their daily expenses. It provides an organized platform for recording expenses, managing categories, monitoring spending, and generating expense reports.

The application is built using **React** for the frontend, **Spring Boot** for the backend, and **PostgreSQL** for database management. It uses JWT-based authentication to secure API access and role-based authorization to manage administrative operations.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Database Configuration](#database-configuration)
- [Running the Application](#running-the-application)
- [API Overview](#api-overview)
- [Security](#security)
- [Expense Reporting](#expense-reporting)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [Author](#author)

---

## Overview

Managing daily expenses manually can make it difficult to understand spending habits and maintain financial records.

ExpenseTrack aims to simplify this process by providing a centralized expense management system where users can:

- Record and manage their expenses.
- Organize expenses using categories.
- View and monitor their expense records.
- Filter expenses using different criteria.
- Generate reports for selected periods.
- Securely access their accounts.

The application also provides administrative functionality for managing users and categories.

## Features

### User Features

- **User Authentication:** Register and log in securely.
- **JWT Authentication:** Authenticate API requests using JSON Web Tokens.
- **Expense Management:** Add, view, update, and delete expense records.
- **Category Management:** Organize expenses into relevant categories.
- **Expense Filtering:** Filter expense records based on available criteria.
- **Expense Reports:** Generate reports using different reporting periods and filters.
- **Account Security:** Access protected application resources through authenticated requests.

### Admin Features

- **User Management:** Access administrative user-management functionality.
- **Category Management:** Create, update, view, and delete categories.
- **Category Images:** Upload and manage category images.
- **Role-Based Access:** Restrict administrative operations to authorized administrators.

### Reporting Features

ExpenseTrack provides flexible expense-reporting options, including:

- Custom date-range reports.
- Selected-month reports.
- Minimum and maximum amount filters.
- Category-based filtering.
- Configurable report formats.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Programming Language | JavaScript |
| Backend | Spring Boot |
| Backend Language | Java |
| Database | PostgreSQL |
| ORM | Spring Data JPA |
| Persistence Provider | Hibernate |
| Authentication | Spring Security |
| Authorization | Role-Based Access Control |
| Token Management | JWT |
| Email Service | Gmail SMTP |
| Backend Build Tool | Maven |
| API Communication | REST API |
| HTTP Client | Axios |

## Application Architecture

ExpenseTrack follows a client-server architecture.

```text
                  ExpenseTrack
                       |
          +------------+------------+
          |                         |
     React Frontend            Spring Boot Backend
          |                         |
       Axios                  REST Controllers
          |                         |
       HTTP/HTTPS             Service Layer
          |                         |
          |                    Repository Layer
          |                         |
          |                    Spring Data JPA
          |                         |
          |                     PostgreSQL
          |
    User Interface
```

### Frontend

The React application provides the user interface and communicates with the backend through REST APIs using Axios.

### Backend

The Spring Boot application handles:

- Business logic.
- Authentication and authorization.
- Expense and category operations.
- User management.
- Report generation.
- Database communication.

### Database

PostgreSQL stores application information, including user accounts, expense records, and categories.

---

## Project Structure

The project is organized into separate frontend and backend applications.

```text
ExpenseTrack/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── ...
│   │   │   └── resources/
│   │   │       └── application.yaml
│   │   │
│   │   └── test/
│   │
│   ├── pom.xml
│   └── .env.example
│
└── README.md
```

*Note: This is a representative structure. Adjust folder names to match your actual repository.*

---

## Getting Started

Follow these instructions to set up and run ExpenseTrack locally.

### Prerequisites

Make sure the following software is installed:

- Java JDK (version compatible with your Spring Boot configuration).
- Node.js and npm.
- PostgreSQL.
- Maven.
- Git.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd ExpenseTrack
```

### 2. Configure the Database

Create a PostgreSQL database:

```sql
CREATE DATABASE "ExpenseTrack";
```

Make sure PostgreSQL is running and that you have the required database credentials.

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Configure the required environment variables before starting the application.

See the [Environment Configuration](#environment-configuration) section.

Build the backend:

```bash
mvn clean install
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend will start on the configured server port.

### 4. Configure the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file and configure the backend API URL:

```env
VITE_API_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access ExpenseTrack.

---

## Environment Configuration

Sensitive information should be stored in environment variables rather than directly in source code.

### Backend Environment Variables

Configure the following values according to your environment:

```env
DB_URL=jdbc:postgresql://localhost:5432/ExpenseTrack
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password

JWT_SECRET=your_secure_jwt_secret

MAIL_USERNAME=your_gmail_address
MAIL_PASSWORD=your_gmail_app_password
```

Make sure the environment-variable names match the placeholders referenced in your `application.yaml`.

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:8080/api
```

### Important Security Notes

- Never commit `.env` files containing actual credentials.
- Add sensitive environment files to `.gitignore`.
- Use a strong JWT secret.
- Use a Gmail App Password where applicable instead of your regular Gmail password.
- Keep `.env.example` files free of real credentials.

---

## Database Configuration

ExpenseTrack uses PostgreSQL as its relational database.

Spring Data JPA and Hibernate handle database persistence and object-relational mapping.

Example configuration:

```yaml
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}

  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    open-in-view: false
```

The actual configuration may contain additional properties, including the PostgreSQL dialect and email settings.

**Note:** `ddl-auto: update` is convenient during development. For production deployments, consider using a controlled database migration strategy.

---

## API Overview

ExpenseTrack exposes REST API endpoints for authentication, category management, expense management, and administration.

Base URL:

```text
http://localhost:8080/api
```

### Authentication APIs

Base path:

```text
/api/auth
```

Responsible for user authentication and account-related operations.

### Category APIs

Base path:

```text
/api/categories
```

Responsible for retrieving and managing category information through the applicable authorized endpoints.

### Expense APIs

Base path:

```text
/api/expenses
```

Responsible for expense-related operations, including creating, retrieving, updating, and deleting expense records.

### Admin User APIs

Base path:

```text
/api/admin/users
```

Responsible for administrative user-management operations.

### Admin Category APIs

Base path:

```text
/api/admin/categories
```

Responsible for administrative category operations, including category creation, updates, deletion, and image uploads.

*For exact HTTP methods, request bodies, and response formats, refer to the corresponding controller classes in the backend source code.*

---

## Security

Security is an important part of ExpenseTrack.

The application uses Spring Security and JWT authentication to protect backend resources.

### JWT Authentication

After successful authentication, the application uses a JWT to authorize subsequent API requests.

The token is included in the request authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Role-Based Authorization

Administrative operations are protected using role-based authorization.

For example:

```java
@PreAuthorize("hasRole('ADMIN')")
```

This ensures that only users with the required administrative role can access protected admin endpoints.

### Password and Credential Security

- Authentication is handled by Spring Security.
- API access is protected through JWT-based authentication.
- Sensitive configuration values are externalized.
- Administrative endpoints require appropriate authorization.

---

## Expense Reporting

ExpenseTrack includes a reporting feature that allows users to generate expense reports based on selected conditions.

Available reporting criteria include:

| Filter | Description |
|---|---|
| Reporting Period | Select the required reporting period. |
| Custom Date Range | Generate a report between two dates. |
| Selected Months | Generate a report for selected months. |
| Minimum Amount | Filter expenses using a minimum amount. |
| Maximum Amount | Filter expenses using a maximum amount. |
| Categories | Include expenses from selected categories. |
| Report Format | Select the supported output format. |

The reporting functionality helps users review their expenses over specific periods and analyze spending records.

---

## Future Enhancements

Potential improvements for future versions include:

- Interactive expense analytics and visual dashboards.
- Monthly and yearly spending comparisons.
- Budget planning and spending alerts.
- Recurring expense management.
- Additional report export formats.
- Automated database backups.
- Expanded automated testing.

---

## Contributing

Contributions and suggestions are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Commit your changes.
5. Push the branch to your fork.
6. Submit a pull request.

---

## Author

**ExpenseTrack**

Developed as a full-stack expense management project using React, Spring Boot, and PostgreSQL.

**GitHub:** [Your GitHub Profile](https://github.com/your-username)

---

## License

This project is available for educational and personal use. Add a license file to the repository if you intend to distribute it under a specific open-source license.