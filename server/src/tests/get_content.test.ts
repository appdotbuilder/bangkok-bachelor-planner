
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentTable, usersTable } from '../db/schema';
import { type CreateContentInput } from '../schema';
import { getContent } from '../handlers/get_content';

describe('getContent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return all content when no filters applied', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create test content
    const testContent1: CreateContentInput = {
      title: 'Test Article',
      slug: 'test-article',
      content: 'This is test content',
      excerpt: 'Test excerpt',
      type: 'article',
      author_id: userId,
      featured_image: 'test-image.jpg',
      tags: ['test', 'article'],
      is_published: true
    };

    const testContent2: CreateContentInput = {
      title: 'Test Guide',
      slug: 'test-guide',
      content: 'This is a test guide',
      excerpt: 'Guide excerpt',
      type: 'guide',
      author_id: userId,
      featured_image: null,
      tags: ['test', 'guide'],
      is_published: false
    };

    await db.insert(contentTable).values([testContent1, testContent2]).execute();

    const results = await getContent();

    expect(results).toHaveLength(2);
    expect(results[0].title).toBe('Test Article');
    expect(results[0].type).toBe('article');
    expect(results[0].is_published).toBe(true);
    expect(results[0].tags).toEqual(['test', 'article']);
    expect(results[1].title).toBe('Test Guide');
    expect(results[1].type).toBe('guide');
    expect(results[1].is_published).toBe(false);
    expect(results[1].tags).toEqual(['test', 'guide']);
  });

  it('should filter content by type', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create content of different types
    await db.insert(contentTable).values([
      {
        title: 'Article 1',
        slug: 'article-1',
        content: 'Article content',
        excerpt: 'Article excerpt',
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: true
      },
      {
        title: 'Guide 1',
        slug: 'guide-1',
        content: 'Guide content',
        excerpt: 'Guide excerpt',
        type: 'guide',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: true
      }
    ]).execute();

    const results = await getContent('article');

    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Article 1');
    expect(results[0].type).toBe('article');
    expect(results[0].tags).toEqual(['test']);
  });

  it('should filter content by publication status', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create published and unpublished content
    await db.insert(contentTable).values([
      {
        title: 'Published Article',
        slug: 'published-article',
        content: 'Published content',
        excerpt: 'Published excerpt',
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: true
      },
      {
        title: 'Draft Article',
        slug: 'draft-article',
        content: 'Draft content',
        excerpt: 'Draft excerpt',
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: false
      }
    ]).execute();

    const publishedResults = await getContent(undefined, true);
    const draftResults = await getContent(undefined, false);

    expect(publishedResults).toHaveLength(1);
    expect(publishedResults[0].title).toBe('Published Article');
    expect(publishedResults[0].is_published).toBe(true);
    expect(publishedResults[0].tags).toEqual(['test']);

    expect(draftResults).toHaveLength(1);
    expect(draftResults[0].title).toBe('Draft Article');
    expect(draftResults[0].is_published).toBe(false);
    expect(draftResults[0].tags).toEqual(['test']);
  });

  it('should filter content by both type and publication status', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create various content combinations
    await db.insert(contentTable).values([
      {
        title: 'Published Article',
        slug: 'published-article',
        content: 'Published article content',
        excerpt: 'Published article excerpt',
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: true
      },
      {
        title: 'Draft Article',
        slug: 'draft-article',
        content: 'Draft article content',
        excerpt: 'Draft article excerpt',
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: false
      },
      {
        title: 'Published Guide',
        slug: 'published-guide',
        content: 'Published guide content',
        excerpt: 'Published guide excerpt',
        type: 'guide',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: true
      }
    ]).execute();

    const results = await getContent('article', true);

    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Published Article');
    expect(results[0].type).toBe('article');
    expect(results[0].is_published).toBe(true);
    expect(results[0].tags).toEqual(['test']);
  });

  it('should return empty array when no content matches filters', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create content that won't match our filter
    await db.insert(contentTable).values([
      {
        title: 'Article',
        slug: 'article',
        content: 'Article content',
        excerpt: 'Article excerpt',
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['test'],
        is_published: true
      }
    ]).execute();

    // Filter for review type (which doesn't exist)
    const results = await getContent('review');

    expect(results).toHaveLength(0);
  });

  it('should handle nullable fields correctly', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create content with nullable fields
    await db.insert(contentTable).values([
      {
        title: 'Minimal Content',
        slug: 'minimal-content',
        content: 'Content with nulls',
        excerpt: null,
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: [],
        is_published: false,
        published_at: null
      }
    ]).execute();

    const results = await getContent();

    expect(results).toHaveLength(1);
    expect(results[0].excerpt).toBeNull();
    expect(results[0].featured_image).toBeNull();
    expect(results[0].published_at).toBeNull();
    expect(results[0].tags).toEqual([]);
  });

  it('should handle tags field correctly', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'author@example.com',
        name: 'Test Author',
        role: 'admin'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create content with various tag scenarios
    await db.insert(contentTable).values([
      {
        title: 'Content with Tags',
        slug: 'content-with-tags',
        content: 'Content with multiple tags',
        excerpt: null,
        type: 'article',
        author_id: userId,
        featured_image: null,
        tags: ['travel', 'nightlife', 'guide'],
        is_published: true
      },
      {
        title: 'Content without Tags',
        slug: 'content-without-tags',
        content: 'Content with empty tags',
        excerpt: null,
        type: 'listicle',
        author_id: userId,
        featured_image: null,
        tags: [],
        is_published: true
      }
    ]).execute();

    const results = await getContent();

    expect(results).toHaveLength(2);
    expect(results[0].tags).toEqual(['travel', 'nightlife', 'guide']);
    expect(results[1].tags).toEqual([]);
  });
});
