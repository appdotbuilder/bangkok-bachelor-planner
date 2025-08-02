
import { db } from '../db';
import { contentTable } from '../db/schema';
import { type Content } from '../schema';
import { eq, and, SQL } from 'drizzle-orm';

export const getContent = async (type?: string, isPublished?: boolean): Promise<Content[]> => {
  try {
    // Start with base query
    let baseQuery = db.select().from(contentTable);

    const conditions: SQL<unknown>[] = [];

    if (type !== undefined) {
      conditions.push(eq(contentTable.type, type as any));
    }

    if (isPublished !== undefined) {
      conditions.push(eq(contentTable.is_published, isPublished));
    }

    // Apply conditions if any exist
    const query = conditions.length > 0
      ? baseQuery.where(conditions.length === 1 ? conditions[0] : and(...conditions))
      : baseQuery;

    const results = await query.execute();

    return results.map(content => ({
      ...content,
      tags: Array.isArray(content.tags) ? content.tags as string[] : [],
      published_at: content.published_at || null,
      created_at: content.created_at,
      updated_at: content.updated_at
    }));
  } catch (error) {
    console.error('Content fetch failed:', error);
    throw error;
  }
};
