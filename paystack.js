import axios from 'axios';


const PAYSTACK_API = 'https://api.paystack.co';


export const paystack = axios.create({
baseURL: PAYSTACK_API,
headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
});


export const toKobo = (naira) => Math.round(Number(naira) * 100);
export const fromKobo = (kobo) => Number(kobo) / 100;