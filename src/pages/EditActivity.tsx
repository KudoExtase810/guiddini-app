import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { ActivityForm, type ActivityPayload } from "@/components/ActivityForm";
import { EmptyState } from "@/components/EmptyState";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Screen } from "@/components/layout/Screen";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/useSession";
import {
    deleteActivity,
    getActivity,
    updateActivity,
} from "@/services/activity";

export default function EditActivity() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { user } = useSession();
    const queryClient = useQueryClient();
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const { data: activity, isLoading } = useQuery({
        queryKey: ["activity", id],
        queryFn: () => getActivity(id!),
        enabled: !!id,
    });

    const invalidateLists = () => {
        queryClient.invalidateQueries({ queryKey: ["activities"] });
        queryClient.invalidateQueries({ queryKey: ["home"] });
        queryClient.invalidateQueries({ queryKey: ["provider"] });
    };

    const updateMutation = useMutation({
        mutationFn: (payload: ActivityPayload) => updateActivity(id!, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["activity", id] });
            invalidateLists();
            toast.success(t("editActivity.updated"));
            navigate(-1);
        },
        onError: () => toast.error(t("editActivity.updateFailed")),
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteActivity(id!),
        onSuccess: () => {
            queryClient.removeQueries({ queryKey: ["activity", id] });
            invalidateLists();
            toast.success(t("editActivity.deleted"));
            // The activity screen behind this one now points at nothing, so
            // unwind past it rather than navigate(-1) into a 404.
            navigate("/profile", { replace: true });
        },
        onError: () => toast.error(t("editActivity.deleteFailed")),
        onSettled: () => setConfirmingDelete(false),
    });

    if (isLoading) {
        return (
            <Screen>
                <ScreenHeader title={t("editActivity.title")} />
                <div className="flex flex-col gap-4 px-5">
                    <Skeleton className="size-24 rounded-2xl" />
                    <Skeleton className="h-12 rounded-2xl" />
                    <Skeleton className="h-32 rounded-2xl" />
                </div>
            </Screen>
        );
    }

    // Only the host can edit — the API enforces this too, this just avoids
    // showing a form that would 403 on save.
    if (!activity || !user || activity.user.id !== user.id) {
        return (
            <Screen>
                <ScreenHeader title={t("editActivity.title")} />
                <EmptyState title={t("editActivity.notAllowed")} />
            </Screen>
        );
    }

    return (
        <Screen>
            <ScreenHeader title={t("editActivity.title")} />
            <ActivityForm
                activity={activity}
                submitLabel={t("editActivity.save")}
                isSubmitting={updateMutation.isPending}
                onSubmit={(payload) => updateMutation.mutate(payload)}
                footer={
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => setConfirmingDelete(true)}
                    >
                        {t("editActivity.delete")}
                    </Button>
                }
            />

            <AlertDialog
                open={confirmingDelete}
                onOpenChange={setConfirmingDelete}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t("editActivity.deleteTitle")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t("editActivity.deleteBody")}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t("common.cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={deleteMutation.isPending}
                            onClick={(event) => {
                                event.preventDefault();
                                deleteMutation.mutate();
                            }}
                        >
                            {t("editActivity.confirmDelete")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Screen>
    );
}
