// middleware/authenticate.js
// Verifies JWT and attaches user context to request

function authenticate(req, res, next) {
  try {
    // 1. Read Authorization header
    // - Expect format: "Bearer <token>"
    // - If missing, return 401 Unauthorized
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        message: 'Unauthorized'
      });
    }

    // 2. Extract token
    // - If malformed, return 401 Unauthorized
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = parts[1];


    // 3. Verify token
    // - Use server-side secret
    // - If invalid or expired, return 401 Unauthorized
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res.status(401).json({
        message: 'Unauthorized'
      });
    }

    // 4. Attach user context
    // - req.user = { userId, role }
    // - Do NOT attach sensitive data
    req.user = decoded;

    // 5. Proceed
    next();

  } catch (err) {
    return res.status(401).json({
      message: 'Unauthorized'
    });
  }
}

module.exports = authenticate;
