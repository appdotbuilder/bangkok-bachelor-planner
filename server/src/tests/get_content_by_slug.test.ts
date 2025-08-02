
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentTable, usersTable } from '../db/schema';
import { getContentBySlug } from '../handlers/get_content_by_slug';
import { type CreateContentInput } from '../schema';

describe('getContentBySlug', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return content by slug', async () => {
    // Create a test user first (required for author_id foreign key)
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@test.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const testInput: CreateContentInput = {
      title: 'Test Article',
      slug: 'test-article',
      content: 'This is a test article content.',
      excerpt: 'A brief excerpt',
      type: 'article',
      author_id: userResult[0].id,
      featured_image: 'https://example.com/image.jpg',
      tags: ['travel', 'nightlife'],
      is_published: true
    };

    // Create test content
    await db.insert(contentTable)
      .values({
        ...testInput,
        tags: JSON.stringify(testInput.tags)
      })
      .execute();

    const result = await getContentBySlug('test-article');

    expect(result).not.toBeNull();
    expect(result!.title).toEqual('Test Article');
    expect(result!.slug).toEqual('test-article');
    expect(result!.content).toEqual('This is a test article content.');
    expect(result!.excerpt).toEqual('A brief excerpt');
    expect(result!.type).toEqual('article');
    expect(result!.author_id).toEqual(userResult[0].id);
    expect(result!.featured_image).toEqual('https://example.com/image.jpg');
    expect(result!.tags).toEqual(['travel', 'nightlife']);
    expect(result!.is_published).toEqual(true);
    expect(result!.id).toBeDefined();
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent slug', async () => {
    const result = await getContentBySlug('non-existent-slug');
    expect(result).toBeNull();
  });

  it('should return published content by slug', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@test.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    // Create published content
    await db.insert(contentTable)
      .values({
        title: 'Published Guide',
        slug: 'published-guide',
        content: 'This is published content.',
        excerpt: null,
        type: 'guide',
        author_id: userResult[0].id,
        featured_image: null,
        tags: JSON.stringify(['guide']),
        is_published: true,
        published_at: new Date()
      })
      .execute();

    const result = await getContentBySlug('published-guide');

    expect(result).not.toBeNull();
    expect(result!.title).toEqual('Published Guide');
    expect(result!.is_published).toEqual(true);
    expect(result!.published_at).toBeInstanceOf(Date);
  });

  it('should return unpublished content by slug', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@test.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    // Create unpublished content
    await db.insert(contentTable)
      .values({
        title: 'Draft Article',
        slug: 'draft-article',
        content: 'This is draft content.',
        excerpt: null,
        type: 'article',
        author_id: userResult[0].id,
        featured_image: null,
        tags: JSON.stringify([]),
        is_published: false,
        published_at: null
      })
      .execute();

    const result = await getContentBySlug('draft-article');

    expect(result).not.toBeNull();
    expect(result!.title).toEqual('Draft Article');
    expect(result!.is_published).toEqual(false);
    expect(result!.published_at).toBeNull();
    expect(result!.tags).toEqual([]);
  });
});
