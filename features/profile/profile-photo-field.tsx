"use client";

import { useCallback, useRef, useState } from "react";

import type { UserProfile } from "@/lib/api/profile";
import { profileApi } from "@/lib/api/profile";
import { resolveUserAvatarImageUrl } from "@/lib/auth/avatar";
import { cn } from "@/lib/utils";

import { Camera, CropIcon } from "@/components/shared/icons";
import { PhotoCropModal } from "@/components/shared/photo-crop-modal";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";

/** What the storage bucket accepts. Stated to the user, and enforced here. */
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_SIZE_MB = 5;

type ProfilePhotoFieldProps = {
    profile: UserProfile | null;
    /** Owner and broker portals need different trust copy on the same control. */
    isOwner: boolean;
    onUploaded: (profile: UserProfile) => void;
};

/**
 * Profile photo picker — same chrome as contact photo fields.
 *
 * Both pick and re-crop open `PhotoCropModal`, then upload the square PNG.
 * Section title/description live on the parent `WizardSection`.
 */
export function ProfilePhotoField({ profile, isOwner, onUploaded }: ProfilePhotoFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isPreparingEdit, setIsPreparingEdit] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [cropOpen, setCropOpen] = useState(false);
    const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
    const [pendingFileName, setPendingFileName] = useState("profile-photo.png");
    /** Only revoke blob: URLs we created — never remote CDN URLs. */
    const pendingIsObjectUrlRef = useRef(false);

    const name = profile?.fullName?.trim() || profile?.email || "You";
    const savedUrl = resolveUserAvatarImageUrl({
        avatarUrl: profile?.avatarUrl,
        authProvider: profile?.authProvider,
    });
    const hasPhoto = Boolean(savedUrl);
    const busy = isUploading || isPreparingEdit;

    const clearPendingPreview = useCallback(() => {
        setPendingPreviewUrl((prev) => {
            if (prev && pendingIsObjectUrlRef.current) URL.revokeObjectURL(prev);
            pendingIsObjectUrlRef.current = false;
            return null;
        });
    }, []);

    const openCropper = useCallback(
        (previewUrl: string, fileName: string, isObjectUrl: boolean) => {
            clearPendingPreview();
            pendingIsObjectUrlRef.current = isObjectUrl;
            setPendingFileName(fileName);
            setPendingPreviewUrl(previewUrl);
            setCropOpen(true);
        },
        [clearPendingPreview],
    );

    const handlePick = useCallback(
        (file: File) => {
            setError(null);

            if (!ACCEPTED_TYPES.includes(file.type)) {
                setError("That file type won't work. Use a PNG, JPG or WEBP photo.");
                return;
            }
            if (file.size > MAX_SIZE_MB * 1024 * 1024) {
                setError(`That photo is over ${MAX_SIZE_MB}MB. Try a smaller one.`);
                return;
            }

            openCropper(URL.createObjectURL(file), file.name || "profile-photo.png", true);
        },
        [openCropper],
    );

    /**
     * Re-crop the saved avatar. Fetched to a blob first so the crop canvas is
     * not tainted by a cross-origin CDN image.
     */
    const handleEditExisting = useCallback(async () => {
        if (!savedUrl) return;

        setError(null);
        setIsPreparingEdit(true);
        try {
            const response = await fetch(savedUrl);
            if (!response.ok) {
                throw new Error("Couldn't open that photo for editing.");
            }
            const blob = await response.blob();
            if (!blob.type.startsWith("image/")) {
                throw new Error("Couldn't open that photo for editing.");
            }
            openCropper(URL.createObjectURL(blob), "profile-photo.png", true);
        } catch {
            setError("Couldn't open that photo for editing. Try choosing a new one.");
        } finally {
            setIsPreparingEdit(false);
        }
    }, [openCropper, savedUrl]);

    const handleCropOpenChange = useCallback(
        (open: boolean) => {
            setCropOpen(open);
            if (!open) clearPendingPreview();
        },
        [clearPendingPreview],
    );

    const handleCropped = useCallback(
        async (file: File) => {
            clearPendingPreview();
            setIsUploading(true);
            setError(null);

            try {
                const updated = await profileApi.uploadAvatar(file);
                onUploaded(updated);
            } catch {
                setError("Couldn't upload that photo. Check your internet and try again.");
            } finally {
                setIsUploading(false);
            }
        },
        [clearPendingPreview, onUploaded],
    );

    return (
        <>
            <div
                className={cn(
                    "rounded-inner border border-border-warm bg-surface-muted/40 p-4 min-inline-0",
                    busy && "opacity-80",
                )}
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => inputRef.current?.click()}
                        aria-label={hasPhoto ? "Change profile photo" : "Add a profile photo"}
                        className="
                          group relative shrink-0 rounded-full outline-none
                          focus-visible:ring-3 focus-visible:ring-ring/30
                          disabled:opacity-60
                        "
                    >
                        <UserAvatar name={name} imageUrl={savedUrl} size="lg" />
                    </button>

                    <div className="flex flex-1 flex-col gap-2 min-inline-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <div className="flex flex-col gap-1 min-inline-0">
                            <p className="body-sm font-semibold text-ink">
                                {hasPhoto ? "Your photo" : "Add a photo"}
                            </p>
                            <p className="body-xs text-ink-muted max-inline-2xl">
                                {isOwner
                                    ? "Brokers see this on your listings. JPG, PNG or WEBP · up to 5 MB."
                                    : "Owners see this on your requests. JPG, PNG or WEBP · up to 5 MB."}
                            </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                loading={isUploading}
                                disabled={busy}
                                onClick={() => inputRef.current?.click()}
                            >
                                <Camera aria-hidden />
                                {isUploading
                                    ? "Uploading…"
                                    : hasPhoto
                                      ? "Change photo"
                                      : "Add photo"}
                            </Button>

                            {hasPhoto ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    loading={isPreparingEdit}
                                    disabled={busy}
                                    onClick={() => void handleEditExisting()}
                                >
                                    <CropIcon aria-hidden />
                                    {isPreparingEdit ? "Opening…" : "Edit photo"}
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept={ACCEPTED_TYPES.join(",")}
                    className="sr-only"
                    disabled={busy}
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) handlePick(file);
                    }}
                />

                {error ? (
                    <p role="alert" className="body-sm mbs-3 text-danger">
                        {error}
                    </p>
                ) : null}
            </div>

            <PhotoCropModal
                open={cropOpen}
                imageUrl={pendingPreviewUrl}
                fileName={pendingFileName}
                onOpenChange={handleCropOpenChange}
                onCropped={(file) => void handleCropped(file)}
            />
        </>
    );
}
