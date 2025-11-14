import mongoose from "mongoose";
const {ObjectId} = mongoose.Schema.Types

const bookingSchema = new mongoose.Schema({
    car: {type: ObjectId, ref: "Car", required: true},
    user: {type: ObjectId, ref: "User", required: true},
    owner: {type: ObjectId, ref: "User", required: true},
    pickupDate: {type: Date, required: true},
    returnDate: {type: Date, required: true},
    estimatedKm: {type: Number, default: 0},
    actualKm: {type: Number, default: 0},
    status: {type: String, enum: ["pending", "confirmed", "cancelled", "completed"], default: "pending"},
    price: {type: Number, required: true},
    // Location fields for location-aware availability
    pickupLocation: {type: String, required: true},
    returnLocation: {type: String, required: true},
    // Reference to city for better location management
    pickupCity: {type: ObjectId, ref: "City"},
    returnCity: {type: ObjectId, ref: "City"},
    // Payment fields
    paymentStatus: {type: String, enum: ["pending", "processing", "completed", "failed", "refunded", "partially_refunded"], default: "pending"},
    paymentMethod: {type: String, enum: ["upi", "card", "netbanking", "wallet", "bank_transfer"], default: null},
    paymentId: {type: String, default: null}, // Payment transaction ID
    orderId: {type: String, default: null}, // Payment order ID
    transactionId: {type: String, default: null}, // Transaction ID
    paymentDate: {type: Date, default: null},
    paidAmount: {type: Number, default: 0},
    refundAmount: {type: Number, default: 0},
    refundId: {type: String, default: null}, // Refund transaction ID
    refundDate: {type: Date, default: null},
    paymentNotes: {type: String, default: null} // Additional payment notes or error messages
},{timestamps: true})

const Booking = mongoose.model('Booking', bookingSchema)

export default Booking