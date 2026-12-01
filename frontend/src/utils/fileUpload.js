export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function parseDataUrl(dataUrl, fallbackMime) {
  const [meta, base64] = dataUrl.split(",");
  const mimeMatch = meta?.match(/data:(.*?);/);
  return {
    base64: base64 || "",
    mimeType: mimeMatch?.[1] || fallbackMime
  };
}

const TEXT_EXT_RE = /\.(txt|md|csv|json|py|java|c|cpp|h|js|jsx|ts|tsx|html|css|sql|xml|log)$/i;

/**
 * Validates and reads an uploaded study document (.pdf, text, or code file).
 */
export async function readUploadedDocument(file, maxBytes = MAX_UPLOAD_BYTES) {
  if (!file) throw new Error("No file selected.");

  const allowed = /\.pdf$/i.test(file.name) || TEXT_EXT_RE.test(file.name) || file.type.startsWith("text/");
  if (!allowed) {
    throw new Error("Unsupported file type. Upload a PDF, image, text (.txt/.md/.csv), or code file.");
  }
  if (file.size > maxBytes) {
    throw new Error(`Document is too large (max ${Math.round(maxBytes / (1024 * 1024))} MB).`);
  }

  const isText = file.type.startsWith("text/") || TEXT_EXT_RE.test(file.name);
  if (isText) {
    const content = await file.text();
    return {
      id: Date.now(),
      name: file.name,
      content,
      fileBase64: "",
      fileMimeType: ""
    };
  }

  const dataUrl = await readFileAsDataUrl(file);
  const { base64, mimeType } = parseDataUrl(dataUrl, file.type || "application/pdf");
  return {
    id: Date.now(),
    name: file.name,
    content: `Uploaded PDF "${file.name}" (${Math.max(1, Math.round(file.size / 1024))} KB).`,
    fileBase64: base64,
    fileMimeType: mimeType
  };
}

/**
 * Validates and reads an uploaded question/diagram image.
 */
export async function readUploadedImage(file) {
  if (!file) throw new Error("No image selected.");
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (PNG, JPG, WebP).");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image is too large (max 5 MB).");
  }

  const dataUrl = await readFileAsDataUrl(file);
  const { base64, mimeType } = parseDataUrl(dataUrl, file.type || "image/png");
  return {
    name: file.name,
    base64,
    mimeType,
    previewUrl: dataUrl
  };
}
