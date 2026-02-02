
// middleware/requireAdmin.js

function requireAdmin(req, res, next) {
    // Ensure authenticate middleware already ran

    // If req.user.role !== 'ADMIN'
    //   → return 403 Forbidden
    if (req.user.role !== 'ADMIN') {
        return res.status(403).json({
            message: 'Forbidden'
        });
    }

    next();
}

module.exports = requireAdmin;

