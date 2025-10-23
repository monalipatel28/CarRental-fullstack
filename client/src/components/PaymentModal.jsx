import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { assets } from '../assets/assets';

const PaymentModal = ({ totalAmount, onClose, onPaymentSuccess }) => {
    const { currency } = useAppContext();
    const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' or 'bank'
    const [upiId, setUpiId] = useState('');
    const [accountHolder, setAccountHolder] = useState('');
    const [accountNumber, setAccountNumber] = useState('');

    const handlePayment = (e) => {
        e.preventDefault();
        // In a real app, you would process the payment here.
        // For this example, we'll just show a success message and call the success callback.
        toast.success('Payment initiated successfully!');
        onClose();
        if (onPaymentSuccess) {
            onPaymentSuccess();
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
                    <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Total Amount: <span className="font-semibold text-primary">{currency}{totalAmount.toFixed(2)}</span></p>

                    {/* Payment Method Tabs */}
                    <div className="flex border-b border-borderColor mb-4">
                        <button
                            onClick={() => setPaymentMethod('upi')}
                            className={`flex-1 py-2 text-sm font-medium ${paymentMethod === 'upi' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 dark:text-gray-400'}`}
                        >
                            UPI
                        </button>
                        <button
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
                                    <label htmlFor="upiId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">UPI ID</label>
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
                                    <label htmlFor="accountHolder" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account Holder Name</label>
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
                                    <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bank Account Number</label>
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
                            className="w-full bg-primary text-white px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors mt-4"
                        >
                            Confirm Payment
                        </button>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default PaymentModal;