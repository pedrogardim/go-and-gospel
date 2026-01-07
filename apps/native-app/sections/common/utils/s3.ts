import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SB_API_REST_URL as string;
const supabaseKey = process.env.EXPO_PUBLIC_SB_API_KEY as string;
const bucketName = "uploads";

// Fallback client (unauthenticated) - should not be used for uploads
const fallbackSupabase = createClient(supabaseUrl, supabaseKey);

export type S3File = {
  uri: string;
  type: string;
  name: string;
};

export const uploadFile = async (file: S3File, client?: SupabaseClient) => {
  if (!client) {
    throw new Error("Authenticated Supabase client is required for file uploads");
  }

  const supabase = client;

  try {
    // Normalize MIME type
    let contentType = file.type || "image/jpeg";
    if (contentType.includes(",")) {
      const types = contentType.split(",").map((t) => t.trim());
      contentType = types.find((t) => t.startsWith("image/")) || types[0];
    }
    if (!contentType.startsWith("image/")) {
      contentType = "image/jpeg";
    }

    // File path - just the filename, bucket is specified in from()
    const filePath = file.name;

    // Check if URI is a local file
    const isLocalFile =
      file.uri.startsWith("file://") ||
      file.uri.startsWith("content://") ||
      file.uri.startsWith("ph://");

    let uploadResult;

    if (isLocalFile) {
      // For React Native local files, we need to use FormData approach
      // Create FormData with the file
      const formData = new FormData();
      formData.append("file", {
        uri: file.uri,
        type: contentType,
        name: file.name,
      } as any);

      // Use fetch to upload via Supabase REST API directly
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        throw new Error("No active session");
      }

      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucketName}/${filePath}`;

      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: supabaseKey,
          "x-upsert": "true",
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Upload failed: ${response.status}`);
      }

      const result = await response.json();

      // Get public URL
      const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      return publicData.publicUrl;
    } else {
      // For remote URLs, fetch as blob and upload normally
      const resp = await fetch(file.uri);
      if (!resp.ok) {
        throw new Error(`Failed to fetch remote file: ${resp.status} ${resp.statusText}`);
      }
      const blob = await resp.blob();
      if (!blob || blob.size === 0) {
        throw new Error("Remote file is empty");
      }

      uploadResult = await supabase.storage.from(bucketName).upload(filePath, blob, {
        contentType: contentType,
        upsert: true,
      });

      if (uploadResult.error) {
        throw uploadResult.error;
      }

      // Get public URL
      const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      return publicData.publicUrl;
    }
  } catch (err) {
    console.error("Upload error:", err);
    throw err;
  }
};

export const deleteFile = async (url: string, client?: SupabaseClient) => {
  // Only delete files from Supabase Storage - skip external URLs
  if (!url || !url.includes("/storage/v1/object/public/")) {
    console.log("Skipping delete for external URL:", url);
    return;
  }

  // Use provided authenticated client or fallback (fallback will fail RLS)
  const supabase = client || fallbackSupabase;
  try {
    // Extract the file path from the URL
    // URL format: /storage/v1/object/public/{bucket}/{filePath}
    const urlParts = url.split(`/storage/v1/object/public/`);
    if (urlParts.length < 2) {
      console.warn(`Invalid storage URL format: ${url}`);
      return;
    }
    // Remove bucket name from path (format: {bucket}/{filePath})
    const pathWithBucket = urlParts[1];
    const pathParts = pathWithBucket.split("/");
    const filePath = pathParts.slice(1).join("/"); // Remove bucket name, keep file path

    if (!filePath) {
      console.warn(`Could not extract file path from URL: ${url}`);
      return;
    }

    const { data, error } = await supabase.storage.from(bucketName).remove([filePath]);

    if (error) {
      console.error("Error deleting file:", error);
      throw error;
    }

    return data;
  } catch (err) {
    console.error("Delete error:", err);
    throw err;
  }
};
