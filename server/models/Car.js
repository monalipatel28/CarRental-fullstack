import mongoose from "mongoose";
const {ObjectId} = mongoose.Schema.Types

const carSchema = new mongoose.Schema({
    owner: {type: ObjectId, ref: 'User'},
    brand: {type: String, required: true},
    model: {type: String, required: true},
    image: {type: String, required: false},
    year: {type: Number, required: true},
    category: {type: String, required: true},
    seating_capacity: {type: Number, required: true},
    fuel_type: { type: String, required: true },
    transmission: { type: String, required: true },
    pricePerDay: { type: Number, required: true },
    pricePerKm: { type: Number, required: false, default: 0 },
    // kept for backward compatibility with existing data, now optional
    location: { type: String, required: false, default: '' },
    // new normalized relation (optional during migration)
    city: { type: ObjectId, ref: 'City' },
    description: { type: String, required: true },
    isAvailable: {type: Boolean, default: true},
    // Rating fields
    averageRating: {type: Number, default: 0},
    totalReviews: {type: Number, default: 0}
},{timestamps: true})

const Car = mongoose.model('Car', carSchema)

export default Car