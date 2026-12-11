"use client";

import { Building2 } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { PublicPropertyShell } from "@/features/properties/public-property/public-property-shell";

import styles from "@/features/properties/property-detail/property-detail.module.css";

export default function SharedPropertyError() {
    return (
        <PublicPropertyShell>
            <div className={styles.publicError} role="alert">
                <Building2 size={32} strokeWidth={1.75} aria-hidden />
                <h1>Couldn&apos;t load this property</h1>
                <p>Check your connection and try again.</p>
                <Button variant="outline" onClick={() => window.location.reload()}>
                    Try again
                </Button>
            </div>
        </PublicPropertyShell>
    );
}
