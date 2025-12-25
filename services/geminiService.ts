import { GoogleGenAI } from "@google/genai";

const getGeminiClient = () => {
  // Check local storage first (user settings), then environment variable
  const apiKey = localStorage.getItem('GEMINI_API_KEY') || process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please set it in the Settings menu.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates a realistic image from a base64 sketch and a text prompt.
 */
export const generateRealImageFromSketch = async (
  base64Sketch: string,
  prompt: string
): Promise<string> => {
  try {
    const ai = getGeminiClient();
    
    // Clean the base64 string if it has the header
    const cleanBase64 = base64Sketch.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    // Construct a prompt that encourages transformation
    const finalPrompt = prompt 
      ? `Generate a high-quality, photorealistic image based on this sketch. The sketch depicts: ${prompt}. Maintain the composition but make it look real.`
      : "Generate a high-quality, photorealistic image based on the composition of this sketch.";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Supports image input and image output
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64,
            },
          },
          {
            text: finalPrompt,
          },
        ],
      },
    });

    // Check specifically for image output in the parts
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (!parts) {
      throw new Error("No content generated");
    }

    // Look for the image part
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    // If no image found, check if there is text explaining why (safety, etc.)
    const textPart = parts.find(p => p.text);
    if (textPart) {
        throw new Error(`Model returned text instead of image: ${textPart.text}`);
    }

    throw new Error("No image data found in response");

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate image");
  }
};