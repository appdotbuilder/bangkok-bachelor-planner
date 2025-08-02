
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, venuesTable, activitiesTable, hotelsTable, reviewsTable } from '../db/schema';
import { getReviews } from '../handlers/get_reviews';

describe('getReviews', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return all reviews when no filters provided', async () => {
    // Create test user
    const [user] = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    // Create test venue
    const [venue] = await db.insert(venuesTable)
      .values({
        name: 'Test Venue',
        type: 'bar',
        address: '123 Test St',
        district: 'Test District',
        latitude: 1.0,
        longitude: 1.0,
        price_range: 2
      })
      .returning()
      .execute();

    // Create test reviews
    await db.insert(reviewsTable)
      .values([
        {
          user_id: user.id,
          venue_id: venue.id,
          rating: 5,
          title: 'Great place!',
          content: 'Had an amazing time here.',
          images: ['image1.jpg', 'image2.jpg']
        },
        {
          user_id: user.id,
          venue_id: venue.id,
          rating: 4,
          title: 'Good vibes',
          content: 'Nice atmosphere.',
          images: []
        }
      ])
      .execute();

    const results = await getReviews();

    expect(results).toHaveLength(2);
    expect(results[0].title).toEqual('Great place!');
    expect(results[0].rating).toEqual(5);
    expect(results[0].images).toEqual(['image1.jpg', 'image2.jpg']);
    expect(results[0].created_at).toBeInstanceOf(Date);
    expect(results[0].updated_at).toBeInstanceOf(Date);
  });

  it('should filter reviews by venue_id', async () => {
    // Create test user
    const [user] = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    // Create test venues
    const [venue1] = await db.insert(venuesTable)
      .values({
        name: 'Venue 1',
        type: 'bar',
        address: '123 Test St',
        district: 'Test District',
        latitude: 1.0,
        longitude: 1.0,
        price_range: 2
      })
      .returning()
      .execute();

    const [venue2] = await db.insert(venuesTable)
      .values({
        name: 'Venue 2',
        type: 'nightclub',
        address: '456 Test St',
        district: 'Test District',
        latitude: 2.0,
        longitude: 2.0,
        price_range: 3
      })
      .returning()
      .execute();

    // Create reviews for both venues
    await db.insert(reviewsTable)
      .values([
        {
          user_id: user.id,
          venue_id: venue1.id,
          rating: 5,
          title: 'Venue 1 Review',
          content: 'Great venue 1.',
          images: []
        },
        {
          user_id: user.id,
          venue_id: venue2.id,
          rating: 4,
          title: 'Venue 2 Review',
          content: 'Nice venue 2.',
          images: []
        }
      ])
      .execute();

    const results = await getReviews(venue1.id);

    expect(results).toHaveLength(1);
    expect(results[0].title).toEqual('Venue 1 Review');
    expect(results[0].venue_id).toEqual(venue1.id);
  });

  it('should filter reviews by activity_id', async () => {
    // Create test user
    const [user] = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    // Create test activity
    const [activity] = await db.insert(activitiesTable)
      .values({
        name: 'Test Activity',
        description: 'A fun activity',
        category: 'adventure',
        type: 'day',
        duration: 'single',
        price: '99.99',
        max_participants: 10,
        location: 'Test Location',
        provider_name: 'Test Provider',
        duration_hours: 3
      })
      .returning()
      .execute();

    // Create review for activity
    await db.insert(reviewsTable)
      .values({
        user_id: user.id,
        activity_id: activity.id,
        rating: 5,
        title: 'Amazing activity!',
        content: 'Had such a great time.',
        images: ['activity1.jpg']
      })
      .execute();

    const results = await getReviews(undefined, activity.id);

    expect(results).toHaveLength(1);
    expect(results[0].title).toEqual('Amazing activity!');
    expect(results[0].activity_id).toEqual(activity.id);
    expect(results[0].venue_id).toBeNull();
    expect(results[0].hotel_id).toBeNull();
    expect(results[0].images).toEqual(['activity1.jpg']);
  });

  it('should filter reviews by hotel_id', async () => {
    // Create test user
    const [user] = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    // Create test hotel
    const [hotel] = await db.insert(hotelsTable)
      .values({
        name: 'Test Hotel',
        address: '789 Hotel St',
        district: 'Hotel District',
        latitude: 3.0,
        longitude: 3.0,
        star_rating: 4,
        price_per_night: '200.00',
        amenities: ['wifi', 'pool'],
        room_types: ['single', 'double']
      })
      .returning()
      .execute();

    // Create review for hotel
    await db.insert(reviewsTable)
      .values({
        user_id: user.id,
        hotel_id: hotel.id,
        rating: 4,
        title: 'Comfortable stay',
        content: 'Nice hotel with good amenities.',
        images: ['hotel1.jpg', 'hotel2.jpg']
      })
      .execute();

    const results = await getReviews(undefined, undefined, hotel.id);

    expect(results).toHaveLength(1);
    expect(results[0].title).toEqual('Comfortable stay');
    expect(results[0].hotel_id).toEqual(hotel.id);
    expect(results[0].venue_id).toBeNull();
    expect(results[0].activity_id).toBeNull();
    expect(results[0].images).toEqual(['hotel1.jpg', 'hotel2.jpg']);
  });

  it('should return empty array when no matching reviews found', async () => {
    const results = await getReviews(999);

    expect(results).toHaveLength(0);
    expect(Array.isArray(results)).toBe(true);
  });

  it('should handle multiple filter parameters with OR logic', async () => {
    // Create test user
    const [user] = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    // Create test venue and activity
    const [venue] = await db.insert(venuesTable)
      .values({
        name: 'Test Venue',
        type: 'bar',
        address: '123 Test St',
        district: 'Test District',
        latitude: 1.0,
        longitude: 1.0,
        price_range: 2
      })
      .returning()
      .execute();

    const [activity] = await db.insert(activitiesTable)
      .values({
        name: 'Test Activity',
        description: 'A fun activity',
        category: 'adventure',
        type: 'day',
        duration: 'single',
        price: '99.99',
        max_participants: 10,
        location: 'Test Location',
        provider_name: 'Test Provider',
        duration_hours: 3
      })
      .returning()
      .execute();

    // Create reviews
    await db.insert(reviewsTable)
      .values([
        {
          user_id: user.id,
          venue_id: venue.id,
          rating: 5,
          title: 'Venue Review',
          content: 'Great venue.',
          images: []
        },
        {
          user_id: user.id,
          activity_id: activity.id,
          rating: 4,
          title: 'Activity Review',
          content: 'Fun activity.',
          images: []
        }
      ])
      .execute();

    // Should return reviews matching ANY of the provided filters (OR logic)
    const results = await getReviews(venue.id, activity.id);

    expect(results).toHaveLength(2);
    expect(results.some(r => r.venue_id === venue.id)).toBe(true);
    expect(results.some(r => r.activity_id === activity.id)).toBe(true);
  });
});
