# ExpenseTrack 💰

**ExpenseTrack** is a full-stack expense management application that helps users track daily expenses, organize spending through categories, and monitor their monthly financial activity. It provides a secure dashboard with expense management, analytics, and role-based access control.

Built with **React 19, Spring Boot, and PostgreSQL**, ExpenseTrack offers a modern and responsive interface backed by a secure REST API.

---

## ✨ Features

### 👤 User Authentication
- User registration and login.
- JWT-based authentication.
- Secure password handling.
- Protected routes.
- Current user profile retrieval.
- Email notifications after registration.
- Login notification emails after every successful login.

### 💸 Expense Management
- Add, view, update, and delete expenses.
- Organize expenses by category.
- Add expense descriptions/notes.
- Filter expenses by category and date range.
- Sort and paginate expense records.
- Input validation and meaningful error handling.
- Soft deletion to preserve historical records.

### 📂 Category Management
- Create custom expense categories.
- Update category names.
- Delete categories when permitted.
- Prevent duplicate category names.
- User-specific category management.

### 📊 Dashboard & Analytics
- Monthly expense summary.
- Total spending overview.
- Category-wise expense breakdown.
- Recent expense records.
- Visual spending analytics.
- Monthly filtering.

### 🛡️ Admin Dashboard
- Admin-only dashboard.
- View registered users.
- Update user names and roles.
- Soft-delete user accounts.
- Role-based access control.
- Protection against unauthorized administrative actions.

### 📧 Email Notifications
- Welcome email after successful registration.
- Detailed login notification after every successful login.
- Login date and time.
- IP address.
- Browser and operating system information.
- Device type and User-Agent details.
- Gmail SMTP integration.

### ⚙️ Backend & Security
- RESTful API architecture.
- Spring Security and JWT.
- Role-based authorization (`USER`, `ADMIN`).
- Global exception handling.
- Centralized API response structure.
- Request validation.
- Application logging using Logback.
- Console and rolling file logging.
- Soft-delete implementation for users, categories, and expenses.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, JavaScript, Vite |
| Styling | Tailwind CSS |
| UI & Icons | Lucide React |
| Routing | React Router DOM |
| API Integration | Axios |
| Forms & Validation | React Hook Form, Zod |
| Charts | Recharts |
| Notifications | React Hot Toast |
| Backend | Java, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| Email | JavaMailSender, Gmail SMTP |
| Logging | SLF4J, Logback |
| Build Tool | Maven |

---

## 📁 Project Structure

```text
ExpenseTrack/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/expensetrack/ExpenseTrack/
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── dto/
│   │       │       ├── entity/
│   │       │       ├── exception/
│   │       │       ├── mapper/
│   │       │       ├── repository/
│   │       │       ├── security/
│   │       │       └── service/
│   │       └── resources/
│   │           ├── application.yml
│   │           └── logback-spring.xml
│   └── pom.xml
│
└── README.md
```

*The structure above is a suggested representation. Adjust folder names to match your actual repository.*

---

## 🚀 Getting Started

Follow these instructions to run ExpenseTrack locally.

### Prerequisites

Make sure you have installed:

- Java 17 or compatible version required by your Spring Boot project.
- Node.js and npm.
- PostgreSQL.
- Maven.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ExpenseTrack.git

cd ExpenseTrack
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure your PostgreSQL database and update your application configuration.

Example `application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/expensetrack
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}

  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
```

Configure the required environment variables:

```env
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password

MAIL_USERNAME=your_gmail_address
MAIL_PASSWORD=your_gmail_app_password
```

For Gmail SMTP, use a Google App Password rather than your regular Gmail password.

Run the backend:

```bash
mvn spring-boot:run
```

Backend default URL:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

Frontend default URL:

```text
http://localhost:5173
```

---

## 🔗 API Endpoints

All endpoints use the base URL:

```text
http://localhost:8080/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate user |
| GET | `/auth/me` | Get current user |

### Expenses

| Method | Endpoint | Description |
|---|---|---|
| POST | `/expenses` | Create expense |
| GET | `/expenses` | Get expenses |
| GET | `/expenses/{id}` | Get expense by ID |
| PUT | `/expenses/{id}` | Update expense |
| DELETE | `/expenses/{id}` | Soft-delete expense |
| GET | `/expenses/summary` | Get monthly summary |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| POST | `/categories` | Create category |
| GET | `/categories` | Get categories |
| PUT | `/categories/{id}` | Update category |
| DELETE | `/categories/{id}` | Soft-delete category |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/users` | Get active users |
| PUT | `/admin/users/{userId}` | Update user |
| DELETE | `/admin/users/{userId}` | Soft-delete user |

**Note:** All expense and category endpoints require authentication. Administrative endpoints require the `ADMIN` role.

---

## 🔐 Security

ExpenseTrack implements multiple security measures:

- JWT authentication for securing API requests.
- Password hashing.
- Spring Security authorization.
- Role-based access control.
- Backend validation and exception handling.
- User-specific resource ownership checks.
- Soft deletion instead of permanent record deletion.
- Protection against unauthorized role assignment.
- Sensitive configuration stored through environment variables.

---

## 📧 Email Configuration

ExpenseTrack uses Gmail SMTP for automated email notifications.

SMTP configuration:

```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: ${MAIL_USERNAME}
    password: ${MAIL_PASSWORD}
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true
```

Generate a Gmail App Password through your Google Account security settings.

**Never commit SMTP credentials, database passwords, JWT secrets, or other sensitive configuration to GitHub.**

---

## 📝 Logging

ExpenseTrack uses SLF4J and Logback for application logging.

Logging includes:

- Application events.
- Successful and failed authentication events.
- API request information.
- Validation and application exceptions.
- Database-related errors.
- Unexpected application failures.

Log files are configured with rolling policies to manage file size and retention.

---

## 🔮 Future Enhancements

- Export expenses to PDF and Excel.
- Budget planning and tracking.
- Recurring expense management.
- Advanced filtering and analytics.
- Data visualization improvements.
- Deployment with Docker.
- Automated testing and CI/CD integration.

---

## 👨‍💻 Author

**Urvish Patel**

GitHub: [patelurvish0706](https://github.com/patelurvish)

---

## 📄 License

This project is available under the MIT License. Add a `LICENSE` file to the repository if you choose to distribute it under that license.

---

<p align="center">
  <strong>ExpenseTrack — Track Smarter. Spend Better. 💰</strong>
</p>
