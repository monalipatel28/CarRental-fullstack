import User from "../models/User.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Car from "../models/Car.js";
import City from "../models/City.js";


// Generate JWT Token
const generateToken = (userId)=>{
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured')
    }
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '30d' })
}

// Register User
export const registerUser = async (req, res)=>{
    try {
        const {name, email, password, phoneNumber, gender, age, drivingLicenseNo, aadharCardNo} = req.body
        const normEmail = (email || '').trim().toLowerCase()

        // Validate all required fields
        if(!name || !normEmail || !password || !phoneNumber || !gender || !age || !drivingLicenseNo || !aadharCardNo){
            return res.json({success: false, message: 'Fill all the required fields'})
        }

        // Validate password length
        if(password.length < 8){
            return res.json({success: false, message: 'Password must be at least 8 characters long'})
        }

        // Validate age
        if(age < 18 || age > 100){
            return res.json({success: false, message: 'Age must be between 18 and 100'})
        }

        // Validate gender
        if(!['male', 'female', 'other'].includes(gender)){
            return res.json({success: false, message: 'Invalid gender selection'})
        }

        // Check if user already exists by email
        const userExists = await User.findOne({ email: normEmail })
        if(userExists){
            return res.json({success: false, message: 'User with this email already exists'})
        }

        // Check if phone number already exists
        const phoneExists = await User.findOne({ phoneNumber })
        if(phoneExists){
            return res.json({success: false, message: 'User with this phone number already exists'})
        }

        // Check if driving license already exists
        const licenseExists = await User.findOne({ drivingLicenseNo })
        if(licenseExists){
            return res.json({success: false, message: 'User with this driving license number already exists'})
        }

        // Check if Aadhar card already exists
        const aadharExists = await User.findOne({ aadharCardNo })
        if(aadharExists){
            return res.json({success: false, message: 'User with this Aadhar card number already exists'})
        }

        // AI Fraud Detection
        try {
            const fraudCheck = await fetch(`${process.env.SERVER_URL || 'http://localhost:3000'}/api/ai/fraud-detection`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: normEmail, phoneNumber, drivingLicenseNo, aadharCardNo })
            });
            const fraudResult = await fraudCheck.json();
            
            if (fraudResult.success && fraudResult.fraudDetection.riskLevel === 'HIGH') {
                return res.json({success: false, message: 'Registration requires manual verification. Please contact support.'})
            }
        } catch (error) {
            console.log('Fraud detection error:', error.message);
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({
            name, 
            email: normEmail, 
            password: hashedPassword,
            phoneNumber,
            gender,
            age,
            drivingLicenseNo,
            aadharCardNo
        })
        const token = generateToken(user._id.toString())
        res.json({success: true, token})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// Login User 
export const loginUser = async (req, res)=>{
    try {
        const {email, password} = req.body
        
        // Validate input
        if(!email || !password){
            return res.status(400).json({success: false, message: "Email and password are required" })
        }
        
        const normEmail = (email || '').trim().toLowerCase()
        const user = await User.findOne({ email: normEmail })
        
        if(!user){
            return res.status(401).json({success: false, message: "User not found" })
        }
        
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(401).json({success: false, message: "Invalid Credentials" })
        }
        
        const token = generateToken(user._id.toString())
        res.json({success: true, token})
    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({success: false, message: error.message || "Internal server error"})
    }
}

// Get User data using Token (JWT)
export const getUserData = async (req, res) =>{
    try {
        const {user} = req;
        res.json({success: true, user})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// Get All Cars for the Frontend
export const getCars = async (req, res) =>{
    try {
        const cars = await Car.find({isAvailable: true})
        res.json({success: true, cars})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// Get Car by ID
export const getCarById = async (req, res) => {
    try {
        const { id } = req.params;
        const car = await Car.findById(id).populate('city');
        
        if (!car) {
            return res.status(404).json({ success: false, message: "Car not found" });
        }
        
        res.json({ success: true, car });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

// Public: Get Cities for search dropdown
export const getCities = async (req, res) =>{
    try {
        const cities = await City.find({ isActive: true }).sort({ name: 1 })
        res.json({ success: true, cities })
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}