// middleware/requireUser.js

function requireUser(req, res, next) {
    // Ensure authenticate middleware already ran

    // If req.user.role !== 'USER'
    //   → return 403 Forbidden

    next();
}

module.exports = requireUser;

