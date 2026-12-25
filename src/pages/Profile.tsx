import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Add01Icon,
    ArrowRight01Icon,
    Calendar03Icon,
    Logout01Icon,
    Tick02Icon,
    UserIcon,
} from "@hugeicons/core-free-icons";

import { EmptyState } from "@/components/EmptyState";
import { Screen, ScreenTitle } from "@/components/layout/Screen";
import { UserAvatar } from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { APP_VERSION } from "@/lib/constants";
import {
    changeLanguage,
    currentLanguage,
    SUPPORTED_LANGUAGES,
    type SupportedLanguage,
} from "@/lib/i18n";
import { signOut, updateName } from "@/services/auth";
import { useSession } from "@/hooks/useSession";

function SectionLabel({ children }: { children: string }) {
    return (
        <h2 className="px-1 text-sm font-semibold text-muted-foreground">
            {children}
        </h2>
    );
}

function NavCard({
    to,
    icon,
    label,
}: {
    to: string;
    icon: typeof Add01Icon;
    label: string;
}) {
    return (
        <Link
            to={to}
            className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-surface transition-transform active:scale-[0.99]"
        >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <HugeiconsIcon
                    icon={icon}
                    strokeWidth={2}
                    className="size-[18px]"
                />
            </span>
            <span className="flex-1 font-medium">{label}</span>
            <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={2}
                className="size-[18px] shrink-0 text-muted-foreground rtl-flip"
            />
        </Link>
    );
}

function LanguageSection() {
    // useTranslation subscribes to `languageChanged`, so switching language
    // re-renders this list and moves the checkmark.
    const { t } = useTranslation();
    const active = currentLanguage();

    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>{t("profile.language.title")}</SectionLabel>
            <div className="overflow-hidden rounded-3xl bg-card shadow-surface">
                {SUPPORTED_LANGUAGES.map((language, index) => (
                    <button
                        key={language.code}
                        type="button"
                        onClick={() =>
                            changeLanguage(language.code as SupportedLanguage)
                        }
                        className={
                            "flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors active:bg-muted " +
                            (index > 0 ? "border-t border-border" : "")
                        }
                    >
                        <span className="text-sm font-medium">
                            {language.label}
                        </span>
                        {active === language.code ? (
                            <HugeiconsIcon
                                icon={Tick02Icon}
                                strokeWidth={2.5}
                                className="size-[18px] text-primary"
                            />
                        ) : null}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default function Profile() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user, isProvider } = useSession();

    const [name, setName] = useState(user?.name ?? "");
    const [saving, setSaving] = useState(false);

    const handleSaveName = async () => {
        if (!name.trim() || name.trim() === user?.name) return;
        setSaving(true);
        try {
            await updateName(name.trim());
            toast.success(t("profile.account.updated"));
        } catch {
            toast.error(t("profile.account.updateFailed"));
        } finally {
            setSaving(false);
        }
    };

    const handleSignOut = async () => {
        await signOut();
        // Every cached query was fetched as the old user; keeping any of it
        // would leak one account's bookings into the next session.
        queryClient.clear();
        navigate("/", { replace: true });
    };

    return (
        <Screen withDock>
            <ScreenTitle className="pb-4">{t("profile.title")}</ScreenTitle>

            {!user ? (
                <>
                    <EmptyState
                        icon={
                            <HugeiconsIcon
                                icon={UserIcon}
                                strokeWidth={2}
                                className="size-6"
                            />
                        }
                        title={t("profile.guestTitle")}
                        body={t("profile.guestBody")}
                        action={
                            <Button onClick={() => navigate("/sign-in")}>
                                {t("common.signIn")}
                            </Button>
                        }
                    />
                    <div className="px-5">
                        <LanguageSection />
                    </div>
                </>
            ) : (
                <div className="flex flex-col gap-5 px-5">
                    {/* Identity */}
                    <div className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-surface">
                        <UserAvatar
                            name={user.name}
                            image={user.image}
                            className="size-14"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-base font-semibold">
                                {user.name}
                            </p>
                            <p className="truncate text-sm text-muted-foreground">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    {/* Account */}
                    <section className="flex flex-col gap-2">
                        <SectionLabel>{t("profile.account.title")}</SectionLabel>
                        <div className="flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-surface">
                            <label
                                htmlFor="profile-name"
                                className="text-sm font-medium"
                            >
                                {t("profile.account.name")}
                            </label>
                            <Input
                                id="profile-name"
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                placeholder={t(
                                    "profile.account.namePlaceholder",
                                )}
                            />
                            <Button
                                size="sm"
                                variant="secondary"
                                className="self-start"
                                isLoading={saving}
                                disabled={
                                    !name.trim() || name.trim() === user.name
                                }
                                onClick={handleSaveName}
                            >
                                {t("profile.account.save")}
                            </Button>
                        </div>
                    </section>

                    {/* Provider tools — gated on PROVIDER only, because that's
                        exactly what the API's requireRole("PROVIDER") accepts. */}
                    {isProvider ? (
                        <section className="flex flex-col gap-2">
                            <SectionLabel>
                                {t("profile.provider.title")}
                            </SectionLabel>
                            <NavCard
                                to="/new-activity"
                                icon={Add01Icon}
                                label={t("profile.provider.newActivity")}
                            />
                            <NavCard
                                to={`/provider/${user.id}`}
                                icon={UserIcon}
                                label={t("profile.provider.myActivities")}
                            />
                            <NavCard
                                to="/provider/bookings"
                                icon={Calendar03Icon}
                                label={t("profile.provider.incomingBookings")}
                            />
                        </section>
                    ) : null}

                    <LanguageSection />

                    <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex items-center gap-4 rounded-3xl bg-card p-4 text-start shadow-surface transition-transform active:scale-[0.99]"
                    >
                        <HugeiconsIcon
                            icon={Logout01Icon}
                            strokeWidth={2}
                            className="size-[18px] text-destructive rtl-flip"
                        />
                        <span className="flex-1 font-medium text-destructive">
                            {t("profile.signOut")}
                        </span>
                    </button>
                </div>
            )}

            <p className="mt-8 text-center text-xs text-muted-foreground">
                {t("profile.version", { version: APP_VERSION })}
            </p>
        </Screen>
    );
}
