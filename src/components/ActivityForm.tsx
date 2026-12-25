import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, ImageAdd01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MAX_ACTIVITY_MEDIA } from "@/lib/constants";
import { uploadActivityMedia } from "@/lib/upload";
import { wilayas } from "@/lib/wilayas";
import { getCategories } from "@/services/category";
import type { ActivityDetail, MediaType } from "@/types/api";

/**
 * A photo slot in the form. `remote` items are already on R2 (an activity
 * being edited); local ones still need uploading when the form is submitted.
 */
type MediaDraft =
    | { id: string; kind: "remote"; url: string }
    | { id: string; kind: "local"; previewUrl: string; file: File };

export type ActivityPayload = {
    title: string;
    description: string;
    price: number;
    wilaya: string;
    categoryId: number;
    media: { url: string; type: MediaType }[];
};

interface ActivityFormProps {
    /** Prefills the form when editing an existing activity. */
    activity?: ActivityDetail;
    submitLabel: string;
    isSubmitting?: boolean;
    onSubmit: (payload: ActivityPayload) => void;
    /** Extra controls rendered under the submit button (e.g. delete). */
    footer?: ReactNode;
}

export function ActivityForm({
    activity,
    submitLabel,
    isSubmitting = false,
    onSubmit,
    footer,
}: ActivityFormProps) {
    const { t } = useTranslation();
    const fileInput = useRef<HTMLInputElement>(null);

    const { data: categories = [] } = useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        staleTime: 1000 * 60 * 60,
    });

    const [media, setMedia] = useState<MediaDraft[]>(() =>
        (activity?.media ?? []).map((item) => ({
            id: String(item.id),
            kind: "remote" as const,
            url: item.url,
        })),
    );
    const [title, setTitle] = useState(activity?.title ?? "");
    const [description, setDescription] = useState(activity?.description ?? "");
    const [categoryId, setCategoryId] = useState(
        activity ? String(activity.categoryId) : "",
    );
    const [wilaya, setWilaya] = useState(activity?.wilaya ?? "");
    const [price, setPrice] = useState(activity ? String(activity.price) : "");
    const [uploading, setUploading] = useState(false);

    const busy = uploading || isSubmitting;

    // Object URLs are a document-lifetime allocation; without this the form
    // leaks one per photo the user picks and then removes.
    useEffect(() => {
        return () => {
            media.forEach((item) => {
                if (item.kind === "local") URL.revokeObjectURL(item.previewUrl);
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFiles = (files: FileList | null) => {
        if (!files?.length) return;
        const room = MAX_ACTIVITY_MEDIA - media.length;
        const picked = Array.from(files)
            .filter((file) => file.type.startsWith("image/"))
            .slice(0, room);

        setMedia((prev) => [
            ...prev,
            ...picked.map((file, i) => ({
                id: `${file.name}-${file.lastModified}-${i}`,
                kind: "local" as const,
                previewUrl: URL.createObjectURL(file),
                file,
            })),
        ]);
    };

    const removeMedia = (id: string) => {
        setMedia((prev) => {
            const target = prev.find((item) => item.id === id);
            if (target?.kind === "local") URL.revokeObjectURL(target.previewUrl);
            return prev.filter((item) => item.id !== id);
        });
    };

    const validate = (): string | null => {
        if (title.trim().length < 4) return t("newActivity.errors.titleTooShort");
        if (description.trim().length < 20)
            return t("newActivity.errors.descriptionTooShort");
        if (!categoryId) return t("newActivity.errors.categoryRequired");
        if (!wilaya) return t("newActivity.errors.wilayaRequired");
        const parsedPrice = Number(price);
        if (!parsedPrice || parsedPrice <= 0)
            return t("newActivity.errors.priceRequired");
        if (media.length === 0) return t("newActivity.errors.mediaRequired");
        return null;
    };

    const handleSubmit = async () => {
        const error = validate();
        if (error) {
            toast.error(error);
            return;
        }

        // Local photos have to reach R2 before the activity can reference them.
        let urls: string[];
        setUploading(true);
        try {
            urls = await Promise.all(
                media.map((item) =>
                    item.kind === "remote"
                        ? Promise.resolve(item.url)
                        : uploadActivityMedia(item.file),
                ),
            );
        } catch {
            toast.error(t("newActivity.errors.uploadFailed"));
            return;
        } finally {
            setUploading(false);
        }

        onSubmit({
            title: title.trim(),
            description: description.trim(),
            price: Number(price),
            wilaya,
            categoryId: Number(categoryId),
            media: urls.map((url) => ({ url, type: "IMAGE" as const })),
        });
    };

    return (
        <form
            className="flex flex-col gap-6 px-5 pt-2"
            onSubmit={(event) => {
                event.preventDefault();
                handleSubmit();
            }}
        >
            {/* Media */}
            <section className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">
                    {t("newActivity.sections.media")}
                </h2>
                <div className="flex flex-wrap gap-3">
                    {media.map((item) => (
                        <div
                            key={item.id}
                            className="relative size-24 overflow-hidden rounded-2xl bg-muted"
                        >
                            <img
                                src={
                                    item.kind === "remote"
                                        ? item.url
                                        : item.previewUrl
                                }
                                alt=""
                                className="size-full object-cover"
                            />
                            <button
                                type="button"
                                aria-label={t("common.cancel")}
                                onClick={() => removeMedia(item.id)}
                                className="absolute end-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white"
                            >
                                <HugeiconsIcon
                                    icon={Cancel01Icon}
                                    strokeWidth={2.5}
                                    className="size-3"
                                />
                            </button>
                        </div>
                    ))}

                    {media.length < MAX_ACTIVITY_MEDIA ? (
                        <button
                            type="button"
                            onClick={() => fileInput.current?.click()}
                            className="flex size-24 flex-col items-center justify-center gap-1 rounded-2xl bg-card shadow-field transition-transform active:scale-95"
                        >
                            <HugeiconsIcon
                                icon={ImageAdd01Icon}
                                strokeWidth={2}
                                className="size-5 text-primary"
                            />
                            <span className="text-xs text-muted-foreground">
                                {t("newActivity.media.add")}
                            </span>
                        </button>
                    ) : null}

                    <input
                        ref={fileInput}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={(event) => {
                            handleFiles(event.target.files);
                            // Reset so re-picking the same file still fires.
                            event.target.value = "";
                        }}
                    />
                </div>
                <p className="text-xs text-muted-foreground">
                    {t("newActivity.media.hint", {
                        count: media.length,
                        max: MAX_ACTIVITY_MEDIA,
                    })}
                </p>
            </section>

            {/* Basics */}
            <div className="flex flex-col gap-2">
                <Label htmlFor="activity-title">
                    {t("newActivity.fields.title")}
                </Label>
                <Input
                    id="activity-title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder={t("newActivity.fields.titlePlaceholder")}
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="activity-description">
                    {t("newActivity.fields.description")}
                </Label>
                <Textarea
                    id="activity-description"
                    rows={5}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder={t("newActivity.fields.descriptionPlaceholder")}
                />
            </div>

            {/* Category */}
            <div className="flex flex-col gap-2">
                <Label>{t("newActivity.fields.category")}</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                    <SelectTrigger className="w-full">
                        <SelectValue
                            placeholder={t(
                                "newActivity.fields.categoryPlaceholder",
                            )}
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((option) => (
                            <SelectItem
                                key={option.id}
                                value={String(option.id)}
                            >
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Wilaya */}
            <div className="flex flex-col gap-2">
                <Label>{t("newActivity.fields.wilaya")}</Label>
                <Select value={wilaya} onValueChange={setWilaya}>
                    <SelectTrigger className="w-full">
                        <SelectValue
                            placeholder={t(
                                "newActivity.fields.wilayaPlaceholder",
                            )}
                        />
                    </SelectTrigger>
                    <SelectContent className="max-h-[50vh]">
                        {wilayas.map((option) => (
                            <SelectItem key={option.code} value={option.code}>
                                {option.code} — {option.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Price */}
            <div className="flex flex-col gap-2">
                <Label htmlFor="activity-price">
                    {t("newActivity.fields.price")}
                </Label>
                <Input
                    id="activity-price"
                    value={price}
                    onChange={(event) =>
                        setPrice(event.target.value.replace(/[^\d]/g, ""))
                    }
                    inputMode="numeric"
                    placeholder="0"
                />
            </div>

            <div className="flex flex-col gap-3 pb-8">
                <Button type="submit" size="lg" isLoading={busy}>
                    {uploading ? t("newActivity.media.uploading") : submitLabel}
                </Button>
                {footer}
            </div>
        </form>
    );
}
