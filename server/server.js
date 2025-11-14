import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import ownerRouter from "./routes/ownerRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import reviewRouter from "./routes/reviewRoutes.js";


// Initialize Express App
const app = express()

// Validate required environment variables
if (!process.env.JWT_SECRET) {
    console.error('ERROR: JWT_SECRET is not set in environment variables!')
    console.error('Please set JWT_SECRET in your .env file')
    process.exit(1)
}

if (!process.env.MONGODB_URI) {
    console.error('ERROR: MONGODB_URI is not set in environment variables!')
    console.error('Please set MONGODB_URI in your .env file')
    process.exit(1)
}

// Connect Database
await connectDB()

// Middleware
app.use(cors());
app.use(express.json());

app.get('/', (req, res)=> res.send("Server is running"))
app.use('/api/user', userRouter)
app.use('/api/owner', ownerRouter)
app.use('/api/bookings', bookingRouter)
app.use('/api/reviews', reviewRouter)
// removed: app.use('/api/ai', aiRouter)

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`Server running on port ${PORT}`))