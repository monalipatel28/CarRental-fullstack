import mongoose from "mongoose";

const connectDB = async ()=>{
    try {
        mongoose.connection.on('connected', ()=> console.log("Database Connected"));
        mongoose.connection.on('error', (err) => console.log("Database Error:", err.message));
        
        const mongoUri = process.env.MONGODB_URI;
        console.log("Connecting to MongoDB with URI:", mongoUri);
        
        await mongoose.connect(`${mongoUri}/car-rental`, {
            dbName: 'car-rental'
        });
        
        console.log("MongoDB connection established successfully");
    } catch (error) {
        console.log("MongoDB Connection Error:", error.message);
        console.log("Full error:", error);
    }
}

export default connectDB;