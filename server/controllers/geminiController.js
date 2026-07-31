import { GoogleGenAI } from '@google/genai';
import { executeGeminiWithRotation } from '../utils/geminiWrapper.js';

export const generateTextOrImage = async (req, res) => {
    try {
        const { prompt } = req.body;

        // Wrapper function ke through Gemini execute karein
        const responseText = await executeGeminiWithRotation(async (activeKey) => {
            
            // Dynamic key ke saath Gemini client instantiate karein
            const ai = new GoogleGenAI({ apiKey: activeKey });
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            return response.text;
        });

        return res.status(200).json({ success: true, result: responseText });

    } catch (error) {
        console.error("Gemini Execution Error:", error.message);
        return res.status(500).json({ 
            success: false, 
            message: error.message || "Failed across all Gemini API keys." 
        });
    }
};