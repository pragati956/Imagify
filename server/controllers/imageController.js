import userModel from "../models/userModel.js";
import imageModel from "../models/imageModel.js";
import projectModel from "../models/projectModel.js"; 
import assetModel from "../models/assetModel.js"; 
import promptHistoryModel from "../models/promptHistoryModel.js"; 
import activityModel from "../models/activityModel.js"; 

import FormData from "form-data";
import axios from "axios";
import optimizePrompt from "../services/promptService.js";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const badWordsModule = require("bad-words");

const FilterConstructor = badWordsModule.Filter || badWordsModule.default || badWordsModule;
const customFilter = new FilterConstructor();

// Remove soft words from profanity list
customFilter.removeWords("shot", "shoot", "shooting");

// Blocked content filters
const blockedContentPatterns = [
    /\b(graphic\s+violence|violent\s+scene|explicit\s+violence)\b/i,
    /\b(blood|bloody|bloodbath|bloodshed|blood splatter|splatter)\b/i,
    /\b(gore|gory|gorey|gruesome|graphic\s+gore)\b/i,
    /\b(weapon|weapons|knife|knives|gun|guns|pistol|rifle|bullet|bullets|blade|sword|axe|bomb|explosive|grenade)\b/i,
    /\b(kill|killed|killing|murder|murdered|stab|stabbed|stabbing|slash|slashed|slashing)\b/i,
    /\b(gunshot|gunfire|shootout)\b/i, 
    /\b(behead|beheaded|decapitat|dismember|disembowel|maim|mutilat|tortur|strangle|choke\s+to\s+death|beat\s+to\s+death)\b/i,
    /\b(assault|attack|attacked|attacking|slaughter|massacre|execution|corpse|cadaver|wound|wounded|injur|maimed|bloodstained)\b/i,
    /\b(war|warfare|battle|battlefield|combat|fight|fighting|terror|terrorist|hostage)\b/i,
];

const isRestrictedPrompt = (prompt) => {
    if (!prompt) return false;
    if (customFilter.isProfane(prompt)) return true;
    return blockedContentPatterns.some((pattern) => pattern.test(prompt));
};

// --- ENHANCE PROMPT CONTROLLER ---
const enhancePrompt = async (req, res) => {
  try {
    const { prompt } = req.body;
    const file = req.file;

    if (!prompt) {
      return res.json({ success: false, message: "Prompt is required" });
    }

    if (isRestrictedPrompt(prompt)) {
      return res.json({
        success: false,
        message: "Restricted language detected. Please remove profanity, violence, blood, or gore from the prompt.",
      });
    }

    const enhancedPrompt = await optimizePrompt(prompt, file);
    res.json({ success: true, enhancedPrompt });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// --- GENERATE IMAGE CONTROLLER ---
const generateImage = async (req, res) => {
    try {
        const userId = String(req.userId);
        const { prompt, roomId, projectId } = req.body; 
        const file = req.file; 
        const user = await userModel.findById(userId);

        if (!user || !prompt) {
            return res.json({ success: false, message: "Missing Details" });
        }

        if (isRestrictedPrompt(prompt)) {
            return res.json({
                success: false,
                message: "Restricted language detected in prompt. Image cannot be generated."
            });
        }

        if (user.creditBalance <= 0) {
            return res.json({ success: false, message: "No Credit Balance", creditBalance: user.creditBalance });
        }

        // 1. Live Socket Status for Collab Rooms
        const io = req.app.get('io'); 
        if (roomId && io) {
            io.to(roomId).emit('user_is_generating', {
                userName: user.name,
                prompt: prompt
            });
        }
        
        let finalPrompt = prompt;
        if (file) {
            finalPrompt = await optimizePrompt(prompt, file);
        }

        // 2. Pollinations.ai FLUX Engine Integration
        const encodedPrompt = encodeURIComponent(finalPrompt);
        const seed = Math.floor(Math.random() * 1000000);
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true&model=flux`;
        
        const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        const base64Image = Buffer.from(response.data, 'binary').toString('base64');
        const resultImage = `data:image/png;base64,${base64Image}`;

        // 3. Save to Main Image Collection
        const newImage = await imageModel.create({
            userId,
            userName: user.name,
            prompt: finalPrompt,
            image: resultImage,
            roomId: roomId || null 
        });

        // 4. Save to Project Workspace (If generated inside a project)
        if (projectId) {
            await assetModel.create({
                projectId,
                imageUrl: resultImage,
                prompt: finalPrompt,
                createdBy: user.name
            });

            await promptHistoryModel.create({
                projectId,
                prompt: prompt,
                enhancedPrompt: finalPrompt !== prompt ? finalPrompt : null,
                createdBy: user.name
            });

            await activityModel.create({
                projectId,
                user: user.name,
                action: "Generated a new image"
            });

            await projectModel.findByIdAndUpdate(projectId, { 
                updatedAt: Date.now(),
                coverImage: resultImage 
            });
        }

        // 5. Deduct User Credit Balance
        const updatedUser = await userModel.findByIdAndUpdate(
            user._id, 
            { creditBalance: user.creditBalance - 1 },
            { returnDocument: 'after' }
        );

        // 6. Real-time Socket Broadcast for Collab Rooms
        if (roomId && io) {
            io.to(roomId).emit('room_new_generation', {
                _id: newImage._id,
                userId: userId,
                userName: user.name,
                prompt: finalPrompt,
                image: resultImage,
                createdAt: newImage.createdAt
            });
        }

        res.json({
            success: true,
            message: "Image Generated Successfully",
            creditBalance: updatedUser.creditBalance,
            resultImage,
            originalPrompt: finalPrompt 
        });

    } catch (error) {
        console.error("Generate Image Error:", error);
        res.json({ success: false, message: error.message });
    }
};

// --- GET USER CREATIONS (MY CREATIONS) ---
const getUserCreations = async (req, res) => {
    try {
        const userId = String(req.userId); 
        const { search, roomId } = req.query;

        let query = {};

        // If roomId is provided in query, fetch room creations, else fetch user's creations
        if (roomId) {
            query.roomId = roomId;
        } else {
            query.userId = userId;
        }

        if (search) {
            query.prompt = { $regex: search, $options: "i" }; 
        }

        const images = await imageModel.find(query).sort({ createdAt: -1 });
        res.json({ success: true, images });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// --- DELETE CREATION ---
const deleteCreation = async (req, res) => {
    try {
        const userId = String(req.userId); 
        const { imageId } = req.params;
        const image = await imageModel.findById(imageId);

        if (!image) {
            return res.json({ success: false, message: "Image not found" });
        }

        if (image.userId !== userId) {
            return res.json({ success: false, message: "Unauthorized action" });
        }

        await imageModel.findByIdAndDelete(imageId);
        res.json({ success: true, message: "Image deleted successfully" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// --- GET ROOM CREATIONS (FOR COLLAB GALLERY) ---
const getRoomCreations = async (req, res) => {
    try {
        const { roomId } = req.params;
        if (!roomId) {
            return res.json({ success: false, message: "Room ID is required" });
        }
        const images = await imageModel.find({ roomId }).sort({ createdAt: -1 });
        res.json({ success: true, images });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export { enhancePrompt, generateImage, getUserCreations, deleteCreation, getRoomCreations };