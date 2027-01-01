import { Img, staticFile } from "remotion";

import { C, FONT } from "../theme";

/** Ogently lockup as in components/shared/logo.tsx: brand mark + bold display wordmark. */
export const Wordmark = ({ size, inverse }: { size: number; inverse?: boolean }) => (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.32 }}>
        <Img
            src={staticFile(inverse ? "brand/ogently-logo-inverse.svg" : "brand/ogently-logo.svg")}
            style={{ height: size * 1.25, width: "auto" }}
        />
        <span
            style={{
                fontFamily: FONT.heading,
                fontWeight: 700,
                fontSize: size,
                letterSpacing: -size * 0.03,
                lineHeight: 1,
                color: inverse ? C.canvas : C.ink,
            }}
        >
            Ogently
        </span>
    </div>
);
