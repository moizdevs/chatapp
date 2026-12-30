import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";
import cloudinary from "../utils/cloudinary.js";

// User SignUp
export const signup = async (req,res) => {
    try{
        const { fullName, email, password } = req.body;

        if(!fullName || !email || !password) { 
            return res.status(400).json({ 
                message: "All fields are required",
                success: false 
            });
        }

        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({ 
                message: "User already exists",
                success: false
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            fullName,
            email,
            password: hashedPassword
        });
        await newUser.save();

        const token = generateToken(newUser._id);
        res.status(201).json({ 
            token,
            message: "Account created successfully",
            success: true,
            newUser: { ...newUser.toObject(), password: undefined }
        });
    }catch(err){
        res.status(500).json({ 
            message: err.message,
            success: false
        });
    }
}

// Login User
export const login = async (req,res) => {
    try{
        const {email, password} = req.body;

        if(!email || !password){
            return res.status(400).json({ 
                message: "All fields are required",
                success: false 
            });
        }

        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({ 
                message: "User does not exist",
                success: false
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({ 
                message: "Invalid credentials",
                success: false
            });
        }

        const token = generateToken(user._id);
        res.status(200).json({ 
            token,
            message: "Login successful",
            success: true,
            user: { ...user.toObject(), password: undefined }
        });
    }catch(err){
        res.status(500).json({ 
            message: err.message,
            success: false
        });
    }
}


export const authCheck = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select("-password");
        if(!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }
        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
}

export const updateProfile = async (req,res) => {
    try {
        const {fullName, bio, profilePic} = req.body;
        const userId = req.user._id;
        let updatedUser;

        if(!profilePic){
            updatedUser = await User.findByIdAndUpdate(userId, {
                fullName,
                bio
            }, {new: true});
        } else {
            const upload = await cloudinary.uploader.upload(profilePic, {
                folder: "profilePics",
                width: 150,
                height: 150,
                crop: "fill"
            });
            updatedUser = await User.findByIdAndUpdate(userId, {
                fullName,
                bio,
                profilePic: upload.secure_url 
            }, {new: true});
        }
        res.status(200).json({
            message: "Profile updated successfully",
            success: true,
            user: { ...updatedUser.toObject(), password: undefined },
        })
    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
}