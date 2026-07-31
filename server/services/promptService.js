import { GoogleGenAI } from "@google/genai";
import { executeGeminiWithRotation } from "../utils/geminiWrapper.js";

// Model priority list: tries each model in order
const MODEL_PRIORITY = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b"
];

const optimizePrompt = async (prompt, referenceImage = null) => {
  const instruction = `You are a professional AI Prompt Engineer.
Your job is to improve prompts for an AI Image Generator.
Rules:
- Keep under 70 words.
- Improve realism with cinematic lighting and camera angle.
- Add detailed textures and high quality descriptors.
- Do NOT explain yourself.
- Return ONLY the final optimized prompt as a single paragraph.`;

  let contents;

  if (referenceImage?.buffer) {
    // Vision mode: send image + text together
    contents = [
      {
        role: "user",
        parts: [
          {
            text: `${instruction}

User Prompt: ${prompt}

A reference image has been provided. Carefully analyse it:
1. READ any text visible in the image and incorporate its meaning/theme into the prompt.
2. EXTRACT the visual style, colour palette, mood, lighting, tone, and composition.
3. MAINTAIN those visual characteristics in the output prompt.
4. BLEND the image's visual identity with the user's requested subject.

Generate a single optimized image generation prompt that respects both the user's idea and the reference image's visual language.`,
          },
          {
            inlineData: {
              data: referenceImage.buffer.toString("base64"),
              mimeType: referenceImage.mimetype,
            },
          },
        ],
      },
    ];
  } else {
    // Text-only mode
    contents = `${instruction}\n\nUser Prompt: ${prompt}`;
  }

  try {
    // Wrap Gemini call inside key rotation manager
    const resultText = await executeGeminiWithRotation(async (activeKey) => {
      // Instantiate Gemini SDK with the active dynamic key
      const ai = new GoogleGenAI({ apiKey: activeKey });

      for (const model of MODEL_PRIORITY) {
        try {
          const response = await ai.models.generateContent({ model, contents });
          console.log(`✅ Prompt optimized using ${model}`);
          return response.text.trim();
        } catch (error) {
          const isQuotaExhausted =
            error?.status === 429 ||
            error?.response?.status === 429 ||
            error?.message?.includes("RESOURCE_EXHAUSTED") ||
            error?.message?.includes("429");

          if (isQuotaExhausted) {
            // Rethrow so executeGeminiWithRotation catches it and rotates to the next API key
            throw error;
          }

          const isUnavailable =
            error?.status === 404 ||
            error?.status === 503 ||
            error?.message?.includes("404") ||
            error?.message?.includes("503");

          if (isUnavailable) {
            console.warn(`⚠️ Model ${model} unavailable (${error.status || 'Error'}). Trying next model...`);
            continue;
          }

          // Rethrow any unexpected error to try next key or trigger outer catch
          throw error;
        }
      }

      throw new Error("All models failed for current key.");
    });

    return resultText;

  } catch (error) {
    // Graceful fallback: return original prompt so image generation flow doesn't crash
    console.warn("⚠️ All Gemini keys/models failed. Using original prompt as fallback.");
    return prompt;
  }
};

export default optimizePrompt;