import React, { useState, useEffect, useRef } from 'react';
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext';

const CitySelector = ({ onCitySelect, placeholder = "Select pickup location" }) => {
  const { axios, cities: contextCities } = useAppContext();
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCities, setFilteredCities] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch cities from the database
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try to use cities from context first (if already loaded)
        if (contextCities && contextCities.length > 0) {
          const formattedCities = contextCities.map(city => ({
            City: city.name,
            State: city.state,
            _id: city._id,
            originalCity: city
          }));
          setCities(formattedCities);
          setFilteredCities(formattedCities.slice(0, 10));
          setLoading(false);
          return;
        }
        
        // Otherwise fetch from API
        const { data } = await axios.get('/api/user/cities');
        if (data.success && data.cities) {
          const formattedCities = data.cities.map(city => ({
            City: city.name,
            State: city.state,
            _id: city._id,
            originalCity: city
          }));
          setCities(formattedCities);
          setFilteredCities(formattedCities.slice(0, 10));
        } else {
          setError(data.message || 'Failed to load cities');
        }
      } catch (err) {
        setError('Error loading cities. Please try again.');
        console.error('CitySelector error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, [axios, contextCities]);

  // Filter cities based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      // Show all cities when search is empty
      setFilteredCities(cities.slice(0, 10));
      return;
    }
    
    const filtered = cities.filter(city => 
      city.City.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city.State.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCities(filtered);
  }, [searchTerm, cities]);

  const handleCitySelect = (city) => {
    setSearchTerm(city.City);
    onCitySelect(city.City, city._id, city.originalCity);
    setShowDropdown(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          inputRef.current && !inputRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder={placeholder}
          className="w-full border border-gray-200 dark:border-borderColor rounded p-2 pl-10 mt-1 outline-primary bg-transparent"
        />
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <img src={assets.location_icon} alt="Location" className="w-5 h-5 opacity-60" />
        </div>
      </div>
      
      {loading && (
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">Loading cities...</div>
      )}
      
      {error && (
        <div className="mt-2 text-sm text-red-500 dark:text-red-400">
          {error}
        </div>
      )}
      
      {showDropdown && !loading && (
        <div 
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-background border border-gray-200 dark:border-borderColor rounded-md shadow-lg max-h-60 overflow-y-auto"
        >
          {filteredCities.length > 0 ? (
            <ul>
              {filteredCities.map((city, index) => (
                <li 
                  key={city._id || index}
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-gray-700 dark:text-gray-300"
                  onClick={() => handleCitySelect(city)}
                >
                  {city.City}{city.State ? `, ${city.State}` : ''}
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-2 text-gray-500 dark:text-gray-400 text-center">
              {searchTerm ? 'No cities found' : 'Start typing to search cities'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CitySelector;