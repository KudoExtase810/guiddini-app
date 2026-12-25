import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { ActivityForm } from "@/components/ActivityForm";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Screen } from "@/components/layout/Screen";
import { createActivity } from "@/services/activity";

export default function NewActivity() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: createActivity,
        onSuccess: (created) => {
            queryClient.invalidateQueries({ queryKey: ["activities"] });
            queryClient.invalidateQueries({ queryKey: ["home"] });
            queryClient.invalidateQueries({ queryKey: ["provider"] });
            toast.success(t("newActivity.successToast"));
            // replace, so back from the new activity lands on the profile the
            // user started from rather than an empty form.
            navigate(`/activity/${created.id}`, { replace: true });
        },
        onError: () => toast.error(t("newActivity.errors.failed")),
    });

    return (
        <Screen>
            <ScreenHeader title={t("newActivity.title")} fallbackTo="/profile" />
            <ActivityForm
                submitLabel={t("newActivity.publish")}
                isSubmitting={mutation.isPending}
                onSubmit={(payload) => mutation.mutate(payload)}
            />
        </Screen>
    );
}
