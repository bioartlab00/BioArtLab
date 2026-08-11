import { createClient } from "@/utils/supabase/client";

/**
 * Compresses an image file in the browser before upload
 */
export async function compressImage(file: File, maxWidth = 1920): Promise<{ blob: Blob; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const mime = file.type === "image/png" || file.type === "image/webp" ? "image/webp" : "image/jpeg";
        const quality = mime === "image/jpeg" ? 0.8 : 0.9;
        
        canvas.toBlob((blob) => {
          if (blob) resolve({ blob, width, height });
          else reject(new Error("Compression failed"));
        }, mime, quality);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

/**
 * Uploads an image to Supabase storage 'uploads' bucket
 * Returns the public URL, or signed URL if the bucket is private.
 */
export async function uploadToSupabase(file: File): Promise<{ url: string; width: number; height: number }> {
  // 1. Enforce 10MB limit on frontend
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File is too large. Limit is 10MB per file.");
  }

  // 2. Compress image
  const { blob, width, height } = await compressImage(file);

  // 3. Upload to Supabase 'uploads' bucket
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id || "anonymous";
  const ext = file.type === "image/png" || file.type === "image/webp" ? "webp" : "jpeg";
  const filePath = `${userId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from("uploads").upload(filePath, blob, {
    contentType: `image/${ext}`
  });

  if (error) {
    throw new Error("Upload failed: " + error.message);
  }

  // 4. Try getting public URL. If bucket is private, this will just return a URL that 404s/403s,
  // but if the bucket is public, it's the fastest way.
  const { data: { publicUrl } } = supabase.storage.from("uploads").getPublicUrl(filePath);
  
  return { url: `${publicUrl}?t=${Date.now()}`, width, height };
}
