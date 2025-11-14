import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true },
    password: {type: String, required: true },
    phoneNumber: {type: String, required: true, unique: true},
    gender: {type: String, required: true, enum: ['male', 'female', 'other']},
    age: {type: Number, required: true, min: 18, max: 100},
    drivingLicenseNo: {type: String, required: true, unique: true},
    aadharCardNo: {type: String, required: true, unique: true},
    role: {type: String, enum: ["owner", "user"], default: 'user' },
    image: {type: String, default: ''},
},{timestamps: true})

const User = mongoose.model('User', userSchema)

export default User