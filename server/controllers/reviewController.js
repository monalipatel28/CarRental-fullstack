import Review from "../models/Review.js";
import Car from "../models/Car.js";
import mongoose from "mongoose";

// Create a new review
export const createReview = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { car, rating, comment, images } = req.body;

        // Check if user has already reviewed this car
        const existingReview = await Review.findOne({ car, user: userId });
        if (existingReview) {
            return res.json({ 
                success: false, 
                message: "You have already reviewed this car. You can edit your review instead." 
            });
        }

        // Create the review
        const review = await Review.create({
            car,
            user: userId,
            rating,
            comment,
            images: images || []
        });

        // Update car's average rating
        await updateCarAverageRating(car);

        res.json({ success: true, review, message: "Review submitted successfully" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// Get reviews for a specific car
export const getCarReviews = async (req, res) => {
    try {
        const { carId } = req.params;
        
        const reviews = await Review.find({ car: carId })
            .populate({
                path: 'user',
                select: 'name email profilePic'
            })
            .sort({ createdAt: -1 });
            
        res.json({ success: true, reviews });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// Update a review
export const updateReview = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { reviewId } = req.params;
        const { rating, comment, images } = req.body;

        const review = await Review.findById(reviewId);
        
        // Check if review exists and belongs to the user
        if (!review) {
            return res.json({ success: false, message: "Review not found" });
        }
        
        if (review.user.toString() !== userId.toString()) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        // Update the review
        review.rating = rating;
        review.comment = comment;
        review.images = images || review.images;
        await review.save();

        // Update car's average rating
        await updateCarAverageRating(review.car);

        res.json({ success: true, review, message: "Review updated successfully" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// Delete a review
export const deleteReview = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { reviewId } = req.params;

        const review = await Review.findById(reviewId);
        
        // Check if review exists and belongs to the user
        if (!review) {
            return res.json({ success: false, message: "Review not found" });
        }
        
        if (review.user.toString() !== userId.toString()) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        const carId = review.car;
        
        // Delete the review
        await Review.findByIdAndDelete(reviewId);

        // Update car's average rating
        await updateCarAverageRating(carId);

        res.json({ success: true, message: "Review deleted successfully" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// Helper function to update car's average rating
const updateCarAverageRating = async (carId) => {
    const reviews = await Review.find({ car: carId });
    
    if (reviews.length === 0) {
        await Car.findByIdAndUpdate(carId, { 
            averageRating: 0,
            totalReviews: 0
        });
        return;
    }
    
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    await Car.findByIdAndUpdate(carId, { 
        averageRating: averageRating.toFixed(1),
        totalReviews: reviews.length
    });
};