import mongoose from "mongoose";
const {ObjectId} = mongoose.Schema.Types

const reviewSchema = new mongoose.Schema({
    car: {type: ObjectId, ref: "Car", required: true},
    user: {type: ObjectId, ref: "User", required: true},
    rating: {type: Number, required: true, min: 1, max: 5},
    comment: {type: String, required: true},
    images: [{type: String}] // Optional images for the review
},{timestamps: true})

// Index to ensure a user can only review a car once
reviewSchema.index({ car: 1, user: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema)

export default Review