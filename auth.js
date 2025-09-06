import jwt from 'jsonwebtoken';


export default function auth(req, res, next) {
const token = (req.headers.authorization || '').replace('Bearer ', '');
if (!token) return res.status(401).json({ error: 'No token' });
try {
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // { id, email }
next();
} catch (e) {
return res.status(401).json({ error: 'Invalid token' });
}
}