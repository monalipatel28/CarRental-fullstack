




import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import mongoose from "mongoose";
import City from "../models/City.js";


// Helper function to get car's location at a specific date
const getCarLocationAtDate = async (carId, targetDate) => {
    // Find the most recent booking that ends before or on the target date
    const previousBooking = await Booking.findOne({
        car: carId,
        returnDate: { $lte: targetDate },
        status: { $in: ['confirmed', 'completed'] }
    }).sort({ returnDate: -1 });

    if (previousBooking) {
        return {
            location: previousBooking.returnLocation,
            city: previousBooking.returnCity,
            availableFrom: previousBooking.returnDate
        };
    }

    // If no previous booking, check car's default city
    const car = await Car.findById(carId).populate('city');
    return {
        location: car?.location || car?.city?.name || null,
        city: car?.city?._id || null,
        availableFrom: null
    };
};

// Function to Check Availability of Car for a given Date and Location
const checkAvailability = async (car, pickupDate, returnDate, pickupLocation = null, returnLocation = null, pickupCity = null, returnCity = null) => {
    // Convert to Date objects for comparison
    const pickup = new Date(pickupDate);
    const return_ = new Date(returnDate);

    // Base query for date overlap
    // A booking overlaps if: pickupDate <= returnDate AND returnDate >= pickupDate
    const dateQuery = {
        car,
        status: { $in: ['pending', 'confirmed'] }, // Only check active bookings
        pickupDate: { $lte: return_ },
        returnDate: { $gte: pickup }
    };
    
    // If no location specified, just check date overlap (backward compatibility)
    if (!pickupLocation && !returnLocation) {
        const bookings = await Booking.find(dateQuery);
        return { available: bookings.length === 0, conflictingBookings: bookings };
    }
    
    // Location-aware availability check
    const overlappingBookings = await Booking.find(dateQuery).populate('pickupCity returnCity');

    // If there is ANY overlapping booking, the car is unavailable regardless of location
    if (overlappingBookings.length > 0) {
        return {
            available: false,
            conflictingBookings: overlappingBookings,
            reason: "Car is already booked for the selected date range"
        };
    }
    
    // Check if car will be at pickup location
    const carLocation = await getCarLocationAtDate(car, pickup);
    if (carLocation.location !== pickupLocation && 
        carLocation.city?.toString() !== pickupCity?.toString()) {
        // Check if there's a booking ending before pickup that returns to our pickup location
        const precedingBooking = await Booking.findOne({
            car,
            returnDate: { $lte: pickup },
            returnLocation: pickupLocation,
            status: { $in: ['confirmed', 'completed'] }
        }).sort({ returnDate: -1 });
        
        if (!precedingBooking) {
            return {
                available: false,
                conflictingBookings: [],
                reason: `Car may not be available at ${pickupLocation} on pickup date`
            };
        }
    }
    
    return { available: true, conflictingBookings: [] };
}

// API to Check Availability of Cars for the given Date and Location
export const checkAvailabilityOfCar = async (req, res)=>{
    try {
        const {pickupDate, returnDate, cityIds, pickupLocation, returnLocation, pickupCity, returnCity} = req.body
        
        if (!pickupDate || !returnDate) {
            return res.status(400).json({ 
                success: false, 
                message: "Missing required parameters: pickupDate and returnDate are required" 
            });
        }

        // Validate dates
        const pickup = new Date(pickupDate);
        const return_ = new Date(returnDate);
        if (pickup >= return_) {
            return res.status(400).json({
                success: false,
                message: "Return date must be after pickup date"
            });
        }

        // Create filter object
        const filter = { isAvailable: true };
        
        // Add city filter if cityIds is provided
        if (cityIds && cityIds.length > 0) {
            // Handle multiple city selections - convert to ObjectId if needed
            const cityObjectIds = Array.isArray(cityIds) ? cityIds : [cityIds];
            filter.city = { $in: cityObjectIds };
        }
        
        // Fetch available cars based on filter
        const cars = await Car.find(filter).populate('city');
        
        if (cars.length === 0) {
            return res.status(200).json({success: true, availableCars: []});
        }
        
        // Check availability for each car with location-aware logic
        const availableCars = [];
        
        for (const car of cars) {
            try {
                const availability = await checkAvailability(
                    car._id,
                    pickupDate,
                    returnDate,
                    pickupLocation,
                    returnLocation,
                    pickupCity || car.city?._id?.toString(),
                    returnCity || car.city?._id?.toString()
                );
                
                if (availability.available) {
                    availableCars.push({
                        ...car.toObject(),
                        isAvailable: true,
                        availabilityWarning: availability.warning || null
                    });
                }
            } catch (carError) {
                console.error(`Error checking availability for car ${car._id}:`, carError);
                // Skip this car and continue with others
                continue;
            }
        }

        res.status(200).json({success: true, availableCars});
    } catch (error) {
        console.error("Error in checkAvailabilityOfCar:", error.message);
        res.status(500).json({success: false, message: error.message || "Server error while checking availability"});
    }
}

