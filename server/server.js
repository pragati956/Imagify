import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { createServer } from 'http'; 
import { Server } from 'socket.io'; 

import connectDB from './config/mongodb.js';
import userRouter from './routes/userRoutes.js';
import imageRouter from './routes/imageRoutes.js';
import projectRouter from './routes/projectRoutes.js';
import messageModel from './models/messageModel.js';

const app = express();
const PORT = process.env.PORT || 4000;

// HTTP Server Setup
const httpServer = createServer(app);

// Socket.IO Setup with CORS configuration
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "*", 
    methods: ["GET", "POST"]
  }
});

// Attach Socket.IO instance to Express app
app.set('io', io);

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "token"]
}));

// Connect to MongoDB
connectDB();

// API Routes
app.use('/api/user', userRouter);
app.use('/api/image', imageRouter);
app.use('/api/projects', projectRouter);

// --- PROFANITY & OFFENSIVE LANGUAGE PATTERN ---
// --- PROFANITY, SLURS & SEXUALLY EXPLICIT LANGUAGE PATTERN ---
const OFFENSIVE_WORDS_PATTERN = new RegExp(
  '\\b(' +
  [
    // Profanity & Slurs
    'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'dick', 'pussy', 'cock', 'prick', 'twat', 'motherfucker',
    'nigger', 'nigga', 'faggot', 'retard', 'whore', 'slut', 'chink', 'spic', 'kike', 'kyke',
    'f\\*ck', 'sh\\*t', 'b\\*tch', 'a\\*\\*hole', 'fuk', 'fck', 'sh1t', 'b1tch',

    // Sexually Explicit Terms
    'sex', 'porn', 'porno', 'pornography', 'penis', 'vagina', 'orgasm', 'ejaculate', 'cum',
    'blowjob', 'handjob', 'dildo', 'anal', 'clitoris', 'deepthroat', 'hentai', 'horny',
    'masturbate', 'masturbation', 'boobs', 'tits', 'intercourse'
  ].join('|') +
  ')\\b',
  'i'
);

// --- REAL-TIME SOCKET.IO ENGINE ---
const roomStates = {}; 
const userLastMessageTime = new Map(); // Anti-spam tracker

io.on("connection", (socket) => {

  // --- CHATBOX LOGIC WITH ANTI-SPAM, PROFANITY FILTER & 250 CHAR LIMIT ---
  socket.on("send_message", async ({ roomIdentifier, isPersistent, text, userName, userId }) => {
    // 1. Validation: Max 250 chars
    if (!text || text.trim().length === 0 || text.length > 250) return;

    // 2. 🛡️ SERVER-SIDE OFFENSIVE LANGUAGE FILTER
    if (OFFENSIVE_WORDS_PATTERN.test(text)) {
      return socket.emit("spam_warning", "Offensive or inappropriate language is prohibited!");
    }

    // 3. Anti-Spam: 1.5 seconds cooldown
    const now = Date.now();
    const lastTime = userLastMessageTime.get(socket.id) || 0;
    if (now - lastTime < 1500) {
        return socket.emit("spam_warning", "You are sending messages too fast! Please slow down.");
    }
    userLastMessageTime.set(socket.id, now);

    const messageData = {
        _id: Date.now().toString(), // Temp ID for ephemeral
        text: text.trim(),
        userName,
        userId,
        createdAt: new Date()
    };

    if (isPersistent) {
        // Save permanently to Project Database
        try {
            const savedMessage = await messageModel.create({
                projectId: roomIdentifier,
                userId,
                userName,
                text: text.trim()
            });
            messageData._id = savedMessage._id;
            io.to(String(roomIdentifier)).emit("receive_message", messageData);
        } catch (error) {
            console.error("Failed to save project message", error);
        }
    } else {
        // Ephemeral (Live Collaboration Room)
        io.to(roomIdentifier).emit("receive_message", messageData);
    }
  });

  socket.on("chat_typing_start", ({ roomIdentifier, isPersistent, userId, userName }) => {
    if (!roomIdentifier || !userId) return;
    const room = isPersistent ? String(roomIdentifier) : roomIdentifier;
    socket.to(room).emit("chat_typing_start", { userId, userName });
  });

  socket.on("chat_typing_stop", ({ roomIdentifier, isPersistent, userId }) => {
    if (!roomIdentifier || !userId) return;
    const room = isPersistent ? String(roomIdentifier) : roomIdentifier;
    socket.to(room).emit("chat_typing_stop", { userId });
  });
  
  // 1. REGISTER USER FOR PRIVATE NOTIFICATIONS
  socket.on("register_user", (userId) => {
    if (userId) {
      socket.join(String(userId));
    }
  });

  // 2. JOIN PROJECT WORKSPACE
  socket.on("join_project_workspace", ({ projectId }) => {
    if (projectId) {
      socket.join(String(projectId));
    }
  });

  socket.on("leave_project_workspace", ({ projectId }) => {
    if (projectId) {
      socket.leave(String(projectId));
    }
  });

  // 3. JOIN LIVE COLLABORATION ROOM
  socket.on("join_room", ({ roomId, userName }) => {
    if (!roomId) return;
    socket.join(roomId);
    
    if (!roomStates[roomId]) {
      roomStates[roomId] = { prompt: "", users: [] };
    }
    
    if (!roomStates[roomId].users.some(u => u.id === socket.id)) {
      roomStates[roomId].users.push({ id: socket.id, name: userName || 'Anonymous' });
    }

    socket.emit("room_state", {
      prompt: roomStates[roomId].prompt,
      users: roomStates[roomId].users,
      message: `Welcome to the canvas, ${userName || 'User'}!`
    });

    socket.to(roomId).emit("user_joined", {
      message: `${userName || 'A user'} has joined the canvas.`,
      users: roomStates[roomId].users
    });
  });

  // 4. REAL-TIME PROMPT SYNC
  socket.on("send_prompt_update", (data) => {
    if (data?.roomId && roomStates[data.roomId]) {
      roomStates[data.roomId].prompt = data.prompt;
      socket.to(data.roomId).emit("receive_prompt_update", data.prompt);
    }
  });

  // 5. LIVE GENERATION INDICATOR
  socket.on("generating_start", ({ roomId, userName, prompt }) => {
    if (roomId) {
      socket.to(roomId).emit("user_is_generating", { userName, prompt });
    }
  });

  // 6. BROADCAST NEW IMAGE TO CANVAS ROOM
  socket.on("new_image_generated", ({ roomId, newImage }) => {
    if (roomId) {
      io.in(roomId).emit("room_new_generation", newImage);
    }
  });

  // 7. LEAVE COLLABORATION ROOM
  socket.on("leave_room", ({ roomId, userName }) => {
    if (!roomId) return;
    socket.leave(roomId);
    
    if (roomStates[roomId]) {
      roomStates[roomId].users = roomStates[roomId].users.filter(u => u.id !== socket.id);
      
      socket.to(roomId).emit("user_left", {
        message: `${userName || 'A user'} left the canvas.`,
        users: roomStates[roomId].users
      });

      if (roomStates[roomId].users.length === 0) {
        delete roomStates[roomId];
      }
    }
  });

  // 8. DISCONNECT HANDLER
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

        if (roomStates[roomId].users.length === 0) {
          delete roomStates[roomId];
        }
      }
    }
  });
});

// Healthcheck Endpoint
app.get('/', (req, res) => {
  res.status(200).json({ status: "ok", message: "AI Workspace API Running" });
});

// Start Server
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});