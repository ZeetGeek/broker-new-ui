import { Building2 } from "@/components/shared/icons";

import { PublicPropertyShell } from "@/features/properties/public-property/public-property-shell";

import styles from "@/features/properties/property-detail/property-detail.module.css";

export default function SharedPropertyNotFound() {
    return (
        <PublicPropertyShell>
            <div className={styles.publicError} role="status">
                <Building2 size={32} strokeWidth={1.75} aria-hidden />
                <h1>This property is no longer available</h1>
                <p>Ask the person who sent this link for an updated property.</p>
            </div>
        </PublicPropertyShell>
    );
}
