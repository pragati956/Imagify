import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { createServer } from 'http' 
import { Server } from 'socket.io' 
import userRouter from './routes/userRoutes.js'
import connectDB from './config/mongodb.js'
import imageRouter from './routes/imageRoutes.js'
import projectRouter from './routes/projectRoutes.js' 

const app = express()
const PORT = process.env.PORT || 4000

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// Attach IO to express so controllers can use it
app.set('io', io);

app.use(express.json())
app.use(cors())

connectDB()
app.use('/api/user', userRouter)
app.use('/api/image', imageRouter)
app.use('/api/projects', projectRouter) 

// --- SOCKET LOGIC ---
const roomStates = {}; 

io.on("connection", (socket) => {
  
  // NEW: Register user for private global notifications
  socket.on("register_user", (userId) => {
      socket.join(String(userId)); // User joins their own private room
  });

  // 1. JOIN ROOM
  socket.on("join_room", ({ roomId, userName }) => {
    socket.join(roomId);
    
    if (!roomStates[roomId]) {
      roomStates[roomId] = { prompt: "", users: [] };
    }
    
    if (!roomStates[roomId].users.find(u => u.id === socket.id)) {
       roomStates[roomId].users.push({ id: socket.id, name: userName });
    }

    socket.emit("room_state", {
      prompt: roomStates[roomId].prompt,
      users: roomStates[roomId].users,
      message: `Welcome to the room, ${userName}!`
    });

    socket.to(roomId).emit("user_joined", {
      message: `${userName} has joined the room.`,
      users: roomStates[roomId].users
    });
  });

  // 2. REAL-TIME PROMPT SYNC
  socket.on("send_prompt_update", (data) => {
    if (roomStates[data.roomId]) {
      roomStates[data.roomId].prompt = data.prompt;
    }
    socket.to(data.roomId).emit("receive_prompt_update", data.prompt);
  });

  // 3. LIVE GENERATION INDICATOR
  socket.on("generating_start", ({ roomId, userName, prompt }) => {
    socket.to(roomId).emit("user_is_generating", { userName, prompt });
  });

  // 4. BROADCAST NEW IMAGE 
  socket.on("new_image_generated", ({ roomId, newImage }) => {
    io.in(roomId).emit("room_new_generation", newImage);
  });

  // 5. LEAVE ROOM
  socket.on("leave_room", ({ roomId, userName }) => {
    socket.leave(roomId);
    if (roomStates[roomId]) {
       roomStates[roomId].users = roomStates[roomId].users.filter(u => u.id !== socket.id);
       socket.to(roomId).emit("user_left", {
           message: `${userName} left the room.`,
           users: roomStates[roomId].users
       });
    }
  });

  // 6. DISCONNECT
  socket.on("disconnect", () => {
    for (const roomId in roomStates) {
        const userIndex = roomStates[roomId].users.findIndex(u => u.id === socket.id);
        if (userIndex !== -1) {
            const user = roomStates[roomId].users[userIndex];
            roomStates[roomId].users.splice(userIndex, 1);
            socket.to(roomId).emit("user_left", {
                message: `${user.name} disconnected.`,
                users: roomStates[roomId].users
            });
        }
    }
  });
});
// --- END SOCKET LOGIC ---

app.get('/', (req, res) => {
  res.send("API Working")
})

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})