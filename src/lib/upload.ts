import { presignUpload } from "@/services/upload";

const MIME_BY_EXTENSION: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    avif: "image/avif",
    heic: "image/heic",
    heif: "image/heif",
};

/** Some WebViews hand back a File with an empty `type`; fall back to the name. */
function guessContentType(file: File): string {
    if (file.type) return file.type;
    const extension = file.name.split(".").pop()?.toLowerCase();
    return (extension && MIME_BY_EXTENSION[extension]) || "image/jpeg";
}

/**
 * Presigns a slot on R2 and PUTs the file straight there, returning the public
 * URL to store on the activity.
 *
 * Deliberately `fetch` and not the axios instance: the signed URL points at
 * R2, not our API, so it must not pick up the `baseURL`, the bearer token, or
 * the ngrok header the interceptor adds — R2 signed exactly the headers below
 * and rejects anything extra.
 */
export async function uploadActivityMedia(file: File): Promise<string> {
    const contentType = guessContentType(file);

    if (!file.size) {
        throw new Error(`Could not read ${file.name}`);
    }

    const { uploadUrl, publicUrl } = await presignUpload({
        contentType,
        contentLength: file.size,
        filename: file.name,
    });

    const response = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
    });

    if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
    }

    return publicUrl;
}
