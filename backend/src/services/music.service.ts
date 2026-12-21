
import { parseBuffer } from "music-metadata";
import { uploadToImageKit } from "./imagekit.service.js";

interface MusicInput {
    buffer: Buffer;
    fileName: string;
    mimeType?: string;
    overrides?: { title?: string; artist?: string; genre?: string };
}

export const processAndUploadMusic = async ({ buffer, fileName, mimeType, overrides }: MusicInput) => {
    const { common, format } = await parseBuffer(buffer, mimeType);
    const title = overrides?.title || common.title || fileName.replace(/\.[^/.]+$/, "");
    const artist = overrides?.artist || common.artist || "Unknown Artist";
    const genre = overrides?.genre || common.genres?.[0] || "uncategorized";
    const duration = Math.round(format.duration || 0);

    const musicUpload = await uploadToImageKit(buffer, fileName, "/zuno/songs");

    let coverUrl: string | undefined;
    const picture = common.picture?.[0];
    if (picture) {
        const coverUpload = await uploadToImageKit(Buffer.from(picture.data), `${title}-cover.jpg`, "/zuno/covers");
        coverUrl = coverUpload.url;
    }

    return { title, artist, genre, duration, audioUrl: musicUpload.url, imageKitFileId: musicUpload.fileId, coverUrl };
};
