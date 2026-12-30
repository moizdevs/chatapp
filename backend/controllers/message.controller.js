import { io, userSocketMap } from "../index.js";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";
import cloudinary from "../utils/cloudinary.js";

// All users get
export const getAllUsers = async (req, res) => {
    try {
        const userId =req.user._id;
        const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password");

        // Count number of messages unseen
        const unseenMessage = {};
        const promises = filteredUsers.map(async (user) => {
            const messages = await Message.find({
                senderId: user._id,
                receiverId: userId, 
                seen: false
            })
            if(messages.length > 0){
                unseenMessage[user._id] = messages.length;
            } 
        })

        await Promise.all(promises);
        res.status(200).json({
            users: filteredUsers,
            unseenMessage,
            success: true
        })      
    }catch(err){
        res.status(500).json({
            message: err.message,
            success: false
        });
    }
}

// Get all messages for selected user
export const getMessages = async (req, res) => {
    try {
        const {id: selectedUserId} = req.params;
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [
                {senderId: myId, receiverId: selectedUserId},
                {senderId: selectedUserId, receiverId: myId}
            ]
        })
        await Message.updateMany({
            senderId: selectedUserId,
            receiverId: myId,
        }, {seen: true})
        res.status(200).json({
            messages,
            success: true
        })
    }catch(err){
        res.status(500).json({
            message: err.message,
            success: false
        });
    }
}

export const markMessagesAsSeen = async (req, res) => {
    try {
        const {id} = req.params;
        await Message.findByIdAndUpdate(id, {seen: true});
        res.status(200).json({ 
            success: true
        })
    }catch(err){
        res.status(500).json({
            message: err.message,
            success: false
        });
    }
}

export const sendMessage = async (req, res) => {
    try {
        const {text, image} = req.body;
        const senderId = req.user._id;
        const receiverId = req.params.id;

        let imageUrl;
        if(image){
            const upload = await cloudinary.uploader.upload(image, {
                folder: "chat-app"
            })
            imageUrl = upload.secure_url;
        }
        const message = await Message.create({
            text,
            image: imageUrl,
            senderId,
            receiverId
        });

        // emit new message to receiver socket
        const receiverSocketId = userSocketMap[receiverId];
        if(receiverSocketId){
            io.to(receiverSocketId).emit("newMessage", message);
        }
        res.status(201).json({
            message,
            success: true
        }) 
    }catch(err){
        res.status(500).json({
            message: err.message,
            success: false
        });
    }   
}