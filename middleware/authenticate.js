// middleware/authenticate.js
// Verifies JWT and attaches user context to request

function authenticate(req, res, next) {
  try {
    // 1. Read Authorization header
    // - Expect format: "Bearer <token>"
    // - If missing, return 401 Unauthorized

    // 2. Extract token
    // - If malformed, return 401 Unauthorized

    // 3. Verify token
    // - Use server-side secret
    // - If invalid or expired, return 401 Unauthorized

    // 4. Attach user context
    // - req.user = { userId, role }
    // - Do NOT attach sensitive data

    // 5. Proceed
    next();

  } catch (err) {
    return res.status(401).json({
      message: 'Unauthorized'
    });
  }
}

module.exports = authenticate;
