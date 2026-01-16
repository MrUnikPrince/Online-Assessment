
// POST /controllers/register
// Public: Register a new user (minimal, project-scoped)

exports.register = async (req, res) => {
    try {
        // 1. Validate input
        // - email (required)
        // - password (required, min length)
        // - name (required)

        // 2. Check if user already exists
        // - If yes, return 409 Conflict

        // 3. Hash password
        // - Use bcrypt
        // - Never store plain text password

        // 4. Create user
        // - role defaults to USER

        // 5. Success response
        return res.status(201).json({
            message: 'User registered successfully'
        });

    } catch (err) {
        return res.status(500).json({
            message: 'Registration failed'
        });
    }
};

// POST /controllers/userController/login
// Public: Authenticate user and issue JWT

exports.login = async (req, res) => {
    try {
        // 1. Validate input (email, password)

        // 2. Fetch user by email
        // - If not found, return 401 Unauthorized

        // 3. Compare password hash
        // - If mismatch, return 401 Unauthorized

        // 4. Issue JWT
        // - Payload: { userId, role }
        // - Short-lived token is fine for this project

        // 5. Success response
        return res.status(200).json({
            token: 'jwt_token_here'
        });

    } catch (err) {
        return res.status(500).json({
            message: 'Login failed'
        });
    }
};

// GET /users (Existing)
exports.getUsers = (req, res) => {
    res.json({
        message: "Get all users",
        users: [
            { id: 1, name: "John Doe" },
            { id: 2, name: "Jane Doe" }
        ]
    });
};
