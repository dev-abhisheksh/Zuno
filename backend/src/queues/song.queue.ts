import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.js";

export interface ImportSongJobData {
    sourceUrl: string,
    userId: string
}

export const songImportQueue = new Queue<ImportSongJobData>("song-import", {
    connection: redisConnection
})