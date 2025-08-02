
import { db } from '../db';
import { contentTable } from '../db/schema';
import { type CreateContentInput, type Content } from '../schema';

export const createContent = async (input: CreateContentInput): Promise<Content> => {
  try {
    // Insert content record
    const result = await db.insert(contentTable)
      .values({
        title: input.title,
        slug: input.slug,
        content: input.content,
        excerpt: input.excerpt,
        type: input.type,
        author_id: input.author_id,
        featured_image: input.featured_image,
        tags: input.tags,
        is_published: input.is_published,
        published_at: input.is_published ? new Date() : null
      })
      .returning()
      .execute();

    const content = result[0];
    return {
      ...content,
      tags: content.tags as string[] // Cast jsonb field to proper type
    };
  } catch (error) {
    console.error('Content creation failed:', error);
    throw error;
  }
};
