
import { db } from '../db';
import { contentTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type Content } from '../schema';

export const getContentBySlug = async (slug: string): Promise<Content | null> => {
  try {
    const results = await db.select()
      .from(contentTable)
      .where(eq(contentTable.slug, slug))
      .execute();

    if (results.length === 0) {
      return null;
    }

    const content = results[0];
    return {
      ...content,
      // Convert any numeric fields (none in content table, but keeping pattern)
      // Convert JSON fields to proper arrays
      tags: content.tags as string[],
    };
  } catch (error) {
    console.error('Content fetch by slug failed:', error);
    throw error;
  }
};
