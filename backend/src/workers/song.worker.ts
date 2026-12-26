import { Worker } from "bullmq";
import Ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import { Readable } from "node:stream";
import { ImportSongJobData } from "../queues/song.queue.js";
import { processAndUploadMusic } from "../services/music.service.js";
import { Song } from "../models/song.model.js";
import { redisConnection } from "../config/redis.js";

if (ffmpegStatic) {
    Ffmpeg.setFfmpegPath(ffmpegStatic as unknown as string);
}

const convertToMp3buffer = (inputStream: Readable): Promise<Buffer> => {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        const outStream = Ffmpeg(inputStream)
            .audioCodec("libmp3lame")
            .audioBitrate(192)
            .format("mp3")
            .on("error", reject)
            .pipe();

        outStream.on("data", (chunk: Buffer) => chunks.push(chunk));
        outStream.on("end", () => resolve(Buffer.concat(chunks)));
        outStream.on("error", reject);
    });
};

export const songWorker = new Worker<ImportSongJobData>(
    "song-import",
    async (job) => {
        const { sourceUrl, userId } = job.data;

        const response = await fetch(sourceUrl);
        if (!response.ok || !response.body) {
            throw new Error("Unable to fetch stream");
        }

        const mp3Buffer = await convertToMp3buffer(Readable.fromWeb(response.body as never));

        if (!mp3Buffer || mp3Buffer.length === 0) {
            throw new Error("FFmpeg produced an empty audio buffer (invalid or non-audio source URL)");
        }

        const fileName = `imported-${Date.now()}.mp3`;

        const songData = await processAndUploadMusic({
            buffer: mp3Buffer,
            fileName,
            mimeType: "audio/mpeg",
        });

        const song = await Song.create({ ...songData, sourceUrl, addedBy: userId });
        return { songId: song._id, title: song.title };
    },
    { connection: redisConnection }
);

songWorker.on("failed", (job, err) => console.error(`Job ${job?.id} failed:`, err.message));
