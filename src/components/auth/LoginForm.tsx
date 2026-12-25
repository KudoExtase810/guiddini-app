import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { HugeiconsIcon } from "@hugeicons/react";
import { Compass01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { useCountdownTo } from "@/hooks/useCountdownTo";
import { clearOtpFlow, loadOtpFlow, saveOtpFlow } from "@/lib/otpFlow";
import { sendSignInOtp, verifySignInOtp } from "@/services/auth";

const RESEND_SECONDS = 60;

export const loginSchema = z.object({
    email: z.email(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // Seeded from storage on first render, so a remount — whether from a
    // session revalidation or a full WebView teardown while the user was in
    // their mail app — resumes exactly where they left off.
    const [flow, setFlow] = useState(loadOtpFlow);

    const [isVerifying, setIsVerifying] = useState(false);
    const [isSending, setIsSending] = useState(false);

    const resendIn = useCountdownTo(flow?.resendAt ?? 0);

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "" },
    });

    /** Single writer for the flow: state and storage never drift apart. */
    const updateFlow = (next: Parameters<typeof saveOtpFlow>[0] | null) => {
        setFlow(next);
        if (next) saveOtpFlow(next);
        else clearOtpFlow();
    };

    const handleSendOtp = async (values: LoginFormValues) => {
        setIsSending(true);
        try {
            await sendSignInOtp(values.email);
            updateFlow({
                email: values.email,
                code: "",
                resendAt: Date.now() + RESEND_SECONDS * 1000,
            });
            toast.success(t("auth.codeSent"));
        } catch (error: any) {
            toast.error(error?.message || t("auth.errors.sendFailed"));
        } finally {
            setIsSending(false);
        }
    };

    const handleVerifyOtp = async (code: string) => {
        if (!flow) return;
        setIsVerifying(true);
        try {
            await verifySignInOtp(flow.email, code);
            updateFlow(null);
            navigate(-1);
        } catch (error: any) {
            toast.error(error?.message || t("auth.errors.verifyFailed"));
            // Wrong code — clear the digits but keep the flow, so the user
            // stays on this step and can retype.
            updateFlow({ ...flow, code: "" });
        } finally {
            setIsVerifying(false);
        }
    };

    const handleResendOtp = async () => {
        if (!flow) return;
        setIsSending(true);
        try {
            await sendSignInOtp(flow.email);
            updateFlow({
                ...flow,
                code: "",
                resendAt: Date.now() + RESEND_SECONDS * 1000,
            });
            toast.success(t("auth.codeResent"));
        } catch (error: any) {
            toast.error(error?.message || t("auth.errors.sendFailed"));
        } finally {
            setIsSending(false);
        }
    };

    if (flow) {
        return (
            <div className="flex flex-col items-center gap-4 text-center">
                <span className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <HugeiconsIcon
                        icon={Compass01Icon}
                        strokeWidth={2}
                        className="size-7"
                    />
                </span>
                <h1 className="text-2xl font-bold">
                    {t("auth.checkEmailTitle")}
                </h1>
                <p className="text-sm text-muted-foreground">
                    {t("auth.checkEmailBody")}
                    <br />
                    <span className="font-medium text-foreground">
                        {flow.email}
                    </span>
                </p>

                <div className="flex w-full flex-col items-center gap-4 pt-2">
                    <InputOTP
                        maxLength={6}
                        value={flow.code}
                        onChange={(code) => updateFlow({ ...flow, code })}
                        onComplete={handleVerifyOtp}
                        autoFocus
                    >
                        <InputOTPGroup>
                            {[0, 1, 2, 3, 4, 5].map((index) => (
                                <InputOTPSlot key={index} index={index} />
                            ))}
                        </InputOTPGroup>
                    </InputOTP>
                    <Button
                        size="lg"
                        className="w-full"
                        isLoading={isVerifying}
                        disabled={flow.code.length !== 6}
                        onClick={() => handleVerifyOtp(flow.code)}
                    >
                        {t("auth.verify")}
                    </Button>
                </div>

                <div className="flex w-full flex-col gap-2 pt-2">
                    <Button
                        variant="outline"
                        className="w-full"
                        isLoading={isSending}
                        disabled={isSending || resendIn > 0}
                        onClick={handleResendOtp}
                    >
                        {resendIn > 0
                            ? t("auth.resendIn", { count: resendIn })
                            : t("auth.resendCode")}
                    </Button>
                    <Button
                        variant="ghost"
                        className="w-full"
                        onClick={() => updateFlow(null)}
                    >
                        {t("auth.useDifferentEmail")}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(handleSendOtp)}
                className="flex flex-col gap-6"
            >
                <div className="flex flex-col items-center gap-3 text-center">
                    <span className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <HugeiconsIcon
                            icon={Compass01Icon}
                            strokeWidth={2}
                            className="size-7"
                        />
                    </span>
                    <h1 className="text-2xl font-bold">
                        {t("auth.welcomeTitle")}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {t("auth.welcomeSubtitle")}
                    </p>
                </div>

                <div className="grid gap-5">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("auth.emailLabel")}</FormLabel>
                                <FormControl>
                                    <Input
                                        type="email"
                                        inputMode="email"
                                        autoComplete="email"
                                        autoCapitalize="none"
                                        placeholder={t(
                                            "auth.emailPlaceholder",
                                        )}
                                        {...field}
                                        onChange={(event) =>
                                            field.onChange(
                                                event.target.value.trim(),
                                            )
                                        }
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        isLoading={isSending}
                    >
                        {t("auth.continueWithEmail")}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
