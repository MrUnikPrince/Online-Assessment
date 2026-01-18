
// middleware/requireAdmin.js

function requireAdmin(req, res, next) {
    // Ensure authenticate middleware already ran

    // If req.user.role !== 'ADMIN'
    //   → return 403 Forbidden

    next();
}

module.exports = requireAdmin;

