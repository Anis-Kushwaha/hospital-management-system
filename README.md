# 🏥 MediCare Plus — Hospital Management System

A full-stack Hospital Management System designed to streamline hospital operations by connecting patients, doctors, and administrators through a centralized web application.

MediCare Plus provides dedicated dashboards and workflows for appointment booking, doctor management, patient records, consultations, prescriptions, medical tests, billing, and payment tracking.

\<p align="center">   \<strong>React.js • Spring Boot • Java • MySQL • REST APIs\</strong> \</p>

---

## 🌐 Live Demo

| Component            | Link                                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Frontend Application | [https://anis-hms.vercel.app](https://anis-hms.vercel.app)                                                                 |
| Backend API          | [https://medicare-hms-api-8xea.onrender.com](https://medicare-hms-api-8xea.onrender.com)                                   |
| GitHub Repository    | [https://github.com/Anis-Kushwaha/hospital-management-system](https://github.com/Anis-Kushwaha/hospital-management-system) |

> **Note:** The backend is hosted on a free Render instance and may take some time to respond after a period of inactivity.

---

## 📌 Project Overview

Managing hospital operations manually can be time-consuming and difficult to coordinate.

MediCare Plus aims to simplify these processes through a centralized digital platform where:

- Patients can book appointments and access their medical information.
- Doctors can manage assigned appointments and patient consultations.
- Administrators can manage doctors, patients, appointments, and operational workflows.

The application follows a role-based structure with separate dashboards for patients, doctors, and administrators.

---

## ✨ Key Features

### 👤 Patient Module

- Patient registration through the appointment workflow.
- Patient login.
- Online appointment booking.
- Automatic appointment token generation.
- Appointment history and status tracking.
- Access to consultation information.
- Prescription and medical test information.
- Billing and payment tracking.

### 👨‍⚕️ Doctor Module

- Doctor authentication.
- Dedicated doctor dashboard.
- View assigned appointments.
- Manage appointment workflow.
- Doctor availability management.
- Start and complete consultations.
- Record patient diagnosis and consultation notes.
- Add medical tests and prescriptions.

### 🛠️ Admin Module

- Administrative dashboard.
- View and manage appointments.
- Manage doctor records.
- Assign doctors to appointments.
- Monitor appointment statuses.
- Manage patient information.
- Review and verify submitted payment records.

### 🩺 Consultation Management

- Consultation linked to an appointment.
- Diagnosis and medical notes.
- Consultation start and completion tracking.
- Medical test management.
- Prescription management.

### 💳 Billing and Payment Management

- Billing and payment tracking.
- Payment record management.
- Payment verification workflow.
- Administrative payment review.

> Payment functionality is intended for demonstration purposes. It does not represent a production-ready real-money payment gateway.

---

## 🧰 Technology Stack

### Frontend

| Technology   | Purpose                           |
| ------------ | --------------------------------- |
| React.js     | User interface                    |
| JavaScript   | Application logic                 |
| HTML5        | Structure                         |
| CSS3         | Styling and responsive design     |
| Vite         | Development server and build tool |
| React Router | Client-side navigation            |

### Backend

| Technology         | Purpose                         |
| ------------------ | ------------------------------- |
| Java 21            | Backend programming language    |
| Spring Boot        | Backend application framework   |
| Spring Web         | REST API development            |
| Spring Data JPA    | Database operations             |
| Hibernate          | ORM                             |
| Spring Security    | Endpoint security               |
| Maven              | Dependency and build management |
| Jakarta Validation | Input validation                |

### Database and Tools

| Technology         | Purpose                |
| ------------------ | ---------------------- |
| MySQL / TiDB       | Relational database    |
| Git                | Version control        |
| GitHub             | Source code management |
| Postman            | API testing            |
| IntelliJ IDEA      | Backend development    |
| Visual Studio Code | Frontend development   |

---

## 🏗️ System Architecture

The application follows a client-server architecture.

```text
             ┌──────────────────────────┐
             │        Users             │
             │                          │
             │  Patient | Doctor | Admin│
             └────────────┬─────────────┘
                          │
                          ▼
             ┌──────────────────────────┐
             │      React Frontend      │
             │                          │
             │     React + Vite         │
             └────────────┬─────────────┘
                          │
                     REST APIs
                          │
                          ▼
             ┌──────────────────────────┐
             │    Spring Boot Backend   │
             │                          │
             │ Controllers              │
             │ Services                 │
             │ Repositories              │
             │ Entities                 │
             └────────────┬─────────────┘
                          │
                          ▼
             ┌──────────────────────────┐
             │      MySQL / TiDB        │
             │                          │
             │ Patients                 │
             │ Doctors                  │
             │ Appointments              │
             │ Consultations             │
             │ Prescriptions             │
             │ Payments                  │
             └──────────────────────────┘
```

---

## 📂 Project Structure

```text
hospital-management-system/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/hms/hmsbackend/
│       │       ├── controller/
│       │       ├── service/
│       │       ├── repository/
│       │       ├── entity/
│       │       ├── dto/
│       │       └── ...
│       │
│       └── resources/
│           └── application.properties
│
├── hmsF/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   ├── utils/
│   │   └── ...
│   ├── package.json
│   ├── vite.config.js
│   └── ...
│
├── pom.xml
├── mvnw
├── mvnw.cmd
├── Dockerfile
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run the project locally.

### 1. Prerequisites

Make sure you have installed:

- Java Development Kit (JDK) 21
- Node.js and npm
- MySQL Server or a compatible TiDB database
- Git
- IntelliJ IDEA or another Java IDE
- Visual Studio Code or another frontend editor

### 2. Clone the Repository

```bash
git clone https://github.com/Anis-Kushwaha/hospital-management-system.git
```

Navigate into the project:

```bash
cd hospital-management-system
```

### 3. Configure the Database

Create a database:

```sql
CREATE DATABASE hospital_management;
```

Configure the database connection using environment variables:

```text
DB_URL=jdbc:mysql://localhost:3306/hospital_management
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
```

Make sure the JDBC URL and database credentials match your local database configuration.

### 4. Configure the Backend

The Spring Boot backend is located in the repository root.

Set the required environment variables:

```text
DB_URL=jdbc:mysql://localhost:3306/hospital_management
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
```

Run the application on Windows:

```bash
mvnw.cmd spring-boot:run
```

Alternatively, if Maven is installed:

```bash
mvn spring-boot:run
```

The backend will be available at:

```text
http://localhost:8080
```

The API base URL is:

```text
http://localhost:8080/api
```

### 5. Configure the Frontend

Open another terminal:

```bash
cd hmsF
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `hmsF` directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## 🔗 API Overview

The backend exposes REST APIs for communication between the frontend and server.

Some of the application API routes include:

| Module                  | Endpoint                 | Method |
| ----------------------- | ------------------------ | ------ |
| Doctor Authentication   | `/api/auth/doctor/login` | POST   |
| Patient Authentication  | `/api/patients/login`    | POST   |
| Appointment Booking     | `/api/appointments`      | POST   |
| Admin Doctor Management | `/api/admin/doctors`     | GET    |
| Admin Doctor Management | `/api/admin/doctors`     | POST   |

Additional endpoints support appointment management, doctor assignment, consultations, prescriptions, tests, billing, and payment workflows.

> Refer to the backend controllers for the complete and current API specifications.

---

## ☁️ Deployment

The project uses separate hosting services for the frontend and backend.

| Component           | Hosting    |
| ------------------- | ---------- |
| React Frontend      | Vercel     |
| Spring Boot Backend | Render     |
| Database            | TiDB Cloud |

### Frontend Deployment

1. Import the GitHub repository into Vercel.
2. Set the project root directory to `hmsF`.
3. Configure the build command:

```bash
npm run build
```

4. Set the output directory:

```text
dist
```

5. Add the environment variable:

```env
VITE_API_BASE_URL=https://medicare-hms-api-8xea.onrender.com/api
```

6. Deploy the application.

### Backend Deployment

The backend is deployed using the root Dockerfile and Java 21.

Configure these environment variables in the hosting platform:

```text
DB_URL=your_database_jdbc_url
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
```

The application uses the hosting platform's assigned port.

---

## 🔐 Security Notes

- Database credentials should be stored in environment variables.
- Never commit `.env` files, passwords, API secrets, or database credentials.
- Frontend environment variables prefixed with `VITE_` are exposed in the browser bundle.
- Demo authentication configuration must not be treated as production-grade authentication.
- A production deployment should use properly implemented authentication, authorization, password hashing, and secure session or token management.
- Patient information must be protected and handled according to applicable privacy and healthcare regulations.

---

## 🚧 Future Improvements

Potential areas for further development include:

- Production-grade authentication and authorization.
- Secure password reset and account recovery.
- Improved appointment scheduling and doctor availability.
- Advanced analytics and reporting for administrators.
- Downloadable medical reports and invoices.
- Notification and reminder system.
- Automated testing and API documentation.
- Production-ready payment gateway integration.

---

## 🎯 Learning Outcomes

Developing MediCare Plus provided practical experience with:

- Full-stack web application development.
- React frontend development.
- Java and Spring Boot backend development.
- REST API design and integration.
- Relational database design and entity relationships.
- Spring Data JPA and Hibernate.
- Role-based application workflows.
- Debugging and frontend-backend integration.
- Application deployment using cloud hosting platforms.

---

## 👨‍💻 Developer

**Anis Kushwaha**

Computer Science and Engineering Student | Aspiring Software Engineer

- GitHub: [https://github.com/Anis-Kushwaha](https://github.com/Anis-Kushwaha)
- Project Repository: [https://github.com/Anis-Kushwaha/hospital-management-system](https://github.com/Anis-Kushwaha/hospital-management-system)

---

## ⭐ Support

If you find this project interesting, consider giving the repository a ⭐ on GitHub.

Feedback, suggestions, and contributions are welcome!

---

\<p align="center">
&#x20; \<strong>Built with dedication, continuous learning, and a passion for software development. 💙\</strong>
\</p>
