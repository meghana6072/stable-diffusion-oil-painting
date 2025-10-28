
import { GoogleGenAI, Modality } from "@google/genai";
import { Style } from '../types';

interface ImagePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

// Utility function to convert a File object to a base64 string and extract mime type
const fileToGenerativePart = async (file: File): Promise<ImagePart> => {
  const base64encodedData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: base64encodedData,
      mimeType: file.type,
    },
  };
};

export const generateStyledImage = async (imageFile: File, style: Style): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const imagePart = await fileToGenerativePart(imageFile);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          imagePart,
          { text: style.prompt },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }
    
    throw new Error("No image was generated. The response may have been blocked.");

  } catch (error) {
    console.error("Error generating styled image:", error);
    if (error instanceof Error) {
        return Promise.reject(`Failed to generate image: ${error.message}`);
    }
    return Promise.reject("An unknown error occurred during image generation.");
  }
};
