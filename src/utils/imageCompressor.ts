export interface CompressedImageResult {
  file: File;
  previewUrl: string;
}

/**
 * Resize an image to a maximum width of 1200px and compress it to WebP/JPEG
 * on an offscreen canvas so mobile uploads stay lightweight (~100-250 KB).
 */
export async function compressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.82
): Promise<CompressedImageResult> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Invalid image file: ${file.name}`));
    img.src = dataUrl;
  });

  let targetWidth = image.width;
  let targetHeight = image.height;

  if (targetWidth > maxWidth) {
    const ratio = maxWidth / targetWidth;
    targetWidth = maxWidth;
    targetHeight = Math.round(targetHeight * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context');
  }

  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  const outputMime = 'image/webp';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
          return;
        }
        // Fallback to JPEG if WebP encoding is unsupported
        canvas.toBlob(
          (jpegBlob) => {
            if (jpegBlob) resolve(jpegBlob);
            else reject(new Error('Image compression failed'));
          },
          'image/jpeg',
          quality
        );
      },
      outputMime,
      quality
    );
  });

  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
  const compressedFile = new File([blob], `${baseName}.${ext}`, {
    type: blob.type,
    lastModified: Date.now(),
  });

  return {
    file: compressedFile,
    previewUrl: URL.createObjectURL(compressedFile),
  };
}
