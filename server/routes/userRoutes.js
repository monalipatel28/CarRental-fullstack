import express from "express";
import { getCars, getUserData, loginUser, registerUser, getCities, getCarById } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/data', protect, getUserData)
userRouter.get('/cars', getCars)
userRouter.get('/car/:id', getCarById)
userRouter.get('/cities', getCities)

export default userRouter;