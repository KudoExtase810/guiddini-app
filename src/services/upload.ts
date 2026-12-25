import { api } from "@/lib/axios";

export type PresignPayload = {
    contentType: string;
    contentLength: number;
    filename?: string;
};

export type PresignResult = {
    /** Short-lived signed PUT target. */
    uploadUrl: string;
    /** Permanent URL to store on the record once the PUT succeeds. */
    publicUrl: string;
    key: string;
    expiresIn: number;
};

export async function presignUpload(
    payload: PresignPayload,
): Promise<PresignResult> {
    const { data } = await api.post<PresignResult>("/uploads/presign", payload);
    return data;
}
