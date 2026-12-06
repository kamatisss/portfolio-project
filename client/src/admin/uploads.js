import { supabase, unwrap } from './supabase';
import { slugify } from '../lib/format';

const BUCKET = 'portfolio';
const MAX_EDGE = 1920;

/** Resize to at most 1920px and re-encode as WebP (GIFs are uploaded as-is). */
export async function compressImage(file) {
  if (file.type === 'image/gif') return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' });
}

export async function uploadImage(file) {
  if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) {
    throw new Error('Choose a JPG, PNG, WebP, AVIF or GIF image.');
  }
  const compressed = await compressImage(file);
  const ext = compressed.type === 'image/gif' ? 'gif' : 'webp';
  const path = `images/${new Date().getFullYear()}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, '')) || 'image'}.${ext}`;
  unwrap(
    await supabase.storage.from(BUCKET).upload(path, compressed, {
      contentType: compressed.type,
      cacheControl: '31536000',
      upsert: false,
    }),
  );
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Résumé keeps one stable file name; the ?v= query busts caches after a replace. */
export async function uploadResume(file, fullName) {
  if (file.type !== 'application/pdf') throw new Error('Choose a PDF file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('The PDF must be under 10 MB.');
  const path = `resume/${slugify(fullName) || 'resume'}-resume.pdf`;
  unwrap(
    await supabase.storage.from(BUCKET).upload(path, file, {
      contentType: 'application/pdf',
      cacheControl: '300',
      upsert: true,
    }),
  );
  return `${supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
}
