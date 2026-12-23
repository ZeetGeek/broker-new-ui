import { type AppIcon, FileText, Home, Images, Sofa, Tag } from "@/components/shared/icons";

import type { PropertyFormStep } from "@/constants/property";

/** One glyph per form step, shown in the step rail instead of a number. */
export const STEP_ICONS: Record<PropertyFormStep, AppIcon> = {
    basics: FileText,
    details: Home,
    pricing: Tag,
    furnishing: Sofa,
    media: Images,
};
