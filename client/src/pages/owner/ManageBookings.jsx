import React, { useEffect, useState } from 'react'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const ManageBookings = () => {

  const { axios, isOwner } = useAppContext()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchOwnerBookings = async ()=>{
    setLoading(true)
    try {
      console.log("Fetching owner bookings...")
      const { data } = await axios.get('/api/bookings/owner')
      console.log("Owner bookings response:", data)
      if (data.success) {
        if (data.bookings && Array.isArray(data.bookings)) {
          setBookings(data.bookings)
          console.log("Bookings set:", data.bookings)
          if (data.bookings.length === 0) {
            toast.success("No bookings found")
          } else {
            toast.success(`${data.bookings.length} bookings loaded successfully`)
          }
        } else {
          console.error("Invalid bookings data format:", data.bookings)
          toast.error("Invalid booking data received")
          setBookings([])
        }
      } else {
        toast.error(data.message || "Failed to load bookings")
        setBookings([])
      }
    } catch (error) {
      console.error("Error fetching owner bookings:", error)
      toast.error(error.message || "Error loading bookings")
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  const changeBookingStatus = async (bookingId, status)=>{
    try {
      const { data } = await axios.post('/api/bookings/change-status', {bookingId, status})
      if(data.success){
        toast.success(data.message)
        fetchOwnerBookings()
      }else{
        toast.error(data.message)
      }
      
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    if (isOwner) {
      console.log("Owner detected, fetching bookings...")
      fetchOwnerBookings()
    }
  },[isOwner])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      
      <Title title="Manage Bookings" subTitle="Track all customer bookings, approve or cancel requests, and manage booking statuses."/>

      {loading ? (
        <div className='max-w-3xl w-full flex justify-center items-center py-10 border border-borderColor mt-6 rounded-md'>
          <p className='text-gray-500'>Loading bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className='max-w-3xl w-full flex flex-col justify-center items-center py-10 border border-borderColor mt-6 rounded-md'>
          <p className='text-gray-500 mb-2'>No bookings found</p>
          <p className='text-sm text-gray-400'>When customers book your cars, they will appear here</p>
        </div>
      ) : (
        <div className='max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>
          <table className='w-full border-collapse text-left text-sm text-gray-600'>
            <thead className='text-gray-500'>
              <tr>
                <th className="p-3 font-medium">Car</th>
                <th className="p-3 font-medium max-md:hidden">Date Range</th>
                <th className="p-3 font-medium">Total</th>
                <th className="p-3 font-medium max-md:hidden">Payment</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking, index)=>(
                <tr key={booking._id || index} className='border-t border-borderColor text-gray-500'>
                  <td className='p-3 flex items-center gap-3'>
                    {booking.car && booking.car.image ? (
                      <img src={booking.car.image} alt="" className='h-12 w-12 aspect-square rounded-md object-cover'/>
                    ) : (
                      <div className='h-12 w-12 bg-gray-200 rounded-md'></div>
                    )}
                    <p className='font-medium max-md:hidden'>
                      {booking.car ? `${booking.car.brand || ''} ${booking.car.model || ''}` : 'Unknown Car'}
                    </p>
                  </td>

                  <td className='p-3 max-md:hidden'>
                    {booking.pickupDate && booking.returnDate ? 
                      `${booking.pickupDate.split('T')[0]} to ${booking.returnDate.split('T')[0]}` : 
                      'Date not available'}
                  </td>

                  <td className='p-3'>₹{booking.price || 0}</td>

                  <td className='p-3 max-md:hidden'>
                    <span className='bg-gray-100 px-3 py-1 rounded-full text-xs'>offline</span>
                  </td>

                  <td className='p-3'>
                    {booking.status === 'pending' ? (
                      <select 
                        onChange={e=> changeBookingStatus(booking._id, e.target.value)} 
                        value={booking.status} 
                        className='px-2 py-1.5 mt-1 text-gray-500 border border-borderColor rounded-md outline-none'
                      >
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="confirmed">Confirmed</option>
                      </select>
                    ) : (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'
                      }`}>
                        {booking.status || 'Unknown'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  )
}

export default ManageBookings
