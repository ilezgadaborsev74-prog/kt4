import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email:{
        type:String ,
        required: true,
        trim: true,
        unique: true,
    },
    password:{
        type: String,
        required: true,
        minlength: 6,
        trim: true
    },
    name:{
        type:String ,
        required: true,
        trim: true
    },
    avatar:{
        type: String,
        default: "",
    }
})

export default mongoose.model("User" , userSchema)
