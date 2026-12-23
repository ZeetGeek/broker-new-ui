"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

import toast from "@/components/shared/app-toast";
import { Button } from "@/components/ui/button";

import { AuthFormFrame } from "./auth-back-link";
import { AuthCheckEmailPanel } from "./auth-check-email-panel";

export function VerifyPendingPanel() {
    const searchParams = useSearchParams();
    const email = searchParams.get("email")?.trim() ?? "";
    // The account exists either way; signup adds sent=0 when its email failed.
    const [isSent, setIsSent] = React.useState(searchParams.get("sent") !== "0");
    const [isSending, setIsSending] = React.useState(false);
    const [secondsLeft, setSecondsLeft] = React.useState(0);

    React.useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
        return () => window.clearTimeout(timer);
    }, [secondsLeft]);

    async function handleResend() {
        if (!email) {
            toast.error("Missing email address");
            return;
        }
        setIsSending(true);
        try {
            const res = await authApi.resendVerification(email);
            toast.message("verification-sent", {
                title: "Verification email requested",
                description:
                    res.message ||
                    "If that email is registered and unverified, a verification link has been sent.",
            });
            setIsSent(true);
            setSecondsLeft(30);
        } catch (err: unknown) {
            toast.error(err instanceof ApiError ? err.message : "Could not resend verification");
        } finally {
            setIsSending(false);
        }
    }

    return (
        <AuthFormFrame>
            <div className="mx-auto flex flex-col gap-6 inline-full max-inline-96">
                <AuthCheckEmailPanel
                    sent={isSent}
                    title={isSent ? undefined : "Account created"}
                    description={
                        !isSent ? (
                            "We could not send your verification email. Send it again to activate your account."
                        ) : email ? (
                            <>
                                We sent a verification link to{" "}
                                <span className="font-medium text-ink">{email}</span>. Open it to
                                activate your account.
                            </>
                        ) : (
                            "We sent a verification link to your email. Open it to activate your account."
                        )
                    }
                    footer={
                        <>
                            Already verified?{" "}
                            <Button
                                variant="link"
                                nativeButton={false}
                                render={<Link href="/login" />}
                                className="
                                  body inline h-auto p-0 font-medium text-brand underline
                                  underline-offset-4 outline-none focus-visible:border-transparent
                                  focus-visible:ring-0
                                "
                            >
                                Back to sign in
                            </Button>
                        </>
                    }
                >
                    <Button
                        size="lg"
                        variant="accent"
                        type="button"
                        loading={isSending}
                        disabled={!email || secondsLeft > 0}
                        onClick={() => void handleResend()}
                        className="inline-full"
                    >
                        {isSending
                            ? "Sending"
                            : secondsLeft > 0
                              ? `Resend in ${secondsLeft}s`
                              : isSent
                                ? "Resend verification email"
                                : "Send verification email"}
                    </Button>
                </AuthCheckEmailPanel>
            </div>
        </AuthFormFrame>
    );
}
