#  Online Assessment Platform — Backend

> A robust, backend-focused online assessment system designed to enforce test integrity, time-bound attempts, and state-driven evaluation.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=jsonwebtokens)

##  Overview

This project prioritizes **correctness** and **backend control** over UI complexity. It serves as a defensible, honest system to practice real backend invariants, handling failure cases, and ensuring fairness in online testing.

### Core Design Concepts

-   ** Backend as Source of Truth**: All timing (`startedAt`, `expiresAt`) is enforced by the server. Client input is never trusted for evaluation.
-   ** State-Driven System**: Attempts move through strict states: `IN_PROGRESS` → `SUBMITTED`. Invalid transitions are rejected.
-   ** Test Snapshotting**: When an attempt starts, a snapshot of the test (questions, correct answers) is stored with the attempt. This ensures deterministic evaluation and protection against admin changes during a live test.

##  Getting Started

### Prerequisites

-   **Node.js** (v14+)
-   **MongoDB** (Local or Atlas)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/MrUnikPrince/Online-Assessment
    cd online-test-assessment
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Create a `.env` file in the root directory (use `.env.example` as a reference):
    ```env
    PORT=8000
    MONGO_URI=mongodb://localhost:27017/online-test
    JWT_SECRET=your_super_secret_key_here
    ```

4.  **Run the Server**
    ```bash
    # Start the server
    node index.js
    
    # Or with nodemon (if installed)
    npx nodemon index.js
    ```

##  API Reference

###  Authentication (`/users`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/users/register` | Register a new user |
| `POST` | `/users/login` | Login and receive a JWT |

###  Tests (`/tests`)

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/tests` | List all published tests | User |
| `POST` | `/tests` | Create a new test draft | **Admin** |
| `POST` | `/tests/:id/publish` | Publish a test (makes it immutable) | **Admin** |
| `PUT` | `/tests/:id/questions` | Add/Update questions in a draft | **Admin** |

###  Attempts (`/attempts`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/tests/:id/attempts` | Start a new attempt |
| `POST` | `/attempts/:id/answers` | Submit answers (incremental save) |
| `POST` | `/attempts/:id/submit` | Finalize submission |
| `GET` | `/attempts/:id/result` | View score and results (after submit) |

##  User Roles

### Admin
-   Create and manage tests.
-   Publish tests to make them available to users.
-   *Note: Cannot modify tests once published to ensure fairness.*

### User
-   Register and log in.
-   Take tests (one attempt per test).
-   Auto-submit on timeout.
-   View results immediately after submission.

##  Security

-   **Password Hashing**: Bcrypt is used for secure password storage.
-   **Authentication**: JWT (JSON Web Tokens) for stateless authentication.
-   **Authorization**: Role-based access control (RBAC) middleware for Admin/User routes.

##  Future Scope
-   Refresh tokens for long-lived sessions.
-   Rate limiting for API protection.
-   Email verification.
-   Comprehensive frontend UI.

---
*Built for backend engineering practice.*
