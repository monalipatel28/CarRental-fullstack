import React, { useEffect, useState } from 'react'
import { assets} from '../assets/assets'
import Title from '../components/Title'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'
import PaymentModal from '../components/PaymentModal'

const MyBookings = () => {

  const { axios, user, currency } = useAppContext()

  const [bookings, setBookings] = useState([])
  const [isOpen, setIsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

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

  const totalAmount = bookings.reduce((sum, booking) => sum + booking.price, 0);

  useEffect(()=>{
    user && fetchMyBookings()
  },[user])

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

       {bookings.length > 0 && (
        <div className='mt-12 flex flex-col md:flex-row justify-between items-center p-6 border border-borderColor rounded-lg gap-4 bg-white dark:bg-slate-800'>
          <div>
              <p className='text-gray-500 dark:text-gray-400'>Total Amount</p>
              <h2 className='text-3xl font-semibold text-primary'>{currency}{totalAmount.toFixed(2)}</h2>
          </div>
          <button 
            onClick={() => setShowPaymentModal(true)}
            className='bg-primary text-white px-8 py-3 rounded-md font-medium hover:bg-primary/90 transition-colors w-full md:w-auto'>
              Proceed to Payment
          </button>
        </div>
       )}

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
              <div className='flex items-center gap-2'>
                <p className='px-3 py-1.5 bg-light rounded'>Booking #{index+1}</p>
                <p className={`px-3 py-1 text-xs rounded-full ${booking.status === 'confirmed' ? 'bg-green-400/15 text-green-600' : 'bg-red-400/15 text-red-600'}`}>{booking.status}</p>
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
                  <p>{booking.car.location}</p>
                </div>
              </div>
            </div>

           {/* Price */}
           <div className='md:col-span-1 flex flex-col justify-between gap-6'>
              <div className='text-sm text-gray-500 dark:text-gray-400 text-right'>
                <p>Total Price</p>
                <h1 className='text-2xl font-semibold text-primary'>{currency}{booking.price}</h1>
                <p>Booked on {booking.createdAt.split('T')[0]}</p>
              </div>
              <div className='flex justify-end gap-2'>
                <button 
                  onClick={() => handleCancelBooking(booking._id)}
                  className='px-4 py-2 text-xs font-medium text-red-600 bg-red-400/15 rounded-md hover:bg-red-400/25 transition-colors'>
                  Remove
                </button>
                <button 
                  onClick={() => toast.error("Re-booking not implemented yet!")}
                  className='px-4 py-2 text-xs font-medium text-green-600 bg-green-400/15 rounded-md hover:bg-green-400/25 transition-colors'>
                  Add
                </button>
              </div>
           </div>


          </motion.div>
        ))}
       </div>

       {showPaymentModal && (
        <PaymentModal 
          totalAmount={totalAmount}
          onClose={() => setShowPaymentModal(false)}
        />
       )}
      
    </motion.div>
  )
}

export default MyBookings
