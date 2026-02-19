
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  /**
   * Generates a professional headshot based on an original image and a prompt.
   */
  async generateHeadshot(
    base64Image: string,
    prompt: string,
    onProgress?: (message: string) => void
  ): Promise<string> {
    try {
      if (onProgress) onProgress("Uploading image and preparing prompt...");

      // Extract just the base64 part if it contains the data:image/xx;base64, prefix
      const cleanBase64 = base64Image.split(',')[1] || base64Image;
      const mimeType = base64Image.match(/data:(.*?);/)?.[1] || 'image/png';

      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType,
              },
            },
            {
              text: `${prompt}. Please ensure the output is only the edited image. Do not change the person's fundamental facial structure, only their clothes, lighting, and background.`
            },
          ],
        },
      });

      if (onProgress) onProgress("Processing your AI headshot...");

      // Iterate through candidates and parts to find the generated image
      if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          }
        }
      }

      throw new Error("No image data found in the response from Gemini.");
    } catch (error: any) {
      console.error("Gemini Generation Error:", error);
      throw new Error(error.message || "Failed to generate headshot. Please try again.");
    }
  }

  /**
   * Edits an existing image based on a free-text instruction.
   */
  async editImage(
    base64Image: string,
    instruction: string,
    onProgress?: (message: string) => void
  ): Promise<string> {
    const prompt = `Edit this image according to the following instruction: "${instruction}". Keep the main subject the same, but apply the changes requested. Output the final edited image.`;
    return this.generateHeadshot(base64Image, prompt, onProgress);
  }
}
