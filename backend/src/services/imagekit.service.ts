import { toFile } from "@imagekit/nodejs";
import imagekit from "../config/imagekit.js";

const uploadToImageKit = async (buffer: Buffer, fileName: string, folder: string) => {
    const file = await toFile(buffer, fileName);
    const res = await imagekit.files.upload({ file, fileName, folder })
    return { url: res.url!, fileId: res.fileId! }
}

const deleteFromImageKit = async (fileId: string) => {
    await imagekit.files.delete(fileId)
}

export {
    uploadToImageKit,
    deleteFromImageKit
}