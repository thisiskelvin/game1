import { Router } from 'express';
import express from 'express';
import crypto from 'crypto';
import paystack from '../utils/paystack'; // adjust path as needed
import User from '../models/User'; // adjust path as needed
import Transaction from '../models/transaction'; // adjust path as needed
import auth from '../middleware/auth'; // adjust path as needed

const router = Router();

export default router;

// Verify transaction endpoint
router.post('/verify', async (req, res) => {
  try {
	const { reference } = req.body;
	const tx = await Transaction.findOne({ reference });
	if (!tx) return res.status(404).json({ error: 'Transaction not found' });
	if (tx.status === 'SUCCESS') return res.json({ ok: true });

	const verify = await paystack.get(`/transaction/verify/${reference}`);
	if (verify.data.data.status === 'success') {
	  const user = await User.findById(tx.user);
	  user.balance += tx.amount;
	  await user.save();
	  tx.status = 'SUCCESS';
	  tx.meta = verify.data.data;
	  await tx.save();
	  return res.json({ ok: true });
	}
	res.status(400).json({ ok: false, status: verify.data.data.status });
  } catch (e) {
	res.status(500).json({ error: e.response?.data || e.message });
  }
});


// Webhook (Paystack -> our server)
router.post('/webhook', express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }), async (req, res) => {
try {
const signature = req.headers['x-paystack-signature'];
const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY).update(req.rawBody).digest('hex');
if (hash !== signature) return res.status(401).send('Invalid signature');


const event = req.body?.event;
if (event === 'charge.success') {
const reference = req.body.data.reference;
const tx = await Transaction.findOne({ reference });
if (tx && tx.status !== 'SUCCESS') {
const user = await User.findById(tx.user);
user.balance += tx.amount;
await user.save();
tx.status = 'SUCCESS';
tx.meta = req.body.data;
await tx.save();
}
}
res.sendStatus(200);
} catch (e) { res.sendStatus(500); }
});


// Request withdrawal (manual or Paystack Transfer integration)
router.post('/withdraw', auth, async (req, res) => {
try {
const { amount, accountName, accountNumber, bankCode } = req.body;
const naira = Number(amount);
if (!naira || naira < 500) return res.status(400).json({ error: 'Minimum withdrawal is ₦500' });


const user = await User.findById(req.user.id);
if (user.balance < naira) return res.status(400).json({ error: 'Insufficient balance' });


// Save bank info (basic — in production do KYC + name enquiry)
user.bank = { accountName, accountNumber, bankCode };
user.balance -= naira; // hold funds
await user.save();
const tx = await Transaction.create({
  user: user._id,
  type: 'WITHDRAWAL',
  amount: naira,
  status: 'PENDING',
  meta: {
	accountName,
	accountNumber,
	bankCode
  }
});

res.json({ ok: true, tx });
} catch (e) {
  res.status(500).json({ error: e.message });
}
});