import mongoose from 'mongoose';
import dotenv from 'dotenv';
import City from '../models/City.js';
import connectDB from '../configs/db.js';

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

// List of major Indian cities with their states
const cities = [
  // Original 30 cities
  { name: 'Mumbai', state: 'Maharashtra' },
  { name: 'Delhi', state: 'Delhi' },
  { name: 'Bangalore', state: 'Karnataka' },
  { name: 'Hyderabad', state: 'Telangana' },
  { name: 'Chennai', state: 'Tamil Nadu' },
  { name: 'Kolkata', state: 'West Bengal' },
  { name: 'Ahmedabad', state: 'Gujarat' },
  { name: 'Pune', state: 'Maharashtra' },
  { name: 'Jaipur', state: 'Rajasthan' },
  { name: 'Lucknow', state: 'Uttar Pradesh' },
  { name: 'Kanpur', state: 'Uttar Pradesh' },
  { name: 'Nagpur', state: 'Maharashtra' },
  { name: 'Indore', state: 'Madhya Pradesh' },
  { name: 'Thane', state: 'Maharashtra' },
  { name: 'Bhopal', state: 'Madhya Pradesh' },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { name: 'Patna', state: 'Bihar' },
  { name: 'Vadodara', state: 'Gujarat' },
  { name: 'Ghaziabad', state: 'Uttar Pradesh' },
  { name: 'Ludhiana', state: 'Punjab' },
  { name: 'Agra', state: 'Uttar Pradesh' },
  { name: 'Nashik', state: 'Maharashtra' },
  { name: 'Faridabad', state: 'Haryana' },
  { name: 'Meerut', state: 'Uttar Pradesh' },
  { name: 'Rajkot', state: 'Gujarat' },
  { name: 'Kalyan-Dombivli', state: 'Maharashtra' },
  { name: 'Vasai-Virar', state: 'Maharashtra' },
  { name: 'Varanasi', state: 'Uttar Pradesh' },
  { name: 'Srinagar', state: 'Jammu and Kashmir' },
  { name: 'Aurangabad', state: 'Maharashtra' },
  
  // 100 more cities
  { name: 'Dhanbad', state: 'Jharkhand' },
  { name: 'Amritsar', state: 'Punjab' },
  { name: 'Navi Mumbai', state: 'Maharashtra' },
  { name: 'Allahabad', state: 'Uttar Pradesh' },
  { name: 'Ranchi', state: 'Jharkhand' },
  { name: 'Howrah', state: 'West Bengal' },
  { name: 'Coimbatore', state: 'Tamil Nadu' },
  { name: 'Jabalpur', state: 'Madhya Pradesh' },
  { name: 'Gwalior', state: 'Madhya Pradesh' },
  { name: 'Vijayawada', state: 'Andhra Pradesh' },
  { name: 'Jodhpur', state: 'Rajasthan' },
  { name: 'Madurai', state: 'Tamil Nadu' },
  { name: 'Raipur', state: 'Chhattisgarh' },
  { name: 'Kota', state: 'Rajasthan' },
  { name: 'Guwahati', state: 'Assam' },
  { name: 'Chandigarh', state: 'Chandigarh' },
  { name: 'Solapur', state: 'Maharashtra' },
  { name: 'Hubli-Dharwad', state: 'Karnataka' },
  { name: 'Mysore', state: 'Karnataka' },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu' },
  { name: 'Bareilly', state: 'Uttar Pradesh' },
  { name: 'Aligarh', state: 'Uttar Pradesh' },
  { name: 'Tiruppur', state: 'Tamil Nadu' },
  { name: 'Moradabad', state: 'Uttar Pradesh' },
  { name: 'Jalandhar', state: 'Punjab' },
  { name: 'Bhubaneswar', state: 'Odisha' },
  { name: 'Salem', state: 'Tamil Nadu' },
  { name: 'Warangal', state: 'Telangana' },
  { name: 'Mira-Bhayandar', state: 'Maharashtra' },
  { name: 'Jalgaon', state: 'Maharashtra' },
  { name: 'Guntur', state: 'Andhra Pradesh' },
  { name: 'Bhiwandi', state: 'Maharashtra' },
  { name: 'Saharanpur', state: 'Uttar Pradesh' },
  { name: 'Gorakhpur', state: 'Uttar Pradesh' },
  { name: 'Bikaner', state: 'Rajasthan' },
  { name: 'Amravati', state: 'Maharashtra' },
  { name: 'Noida', state: 'Uttar Pradesh' },
  { name: 'Jamshedpur', state: 'Jharkhand' },
  { name: 'Bhilai', state: 'Chhattisgarh' },
  { name: 'Cuttack', state: 'Odisha' },
  { name: 'Firozabad', state: 'Uttar Pradesh' },
  { name: 'Kochi', state: 'Kerala' },
  { name: 'Nellore', state: 'Andhra Pradesh' },
  { name: 'Bhavnagar', state: 'Gujarat' },
  { name: 'Dehradun', state: 'Uttarakhand' },
  { name: 'Durgapur', state: 'West Bengal' },
  { name: 'Asansol', state: 'West Bengal' },
  { name: 'Rourkela', state: 'Odisha' },
  { name: 'Nanded', state: 'Maharashtra' },
  { name: 'Kolhapur', state: 'Maharashtra' },
  { name: 'Ajmer', state: 'Rajasthan' },
  { name: 'Akola', state: 'Maharashtra' },
  { name: 'Gulbarga', state: 'Karnataka' },
  { name: 'Jamnagar', state: 'Gujarat' },
  { name: 'Ujjain', state: 'Madhya Pradesh' },
  { name: 'Loni', state: 'Uttar Pradesh' },
  { name: 'Siliguri', state: 'West Bengal' },
  { name: 'Jhansi', state: 'Uttar Pradesh' },
  { name: 'Ulhasnagar', state: 'Maharashtra' },
  { name: 'Jammu', state: 'Jammu and Kashmir' },
  { name: 'Sangli-Miraj & Kupwad', state: 'Maharashtra' },
  { name: 'Mangalore', state: 'Karnataka' },
  { name: 'Erode', state: 'Tamil Nadu' },
  { name: 'Belgaum', state: 'Karnataka' },
  { name: 'Ambattur', state: 'Tamil Nadu' },
  { name: 'Tirunelveli', state: 'Tamil Nadu' },
  { name: 'Malegaon', state: 'Maharashtra' },
  { name: 'Gaya', state: 'Bihar' },
  { name: 'Udaipur', state: 'Rajasthan' },
  { name: 'Kakinada', state: 'Andhra Pradesh' },
  { name: 'Davanagere', state: 'Karnataka' },
  { name: 'Kozhikode', state: 'Kerala' },
  { name: 'Maheshtala', state: 'West Bengal' },
  { name: 'Rajpur Sonarpur', state: 'West Bengal' },
  { name: 'Rajahmundry', state: 'Andhra Pradesh' },
  { name: 'Bokaro', state: 'Jharkhand' },
  { name: 'South Dumdum', state: 'West Bengal' },
  { name: 'Bellary', state: 'Karnataka' },
  { name: 'Patiala', state: 'Punjab' },
  { name: 'Gopalpur', state: 'West Bengal' },
  { name: 'Agartala', state: 'Tripura' },
  { name: 'Bhagalpur', state: 'Bihar' },
  { name: 'Muzaffarnagar', state: 'Uttar Pradesh' },
  { name: 'Bhatpara', state: 'West Bengal' },
  { name: 'Panihati', state: 'West Bengal' },
  { name: 'Latur', state: 'Maharashtra' },
  { name: 'Dhule', state: 'Maharashtra' },
  { name: 'Rohtak', state: 'Haryana' },
  { name: 'Korba', state: 'Chhattisgarh' },
  { name: 'Bhilwara', state: 'Rajasthan' },
  { name: 'Berhampur', state: 'Odisha' },
  { name: 'Muzaffarpur', state: 'Bihar' },
  { name: 'Ahmednagar', state: 'Maharashtra' },
  { name: 'Mathura', state: 'Uttar Pradesh' },
  { name: 'Kollam', state: 'Kerala' },
  { name: 'Avadi', state: 'Tamil Nadu' },
  { name: 'Kadapa', state: 'Andhra Pradesh' },
  { name: 'Kamarhati', state: 'West Bengal' },
  { name: 'Bilaspur', state: 'Chhattisgarh' },
  { name: 'Shahjahanpur', state: 'Uttar Pradesh' },
  { name: 'Satara', state: 'Maharashtra' }
];

