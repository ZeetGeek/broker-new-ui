import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadDmSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";

/** Ogently design-system tokens (app/globals.css). The video uses no colour outside this list. */
export const C = {
    canvas: "#faf8f3",
    surface: "#ffffff",
    surfaceMuted: "#efece4",
    borderWarm: "#e4ded2",
    ink: "#111111",
    inkMuted: "#52564b",
    brand: "#1b7a5a",
    brandDeep: "#0f3d2e",
    brandInk: "#0b1f17",
    brandSoft: "#e3f2ea",
    highlight: "#c9f24d",
} as const;

const sans = loadDmSans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] });
const heading = loadBricolage("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

// Hindi: Devanagari glyphs fall back to Noto Sans Devanagari; Latin text keeps DM Sans / Bricolage.
const devanagari = loadDevanagari("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["devanagari"],
});

export const FONT = {
    sans: `${sans.fontFamily}, ${devanagari.fontFamily}`,
    heading: `${heading.fontFamily}, ${devanagari.fontFamily}`,
};

export { FPS, CROSSFADE } from "./timeline";
export const WIDTH = 1920;
export const HEIGHT = 1080;
