
import { GoogleGenAI, Modality, Part } from "@google/genai";
import { ImageData } from './types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    // In a real app, you'd handle this more gracefully.
    // For this environment, we assume API_KEY is set.
    console.warn("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateImage = async (prompt: string): Promise<ImageData> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const imageData = response.generatedImages[0].image.imageBytes;
            return { data: imageData, mimeType: 'image/png' };
        } else {
            throw new Error("No image was generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate mockup image. Please try again.");
    }
};

export const editImage = async (
    baseImage: ImageData,
    logoImage: ImageData,
    prompt: string
): Promise<ImageData> => {
    try {
        const imageParts: Part[] = [
            { inlineData: { data: baseImage.data, mimeType: baseImage.mimeType } },
            { inlineData: { data: logoImage.data, mimeType: logoImage.mimeType } },
            { text: prompt },
        ];
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: imageParts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const firstPart = response.candidates?.[0]?.content?.parts?.[0];
        if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
             return { data: firstPart.inlineData.data, mimeType: firstPart.inlineData.mimeType };
        } else {
            throw new Error("No edited image was returned.");
        }
    } catch (error) {
        console.error("Error editing image:", error);
        throw new Error("Failed to edit image with logo. Please try again.");
    }
};
