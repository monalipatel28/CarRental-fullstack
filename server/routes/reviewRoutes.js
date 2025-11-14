import express from 'express';
import { createReview, getCarReviews, updateReview, deleteReview } from '../controllers/reviewController.js';
import { protect as requireSignIn } from '../middleware/auth.js';

const router = express.Router();

// Create a new review (requires authentication)
router.post('/create', requireSignIn, createReview);

// Get all reviews for a specific car (public)
router.get('/car/:carId', getCarReviews);

// Update a review (requires authentication)
router.put('/:reviewId', requireSignIn, updateReview);

// Delete a review (requires authentication)
router.delete('/:reviewId', requireSignIn, deleteReview);

export default router;