// API to Check Real-time Availability of a Single Car
export const checkCarAvailability = async (req, res) => {
    try {
        const { carId, pickupDate, returnDate, pickupLocation, returnLocation, pickupCity, returnCity } = req.body;
        
        if (!carId || !pickupDate || !returnDate) {
            return res.status(400).json({
                success: false,
                message: "Missing required parameters: carId, pickupDate, and returnDate are required"
            });
        }

        // Verify car exists
        const car = await Car.findById(carId).populate('city');
        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car not found"
            });
        }

        if (!car.isAvailable) {
            return res.status(200).json({
                success: true,
                available: false,
                reason: "Car is currently not available for rental"
            });
        }

        // Check availability with location-aware logic
        const availability = await checkAvailability(
            carId,
            pickupDate,
            returnDate,
            pickupLocation,
            returnLocation,
            pickupCity || car.city?._id,
            returnCity || car.city?._id
        );

        // Get car's expected location at pickup date
        const carLocation = await getCarLocationAtDate(carId, new Date(pickupDate));

        res.status(200).json({
            success: true,
            available: availability.available,
            reason: availability.reason || (availability.available ? "Car is available" : "Car is not available"),
            warning: availability.warning || null,
            conflictingBookings: availability.conflictingBookings?.map(b => ({
                id: b._id,
                pickupDate: b.pickupDate,
                returnDate: b.returnDate,
                pickupLocation: b.pickupLocation,
                returnLocation: b.returnLocation
            })) || [],
            carLocationAtPickup: carLocation.location,
            carCityAtPickup: carLocation.city
        });
    } catch (error) {
        console.error("Error in checkCarAvailability:", error.message);
        res.status(500).json({
            success: false,
            message: "Server error while checking car availability"
        });
    }
}

// API to Create Booking
export const createBooking = async (req, res) => {
  try {
    const { car, pickupLocation, returnLocation, pickupDate, returnDate, estimatedKm, pickupCity, returnCity } = req.body;
    const userId = req.user?._id;
    
    if (!car || !pickupLocation || !returnLocation || !pickupDate || !returnDate) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }
    
    // Check car availability with location
    const availability = await checkAvailability(
      car, 
      pickupDate, 
      returnDate, 
      pickupLocation, 
      returnLocation, 
      pickupCity, 
      returnCity
    );
    
    if (!availability.available) {
      return res.status(409).json({ 
        success: false, 
        message: availability.reason || "Car not available for selected dates and location" 
      });
    }
    
    // Find car data
    const carData = await Car.findById(car).populate('city');
    if (!carData) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }
    
    // Calculate price
    const pickup = new Date(pickupDate);
    const return_ = new Date(returnDate);
    const days = Math.ceil((return_ - pickup) / (1000 * 60 * 60 * 24));
    const dailyCost = carData.pricePerDay * days;
    const kmCost = (carData.pricePerKm || 0) * (estimatedKm || 0);
    const totalPrice = dailyCost + kmCost;
    
    // Create booking
    const newBooking = new Booking({
      user: userId,
      car: car,
      owner: carData.owner,
      pickupLocation: pickupLocation,
      returnLocation: returnLocation,
      pickupDate: pickupDate,
      returnDate: returnDate,
      estimatedKm: estimatedKm || 0,
      pickupCity: pickupCity || carData.city?._id,
      returnCity: returnCity || carData.city?._id,
      price: totalPrice,
      paymentStatus: 'pending',
      status: 'pending'
    });
    
    await newBooking.save();
    
    // Populate booking data before sending
    await newBooking.populate('car', 'brand model image pricePerDay pricePerKm');
    await newBooking.populate('pickupCity returnCity', 'name state');
    
    res.status(201).json({ success: true, message: "Booking created successfully", booking: newBooking });
  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ success: false, message: error.message || "Error creating booking" });
  }
};

