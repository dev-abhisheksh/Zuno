import dotenv from "dotenv";
import ImageKit from "@imagekit/nodejs"

dotenv.config();

const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY!
})

export default imagekit;