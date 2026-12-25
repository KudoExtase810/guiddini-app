import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { GlobalIcon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/button";
import { markOnboarded } from "@/hooks/useOnboarding";
import { ONBOARDING_SLIDES } from "@/lib/constants";
import {
    changeLanguage,
    currentLanguage,
    SUPPORTED_LANGUAGES,
    type SupportedLanguage,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function Onboarding() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [language, setLanguage] = useState<SupportedLanguage>(
        currentLanguage,
    );
    // Step 0 is the language picker; 1..N are the slides.
    const [step, setStep] = useState(0);

    const totalSteps = 1 + ONBOARDING_SLIDES.length;
    const isLanguageStep = step === 0;
    const isLastSlide = step === ONBOARDING_SLIDES.length;
    const slide = isLanguageStep ? null : ONBOARDING_SLIDES[step - 1];

    const handleNext = async () => {
        if (isLanguageStep) {
            await changeLanguage(language);
            setStep(1);
            return;
        }
        if (isLastSlide) {
            markOnboarded();
            navigate("/", { replace: true });
            return;
        }
        setStep((s) => s + 1);
    };

    return (
        <Screen>
            {/* Progress dots */}
            <div className="flex items-center justify-center gap-1.5 px-6 pt-6">
                {Array.from({ length: totalSteps }).map((_, i) => (
                    <span
                        key={i}
                        className={cn(
                            "h-1.5 rounded-full transition-all",
                            i === step
                                ? "w-6 bg-primary"
                                : i < step
                                  ? "w-1.5 bg-primary/50"
                                  : "w-1.5 bg-secondary",
                        )}
                    />
                ))}
            </div>

            <div className="flex flex-1 flex-col px-6 pt-8 pb-4">
                {isLanguageStep ? (
                    <>
                        <div className="flex flex-col items-center gap-3 pt-10 pb-8 text-center">
                            <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
                                <HugeiconsIcon
                                    icon={GlobalIcon}
                                    strokeWidth={2}
                                    className="size-7"
                                />
                            </span>
                            <h1 className="text-2xl font-bold">
                                {t("onboarding.language.title")}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {t("onboarding.language.subtitle")}
                            </p>
                        </div>

                        <div className="flex flex-col gap-3">
                            {SUPPORTED_LANGUAGES.map((option) => {
                                const selected = language === option.code;
                                return (
                                    <button
                                        key={option.code}
                                        type="button"
                                        onClick={() => setLanguage(option.code)}
                                        className={cn(
                                            "flex items-center justify-between rounded-2xl border p-4 text-start transition-colors",
                                            selected
                                                ? "border-primary bg-primary-soft"
                                                : "border-border bg-card",
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "text-base font-medium",
                                                selected &&
                                                    "text-primary-soft-foreground",
                                            )}
                                        >
                                            {option.label}
                                        </span>
                                        {selected ? (
                                            <HugeiconsIcon
                                                icon={Tick02Icon}
                                                strokeWidth={2.5}
                                                className="size-5 text-primary"
                                            />
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="h-[45svh] overflow-hidden rounded-3xl bg-muted">
                            <img
                                src={slide!.image}
                                alt=""
                                className="size-full object-cover"
                            />
                        </div>
                        <div className="flex flex-col gap-3 pt-8">
                            <h1 className="text-3xl leading-tight font-bold">
                                {t(slide!.titleKey)}
                            </h1>
                            <p className="text-base leading-relaxed text-muted-foreground">
                                {t(slide!.descriptionKey)}
                            </p>
                        </div>
                    </>
                )}
            </div>

            <div className="px-6 pb-6">
                <Button size="lg" className="w-full" onClick={handleNext}>
                    {isLanguageStep
                        ? t("onboarding.continue")
                        : isLastSlide
                          ? t("onboarding.start")
                          : t("onboarding.next")}
                </Button>
            </div>
        </Screen>
    );
}
