import React, { useState, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'

const CitiesCoverage = () => {
  const [cities, setCities] = useState([])
  const [cityCount, setCityCount] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [visibleCities, setVisibleCities] = useState(12)
  const { axios } = useAppContext()

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const { data } = await axios.get('/api/owner/cities')
        if (data.success) {
          setCities(data.cities)
          setCityCount(data.cities.length)
        }
      } catch (error) {
        console.error('Error fetching cities:', error)
      }
    }
    
    fetchCities()
  }, [axios])

  const filteredCities = cities.filter(city => 
    city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    city.state.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const loadMore = () => {
    setVisibleCities(prev => prev + 12)
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Available in {cityCount} Cities Across India</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Our car rental service is now available in {cityCount} cities across India. 
            Find luxury cars for rent no matter where you are in the country.
          </p>
        </div>

        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by city or state..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-5 w-5 absolute right-3 top-3.5 text-gray-400" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCities.slice(0, visibleCities).map(city => (
            <div 
              key={city._id} 
              className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="font-medium text-lg">{city.name}</h3>
              <p className="text-gray-500 text-sm">{city.state}</p>
            </div>
          ))}
        </div>

        {filteredCities.length > visibleCities && (
          <div className="text-center mt-8">
            <button 
              onClick={loadMore}
              className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
            >
              Load More Cities
            </button>
          </div>
        )}

        {filteredCities.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No cities found matching your search.</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default CitiesCoverage