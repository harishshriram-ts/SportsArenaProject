
import api from './api';

// Create a Razorpay order for an existing booking.
export const createPaymentOrder = (bookingId) =>
  api
    .post(`/payments/create-order/${bookingId}`)
    .then((response) => response.data);

// Verify the payment using Razorpay's response.
export const verifyPayment = (paymentDetails) =>
  api
    .post('/payments/verify', paymentDetails)
    .then((response) => response.data);
