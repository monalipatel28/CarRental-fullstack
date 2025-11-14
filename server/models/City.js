import mongoose from "mongoose";
import Counter from "./Counter.js";

const citySchema = new mongoose.Schema({
    cityId: { type: Number, unique: true },
    name: { type: String, required: true, unique: true, trim: true },
    state: { type: String, trim: true },
    country: { type: String, trim: true, default: 'India' },
    isActive: { type: Boolean, default: true }
},{timestamps: true})

citySchema.pre('save', async function(next){
    if(this.cityId != null) return next();
    try {
        const counter = await Counter.findByIdAndUpdate(
            'cityId',
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        )
        this.cityId = counter.seq
        next()
    } catch (err) {
        next(err)
    }
})

const City = mongoose.model('City', citySchema)

export default City


