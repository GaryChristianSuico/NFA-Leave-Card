export const PROFILE_PHOTO_MAX_CHARS = 70000;
export const CONTACT_NUMBER_MAX_LENGTH = 30;

const DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const HTTPS_URL_REGEX = /^https:\/\/[^\s]+$/;
const CONTACT_CHARS_REGEX = /^[0-9+()\-\s]*$/;
const ALLOWED_UPLOAD_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export function isSafeAvatarUrl(value: string | null | undefined): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed === '') return true;
  if (trimmed.length > PROFILE_PHOTO_MAX_CHARS) return false;
  return DATA_IMAGE_REGEX.test(trimmed) || HTTPS_URL_REGEX.test(trimmed);
}

export function sanitizeAvatarUrl(value: string | null | undefined): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return isSafeAvatarUrl(trimmed) ? trimmed : '';
}

export function getSafeAvatarSrc(
  customPhotoURL: string | null | undefined,
  authPhotoURL?: string | null,
): string {
  const safeCustom = sanitizeAvatarUrl(customPhotoURL);
  if (safeCustom) return safeCustom;
  return sanitizeAvatarUrl(authPhotoURL);
}

export function normalizeContactNumber(raw: string | null | undefined): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, CONTACT_NUMBER_MAX_LENGTH);
}

export function validateContactNumber(raw: string): string | null {
  const normalized = normalizeContactNumber(raw);
  if (normalized === '') return null;
  if (!CONTACT_CHARS_REGEX.test(normalized)) {
    return 'Contact number may only contain digits, spaces, +, -, and parentheses.';
  }
  const digitCount = normalized.replace(/\D/g, '').length;
  if (digitCount < 7) {
    return 'Contact number must contain at least 7 digits, or leave it blank.';
  }
  return null;
}

export function isSupportedAvatarFile(file: { type: string; size: number }): boolean {
  return ALLOWED_UPLOAD_MIME_TYPES.has(file.type.toLowerCase()) && file.size > 0 && file.size <= 15 * 1024 * 1024;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read the selected image file.'));
    img.src = src;
  });
}

export async function compressProfileImageFile(file: File): Promise<string> {
  if (!isSupportedAvatarFile(file)) {
    throw new Error('Please choose a PNG, JPG, or WebP image under 15 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const sourceSize = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    if (!sourceSize || sourceSize <= 0) {
      throw new Error('Selected image has invalid dimensions.');
    }

    const sx = Math.max(0, Math.floor(((img.naturalWidth || img.width) - sourceSize) / 2));
    const sy = Math.max(0, Math.floor(((img.naturalHeight || img.height) - sourceSize) / 2));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to process image in this browser.');
    }

    const sizes = [160, 128, 96];
    const qualities = [0.82, 0.68, 0.52];

    for (const targetSize of sizes) {
      canvas.width = targetSize;
      canvas.height = targetSize;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetSize, targetSize);
      ctx.drawImage(img, sx, sy, sourceSize, sourceSize, 0, 0, targetSize, targetSize);

      for (const quality of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= 65000 && isSafeAvatarUrl(dataUrl)) {
          return dataUrl;
        }
      }
    }

    throw new Error('Image is still too large after compression. Please pick a simpler image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
