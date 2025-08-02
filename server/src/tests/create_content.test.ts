
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentTable, usersTable } from '../db/schema';
import { type CreateContentInput } from '../schema';
import { createContent } from '../handlers/create_content';
import { eq } from 'drizzle-orm';

describe('createContent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;

  beforeEach(async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();
    
    testUserId = userResult[0].id;
  });

  const testInput: CreateContentInput = {
    title: 'Top 10 Bangkok Nightclubs',
    slug: 'top-10-bangkok-nightclubs',
    content: 'Bangkok offers incredible nightlife with world-class venues...',
    excerpt: 'Discover the best nightclubs in Bangkok',
    type: 'listicle',
    author_id: 0, // Will be set in tests
    featured_image: 'https://example.com/nightclub.jpg',
    tags: ['nightlife', 'bangkok', 'clubs'],
    is_published: true
  };

  it('should create published content', async () => {
    const input = { ...testInput, author_id: testUserId };
    const result = await createContent(input);

    // Basic field validation
    expect(result.title).toEqual('Top 10 Bangkok Nightclubs');
    expect(result.slug).toEqual('top-10-bangkok-nightclubs');
    expect(result.content).toEqual(input.content);
    expect(result.excerpt).toEqual(input.excerpt);
    expect(result.type).toEqual('listicle');
    expect(result.author_id).toEqual(testUserId);
    expect(result.featured_image).toEqual(input.featured_image);
    expect(result.tags).toEqual(['nightlife', 'bangkok', 'clubs']);
    expect(result.is_published).toBe(true);
    expect(result.published_at).toBeInstanceOf(Date);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create unpublished content with null published_at', async () => {
    const input = {
      ...testInput,
      author_id: testUserId,
      is_published: false
    };
    
    const result = await createContent(input);

    expect(result.is_published).toBe(false);
    expect(result.published_at).toBe(null);
    expect(result.title).toEqual(input.title);
  });

  it('should save content to database', async () => {
    const input = { ...testInput, author_id: testUserId };
    const result = await createContent(input);

    // Query using proper drizzle syntax
    const contents = await db.select()
      .from(contentTable)
      .where(eq(contentTable.id, result.id))
      .execute();

    expect(contents).toHaveLength(1);
    expect(contents[0].title).toEqual('Top 10 Bangkok Nightclubs');
    expect(contents[0].slug).toEqual('top-10-bangkok-nightclubs');
    expect(contents[0].type).toEqual('listicle');
    expect(contents[0].author_id).toEqual(testUserId);
    expect(contents[0].is_published).toBe(true);
    expect(contents[0].published_at).toBeInstanceOf(Date);
    expect(contents[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle content with nullable fields', async () => {
    const minimalInput: CreateContentInput = {
      title: 'Minimal Content',
      slug: 'minimal-content',
      content: 'Basic content without optional fields',
      excerpt: null,
      type: 'article',
      author_id: testUserId,
      featured_image: null,
      tags: [],
      is_published: false
    };

    const result = await createContent(minimalInput);

    expect(result.title).toEqual('Minimal Content');
    expect(result.excerpt).toBe(null);
    expect(result.featured_image).toBe(null);
    expect(result.tags).toEqual([]);
    expect(result.is_published).toBe(false);
    expect(result.published_at).toBe(null);
  });

  it('should handle different content types', async () => {
    const guideInput = {
      ...testInput,
      author_id: testUserId,
      title: 'Ultimate Bangkok Bachelor Party Guide',
      slug: 'bangkok-bachelor-party-guide',
      type: 'guide' as const
    };

    const result = await createContent(guideInput);

    expect(result.type).toEqual('guide');
    expect(result.title).toEqual('Ultimate Bangkok Bachelor Party Guide');
  });
});
