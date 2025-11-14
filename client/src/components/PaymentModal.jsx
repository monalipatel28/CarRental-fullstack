import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';

const PaymentModal = ({ totalAmount, onClose, onPaymentSuccess, bookingId, carDetails }) => {
    const { currency, axios, user } = useAppContext();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' or 'bank'
    const [upiId, setUpiId] = useState('');
    const [accountHolder, setAccountHolder] = useState('');
    const [accountNumber, setAccountNumber] = useState('');

    const handlePayment = async (e) => {
        e.preventDefault();
        
        if (!bookingId) {
            toast.error('Booking ID is required for payment');
            return;
        }

        setLoading(true);

        try {
            // Simulate payment processing
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Update booking payment status
            const { data } = await axios.patch(`/api/bookings/${bookingId}/payment`, {
                paymentMethod: paymentMethod,
                paymentStatus: 'completed',
                paidAmount: totalAmount
            });

            if (data.success) {
                toast.success('Payment successful! Booking confirmed.');
                onClose();
                if (onPaymentSuccess) {
                    onPaymentSuccess(data.booking);
                }
                navigate('/my-bookings', { 
                    state: { 
                        openActualKmBookingId: bookingId,
                        paymentSuccess: true 
                    } 
                });
            } else {
                toast.error(data.message || 'Payment failed');
            }
        } catch (error) {
            console.error('Payment error:', error);
            toast.error(error.response?.data?.message || 'Payment failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 50 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 50 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md p-6 relative"
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
                >
                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <h2 className="text-2xl font-bold text-center text-primary mb-2">Complete Your Payment</h2>
                    <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
                        Total Amount: <span className="font-semibold text-primary">₹{totalAmount.toFixed(2)}</span>
                    </p>

                    {carDetails && (
                        <div className="mb-4 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                <span className="font-medium">Car:</span> {carDetails.brand} {carDetails.model}
                            </p>
                            {bookingId && (
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    <span className="font-medium">Booking ID:</span> {bookingId}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Payment Method Tabs */}
                    <div className="flex border-b border-borderColor mb-4">
                        <button
                            type="button"
                            onClick={() => setPaymentMethod('upi')}
                            className={`flex-1 py-2 text-sm font-medium ${paymentMethod === 'upi' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 dark:text-gray-400'}`}
                        >
                            UPI
                        </button>
                        <button
                            type="button"
                            onClick={() => setPaymentMethod('bank')}
                            className={`flex-1 py-2 text-sm font-medium ${paymentMethod === 'bank' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 dark:text-gray-400'}`}
                        >
                            Bank Transfer
                        </button>
                    </div>

                    <form onSubmit={handlePayment}>
                        {paymentMethod === 'upi' ? (
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="upiId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        UPI ID
                                    </label>
                                    <input
                                        type="text"
                                        id="upiId"
                                        value={upiId}
                                        onChange={(e) => setUpiId(e.target.value)}
                                        className="w-full px-3 py-2 border border-borderColor rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-transparent"
                                        placeholder="yourname@bank"
                                        required
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="accountHolder" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Account Holder Name
                                    </label>
                                    <input
                                        type="text"
                                        id="accountHolder"
                                        value={accountHolder}
                                        onChange={(e) => setAccountHolder(e.target.value)}
                                        className="w-full px-3 py-2 border border-borderColor rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-transparent"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Bank Account Number
                                    </label>
                                    <input
                                        type="text"
                                        id="accountNumber"
                                        value={accountNumber}
                                        onChange={(e) => setAccountNumber(e.target.value)}
                                        className="w-full px-3 py-2 border border-borderColor rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-transparent"
                                        placeholder="1234567890"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || !bookingId}
                            className={`w-full bg-primary text-white px-4 py-3 rounded-md font-medium transition-colors mt-4 ${
                                loading || !bookingId
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'hover:bg-primary/90 cursor-pointer'
                            }`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing Payment...
                                </span>
                            ) : (
                                'Confirm Payment'
                            )}
                        </button>
                    </form>

                    <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
                        By proceeding, you agree to our terms and conditions
                    </p>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default PaymentModal;