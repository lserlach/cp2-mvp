const DEFAULT_MAX_BYTES = 1.5 * 1024 * 1024;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

interface ReadImageOptions {
  maxBytes?: number;
}

export function readImageAsDataUrl(file: File, options?: ReadImageOptions): Promise<string> {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BYTES;

  if (!ALLOWED_TYPES.has(file.type)) {
    return Promise.reject(new Error("Поддерживаются только JPG, PNG, WebP и GIF"));
  }

  if (file.size > maxBytes) {
    return Promise.reject(new Error("Файл слишком большой. Максимум 1,5 МБ"));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("Не удалось прочитать файл"));
    };
    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.readAsDataURL(file);
  });
}
