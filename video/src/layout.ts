import { createContext, useContext } from "react";

/** Vertical (9:16 reel) or landscape (walkthrough). Shared scenes read this to resize. */
export const LayoutContext = createContext<{ vertical: boolean }>({ vertical: false });
export const useVertical = () => useContext(LayoutContext).vertical;
