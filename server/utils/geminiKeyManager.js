// Load API keys from .env and parse them into an array
const keys = process.env.GEMINI_API_KEY 
    ? process.env.GEMINI_API_KEY.split(',').map(k => k.trim()) 
    : [];

let currentKeyIndex = 0;

/**
 * Returns the currently active Gemini API key
 */
export const getActiveGeminiKey = () => {
    if (keys.length === 0) {
        throw new Error("❌ No Gemini API keys found in .env under GEMINI_API_KEY");
    }
    return keys[currentKeyIndex];
};

/**
 * Automatically rotates to the next available API key
 */
export const rotateToNextGeminiKey = () => {
    if (keys.length <= 1) {
        console.warn("⚠️ Single Gemini key available. Rotation skipped.");
        return keys[0];
    }

    const prevIndex = currentKeyIndex;
    currentKeyIndex = (currentKeyIndex + 1) % keys.length;

    console.log(`🔄 Gemini Key [Index ${prevIndex}] Quota Exhausted! Auto-switched to Key [Index ${currentKeyIndex}]`);
    return keys[currentKeyIndex];
};