// API to List User Bookings 
export const getUserBookings = async (req, res)=>{
    try {
        const {_id} = req.user;
        
        if (!_id) {
            return res.status(401).json({ 
                success: false, 
                message: "Authentication required" 
            });
        }
        
        const bookings = await Booking.find({ user: _id }).populate("car").sort({createdAt: -1})
        res.status(200).json({success: true, bookings})

    } catch (error) {
        console.error("Error in getUserBookings:", error.message);
        res.status(500).json({success: false, message: "Server error while fetching user bookings"})
    }
}

// API to Get Owner Bookings
export const getOwnerBookings = async (req, res) => {
    try {
        const ownerId = req.user?._id;
        
        if (!ownerId) {
            return res.status(401).json({ success: false, message: "Authentication required" });
        }

        // Get all bookings for the owner's cars in a single query with populated car details
        const bookings = await Booking.find({ owner: ownerId })
            .populate('car')
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, bookings });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, message: "Server error while fetching owner bookings" });
    }
}

// API to change booking status
export const changeBookingStatus = async (req, res)=>{
    try {
        const {_id} = req.user;
        const {bookingId, status} = req.body
        
        if (!_id) {
            return res.status(401).json({ 
                success: false, 
                message: "Authentication required" 
            });
        }

        const booking = await Booking.findById(bookingId)
        
        if (!booking) {
            return res.status(404).json({ 
                success: false, 
                message: "Booking not found" 
            });
        }

        if(booking.owner.toString() !== _id.toString()){
            return res.status(403).json({ 
                success: false, 
                message: "Unauthorized: Only the car owner can change this booking status"
            })
        }

        booking.status = status;
        await booking.save();

        res.status(200).json({ success: true, message: "Status Updated"})
    } catch (error) {
        console.error("Error in changeBookingStatus:", error.message);
        res.status(500).json({success: false, message: "Server error while updating booking status"})
    }
}

// API to Update Payment Status
export const updatePaymentStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { paymentMethod, paymentStatus, paidAmount } = req.body;
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ success: false, message: "Authentication required" });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            user: userId
        });

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // Update payment details
        if (paymentMethod) booking.paymentMethod = paymentMethod;
        if (paymentStatus) booking.paymentStatus = paymentStatus;
        if (paidAmount) booking.paidAmount = paidAmount;
        
        if (paymentStatus === 'completed') {
            booking.paymentDate = new Date();
            booking.status = 'confirmed'; // Update booking status to confirmed
            booking.paymentNotes = `Payment completed via ${paymentMethod || 'manual'}`;
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: "Payment status updated",
            booking: booking
        });

    } catch (error) {
        console.error("Error updating payment status:", error.message);
        res.status(500).json({ success: false, message: "Server error while updating payment status" });
    }
};

// API to complete a booking with actual kilometers
export const completeBooking = async (req, res)=>{
    try {
        const {bookingId} = req.params;
        const {actualKm} = req.body;
        const actorId = req.user?._id;
        
        if (!actorId) {
            return res.status(401).json({ success: false, message: "Authentication required" });
        }
        
        const booking = await Booking.findById(bookingId).populate('car');
        
        if(!booking) {
            return res.status(404).json({success: false, message: "Booking not found"});
        }
        
        // Allow completion by either the renter (booking.user) or the owner (booking.owner)
        const isOwner = booking.owner?.equals(actorId);
        const isRenter = booking.user?.equals(actorId);
        if (!isOwner && !isRenter) {
            return res.status(403).json({ 
                success: false, 
                message: "Unauthorized: Only the renter or the car owner can complete this booking" 
            });
        }
        
        // Calculate final price based on actual kilometers
        const picked = new Date(booking.pickupDate);
        const returned = new Date(booking.returnDate);
        const noOfDays = Math.ceil((returned - picked) / (1000 * 60 * 60 * 24));
        
        // Calculate daily cost
        const dailyCost = booking.car.pricePerDay * noOfDays;
        
        // Calculate kilometer cost if applicable
        const kmCost = booking.car.pricePerKm > 0 ? booking.car.pricePerKm * actualKm : 0;
        
        // Calculate total price
        const finalPrice = dailyCost + kmCost;
        
        // Update booking with actual kilometers and final price
        booking.actualKm = actualKm;
        booking.price = finalPrice;
        booking.status = "completed";
        
        await booking.save();
        
        res.status(200).json({success: true, message: "Booking completed successfully", booking});
        
    } catch (error) {
        console.log(error.message);
        res.status(500).json({success: false, message: "Server error while completing booking"});
    }
}
