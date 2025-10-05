
import { AspectRatio, StylePreset, WatermarkPosition, WatermarkSize } from './types';

export const ASPECT_RATIOS: { value: AspectRatio, label: string }[] = [
    { value: "1:1", label: "1:1 (Square)" },
    { value: "4:5", label: "4:5 (Portrait)" },
    { value: "9:16", label: "9:16 (Vertical)" },
    { value: "16:9", label: "16:9 (Landscape)" },
];

export const STYLE_PRESETS: StylePreset[] = [
    "Auto Preset", "Minimal", "Clinic Clean", "Bold Sale", "Pastel Beauty", 
    "Dark Premium", "Luxury Gold", "Futuristic Neon", "Nature Fresh", "Festive/Raya", 
    "Elegant Minimal", "Big Brand Corporate", "Funky Street / Hip-Hop", "Youth Pop"
];

export const WATERMARK_POSITIONS: WatermarkPosition[] = ["top-left", "top-right", "bottom-left", "bottom-right"];
export const WATERMARK_SIZES: WatermarkSize[] = ["small", "medium", "large"];
