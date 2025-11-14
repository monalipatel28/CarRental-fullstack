import express from "express";
import { protect, requireOwner } from "../middleware/auth.js";
import { addCar, changeRoleToOwner, deleteCar, getDashboardData, getOwnerCars, toggleCarAvailability, updateUserImage, listCities, createCity, deleteCity, updateCarCity, confirmBooking, rejectBooking, completeBooking } from "../controllers/ownerController.js";
import upload from "../middleware/multer.js";

const ownerRouter = express.Router();

ownerRouter.post("/change-role", protect, changeRoleToOwner)
ownerRouter.post("/add-car", protect, requireOwner, upload.single("image"), addCar)
ownerRouter.get("/cars", protect, requireOwner, getOwnerCars)
ownerRouter.post("/toggle-car", protect, requireOwner, toggleCarAvailability)
ownerRouter.post("/delete-car", protect, requireOwner, deleteCar)
ownerRouter.put("/update-car-city", protect, requireOwner, updateCarCity)

// booking lifecycle actions
ownerRouter.put("/bookings/:id/confirm", protect, requireOwner, confirmBooking)
ownerRouter.put("/bookings/:id/reject", protect, requireOwner, rejectBooking)
ownerRouter.put("/bookings/:id/complete", protect, requireOwner, completeBooking)

ownerRouter.get('/dashboard', protect, requireOwner, getDashboardData)
ownerRouter.post('/update-image', protect, requireOwner, upload.single("image"), updateUserImage)

// Cities management: GET public; POST protected
ownerRouter.get('/cities', listCities)
ownerRouter.post('/cities', protect, requireOwner, createCity)
ownerRouter.post('/cities/delete', protect, requireOwner, deleteCity)

export default ownerRouter;