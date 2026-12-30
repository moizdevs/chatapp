import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/connectDB.js";
import userRoutes from "./routes/user.routes.js";
import messageRoutes from "./routes/message.routes.js";

const port = process.env.PORT|| 5000;
const app = express();

// Middlewares
app.use(cors());
app.use(express.json({limit: "5mb"}));

const server = http.createServer(app);
// Socket io
export const io = new Server(server);
export const userSocketMap = new Map(); 
// Only accept sockets that carry a valid token
io.use((socket, next) => {
    try {
        const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
        socket.data.userId = id;
        next();
    } catch {
        next(new Error("Unauthorized"));
    }
});

// Socket.io connection handler
io.on("connection", (socket) => {
    const userId = socket.data.userId;
    console.log(`Socket connected: ${socket.id}`);
    console.log(`userId from socket ${userId}`);
    if(userId) userSocketMap[userId] = socket.id;

    // emit online users to all connected users
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
    socket.on("disconnect", () => {
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    })
});

// Api endpoints
app.get("/", (req, res) => {
    res.send("Hello, World!");
})

app.use("/api/users", userRoutes);
app.use("/api/message", messageRoutes);

server.listen(port,() => {
    connectDB(); // Wait for the database connection to be established
    console.log(`Server is running on http://localhost:${port}`);
});