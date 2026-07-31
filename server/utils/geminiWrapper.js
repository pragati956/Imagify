import { getActiveGeminiKey, rotateToNextGeminiKey } from './geminiKeyManager.js';

/**
 * Wrapper function for Gemini API calls that handles automatic key rotation
 */
export const executeGeminiWithRotation = async (apiCallFunction) => {
    const totalKeys = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.split(',').length : 1;
    let attempts = 0;

    while (attempts < totalKeys) {
        try {
            const currentKey = getActiveGeminiKey();
            // Execute the user function using the currently active API key
            return await apiCallFunction(currentKey);

        } catch (error) {
            // Check for Gemini-specific quota or rate limit errors
            const isQuotaExhausted = 
                error.status === 429 || 
                error.response?.status === 429 ||
                error.message?.includes("RESOURCE_EXHAUSTED") ||
                error.message?.includes("429") ||
                error.message?.toLowerCase().includes("quota");

            if (isQuotaExhausted) {
                attempts++;
                console.warn(`🚨 Gemini Key Quota Exceeded (Attempt ${attempts}/${totalKeys}). Switching key...`);
                rotateToNextGeminiKey();
            } else {
                // Directly rethrow if it is an unrelated application or prompt error
                throw error;
            }
        }
    }

    throw new Error("❌ All provided Gemini API keys have exhausted their daily quotas!");
};