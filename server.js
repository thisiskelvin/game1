import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import walletRoutes from './routes/wallet.js';
import gameRoutes from './routes/game.js';


dotenv.config();


const app = express();
app.use(morgan('dev'));
app.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || '*', credentials: true }));


app.get('/', (req, res) => res.json({ status: 'ok', service: 'updown-bet', time: new Date().toISOString() }));


app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/game', gameRoutes);


const start = async () => {
try {
await mongoose.connect(process.env.MONGO_URI);
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on :${port}`));
} catch (e) {
console.error(e);
process.exit(1);
}
};
start();