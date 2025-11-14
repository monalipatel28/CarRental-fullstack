import React from 'react';
import { motion } from 'framer-motion';

const PaymentReceipt = ({ booking, onClose }) => {
    if (!booking) return null;

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl p-8 relative max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Receipt Header */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-primary mb-2">Payment Receipt</h2>
                    <p className="text-gray-500 dark:text-gray-400">Booking Confirmation</p>
                </div>

                {/* Receipt Details */}
                <div className="space-y-6">
                    {/* Booking Information */}
                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                        <h3 className="text-lg font-semibold mb-3">Booking Details</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Booking ID</p>
                                <p className="font-medium">{booking._id}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Booking Date</p>
                                <p className="font-medium">{formatDate(booking.createdAt)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Status</p>
                                <p className="font-medium capitalize">{booking.status}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Payment Status</p>
                                <p className="font-medium capitalize">{booking.paymentStatus}</p>
                            </div>
                        </div>
                    </div>

                    {/* Car Information */}
                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                        <h3 className="text-lg font-semibold mb-3">Car Details</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Car</p>
                                <p className="font-medium">{booking.car?.brand} {booking.car?.model}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Year</p>
                                <p className="font-medium">{booking.car?.year}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Category</p>
                                <p className="font-medium">{booking.car?.category}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Registration</p>
                                <p className="font-medium">N/A</p>
                            </div>
                        </div>
                    </div>

                    {/* Rental Period */}
                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                        <h3 className="text-lg font-semibold mb-3">Rental Period</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Pickup Date</p>
                                <p className="font-medium">{formatDate(booking.pickupDate)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Return Date</p>
                                <p className="font-medium">{formatDate(booking.returnDate)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Pickup Location</p>
                                <p className="font-medium">{booking.pickupLocation}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Return Location</p>
                                <p className="font-medium">{booking.returnLocation}</p>
                            </div>
                        </div>
                    </div>

                    {/* Payment Information */}
                    {booking.paymentStatus === 'completed' && (
                        <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                            <h3 className="text-lg font-semibold mb-3">Payment Information</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500 dark:text-gray-400">Payment Method</p>
                                    <p className="font-medium capitalize">{booking.paymentMethod?.replace('_', ' ')}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 dark:text-gray-400">Payment Date</p>
                                    <p className="font-medium">{formatDate(booking.paymentDate)}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 dark:text-gray-400">Transaction ID</p>
                                    <p className="font-medium text-xs">{booking.paymentId || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 dark:text-gray-400">Order ID</p>
                                    <p className="font-medium text-xs">{booking.orderId || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Pricing Breakdown */}
                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                        <h3 className="text-lg font-semibold mb-3">Pricing Breakdown</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Total Amount</span>
                                <span className="font-medium">₹{booking.price.toFixed(2)}</span>
                            </div>
                            {booking.paidAmount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-gray-400">Paid Amount</span>
                                    <span className="font-medium text-green-600">₹{booking.paidAmount.toFixed(2)}</span>
                                </div>
                            )}
                            {booking.refundAmount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-gray-400">Refunded Amount</span>
                                    <span className="font-medium text-red-600">-₹{booking.refundAmount.toFixed(2)}</span>
                                </div>
                            )}
                            {booking.estimatedKm > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-gray-400">Estimated Kilometers</span>
                                    <span className="font-medium">{booking.estimatedKm} km</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Total */}
                    <div className="pt-4">
                        <div className="flex justify-between items-center text-lg font-bold">
                            <span>Total Paid</span>
                            <span className="text-primary">₹{(booking.paidAmount - (booking.refundAmount || 0)).toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400">
                    <p>This is a computer-generated receipt and does not require a signature.</p>
                    <p className="mt-2">Thank you for choosing our car rental service!</p>
                </div>

                {/* Print Button */}
                <div className="mt-6 flex justify-center">
                    <button
                        onClick={() => window.print()}
                        className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
                    >
                        Print Receipt
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default PaymentReceipt;

