import imagekit from "../configs/imageKit.js";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import User from "../models/User.js";
import City from "../models/City.js";
import fs from "fs";


// API to Change Role of User
export const changeRoleToOwner = async (req, res)=>{
    try {
        const {_id} = req.user;
        await User.findByIdAndUpdate(_id, {role: "owner"})
        res.json({success: true, message: "Now you can list cars"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to List Car

export const addCar = async (req, res)=>{
    try {
        const _id = req.user?._id || null;
        // Parse carData from FormData (sent as JSON string)
        let car = req.body.carData ? JSON.parse(req.body.carData) : req.body;
        const imageFile = req.file;
        let image = null;

        if (imageFile) {
            // Upload Image to ImageKit
            const fileBuffer = fs.readFileSync(imageFile.path)
            const response = await imagekit.upload({
                file: fileBuffer,
                fileName: imageFile.originalname,
                folder: '/cars'
            })

            // optimization through imagekit URL transformation
            var optimizedImageUrl = imagekit.url({
                path : response.filePath,
                transformation : [
                    {width: '1280'}, // Width resizing
                    {quality: 'auto'}, // Auto compression
                    { format: 'webp' }  // Convert to modern format
                ]
            });

            image = optimizedImageUrl;
        }

        // Convert string numbers to actual numbers for validation
        car.year = parseInt(car.year) || 0;
        car.pricePerDay = parseFloat(car.pricePerDay) || 0;
        car.pricePerKm = parseFloat(car.pricePerKm) || 0;
        car.seating_capacity = parseInt(car.seating_capacity) || 0;

        // Use the cityId if provided, otherwise keep location for backward compatibility
        const cityId = car.cityId; // Store before removing from car object
        if (!car.location) {
            car.location = '';
        }
        
        // Remove cityId from car object as it's not part of the schema
        delete car.cityId;
    
        await Car.create({ ...car, owner: _id, image, city: cityId || undefined })
    
        res.json({success: true, message: "Car Added"})
    
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to List Owner Cars
export const getOwnerCars = async (req, res)=>{
    try {
        const ownerId = req.user?._id
        const query = ownerId ? { owner: ownerId } : {}
        const cars = await Car.find(query).populate('city')
        res.json({success: true, cars})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to Toggle Car Availability
export const toggleCarAvailability = async (req, res) =>{
    try {
        const {_id} = req.user;
        const {carId} = req.body
        const car = await Car.findById(carId)
    
        // Checking is car belongs to the user
        if(car.owner.toString() !== _id.toString()){
            return res.json({ success: false, message: "Unauthorized" });
        }
    
        // Use the correct schema field name
        car.isAvailable = !car.isAvailable;
        await car.save()
    
        res.json({success: true, message: "Availability Toggled"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// Api to delete a car
export const deleteCar = async (req, res) =>{
    try {
        const {_id} = req.user;
        const {carId} = req.body
        const car = await Car.findById(carId)
    
        // Checking is car belongs to the user
        if(car.owner.toString() !== _id.toString()){
            return res.json({ success: false, message: "Unauthorized" });
        }
    
        car.owner = null;
        // Mark car unavailable using correct field
        car.isAvailable = false;
    
        await car.save()
    
        res.json({success: true, message: "Car Removed"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to get Dashboard Data
export const getDashboardData = async (req, res) =>{
    try {
        const ownerId = req.user?._id || null;
    
        const carQuery = ownerId ? { owner: ownerId } : {};
        const bookingQuery = ownerId ? { owner: ownerId } : {};
    
        const cars = await Car.find(carQuery).populate('city')
        const bookings = await Booking.find(bookingQuery)
            .populate({ path: 'car', populate: { path: 'city' } })
            .sort({ createdAt: -1 });
    
        const pendingBookings = await Booking.find({ ...bookingQuery, status: "pending" })
        const completedBookings = await Booking.find({ ...bookingQuery, status: "confirmed" })
    
        // Calculate monthlyRevenue from bookings where status is confirmed
        const monthlyRevenue = bookings.slice().filter(booking => booking.status === 'confirmed').reduce((acc, booking)=> acc + booking.price, 0)
    
        const dashboardData = {
            totalCars: cars.length,
            totalBookings: bookings.length,
            pendingBookings: pendingBookings.length,
            completedBookings: completedBookings.length,
            recentBookings: bookings.slice(0,3),
            monthlyRevenue
        }
    
        res.json({ success: true, dashboardData });
    
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update user image

export const updateUserImage = async (req, res)=>{
    try {
        const { _id } = req.user;
    
        const imageFile = req.file;
    
        // Upload Image to ImageKit
        const fileBuffer = fs.readFileSync(imageFile.path)
        const response = await imagekit.upload({
            file: fileBuffer,
            fileName: imageFile.originalname,
            folder: '/users'
        })
    
        // optimization through imagekit URL transformation
        var optimizedImageUrl = imagekit.url({
            path : response.filePath,
            transformation : [
                {width: '400'}, // Width resizing
                {quality: 'auto'}, // Auto compression
                { format: 'webp' }  // Convert to modern format
            ]
        });
    
        const image = optimizedImageUrl;
    
        await User.findByIdAndUpdate(_id, {image});
        res.json({success: true, message: "Image Updated" })
    
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}   

// Cities management (owner-only simple endpoints)
export const listCities = async (req, res) =>{
    try {
        // Public view: allow without login; if logged in and owner, same result
        const cities = await City.find({isActive: true}).sort({ name: 1 })
        res.json({success: true, cities})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

export const createCity = async (req, res) =>{
    try {
        if(req.user.role !== 'owner') return res.json({success:false, message:'Unauthorized'})
        const { name, state, country } = req.body
        if(!name) return res.json({success:false, message:'City name is required'})
        const existing = await City.findOne({ name: name.trim() })
        if(existing){
            return res.json({success: true, city: existing})
        }
        const city = await City.create({ name: name.trim(), state: state || '', country: country || 'India', isActive: true })
        res.json({success: true, city})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

export const deleteCity = async (req, res) =>{
    try {
        if(req.user.role !== 'owner') return res.json({success:false, message:'Unauthorized'})
        const { cityId } = req.body
        if(!cityId) return res.json({success:false, message:'cityId is required'})
        await City.findByIdAndUpdate(cityId, { isActive: false })
        res.json({success: true, message: 'City removed'})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update car city / location
export const updateCarCity = async (req, res) => {
    try {
        const { _id } = req.user;
        const { carId, city, cityId } = req.body;
    
        const car = await Car.findById(carId);
        if (!car) return res.json({ success: false, message: "Car not found" });
        if (car.owner.toString() !== _id.toString()) return res.json({ success: false, message: "Unauthorized" });
    
        car.location = city;
        car.city = cityId || undefined;
        await car.save();
    
        res.json({ success: true, message: "Location updated" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}

// ---------- booking lifecycle ----------

export const confirmBooking = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const booking = await Booking.findById(req.params.id).populate('car');
        if (!booking) return res.json({ success: false, message: 'Booking not found' });
        if (booking.car.owner.toString() !== ownerId.toString()) return res.json({ success: false, message: 'Unauthorized' });
        if (booking.status !== 'pending') return res.json({ success: false, message: 'Can only confirm pending bookings' });
    
        booking.status = 'confirmed';
        await booking.save();
    
        // optional: block the car
        // await Car.findByIdAndUpdate(booking.car._id, { isAvailable: false });

        res.json({ success: true, message: 'Booking confirmed' });
    } catch (err) {
        console.log(err.message);
        res.json({ success: false, message: err.message });
    }
};

export const rejectBooking = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const booking = await Booking.findById(req.params.id).populate('car');
        if (!booking) return res.json({ success: false, message: 'Booking not found' });
        if (booking.car.owner.toString() !== ownerId.toString()) return res.json({ success: false, message: 'Unauthorized' });
        if (booking.status !== 'pending') return res.json({ success: false, message: 'Can only reject pending bookings' });

        booking.status = 'rejected';
        await booking.save();
        res.json({ success: true, message: 'Booking rejected' });
    } catch (err) {
        console.log(err.message);
        res.json({ success: false, message: err.message });
    }
};

export const completeBooking = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const booking = await Booking.findById(req.params.id).populate('car');
        if (!booking) return res.json({ success: false, message: 'Booking not found' });
        if (booking.car.owner.toString() !== ownerId.toString()) return res.json({ success: false, message: 'Unauthorized' });
        if (booking.status !== 'confirmed') return res.json({ success: false, message: 'Can only complete confirmed bookings' });

        booking.status = 'completed';
        await booking.save();

        // optional: free the car again
        // await Car.findByIdAndUpdate(booking.car._id, { isAvailable: true });

        res.json({ success: true, message: 'Booking completed' });
    } catch (err) {
        console.log(err.message);
        res.json({ success: false, message: err.message });
    }
}