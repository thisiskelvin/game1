import mongoose from 'mongoose';


const txSchema = new mongoose.Schema(
{
user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
type: { type: String, enum: ['DEPOSIT', 'WITHDRAWAL'], required: true },
status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'PENDING' },
amount: { type: Number, required: true }, // naira
reference: { type: String },
meta: { type: Object }
},
{ timestamps: true }
);


export default mongoose.model('Transaction', txSchema);