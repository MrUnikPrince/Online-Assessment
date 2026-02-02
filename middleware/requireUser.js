// middleware/requireUser.js

function requireUser(req, res, next) {
    // Ensure authenticate middleware already ran

    // If req.user.role !== 'USER'
    //   → return 403 Forbidden
    if (req.user.role !== 'USER') {
        return res.status(403).json({
            message: 'Forbidden'
        });
    }

    next();
}

module.exports = requireUser;

