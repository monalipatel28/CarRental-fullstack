import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { assets} from '../assets/assets'
import Title from '../components/Title'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'
import PaymentModal from '../components/PaymentModal'
import ActualKmModal from '../components/ActualKmModal'
import PaymentReceipt from '../components/PaymentReceipt'

const MyBookings = () => {

  const { axios, user, currency } = useAppContext()
  const location = useLocation()

  const [bookings, setBookings] = useState([])
  const [isOpen, setIsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showActualKmModal, setShowActualKmModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [processingPayments, setProcessingPayments] = useState(new Set());

  const fetchMyBookings = async ()=>{
    try {
      const { data } = await axios.get('/api/bookings/user')
      if (data.success){
        setBookings(data.bookings)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        const { data } = await axios.delete(`/api/bookings/${bookingId}`);
        if (data.success) {
          toast.success("Booking cancelled successfully!");
          setBookings(prev => prev.filter(b => b._id !== bookingId));
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to cancel booking.");
      }
    }
  };

  const handleRetryPayment = async (booking) => {
    // Simply open payment modal for retry
    setSelectedBooking(booking);
    setShowPaymentModal(true);
  };

  const getPaymentStatusBadge = (paymentStatus) => {
    const statusConfig = {
      'completed': { color: 'bg-green-400/15 text-green-600', text: 'Paid' },
      'pending': { color: 'bg-yellow-400/15 text-yellow-600', text: 'Pending' },
      'processing': { color: 'bg-blue-400/15 text-blue-600', text: 'Processing' },
      'failed': { color: 'bg-red-400/15 text-red-600', text: 'Failed' },
      'refunded': { color: 'bg-gray-400/15 text-gray-600', text: 'Refunded' },
      'partially_refunded': { color: 'bg-orange-400/15 text-orange-600', text: 'Partially Refunded' }
    };

    const config = statusConfig[paymentStatus] || statusConfig['pending'];
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${config.color}`}>
        {config.text}
      </span>
    );
  };

  useEffect(()=>{
    user && fetchMyBookings()
  },[user])

  // If navigated with a booking id, auto-open ActualKmModal for that booking
  useEffect(() => {
    const targetId = location?.state?.openActualKmBookingId
    if (targetId && bookings.length > 0) {
      const target = bookings.find(b => b._id === targetId)
      if (target) {
        setSelectedBooking(target)
        setShowActualKmModal(true)
      }
    }
  }, [location?.state, bookings])

  const handlePaymentClick = (booking) => {
    setSelectedBooking(booking);
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setSelectedBooking(null);
  };

  return (
    <motion.div 
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    
    className='px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm max-w-7xl'>

      <Title title='My Bookings'
       subTitle='View and manage your all car bookings'
       align="left"/>

       <div>
        {bookings.map((booking, index)=>(
          <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.4 }}
          
          key={booking._id} className='grid grid-cols-1 md:grid-cols-4 gap-6 p-6 border border-borderColor rounded-lg mt-5 first:mt-12 bg-white dark:bg-slate-800'>
            {/* Car Image + Info */}

            <div className='md:col-span-1'>
              <div className='rounded-md overflow-hidden mb-3'>
                <img src={booking.car.image} alt="" className='w-full h-auto aspect-video object-cover'/>
              </div>
              <p className='text-lg font-medium mt-2'>{booking.car.brand} {booking.car.model}</p>

              <p className='text-gray-500 dark:text-gray-400'>{booking.car.year} • {booking.car.category} • {`Vijapur`}</p>
            </div>

            {/* Booking Info */}
            <div className='md:col-span-2'>
              <div className='flex items-center gap-2 flex-wrap'>
                <p className='px-3 py-1.5 bg-light rounded'>Booking #{index+1}</p>
                <p className={`px-3 py-1 text-xs rounded-full ${booking.status === 'confirmed' ? 'bg-green-400/15 text-green-600' : booking.status === 'pending' ? 'bg-yellow-400/15 text-yellow-600' : 'bg-red-400/15 text-red-600'}`}>
                  {booking.status}
                </p>
                {booking.paymentStatus && getPaymentStatusBadge(booking.paymentStatus)}
              </div>

              <div className='flex items-start gap-2 mt-3'>
                <img src={assets.calendar_icon_colored} alt="" className='w-4 h-4 mt-1'/>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Rental Period</p>
                  <p>{booking.pickupDate.split('T')[0]} To {booking.returnDate.split('T')[0]}</p>
                </div>
              </div>

              <div className='flex items-start gap-2 mt-3'>
                <img src={assets.location_icon_colored} alt="" className='w-4 h-4 mt-1'/>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Pick-up Location</p>
                  <p>{booking.pickupLocation || booking.car.location}</p>
                </div>
              </div>

              {booking.paymentStatus && (
                <div className='flex items-start gap-2 mt-3'>
                  <svg className="w-4 h-4 mt-1 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                    <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className='text-gray-500 dark:text-gray-400'>Payment Status</p>
                    <p className='text-sm'>
                      {booking.paymentStatus === 'completed' && booking.paidAmount > 0 && (
                        <>Paid: ₹{booking.paidAmount.toFixed(2)}</>
                      )}
                      {booking.paymentStatus === 'failed' && (
                        <span className='text-red-600'>Payment Failed</span>
                      )}
                      {booking.paymentStatus === 'pending' && (
                        <span className='text-yellow-600'>Payment Pending</span>
                      )}
                      {booking.paymentStatus === 'refunded' && booking.refundAmount > 0 && (
                        <>Refunded: ₹{booking.refundAmount.toFixed(2)}</>
                      )}
                    </p>
                    {booking.paymentId && (
                      <p className='text-xs text-gray-400 mt-1'>Transaction: {booking.paymentId.slice(0, 20)}...</p>
                    )}
                  </div>
                </div>
              )}
            </div>

           {/* Price */}
           <div className='md:col-span-1 flex flex-col justify-between gap-6'>
              <div className='text-sm text-gray-500 dark:text-gray-400 text-right'>
                <p>Total Price</p>
                <h1 className='text-2xl font-semibold text-primary'>₹{booking.price}</h1>
                {booking.estimatedKm > 0 && (
                  <p className='text-xs mt-1'>Includes {booking.estimatedKm} km</p>
                )}
                <p>Booked on {booking.createdAt.split('T')[0]}</p>
              </div>
              <div className='flex flex-col gap-2'>
                {/* Payment Action Buttons */}
                {booking.paymentStatus === 'failed' && (
                  <button 
                    onClick={() => handleRetryPayment(booking)}
                    disabled={processingPayments.has(booking._id)}
                    className='px-4 py-2 text-xs font-medium text-blue-600 bg-blue-400/15 rounded-md hover:bg-blue-400/25 transition-colors disabled:opacity-50'>
                    {processingPayments.has(booking._id) ? 'Processing...' : 'Retry Payment'}
                  </button>
                )}
                {booking.paymentStatus === 'pending' && (
                  <button 
                    onClick={() => {
                      setSelectedBooking(booking);
                      setShowPaymentModal(true);
                    }}
                    className='px-4 py-2 text-xs font-medium text-primary bg-primary/15 rounded-md hover:bg-primary/25 transition-colors'>
                    Pay Now
                  </button>
                )}
                {booking.paymentStatus === 'completed' && booking.paymentId && (
                  <button 
                    onClick={() => {
                      setSelectedBooking(booking);
                      setShowReceipt(true);
                    }}
                    className='px-4 py-2 text-xs font-medium text-green-600 bg-green-400/15 rounded-md hover:bg-green-400/25 transition-colors'>
                    View Receipt
                  </button>
                )}

                <div className='flex justify-end gap-2'>
                  <button 
                    onClick={() => handleCancelBooking(booking._id)}
                    className='px-4 py-2 text-xs font-medium text-red-600 bg-red-400/15 rounded-md hover:bg-red-400/25 transition-colors'>
                    Cancel
                  </button>
                  {booking.status === 'confirmed' && (
                    <button 
                      onClick={() => {
                        setSelectedBooking(booking);
                        setShowActualKmModal(true);
                      }}
                      className='px-4 py-2 text-xs font-medium text-green-600 bg-green-400/15 rounded-md hover:bg-green-400/25 transition-colors'>
                      Complete Trip
                    </button>
                  )}
                </div>
              </div>
           </div>


          </motion.div>
        ))}
       </div>

       {showPaymentModal && selectedBooking && (
        <PaymentModal 
          totalAmount={selectedBooking.price}
          bookingId={selectedBooking._id}
          carDetails={selectedBooking.car}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedBooking(null);
          }}
          onPaymentSuccess={(booking) => {
            setBookings(prev => prev.map(b => b._id === booking._id ? booking : b));
            setShowPaymentModal(false);
            setSelectedBooking(null);
            fetchMyBookings(); // Refresh bookings
          }}
        />
       )}

       {showActualKmModal && selectedBooking && (
        <ActualKmModal
          isOpen={showActualKmModal}
          onClose={() => setShowActualKmModal(false)}
          booking={selectedBooking}
          onSuccess={(updatedBooking) => {
            setBookings(prev => prev.map(b => b._id === updatedBooking._id ? updatedBooking : b));
          }}
        />
       )}

       {showReceipt && selectedBooking && (
        <PaymentReceipt
          booking={selectedBooking}
          onClose={() => {
            setShowReceipt(false);
            setSelectedBooking(null);
          }}
        />
       )}
      
    </motion.div>
  )
}

export default MyBookings
