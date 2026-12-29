import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";


export const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.headers.token;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(500).json({
            message: error.message,
            success: false
        });
    }
}