"use client";

import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { measuredPxToRem } from "@/lib/styles/rem";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validation/auth";

import toast from "@/components/shared/app-toast";
import { EmailFieldIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { AuthFormFrame } from "./auth-back-link";
import { AuthBusyState } from "./auth-busy-state";
import { AuthCheckEmailPanel } from "./auth-check-email-panel";
import { AuthHeading } from "./auth-heading";
import { AuthTextLink } from "./auth-text-link";

const RESEND_WAIT_SEC = 30;

type Step = "request" | "sent";

function syncSlideHeight(slide: HTMLElement, pageId: "1" | "2") {
    const active = slide.querySelector<HTMLElement>(`.t-page[data-page-id="${pageId}"]`);
    if (!active) {
        return;
    }
    const previousPosition = active.style.position;
    const previousInset = active.style.inset;
    const previousHeight = active.style.height;
    slide.style.height = "auto";
    active.style.position = "relative";
    active.style.inset = "auto";
    active.style.height = "auto";
    slide.style.height = `${measuredPxToRem(active.offsetHeight)}`;
    active.style.position = previousPosition;
    active.style.inset = previousInset;
    active.style.height = previousHeight;
}

export function ForgotPasswordForm() {
    const [step, setStep] = React.useState<Step>("request");
    const [isSending, setIsSending] = React.useState(false);
    const [secondsLeft, setSecondsLeft] = React.useState(0);
    const [sentEmail, setSentEmail] = React.useState("");
    const slideRef = React.useRef<HTMLDivElement>(null);
    const pageId = step === "request" ? "1" : "2";

    const {
        control,
        handleSubmit,
        getValues,
        formState: { isSubmitting, errors },
    } = useForm<ForgotPasswordValues>({
        resolver: zodResolver(forgotPasswordSchema),
        mode: "onTouched",
        reValidateMode: "onChange",
        defaultValues: {
            email: "",
        },
    });

    const emailValue = useWatch({ control, name: "email" }) ?? "";

    React.useEffect(() => {
        if (secondsLeft <= 0) {
            return;
        }
        const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
        return () => window.clearTimeout(timer);
    }, [secondsLeft]);

    React.useLayoutEffect(() => {
        const slide = slideRef.current;
        if (!slide) {
            return;
        }
        if (slide.dataset.exitsReady !== "true") {
            slide.style.setProperty("--page-exit-enabled", "0");
        }
        syncSlideHeight(slide, pageId);
        if (slide.dataset.exitsReady !== "true") {
            void slide.offsetWidth;
            slide.style.setProperty("--page-exit-enabled", "1");
            slide.dataset.exitsReady = "true";
        }
    }, [pageId, emailValue, isSending, secondsLeft, sentEmail, errors]);

    async function sendReset(email: string) {
        setIsSending(true);
        try {
            const result = await authApi.forgotPassword(email.trim());
            if (result.message.includes("Continue with Google")) {
                toast.error(result.message);
                return;
            }
            setSentEmail(email.trim());
            setStep("sent");
            setSecondsLeft(RESEND_WAIT_SEC);
        } catch (err: unknown) {
            toast.error(
                err instanceof ApiError ? err.message : "Could not send password reset email",
            );
        } finally {
            setIsSending(false);
        }
    }

    async function onSubmit(values: ForgotPasswordValues) {
        await sendReset(values.email);
    }

    function handleUseDifferentEmail() {
        setStep("request");
        setSecondsLeft(0);
    }

    function handleResend() {
        const email = sentEmail || getValues("email");
        if (!email) {
            return;
        }
        void sendReset(email);
    }

    const isRequestBusy = (isSending || isSubmitting) && step === "request";

    if (isRequestBusy) {
        return (
            <AuthFormFrame>
                <AuthBusyState
                    title="Sending reset link"
                    description="This can take a few seconds."
                />
            </AuthFormFrame>
        );
    }

    return (
        <AuthFormFrame>
            <div className="mx-auto flex flex-col gap-6 inline-full max-inline-96">
                <div ref={slideRef} className="t-page-slide" data-page={pageId}>
                    <section className="t-page flex flex-col gap-6" data-page-id="1">
                        <AuthHeading
                            title="Reset password"
                            description="Enter the email on the account. A reset link is sent to that address."
                        />

                        <form
                            className="flex flex-col gap-5"
                            onSubmit={handleSubmit(onSubmit)}
                            noValidate
                        >
                            <Controller
                                name="email"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor="forgot-password-email"
                                            className="body font-medium text-ink"
                                        >
                                            Email{" "}
                                            <span className="text-brand" aria-hidden="true">
                                                *
                                            </span>
                                        </label>
                                        <Input
                                            id="forgot-password-email"
                                            size="lg"
                                            type="email"
                                            autoComplete="email"
                                            placeholder="you@example.com"
                                            startIcon={EmailFieldIcon}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            onBlur={field.onBlur}
                                            name={field.name}
                                            errorText={fieldState.error?.message}
                                            helperText={
                                                fieldState.error
                                                    ? undefined
                                                    : "The email used at sign up."
                                            }
                                            success={
                                                fieldState.isTouched &&
                                                !fieldState.invalid &&
                                                field.value.length > 0
                                            }
                                        />
                                    </div>
                                )}
                            />

                            <Button
                                size="lg"
                                variant="accent"
                                type="submit"
                                loading={isSending || isSubmitting}
                                className="inline-full"
                            >
                                {isSending || isSubmitting
                                    ? "Sending reset link"
                                    : "Send reset link"}
                            </Button>
                        </form>

                        <p className="body text-center text-ink-muted">
                            Remember your password?{" "}
                            <AuthTextLink href="/login" className="body underline">
                                Log in
                            </AuthTextLink>
                        </p>
                    </section>

                    <section className="t-page flex flex-col gap-6" data-page-id="2">
                        {step === "sent" ? (
                            <AuthCheckEmailPanel
                                description={
                                    <>
                                        If an account exists for{" "}
                                        <span className="font-medium text-ink">{sentEmail}</span>, a
                                        reset link is on its way. Look in spam if it is not in the
                                        inbox.
                                    </>
                                }
                                footer={
                                    <>
                                        Wrong email?{" "}
                                        <Button
                                            variant="link"
                                            type="button"
                                            onClick={handleUseDifferentEmail}
                                            className="
                                              body inline h-auto p-0 font-medium text-brand
                                              underline underline-offset-4 outline-none
                                              focus-visible:border-transparent
                                              focus-visible:ring-0
                                            "
                                        >
                                            Use a different email
                                        </Button>
                                    </>
                                }
                            >
                                <Button
                                    size="lg"
                                    variant="accent"
                                    type="button"
                                    loading={isSending}
                                    disabled={secondsLeft > 0}
                                    onClick={handleResend}
                                    className="inline-full"
                                >
                                    {isSending
                                        ? "Sending"
                                        : secondsLeft > 0
                                          ? `Resend in ${secondsLeft}s`
                                          : "Resend link"}
                                </Button>
                            </AuthCheckEmailPanel>
                        ) : null}
                    </section>
                </div>
            </div>
        </AuthFormFrame>
    );
}
