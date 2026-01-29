const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /controllers/register
// Public: Register a new user (minimal, project-scoped)

exports.register = async (req, res) => {
    try {
        // 1. Validate input
        // - email (required)
        // - password (required, min length)
        // - name (removed)
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: 'Bad Request'
            });
        }

        const normalizedEmail = email.toLowerCase();

        // 2. Check if user already exists
        // - If yes, return 409 Conflict
        const user = await User.findOne({ email: normalizedEmail });
        if (user) {
            return res.status(409).json({
                message: 'User already exists'
            });
        }
        // 3. Hash password
        // - Use bcrypt
        // - Never store plain text password
        const hashedPassword = await bcrypt.hash(password, 10);
        // 4. Create user
        // - role defaults to USER
        const newUser = new User({
            email: normalizedEmail,
            passwordHash: hashedPassword
        });
        await newUser.save();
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
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: 'Bad Request'
            });
        }

        const normalizedEmail = email.toLowerCase();

        // 2. Fetch user by email
        // - If not found, return 401 Unauthorized
        const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
        if (!user) {
            return res.status(401).json({
                message: 'Unauthorized'
            });
        }
        // 3. Compare password hash
        // - If mismatch, return 401 Unauthorized
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Unauthorized'
            });
        }

        // 4. Issue JWT
        // - Payload: { userId, role }
        // - Short-lived token is fine for this project
        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: '1h'
        });
        // 5. Success response
        return res.status(200).json({
            token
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
