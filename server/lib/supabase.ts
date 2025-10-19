import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export const STORAGE_BUCKETS = {
  RESUMES: 'resumes',
  COMPANY_LOGOS: 'company-logos',
} as const;

// Helper function to upload file to Supabase Storage
export async function uploadFile(
  bucket: string,
  path: string,
  file: Buffer,
  contentType: string
): Promise<{ publicUrl: string }> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      contentType,
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload file: ${error.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return { publicUrl };
}

// Helper to extract text from PDF (simplified - would use pdf-parse in production)
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  // For this implementation, we'll return a placeholder
  // In production, you'd use a library like pdf-parse
  return "Resume content extracted from PDF. This is a simplified implementation.";
}
