import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SB_API_REST_URL as string;
const supabaseKey = process.env.EXPO_PUBLIC_SB_API_KEY as string;
const bucketName = process.env.EXPO_PUBLIC_S3_BUCKET || "uploads";

// Cliente de Supabase para Storage (funciona en web, iOS y Android)
const supabase = createClient(supabaseUrl, supabaseKey);

export type S3File = {
  uri: string;
  type: string;
  name: string;
};

export const uploadFile = async (file: S3File) => {
  try {
    const resp = await fetch(file.uri);
    const imageBody = await resp.blob();
    const filePath = `uploads/${file.name}`;

    const { data, error } = await supabase.storage.from(bucketName).upload(filePath, imageBody, {
      contentType: file.type,
      upsert: true,
    });

    if (error) {
      console.error("Error uploading file:", error);
      throw error;
    }

    // Obtener URL pública del archivo
    const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(filePath);

    return publicData.publicUrl;
  } catch (err) {
    console.error("Upload error:", err);
    throw err;
  }
};

export const deleteFile = async (url: string) => {
  try {
    // Extraer el path del archivo de la URL
    const urlParts = url.split(`/storage/v1/object/public/${bucketName}/`);
    const filePath = urlParts[1] || url;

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
