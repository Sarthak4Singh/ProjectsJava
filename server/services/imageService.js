import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ImageKit from 'imagekit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

export const isImageKitConfigured = () => {
  return Boolean(
    process.env.IMAGEKIT_PUBLIC_KEY &&
      process.env.IMAGEKIT_PRIVATE_KEY &&
      process.env.IMAGEKIT_URL_ENDPOINT
  );
};

const getImageKitClient = () => {
  if (!isImageKitConfigured()) return null;
  return new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
  });
};

/**
 * Processes an uploaded portrait buffer:
 * 1) Uses ImageKit Cloud AI (e-bgremove + fo-face 300x300 z-0.75) when keys are configured.
 * 2) Automatically falls back to Local Studio Asset Storage (data URI / local static file)
 *    so the application works 100% locally offline without requiring external cloud accounts.
 */
export const processPortraitUpload = async (file, removeBackground = false) => {
  if (!file || !file.buffer) return null;

  const ik = getImageKitClient();
  if (ik) {
    try {
      const response = await ik.upload({
        file: file.buffer,
        fileName: `resume-portrait-${Date.now()}.png`,
        folder: 'user-resumes',
      });

      // Section 4.6: U2-Net background removal first (e-bgremove), then
      // face-centred 300x300 smart crop (fo-face, z-0.75), then automatic
      // WebP/AVIF/PNG format negotiation for CDN delivery (f-auto, Sec. 4.6.2).
      const transformations = [
        ...(removeBackground ? [{ raw: 'e-bgremove' }] : []),
        { raw: 'w-300,h-300,fo-face,z-0.75' },
        { raw: 'f-auto' },
      ];

      const transformedUrl = ik.url({
        path: response.filePath,
        transformation: transformations,
      });

      return {
        url: transformedUrl,
        provider: 'imagekit-cloud',
      };
    } catch (err) {
      console.warn('[ImageKit] Cloud upload failed, falling back to local studio storage:', err.message);
    }
  }

  // Local self-contained fallback: embed compact base64 data URI (portable in print PDFs & DB)
  // AND save a copy in server/uploads for inspection.
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const ext = file.mimetype === 'image/png' ? 'png' : file.mimetype === 'image/webp' ? 'webp' : 'jpg';
  const filename = `portrait-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);

  const base64DataUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  return {
    url: base64DataUrl,
    localFile: `/uploads/${filename}`,
    provider: 'local-studio',
  };
};
