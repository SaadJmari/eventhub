import jwt from 'jsonwebtoken';

export const auth = (req, res, next) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if(!token) return res.status(401).json({message: 'Token manquant'});

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET); next()
    } catch {
        res.status(401).json({message: 'Token invalide'});
    }
};

export const allow = (...roles) => (req, res, next) => {
    roles.includes(req.user.role) ? next() : res.status(403).json({message: "Acces refusé"});
}