export type AspectRatio = "1:1" | "4:5" | "9:16" | "16:9";
export type StylePreset = "Auto Preset" | "Minimal" | "Clinic Clean" | "Bold Sale" | "Pastel Beauty" | "Dark Premium" | "Luxury Gold" | "Futuristic Neon" | "Nature Fresh" | "Festive/Raya" | "Elegant Minimal" | "Big Brand Corporate" | "Funky Street / Hip-Hop" | "Youth Pop";
export type WatermarkPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type WatermarkSize = "small" | "medium" | "large";

export interface GenerationOptions {
    uploadedImages: File[];
    posterText: string;
    addTextToPoster: boolean;
    textAccuracyMode: boolean;
    improveTextLegibility: boolean;
    aspectRatio: AspectRatio;
    stylePreset: StylePreset;
    customIdea: string;
    brandAccentColor: string;
    autoBrandAccent: boolean;
    numVariations: number;
    useWatermark: boolean;
    watermarkText: string;
    watermarkPosition: WatermarkPosition;
    watermarkSize: WatermarkSize;
    watermarkTransparency: number;
}

export interface PosterResult {
    id: string;
    base64: string;
    options: GenerationOptions;
}