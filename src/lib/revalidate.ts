import { revalidatePath } from 'next/cache';

export function revalidateAllPaths() {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/regions');
    revalidatePath('/provinces');
    revalidatePath('/prefectures');
    revalidatePath('/masjids');
    revalidatePath('/admin');
  } catch {
    // Ignore if called outside Next.js request context
  }
}
