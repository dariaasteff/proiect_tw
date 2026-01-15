import jwt from 'jsonwebtoken';

//verifica daca cererea are un token JWT valid
export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; //Format: "Bearer TOKEN"

    if (!token) {
        return res.status(401).json({ message: "Acces refuzat. Token lipsă." });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'secret_cheie', (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Token invalid sau expirat." });
        }
        req.user = user; //salvam datele utilizatorului (id, role) in obiectul request
        next();
    });
};

//verifica daca utilizatorul logat are rolul de Organizator (OE)

export const isOrganizer = (req, res, next) => {
    if (req.user && req.user.role === 'OE') {
        next();
    } else {
        return res.status(403).json({ message: "Acces restricționat. Doar organizatorii pot efectua această acțiune." });
    }
};
//verifica daca utilizatorul logat are rolul de Participant
export const isParticipant = (req, res, next) => {
    if (req.user && req.user.role === 'PARTICIPANT') {
        next();
    } else {
        return res.status(403).json({ message: "Acces restricționat. Doar participanții pot efectua această acțiune." });
    }
};