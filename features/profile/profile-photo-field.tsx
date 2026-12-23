"use client";

import { type ReactNode, useCallback, useRef, useState } from "react";

import type { UserProfile } from "@/lib/api/profile";
import { profileApi } from "@/lib/api/profile";
import { resolveUserAvatarImageUrl } from "@/lib/auth/avatar";
import { cn } from "@/lib/utils";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Camera, CropIcon, RestoreIcon } from "@/components/shared/icons";
import { PhotoCropModal } from "@/components/shared/photo-crop-modal";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** What the storage bucket accepts. Stated to the user, and enforced here. */
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_SIZE_MB = 5;

/** Stock icon Button; the tooltip and aria-label carry the name. */
function PhotoIconButton({
    label,
    variant,
    loading,
    disabled,
    onClick,
    children,
}: {
    label: string;
    variant: "highlight" | "highlight-outline";
    loading: boolean;
    disabled: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        type="button"
                        variant={variant}
                        size="icon-md"
                        className="
                          rounded-full
                          [&_svg:not([class*='size-'])]:block-5 [&_svg:not([class*='size-'])]:inline-5
                        "
                        aria-label={label}
                        loading={loading}
                        disabled={disabled}
                        onClick={onClick}
                    />
                }
            >
                {/* Button draws its own spinner; drop the glyph so only one shows. */}
                {loading ? null : children}
            </TooltipTrigger>
            <TooltipContent side="bottom">{label}</TooltipContent>
        </Tooltip>
    );
}

type ProfilePhotoFieldProps = {
    profile: UserProfile | null;
    /** Owner and broker portals need different trust copy on the same control. */
    isOwner: boolean;
    onUploaded: (profile: UserProfile) => void;
    /** Name and details shown beside the photo. */
    children?: ReactNode;
};

/**
 * Profile photo picker laid out as the identity row of the profile page:
 * photo, then whatever the parent passes as children, then the actions.
 *
 * Both pick and re-crop open `PhotoCropModal`, then upload the square PNG.
 */
export function ProfilePhotoField({
    profile,
    isOwner: _isOwner,
    onUploaded,
    children,
}: ProfilePhotoFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isPreparingEdit, setIsPreparingEdit] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [resetOpen, setResetOpen] = useState(false);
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
    const busy = isUploading || isPreparingEdit || isRemoving;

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

    const handleReset = useCallback(async () => {
        setError(null);
        setIsRemoving(true);
        try {
            const updated = await profileApi.removeAvatar();
            onUploaded(updated);
            setResetOpen(false);
        } catch {
            setResetOpen(false);
            setError("Couldn't remove your photo. Check your internet and try again.");
        } finally {
            setIsRemoving(false);
        }
    }, [onUploaded]);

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
                    "flex flex-col items-center gap-4 text-center min-inline-0 sm:flex-row sm:items-center sm:gap-5 sm:text-start",
                    busy && "opacity-80",
                )}
            >
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => inputRef.current?.click()}
                    aria-label={hasPhoto ? "Change profile photo" : "Add a profile photo"}
                    className="
                      group relative shrink-0 rounded-full bg-surface p-1 shadow-lg ring-4 ring-surface/15
                      outline-none block-22 inline-22
                      focus-visible:ring-highlight
                      disabled:opacity-60
                      sm:block-24 sm:inline-24
                    "
                >
                    <UserAvatar name={name} imageUrl={savedUrl} size="fill" />
                    {/* Hover hint only — the round camera button beside it is the visible control. */}
                    <span
                        aria-hidden
                        className="
                          absolute inset-1 flex items-center justify-center rounded-full bg-brand-ink/55
                          text-surface opacity-0 transition-opacity duration-150
                          group-hover:opacity-100
                          group-focus-visible:opacity-100
                          motion-reduce:transition-none
                        "
                    >
                        <Camera className="block-6 inline-6" strokeWidth={1.75} />
                    </span>
                </button>

                <div className="flex flex-col items-center gap-1.5 inline-full min-inline-0 sm:flex-1 sm:items-start">
                    {children}
                </div>

                {/* Pick in lime; re-crop and reset as lime outlines. */}
                <div className="flex shrink-0 items-center justify-center gap-2.5">
                    <PhotoIconButton
                        label={hasPhoto ? "Change photo" : "Add photo"}
                        variant="highlight"
                        loading={isUploading}
                        disabled={busy}
                        onClick={() => inputRef.current?.click()}
                    >
                        <Camera aria-hidden />
                    </PhotoIconButton>

                    {hasPhoto ? (
                        <PhotoIconButton
                            label="Edit photo"
                            variant="highlight-outline"
                            loading={isPreparingEdit}
                            disabled={busy}
                            onClick={() => void handleEditExisting()}
                        >
                            <CropIcon aria-hidden />
                        </PhotoIconButton>
                    ) : null}

                    {hasPhoto ? (
                        <PhotoIconButton
                            label="Reset photo"
                            variant="highlight-outline"
                            loading={isRemoving}
                            disabled={busy}
                            onClick={() => setResetOpen(true)}
                        >
                            <RestoreIcon aria-hidden />
                        </PhotoIconButton>
                    ) : null}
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
                <p
                    role="alert"
                    className="body-sm rounded-control bg-danger-soft px-3 py-2 text-center wrap-break-word text-danger sm:text-start"
                >
                    {error}
                </p>
            ) : null}

            <ConfirmDialog
                open={resetOpen}
                onOpenChange={setResetOpen}
                title="Remove your photo?"
                description="Your initials show in its place. You can add a new photo any time."
                confirmLabel={isRemoving ? "Removing…" : "Remove photo"}
                cancelLabel="Keep photo"
                busy={isRemoving}
                onConfirm={() => void handleReset()}
            />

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
