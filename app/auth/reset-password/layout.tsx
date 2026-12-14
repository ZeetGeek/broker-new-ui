import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordLayout({ children }: { children: ReactNode }) {
    return children;
}
