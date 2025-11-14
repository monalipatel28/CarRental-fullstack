import React, { useState, useEffect } from 'react';
import { assets } from '../assets/assets.js';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const ActualKmModal = ({ isOpen, onClose, booking, onSuccess }) => {
  const [actualKm, setActualKm] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { axios } = useAppContext();
  
  // Initialize actualKm when booking changes
  useEffect(() => {
    if (booking) {
      setActualKm(booking.estimatedKm || 0);
      console.log("Booking loaded in modal:", booking);
    }
  }, [booking]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || !booking) return;
    
    console.log("Submitting with actualKm:", actualKm, "for booking:", booking._id);
    setIsLoading(true);
    try {
      const { data } = await axios.patch(`/api/bookings/${booking._id}/complete`, {
        actualKm: Number(actualKm)
      });
      
      console.log("Response:", data);
      if (data.success) {
        toast.success('Trip completed successfully!');
        onSuccess(data.booking);
        onClose();
      } else {
        toast.error(data.message || 'Failed to complete trip');
      }
    } catch (error) {
      console.error("Error completing trip:", error);
      toast.error(error.response?.data?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg w-full max-w-md p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <img src={assets.close_icon} alt="Close" className="w-5 h-5" />
        </button>
        
        <h2 className="text-xl font-semibold mb-4">Complete Your Trip</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Enter Actual Kilometers Traveled
            </label>
            <input
              type="number"
              min="0"
              value={actualKm}
              onChange={(e) => setActualKm(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          
          {booking?.car?.pricePerKm > 0 && (
            <div className="mb-4 p-3 bg-gray-50 dark:bg-slate-700 rounded-md">
              <p className="text-sm text-gray-600 dark:text-gray-300">Price Calculation:</p>
              <div className="flex justify-between text-sm mt-1">
                <span>Daily Rate:</span>
                <span>₹{booking.car.pricePerDay} × {Math.ceil((new Date(booking.returnDate) - new Date(booking.pickupDate)) / (1000 * 60 * 60 * 24))} days</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span>Kilometer Rate:</span>
                <span>₹{booking.car.pricePerKm} × {actualKm} km</span>
              </div>
              <div className="flex justify-between font-medium mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                <span>Total:</span>
                <span>₹{booking.car.pricePerDay * Math.ceil((new Date(booking.returnDate) - new Date(booking.pickupDate)) / (1000 * 60 * 60 * 24)) + (booking.car.pricePerKm * actualKm)}</span>
              </div>
            </div>
          )}
          
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-2 rounded-md hover:bg-primary/90 transition-colors disabled:opacity-70"
          >
            {isLoading ? 'Processing...' : 'Complete Trip & Pay'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ActualKmModal;