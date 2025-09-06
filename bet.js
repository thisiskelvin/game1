import mongoose from 'mongoose';


const betSchema = new mongoose.Schema(
{
user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
choice: { type: String, enum: ['UP', 'DOWN'], required: true },
stake: { type: Number, required: true }, // naira
outcome: { type: String, enum: ['UP', 'DOWN'], required: true },
won: { type: Boolean, required: true },
payout: { type: Number, default: 0 }
},
{ timestamps: true }
);


export default mongoose.model('Bet', betSchema);