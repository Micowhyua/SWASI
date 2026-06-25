// middleware/roleMiddleware.js
export const isSuperAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'super_admin') {
        next();
    } else {
        return res.status(403).json({ 
            message: "Akses ditolak. Fitur ini hanya untuk Super Admin." 
        });
    }
};