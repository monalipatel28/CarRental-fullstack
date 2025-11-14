import { createContext, useContext, useEffect, useState } from "react";
import axios from 'axios'
import {toast} from 'react-hot-toast'
import { useNavigate } from "react-router-dom";
import { formatPrice, usdToInr } from "../utils/currencyUtils";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL

export const AppContext = createContext();

export const AppProvider = ({ children })=>{

    const navigate = useNavigate()
    const defaultCurrency = 'INR'

    const [token, setToken] = useState(null)
    const [user, setUser] = useState(null)
    const [isOwner, setIsOwner] = useState(false)
    const [showLogin, setShowLogin] = useState(false)
    const [pickupDate, setPickupDate] = useState('')
    const [returnDate, setReturnDate] = useState('')
    const [pickupLocation, setPickupLocation] = useState('')
    const [returnLocation, setReturnLocation] = useState('')
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')
    const [currency, setCurrency] = useState(localStorage.getItem('currency') || defaultCurrency);

    const [cars, setCars] = useState([])
    const [cities, setCities] = useState([])

    const toggleTheme = () => {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      localStorage.setItem('theme', newTheme);
    };
    
    // Function to toggle currency between USD and INR
    const toggleCurrency = () => {
      const newCurrency = currency === 'USD' ? 'INR' : 'USD';
      setCurrency(newCurrency);
      localStorage.setItem('currency', newCurrency);
    };

    // Function to check if user is logged in
    const fetchUser = async ()=>{
        try {
           const {data} = await axios.get('/api/user/data')
           if (data.success) {
            setUser(data.user)
            setIsOwner(data.user.role === 'owner')
           }else{
            // Clear invalid token
            localStorage.removeItem('token')
            setToken(null)
            setUser(null)
            setIsOwner(false)
            axios.defaults.headers.common['Authorization'] = ''
           }
        } catch (error) {
            // If authentication fails, clear token
            if (error.response?.status === 401) {
                localStorage.removeItem('token')
                setToken(null)
                setUser(null)
                setIsOwner(false)
                axios.defaults.headers.common['Authorization'] = ''
            }
            // Don't show error toast on initial load if no token
            if (token) {
                console.error('Failed to fetch user:', error.response?.data?.message || error.message)
            }
        }
    }
    // Function to fetch all cars from the server

    const fetchCars = async () =>{
        try {
            const {data} = await axios.get('/api/user/cars')
            if (data.success) {
                setCars(data.cars)
                return data.cars
            } else {
                toast.error(data.message)
                return []
            }
        } catch (error) {
            console.error("Error fetching cars:", error)
            toast.error(error.message || "Failed to fetch cars")
            return []
        }
    }

    const fetchCities = async () =>{
        try {
            const {data} = await axios.get('/api/user/cities')
            if (data.success) {
                setCities(data.cities)
            } else {
                console.error('Failed to fetch cities:', data.message)
            }
        } catch (error) {
            console.error('Error fetching cities:', error.message)
            // Don't show toast on initial load, just log
        }
    }

    // Function to log out the user
    const logout = ()=>{
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
        setIsOwner(false)
        axios.defaults.headers.common['Authorization'] = ''
        toast.success('You have been logged out')
    }


    // useEffect to retrieve the token from localStorage and fetch initial data
    useEffect(()=>{
        const token = localStorage.getItem('token')
        setToken(token)
        fetchCars()
        fetchCities()
    },[])
    
    // Refresh car data every 30 seconds to ensure it's up to date
    useEffect(() => {
        const intervalId = setInterval(() => {
            fetchCars()
        }, 30000) // 30 seconds
        
        return () => clearInterval(intervalId)
    }, [])

    // useEffect to fetch user data when token is available
    useEffect(()=>{
        if(token){
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
            fetchUser()
        }
    },[token])

    useEffect(() => {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }, [theme]);

    const value = {
        navigate, currency, toggleCurrency, axios, user, setUser,
        token, setToken, isOwner, setIsOwner, fetchUser, showLogin, setShowLogin, logout, fetchCars, cars, setCars, 
        pickupDate, setPickupDate, returnDate, setReturnDate,
        pickupLocation, setPickupLocation, returnLocation, setReturnLocation,
        cities, fetchCities,
        theme, toggleTheme
    }

    return (
    <AppContext.Provider value={value}>
        { children }
    </AppContext.Provider>
    )
}

export const useAppContext = ()=>{
    return useContext(AppContext)
}