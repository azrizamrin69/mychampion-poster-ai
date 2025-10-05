import { GoogleGenAI, Modality } from "@google/genai";
import { GenerationOptions } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                reject(new Error('FileReader result is not a string.'));
                return;
            }
            const result = reader.result;
            // Expected format: "data:[mime type];base64,[data]"
            const parts = result.split(',');
            if (parts.length === 2 && parts[0].includes('base64')) {
                resolve(parts[1]);
            } else {
                reject(new Error('Invalid Data URL format.'));
            }
        };
        reader.onerror = () => reject(reader.error || new Error('An unknown error occurred while reading the file.'));
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

const buildFullPrompt = (options: GenerationOptions): string => {
    let prompt = `Generate a single, professional, high-resolution marketing poster as a PNG file. This must be a single, cohesive composition, NOT a collage, grid, or multi-panel layout.
You have been provided with ${options.uploadedImages.length} images. Your primary task is to intelligently combine them into a single, unified scene.
This involves:
- Expertly segmenting the main subjects from their backgrounds in each image.
- Blending them naturally.
- Unifying the lighting, shadows, reflections, and color grading across all elements to create a photorealistic and believable composition.
The final output image MUST have a strict aspect ratio of ${options.aspectRatio}. Do not stretch or crop subjects unnaturally.
`;

    if (options.customIdea) {
        prompt += `\n**Layout and Composition Instructions:** Follow these instructions precisely to arrange the elements from the images: "${options.customIdea}". This is the most important instruction. `;
    } else if (options.uploadedImages.length > 1) {
        prompt += `\n**Layout and Composition Instructions:** Since no specific instructions were given, use your best judgment to create a visually balanced and professional composition from the provided images. Identify the primary product and make it the focal point. `;
    } else {
        prompt += `\nThe central subject of the poster is the primary element in the provided image. Integrate it seamlessly into a new, compelling background that fits the style. `;
    }

    if (options.stylePreset === "Auto Preset") {
        prompt += `The AI should choose the most appropriate and visually appealing style based on the product image and text. `;
    } else {
        prompt += `The visual style must be: ${options.stylePreset}. `;
    }

    if (options.autoBrandAccent) {
        prompt += `Automatically detect a dominant or complementary accent color from the main image and use it tastefully throughout the design. `;
    } else if (options.brandAccentColor) {
        prompt += `The color palette must incorporate the hex color ${options.brandAccentColor} as a key brand accent. `;
    }

    if (options.addTextToPoster && options.posterText) {
        prompt += `Incorporate the following text onto the poster: "${options.posterText}". `;
        if (options.textAccuracyMode) {
            prompt += `The text must be copied exactly as provided, including any special characters or currency symbols like 'RM'. Do not add any typos, symbols, or hashtags. Break long sentences into 2-3 short, readable lines. `;
        }
        if (options.improveTextLegibility) {
            prompt += `Ensure the text is highly legible. Automatically adjust its contrast, add a subtle drop shadow or stroke if needed, and place it on a clean area of the poster, away from busy backgrounds. `;
        }
    }

    if (options.useWatermark && options.watermarkText) {
        prompt += `Add a watermark with the text "${options.watermarkText}". Position it at the ${options.watermarkPosition} corner. The size should be ${options.watermarkSize} and the transparency should be around ${options.watermarkTransparency}%. `;
    }

    return prompt;
};

export const generatePosters = async (options: GenerationOptions): Promise<string[]> => {
    const fullPrompt = buildFullPrompt(options);

    const imageParts = await Promise.all(
        options.uploadedImages.map(file => fileToGenerativePart(file))
    );

    const parts = [...imageParts, { text: fullPrompt }];
    
    const generationPromises = Array(options.numVariations).fill(0).map(() => 
        ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: [{ role: 'user', parts: parts }],
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        })
    );
    
    const responses = await Promise.all(generationPromises);

    const generatedImages = responses.map(response => {
        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (imagePart?.inlineData) {
            return imagePart.inlineData.data;
        }
        throw new Error("Image data not found in API response.");
    });

    return generatedImages;
};