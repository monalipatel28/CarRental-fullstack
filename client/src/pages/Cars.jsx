import React, { useEffect, useState } from 'react'
import Title from '../components/Title'
import { assets, dummyCarData } from '../assets/assets'
import CarCard from '../components/CarCard'
import { useSearchParams } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

const Cars = () => {

  // getting search params from url
  const [searchParams] = useSearchParams()
  const pickupLocation = searchParams.get('pickupLocation')
  const pickupDate = searchParams.get('pickupDate')
  const returnDate = searchParams.get('returnDate')

  const {cars, axios, navigate, user} = useAppContext()

  const [input, setInput] = useState('')

  const isSearchData = pickupLocation && pickupDate && returnDate
  const [filteredCars, setFilteredCars] = useState([])

  const applyFilter = async ()=>{
     
    if(input === ''){
      setFilteredCars(cars)
      return null
    }

    const filtered = cars.slice().filter((car)=>{
      return car.brand.toLowerCase().includes(input.toLowerCase())
      || car.model.toLowerCase().includes(input.toLowerCase())  
      || car.category.toLowerCase().includes(input.toLowerCase())  
      || car.transmission.toLowerCase().includes(input.toLowerCase())
    })
    setFilteredCars(filtered)
  }

  const searchCarAvailablity = async () =>{
    try {
      if (!pickupDate || !returnDate) {
        toast.error('Please select pickup and return dates');
        return;
      }
      
      // Extract cityId and cityName from pickupLocation if it's in format "cityName|cityId"
      let cityIds = [];
      let locationName = pickupLocation;
      let pickupCityId = null;
      
      if (pickupLocation && pickupLocation.includes('|')) {
        const parts = pickupLocation.split('|');
        locationName = parts[0];
        pickupCityId = parts[1];
        if (pickupCityId) {
          cityIds.push(pickupCityId);
        }
      }
      
      // Convert string dates to Date objects for proper comparison
      const formattedPickupDate = new Date(pickupDate).toISOString();
      const formattedReturnDate = new Date(returnDate).toISOString();
      
      // Validate dates
      if (new Date(formattedPickupDate) >= new Date(formattedReturnDate)) {
        toast.error('Return date must be after pickup date');
        return;
      }
      
      const {data} = await axios.post('/api/bookings/check-availability', {
        pickupLocation: locationName, 
        returnLocation: locationName, // Assuming same pickup and return location for now
        pickupDate: formattedPickupDate, 
        returnDate: formattedReturnDate,
        pickupCity: pickupCityId,
        returnCity: pickupCityId,
        cityIds: cityIds.length > 0 ? cityIds : undefined
      })
      
      if (data.success) {
        setFilteredCars(data.availableCars || [])
        
        if(!data.availableCars || data.availableCars.length === 0){
          toast('No cars available for the selected dates and location', { icon: 'ℹ️' })
        }else if(data.availableCars.length === 1){
          const only = data.availableCars[0]
          const locationParam = pickupLocation ? `&pickupLocation=${encodeURIComponent(pickupLocation)}` : ''
          navigate(`/car-details/${only._id}?pickupDate=${encodeURIComponent(pickupDate)}&returnDate=${encodeURIComponent(returnDate)}${locationParam}&openPayment=1`)
          return
        }
        return null
      } else {
        toast.error(data.message || "Failed to check car availability")
        setFilteredCars([])
      }
    } catch (error) {
      console.error("Error checking car availability:", error)
      toast.error(error.response?.data?.message || error.message || "Failed to check car availability")
      setFilteredCars([])
    }
  }

  useEffect(()=>{
    if(isSearchData){
      searchCarAvailablity()
    } else if (cars.length > 0) {
      // If no search parameters but we have cars, show all cars
      setFilteredCars(cars)
    }
  }, [isSearchData, cars])

  useEffect(()=>{
    cars.length > 0 && !isSearchData && applyFilter()
  },[input, cars])

  return (
    <div>

      <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}

      className='flex flex-col items-center py-20 bg-light max-md:px-4'>
        <Title title='Available Cars' subTitle='Browse our selection of premium vehicles available for your next adventure'/>

        <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}

        className='flex items-center bg-white px-4 mt-6 max-w-140 w-full h-12 rounded-full shadow'>
          <img src={assets.search_icon} alt="" className='w-4.5 h-4.5 mr-2'/>

          <input onChange={(e)=> setInput(e.target.value)} value={input} type="text" placeholder='Search by make, model, or features' className='w-full h-full outline-none text-gray-500'/>

          <img src={assets.filter_icon} alt="" className='w-4.5 h-4.5 ml-2'/>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}

      className='px-6 md:px-16 lg:px-24 xl:px-32 mt-10'>

        <p className='text-gray-500 xl:px-20 max-w-7xl mx-auto'>Showing {filteredCars.length} Cars</p>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-4 xl:px-20 max-w-7xl mx-auto'>
          {filteredCars.map((car, index)=> (
            <motion.div key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index, duration: 0.4 }}
            >
              <CarCard car={car}/>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </div>
  )
}

export default Cars
