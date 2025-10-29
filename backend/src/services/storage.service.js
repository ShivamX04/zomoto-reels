const ImageKit = require("imagekit");
const fs = require("fs");
const path = require("path");

const imagekit = process.env.IMAGEKIT_PUBLIC_KEY ? new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
}) : null;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

async function uploadFile(fileBuffer, fileName) {
  if (!imagekit) {
    // Save file locally for testing without ImageKit
    const filePath = path.join(uploadsDir, `${fileName}.mp4`);
    fs.writeFileSync(filePath, fileBuffer);

    return {
      url: `http://localhost:3000/uploads/${fileName}.mp4`,
      fileId: `local-${fileName}`,
      name: `${fileName}.mp4`
    };
  }

  try {
    const base64String = `data:video/mp4;base64,${fileBuffer.toString("base64")}`;

    const result = await imagekit.upload({
      file: base64String,
      fileName: fileName + '.mp4',
      useUniqueFileName: true,
      folder: '/videos/',
      isPrivateFile: false,
    });

    return result;
  } catch (error) {
    console.error("ImageKit upload error:", error.message);
    // Fallback to local storage if ImageKit fails
    console.log("Falling back to local storage due to ImageKit error");
    const filePath = path.join(uploadsDir, `${fileName}.mp4`);
    fs.writeFileSync(filePath, fileBuffer);

    return {
      url: `http://localhost:3000/uploads/${fileName}.mp4`,
      fileId: `fallback-${fileName}`,
      name: `${fileName}.mp4`
    };
  }
}

module.exports = { uploadFile };
