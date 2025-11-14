import React, { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { assets, dummyCarData } from '../assets/assets'
import Loader from '../components/Loader'
import PaymentModal from '../components/PaymentModal'
import ReviewForm from '../components/ReviewForm'
import ReviewList from '../components/ReviewList'
import CitySelector from '../components/CitySelector'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'

const CarDetails = () => {

  const {id} = useParams()

  const {cars, axios, pickupDate, setPickupDate, returnDate, setReturnDate, pickupLocation, setPickupLocation, returnLocation, setReturnLocation} = useAppContext()

  const navigate = useNavigate()
  const [car, setCar] = useState(null)
  const [reviews, setReviews] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [totalAmount, setTotalAmount] = useState(0)
  const [estimatedKm, setEstimatedKm] = useState(0)
  const [showFullImage, setShowFullImage] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [showPriceBreakdown, setShowPriceBreakdown] = useState(false)
  const [dailyCost, setDailyCost] = useState(0)
  const [kmCost, setKmCost] = useState(0)
  
  // Real-time availability states
  const [availabilityStatus, setAvailabilityStatus] = useState(null) // 'available', 'unavailable', 'checking', null
  const [availabilityReason, setAvailabilityReason] = useState('')
  const [availabilityWarning, setAvailabilityWarning] = useState('')
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [pickupCityId, setPickupCityId] = useState(null)
  const [returnCityId, setReturnCityId] = useState(null)
  
  const debounceTimer = useRef(null)
  const currency = import.meta.env.VITE_CURRENCY
  
  // Use only the single car image
  
  // Function to fetch reviews for the car
  const fetchReviews = async () => {
    try {
      const { data } = await axios.get(`/api/reviews/car/${id}`)
      if (data.success) {
        setReviews(data.reviews)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  const [createdBookingId, setCreatedBookingId] = useState(null);

  const handleSubmit = async (e)=>{
    e.preventDefault();
    
    // Validate availability before proceeding
    if (availabilityStatus === 'unavailable') {
      toast.error(availabilityReason || 'Car is not available for the selected dates and location');
      return;
    }
    
    if (availabilityStatus === 'checking') {
      toast.error('Please wait while we check availability...');
      return;
    }
    
    // Validate required fields
    if (!pickupDate || !returnDate || !pickupLocation || !returnLocation) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    // Calculate total amount
    if (pickupDate && returnDate && car) {
      const picked = new Date(pickupDate);
      const returned = new Date(returnDate);
      const noOfDays = Math.ceil((returned - picked) / (1000 * 60 * 60 * 24));
      
      // Calculate daily cost
      const dailyCost = car.pricePerDay * noOfDays;
      
      // Calculate kilometer cost if applicable
      const kmCost = car.pricePerKm > 0 ? car.pricePerKm * estimatedKm : 0;
      
      // Set total amount
      const total = dailyCost + kmCost;
      setTotalAmount(total);

      // Create booking first (with paymentStatus: 'pending')
      try {
        setIsCalculating(true);
        const {data} = await axios.post('/api/bookings/create', {
          car: id,
          pickupDate: new Date(pickupDate).toISOString(), 
          returnDate: new Date(returnDate).toISOString(),
          estimatedKm: car.pricePerKm > 0 ? estimatedKm : 0,
          pickupLocation,
          returnLocation,
          pickupCity: pickupCityId || car.city?._id,
          returnCity: returnCityId || car.city?._id
        })

        if (data.success){
          setCreatedBookingId(data.booking._id);
          setShowPaymentModal(true);
          setIsCalculating(false);
        }else{
          toast.error(data.message);
          setIsCalculating(false);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || error.message || 'Failed to create booking');
        setIsCalculating(false);
      }
    } else {
      toast.error('Please select pickup and return dates');
    }
  }

  const handlePaymentSuccess = (booking) => {
    // Payment successful, booking is already confirmed by payment verification
    toast.success('Booking confirmed! Payment successful.')
    navigate('/my-bookings', { 
      state: { 
        openActualKmBookingId: booking?._id || createdBookingId,
        paymentSuccess: true 
      } 
    })
  }

  // Function to fetch specific car data if not found in cars array
  const fetchCarById = async () => {
    try {
      const { data } = await axios.get(`/api/user/car/${id}`)
      if (data.success) {
        setCar(data.car)
      } else {
        toast.error(data.message || "Failed to load car details")
      }
    } catch (error) {
      console.error("Error fetching car details:", error)
      toast.error(error.message || "Failed to load car details")
    }
  }

  useEffect(()=>{
    const foundCar = cars.find(car => car._id === id)
    if (foundCar) {
      setCar(foundCar)
    } else {
      fetchCarById()
    }
    // Fetch reviews when component loads or id changes
    fetchReviews()
  },[cars, id, axios])

  // If navigated with dates and openPayment=1, prefill dates and open modal
  useEffect(()=>{
    const params = new URLSearchParams(window.location.search)
    const p = params.get('pickupDate')
    const r = params.get('returnDate')
    const open = params.get('openPayment')
    const pickupLoc = params.get('pickupLocation')
    
    if (p) setPickupDate(p)
    if (r) setReturnDate(r)
    
    // Handle pickupLocation from URL (format: "CityName|cityId")
    if (pickupLoc) {
      if (pickupLoc.includes('|')) {
        const [cityName, cityId] = pickupLoc.split('|')
        setPickupLocation(cityName)
        setPickupCityId(cityId)
        // Set return location to same as pickup if not specified
        if (!returnLocation) {
          setReturnLocation(cityName)
          setReturnCityId(cityId)
        }
      } else {
        setPickupLocation(pickupLoc)
        // Set return location to same as pickup if not specified
        if (!returnLocation) {
          setReturnLocation(pickupLoc)
        }
      }
    }
    
    if (p && r && open && car) {
      const picked = new Date(p)
      const returned = new Date(r)
      const noOfDays = Math.ceil((returned - picked) / (1000 * 60 * 60 * 24))
      
      // Calculate daily cost
      const dailyCost = car.pricePerDay * noOfDays;
      setDailyCost(dailyCost);
      
      // Calculate kilometer cost if applicable
      const kmCost = car.pricePerKm > 0 ? car.pricePerKm * estimatedKm : 0;
      setKmCost(kmCost);
      
      // Set total amount
      const total = dailyCost + kmCost;
      setTotalAmount(total)
      setShowPaymentModal(true)
    }
  }, [car, estimatedKm, returnLocation])
  
  // Real-time availability checker with debouncing
  const checkCarAvailability = useCallback(async () => {
    if (!car || !pickupDate || !returnDate || !pickupLocation || !returnLocation) {
      setAvailabilityStatus(null);
      return;
    }

    setIsCheckingAvailability(true);
    setAvailabilityStatus('checking');

    try {
      const { data } = await axios.post('/api/bookings/check-car-availability', {
        carId: car._id,
        pickupDate: new Date(pickupDate).toISOString(),
        returnDate: new Date(returnDate).toISOString(),
        pickupLocation: pickupLocation,
        returnLocation: returnLocation,
        pickupCity: pickupCityId,
        returnCity: returnCityId
      });

      if (data.success) {
        setAvailabilityStatus(data.available ? 'available' : 'unavailable');
        setAvailabilityReason(data.reason || '');
        setAvailabilityWarning(data.warning || '');
        
        if (!data.available) {
          toast.error(data.reason || 'Car is not available');
        } else if (data.warning) {
          toast(data.warning, { icon: '⚠️' });
        }
      }
    } catch (error) {
      console.error('Error checking availability:', error);
      setAvailabilityStatus('unavailable');
      setAvailabilityReason('Unable to verify availability');
    } finally {
      setIsCheckingAvailability(false);
    }
  }, [car, pickupDate, returnDate, pickupLocation, returnLocation, pickupCityId, returnCityId, axios]);

  // Debounced availability check
  useEffect(() => {
    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Only check if all required fields are filled
    if (car && pickupDate && returnDate && pickupLocation && returnLocation) {
      // Set checking status immediately
      setAvailabilityStatus('checking');
      
      // Debounce the actual API call
      debounceTimer.current = setTimeout(() => {
        checkCarAvailability();
      }, 500); // 500ms debounce
    } else {
      setAvailabilityStatus(null);
    }

    // Cleanup
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [car, pickupDate, returnDate, pickupLocation, returnLocation, pickupCityId, returnCityId, checkCarAvailability]);

  // Interactive price calculator
  useEffect(() => {
    if (pickupDate && returnDate && car) {
      setIsCalculating(true);
      
      // Simulate calculation delay for better UX
      setTimeout(() => {
        const pickupDateObj = new Date(pickupDate);
        const returnDateObj = new Date(returnDate);
        const noOfDays = Math.ceil((returnDateObj - pickupDateObj) / (1000 * 60 * 60 * 24));
        
        const dailyCostValue = noOfDays * car.pricePerDay;
        setDailyCost(dailyCostValue);
        
        let kmCostValue = 0;
        if (car.pricePerKm > 0 && estimatedKm) {
          kmCostValue = car.pricePerKm * estimatedKm;
        }
        setKmCost(kmCostValue);
        
        setTotalAmount(dailyCostValue + kmCostValue);
        setIsCalculating(false);
      }, 500);
    }
  }, [pickupDate, returnDate, car, estimatedKm]);

  return car ? (
    <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-16'>

      <button onClick={()=> navigate(-1)} className='flex items-center gap-2 mb-6 text-gray-500 cursor-pointer'>
        <img src={assets.arrow_icon} alt="" className='rotate-180 opacity-65'/>
        Back to all cars
       </button>

       <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12'>
          {/* Left: Car Image & Details */}
          <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className='lg:col-span-2'>
              {/* Car Image */}
              <div className="relative">
                <motion.img 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  src={car.image} 
                  alt={`${car.brand} ${car.model}`} 
                  className='w-full h-auto md:max-h-100 object-cover rounded-xl mb-2 shadow-md cursor-pointer'
                  onClick={() => setShowFullImage(true)}
                />
              </div>
              
              {/* Spacing after main image */}
              <div className="mb-6"></div>
              
              {/* Fullscreen image modal */}
              {showFullImage && (
                <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={() => setShowFullImage(false)}>
                  <button className="absolute top-4 right-4 text-white text-2xl p-2 bg-black/50 rounded-full">
                    <img src={assets.close_icon} alt="Close" className="w-6 h-6" />
                  </button>
                  <img 
                    src={car.image} 
                    alt={`${car.brand} ${car.model}`}
                    className="max-h-[90vh] max-w-[90vw] object-contain"
                  />
                </div>
              )}
              <motion.div className='space-y-6'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              >
                <div>
                  <h1 className='text-3xl font-bold'>{car.brand} {car.model}</h1>
                  <p className='text-gray-500 text-lg'>{car.category} • {car.year}</p>
                </div>
                <hr className='border-borderColor my-6'/>

                <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
                  {[
                    {icon: assets.users_icon, text: `${car.seating_capacity} Seats`},
                    {icon: assets.fuel_icon, text: car.fuel_type},
                    {icon: assets.car_icon, text: car.transmission},
                    {icon: assets.location_icon, text: car.location},
                  ].map(({icon, text})=>(
                    <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    
                    key={text} className='flex flex-col items-center bg-light p-4 rounded-lg'>
                      <img src={icon} alt="" className='h-5 mb-2'/>
                      {text}
                    </motion.div>
                  ))}
                </div>

                {/* Description */}
                <div>
                  <h1 className='text-xl font-medium mb-3'>Description</h1>
                  <p className='text-gray-500'>{car.description}</p>
                </div>

                {/* Features */}
                <div>
                  <h1 className='text-xl font-medium mb-3'>Features</h1>
                  <ul className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
                    {
                      ["360 Camera", "Bluetooth", "GPS", "Heated Seats", "Rear View Mirror"].map((item)=>(
                        <li key={item} className='flex items-center text-gray-500'>
                          <img src={assets.check_icon} className='h-4 mr-2' alt="" />
                          {item}
                        </li>
                      ))
                    }
                  </ul>
                </div>

                {/* Reviews Section */}
                <div className="mt-8">
                  <h1 className='text-xl font-medium mb-3'>Reviews</h1>
                  {reviews ? (
                    <ReviewList reviews={reviews} />
                  ) : (
                    <div className="p-4 border border-borderColor rounded-lg bg-white dark:bg-slate-800">
                      <p className="text-center text-gray-500">Loading reviews...</p>
                    </div>
                  )}
                  <div className="mt-6">
                    <ReviewForm carId={id} onReviewSubmitted={fetchReviews} />
                  </div>
                </div>

              </motion.div>
          </motion.div>

          {/* Right: Booking Form */}
          <motion.form 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}

          onSubmit={handleSubmit} className='shadow-lg h-max sticky top-18 rounded-xl p-6 space-y-6 text-gray-500'>

            <p className='flex items-center justify-between text-2xl text-gray-800 font-semibold'>₹{car.pricePerDay}<span className='text-base text-gray-400 font-normal'>per day</span></p> 
            {car.pricePerKm > 0 && <p className='text-gray-600 -mt-2'>+₹{car.pricePerKm} per kilometer</p>}
            
            {/* Interactive Price Summary */}
            {(pickupDate && returnDate) && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 bg-light p-4 rounded-lg"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Price Summary</h3>
                  <button 
                    type="button"
                    onClick={() => setShowPriceBreakdown(!showPriceBreakdown)}
                    className="text-primary text-sm flex items-center"
                  >
                    {showPriceBreakdown ? 'Hide details' : 'Show details'}
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ml-1 transition-transform ${showPriceBreakdown ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
                
                {isCalculating ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-pulse flex space-x-2">
                      <div className="h-2 w-2 bg-primary rounded-full"></div>
                      <div className="h-2 w-2 bg-primary rounded-full"></div>
                      <div className="h-2 w-2 bg-primary rounded-full"></div>
                    </div>
                  </div>
                ) : (
                  <>
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: showPriceBreakdown ? 1 : 0, height: showPriceBreakdown ? 'auto' : 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex justify-between py-1 text-sm">
                        <span>Daily rate × days</span>
                        <span>₹{dailyCost}</span>
                      </div>
                      {car.pricePerKm > 0 && estimatedKm > 0 && (
                        <div className="flex justify-between py-1 text-sm">
                          <span>Kilometer rate × km</span>
                          <span>₹{kmCost}</span>
                        </div>
                      )}
                      <div className="border-t border-borderColor my-2"></div>
                    </motion.div>
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <motion.span
                        key={totalAmount}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                        className="text-primary"
                      >
                        ₹{totalAmount}
                      </motion.span>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            <hr className='border-borderColor my-6'/>

            <div className='flex flex-col gap-2'>
              <label htmlFor="pickup-date">Pickup Date</label>
              <input 
                value={pickupDate} 
                onChange={(e)=>setPickupDate(e.target.value)}
                type="date" 
                className='border border-borderColor px-3 py-2 rounded-lg transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none' 
                required 
                id='pickup-date' 
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className='flex flex-col gap-2'>
              <label htmlFor="return-date">Return Date</label>
              <input 
                value={returnDate} 
                onChange={(e)=>setReturnDate(e.target.value)}
                type="date" 
                className='border border-borderColor px-3 py-2 rounded-lg transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none' 
                required 
                id='return-date'
                min={pickupDate || new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className='flex flex-col gap-2'>
              <label htmlFor="pickup-location">Pickup Location</label>
              <CitySelector
                onCitySelect={(cityName, cityId, cityObj) => {
                  setPickupLocation(cityName);
                  setPickupCityId(cityId);
                }}
                placeholder="Select pickup location"
              />
              {pickupLocation && (
                <p className="text-sm text-gray-500 mt-1">{pickupLocation}</p>
              )}
            </div>

            <div className='flex flex-col gap-2'>
              <label htmlFor="return-location">Return Location</label>
              <CitySelector
                onCitySelect={(cityName, cityId, cityObj) => {
                  setReturnLocation(cityName);
                  setReturnCityId(cityId);
                }}
                placeholder="Select return location"
              />
              {returnLocation && (
                <p className="text-sm text-gray-500 mt-1">{returnLocation}</p>
              )}
            </div>

            {/* Availability Status Indicator */}
            {availabilityStatus && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3 rounded-lg ${
                  availabilityStatus === 'available'
                    ? 'bg-green-50 border border-green-200'
                    : availabilityStatus === 'unavailable'
                    ? 'bg-red-50 border border-red-200'
                    : 'bg-yellow-50 border border-yellow-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {availabilityStatus === 'available' && (
                    <>
                      <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-green-700 font-medium">Available</span>
                    </>
                  )}
                  {availabilityStatus === 'unavailable' && (
                    <>
                      <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <span className="text-red-700 font-medium">Not Available</span>
                    </>
                  )}
                  {availabilityStatus === 'checking' && (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600"></div>
                      <span className="text-yellow-700 font-medium">Checking availability...</span>
                    </>
                  )}
                </div>
                {availabilityReason && (
                  <p className={`text-sm mt-2 ${
                    availabilityStatus === 'available' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {availabilityReason}
                  </p>
                )}
                {availabilityWarning && (
                  <p className="text-sm mt-2 text-yellow-600">
                    ⚠️ {availabilityWarning}
                  </p>
                )}
              </motion.div>
            )}

            <div className='flex flex-col gap-2'>
                <label htmlFor="estimated-km">Estimated Kilometers</label>
                <div className="relative">
                  <input 
                    type="number" 
                    className='border border-borderColor px-3 py-2 rounded-lg w-full transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none' 
                    required
                    id='estimated-km'
                    placeholder="Enter estimated kilometers"
                    value={estimatedKm}
                    onChange={(e) => setEstimatedKm(e.target.value)}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-gray-500">km</span>
                  </div>
                </div>
              </div>

            <motion.button 
              whileHover={availabilityStatus === 'available' ? { scale: 1.02 } : {}}
              whileTap={availabilityStatus === 'available' ? { scale: 0.98 } : {}}
              className={`w-full transition-all py-3 font-medium text-white rounded-xl flex items-center justify-center ${
                availabilityStatus === 'available'
                  ? 'bg-primary hover:bg-primary-dull cursor-pointer'
                  : availabilityStatus === 'unavailable'
                  ? 'bg-gray-400 cursor-not-allowed'
                  : availabilityStatus === 'checking'
                  ? 'bg-gray-400 cursor-wait'
                  : 'bg-primary hover:bg-primary-dull cursor-pointer'
              }`}
              type="submit"
              disabled={availabilityStatus === 'unavailable' || availabilityStatus === 'checking'}
            >
              {isCalculating ? (
                <div className="flex items-center">
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Calculating...
                </div>
              ) : availabilityStatus === 'checking' ? (
                <div className="flex items-center">
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Checking Availability...
                </div>
              ) : availabilityStatus === 'unavailable' ? (
                'Not Available'
              ) : (
                'Proceed to Payment'
              )}
            </motion.button>

            <p className='text-center text-sm'>No credit card required to reserve</p>

          </motion.form>
       </div>

      {/* Payment Modal */}
      {showPaymentModal && createdBookingId && (
        <PaymentModal 
          totalAmount={totalAmount} 
          onClose={() => {
            setShowPaymentModal(false);
            setCreatedBookingId(null);
          }}
          onPaymentSuccess={handlePaymentSuccess}
          bookingId={createdBookingId}
          carDetails={car}
        />
      )}

    </div>
  ) : <Loader />
}

export default CarDetails
