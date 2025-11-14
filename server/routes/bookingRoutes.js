import express from "express";
import { changeBookingStatus, checkAvailabilityOfCar, checkCarAvailability, completeBooking, createBooking, getOwnerBookings, getUserBookings, updatePaymentStatus } from "../controllers/bookingController.js";
import { protect, requireOwner } from "../middleware/auth.js";

const bookingRouter = express.Router();

bookingRouter.post('/check-availability', checkAvailabilityOfCar)
bookingRouter.post('/check-car-availability', checkCarAvailability) // New real-time endpoint
bookingRouter.post('/create', protect, createBooking)
bookingRouter.get('/user', protect, getUserBookings)
bookingRouter.get('/owner', protect, requireOwner, getOwnerBookings)
bookingRouter.post('/change-status', protect, changeBookingStatus)
bookingRouter.patch('/:bookingId/complete', protect, completeBooking)
bookingRouter.patch('/:bookingId/payment', protect, updatePaymentStatus) // Simple payment update endpoint

export default bookingRouter;