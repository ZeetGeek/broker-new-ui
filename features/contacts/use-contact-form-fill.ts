import { useEffect, useEffectEvent, useRef, useState } from "react";

/**
 * Fills a contact form when it opens. While it stays open, a background
 * refresh of the contact or the broker's profile updates it only if nothing
 * has been typed yet, so it never wipes someone's input.
 *
 * Returns true once the form shows this contact.
 */
export function useContactFormFill<T extends { id: string }>({
    open,
    contact,
    locationDefaults,
    hasEdits,
    fill,
}: {
    open: boolean;
    contact: T | null;
    locationDefaults: object;
    hasEdits: boolean;
    fill: () => void;
}): boolean {
    const key = contact?.id ?? "new";
    const [filledKey, setFilledKey] = useState<string | null>(null);
    const openedKey = useRef<string | null>(null);

    const refill = useEffectEvent(() => {
        if (openedKey.current === key && hasEdits) return;
        openedKey.current = key;
        fill();
        setFilledKey(key);
    });

    useEffect(() => {
        if (!open) {
            openedKey.current = null;
            return;
        }
        const timer = window.setTimeout(() => refill(), 0);
        return () => window.clearTimeout(timer);
    }, [contact, key, locationDefaults, open]);

    return filledKey === key;
}
