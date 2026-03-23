import type { TicketAttachmentInput } from "@/types/panel";

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Could not read file."));
    };

    reader.onerror = () => reject(reader.error ?? new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export async function fileToAttachmentInput(file: File): Promise<TicketAttachmentInput> {
  return {
    name: file.name,
    type: file.type || "image/*",
    src: await readFileAsDataUrl(file),
    sizeLabel: formatFileSize(file.size),
  };
}

export async function filesToAttachmentInputs(files: File[] | FileList) {
  const entries = Array.from(files);
  return Promise.all(entries.map((file) => fileToAttachmentInput(file)));
}