// Function to add cities to the database
const addCities = async () => {
  try {
    console.log('Starting to add cities...');
    console.log('MongoDB URI:', process.env.MONGODB_URI);
    
    // Force clear all cities first to ensure a clean slate
    console.log('Clearing existing cities collection...');
    await City.deleteMany({});
    console.log('Cities collection cleared.');
    
    // Count existing cities after clearing
    const existingCount = await City.countDocuments();
    console.log(`Found ${existingCount} existing cities in the database after clearing.`);
    
    let addedCount = 0;
    let errorCount = 0;
    
    // Add each city
    for (const city of cities) {
      try {
        // Create new city without checking if it exists (since we cleared the collection)
        const newCity = new City({
          name: city.name,
          state: city.state,
          country: 'India',
          isActive: true
        });
        
        await newCity.save();
        console.log(`Added city: ${city.name}, ${city.state}`);
        addedCount++;
      } catch (error) {
        console.error(`Error adding city ${city.name}:`, error.message);
        errorCount++;
      }
    }
    
    // Verify cities were added
    const finalCount = await City.countDocuments();
    
    console.log(`\nOperation completed.`);
    console.log(`Added ${addedCount} new cities.`);
    console.log(`Errors encountered: ${errorCount}`);
    console.log(`Total cities in database: ${finalCount}`);
    
    if (finalCount === 0) {
      console.error('WARNING: No cities were added to the database. Check your MongoDB connection.');
    } else {
      console.log('Cities were successfully added to the database!');
    }
    
  } catch (error) {
    console.error('Error in addCities script:', error);
  } finally {
    // Close database connection
    mongoose.connection.close();
    console.log('Database connection closed.');
  }
};

// Run the function
addCities();