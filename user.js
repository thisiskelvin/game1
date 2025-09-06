import mongoose from 'mongoose';


const userSchema = new mongoose.Schema(
{
email: { type: String, unique: true, required: true },
passwordHash: { type: String, required: true },
balance: { type: Number, default: 0 }, // in Naira
bank: {
accountName: String,
accountNumber: String,
bankCode: String
}
},
{ timestamps: true }
);


export default mongoose.model('User', userSchema);