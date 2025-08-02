
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { reviewsTable, usersTable, venuesTable, activitiesTable, hotelsTable } from '../db/schema';
import { type CreateReviewInput } from '../schema';
import { createReview } from '../handlers/create_review';
import { eq } from 'drizzle-orm';

describe('createReview', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let userId: number;
  let venueId: number;
  let activityId: number;
  let hotelId: number;

  beforeEach(async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User'
      })
      .returning()
      .execute();
    userId = userResult[0].id;

    // Create test venue
    const venueResult = await db.insert(venuesTable)
      .values({
        name: 'Test Venue',
        type: 'nightclub',
        address: '123 Test St',
        district: 'Test District',
        latitude: 40.7128,
        longitude: -74.0060,
        price_range: 3
      })
      .returning()
      .execute();
    venueId = venueResult[0].id;

    // Create test activity
    const activityResult = await db.insert(activitiesTable)
      .values({
        name: 'Test Activity',
        description: 'A test activity',
        category: 'nightlife',
        type: 'night',
        duration: 'single',
        price: '50.00',
        max_participants: 20,
        location: 'Test Location',
        provider_name: 'Test Provider',
        duration_hours: 3.0
      })
      .returning()
      .execute();
    activityId = activityResult[0].id;

    // Create test hotel
    const hotelResult = await db.insert(hotelsTable)
      .values({
        name: 'Test Hotel',
        address: '456 Hotel Ave',
        district: 'Hotel District',
        latitude: 40.7589,
        longitude: -73.9851,
        star_rating: 4,
        price_per_night: '200.00'
      })
      .returning()
      .execute();
    hotelId = hotelResult[0].id;
  });

  const venueReviewInput: CreateReviewInput = {
    user_id: 0, // Will be set in tests
    venue_id: 0, // Will be set in tests
    activity_id: null,
    hotel_id: null,
    rating: 4,
    title: 'Great venue!',
    content: 'Had an amazing time at this venue. The atmosphere was perfect.',
    images: ['image1.jpg', 'image2.jpg']
  };

  it('should create a venue review', async () => {
    const input = { ...venueReviewInput, user_id: userId, venue_id: venueId };
    const result = await createReview(input);

    expect(result.user_id).toEqual(userId);
    expect(result.venue_id).toEqual(venueId);
    expect(result.activity_id).toBeNull();
    expect(result.hotel_id).toBeNull();
    expect(result.rating).toEqual(4);
    expect(result.title).toEqual('Great venue!');
    expect(result.content).toEqual(input.content);
    expect(result.images).toEqual(['image1.jpg', 'image2.jpg']);
    expect(result.is_verified).toBe(false);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create an activity review', async () => {
    const input: CreateReviewInput = {
      user_id: userId,
      venue_id: null,
      activity_id: activityId,
      hotel_id: null,
      rating: 5,
      title: 'Amazing activity!',
      content: 'This activity exceeded all expectations.',
      images: []
    };

    const result = await createReview(input);

    expect(result.activity_id).toEqual(activityId);
    expect(result.venue_id).toBeNull();
    expect(result.hotel_id).toBeNull();
    expect(result.rating).toEqual(5);
    expect(result.title).toEqual('Amazing activity!');
  });

  it('should create a hotel review', async () => {
    const input: CreateReviewInput = {
      user_id: userId,
      venue_id: null,
      activity_id: null,
      hotel_id: hotelId,
      rating: 3,
      title: 'Good hotel',
      content: 'Decent stay, room was clean.',
      images: ['hotel1.jpg']
    };

    const result = await createReview(input);

    expect(result.hotel_id).toEqual(hotelId);
    expect(result.venue_id).toBeNull();
    expect(result.activity_id).toBeNull();
    expect(result.rating).toEqual(3);
    expect(result.images).toEqual(['hotel1.jpg']);
  });

  it('should save review to database', async () => {
    const input = { ...venueReviewInput, user_id: userId, venue_id: venueId };
    const result = await createReview(input);

    const reviews = await db.select()
      .from(reviewsTable)
      .where(eq(reviewsTable.id, result.id))
      .execute();

    expect(reviews).toHaveLength(1);
    expect(reviews[0].user_id).toEqual(userId);
    expect(reviews[0].venue_id).toEqual(venueId);
    expect(reviews[0].rating).toEqual(4);
    expect(reviews[0].title).toEqual('Great venue!');
    expect(reviews[0].created_at).toBeInstanceOf(Date);
  });

  it('should update venue rating after review creation', async () => {
    const input = { ...venueReviewInput, user_id: userId, venue_id: venueId };
    await createReview(input);

    const venues = await db.select()
      .from(venuesTable)
      .where(eq(venuesTable.id, venueId))
      .execute();

    expect(venues[0].rating).toEqual(4);
  });

  it('should update activity rating after review creation', async () => {
    const input: CreateReviewInput = {
      user_id: userId,
      venue_id: null,
      activity_id: activityId,
      hotel_id: null,
      rating: 5,
      title: 'Great activity',
      content: 'Loved it!',
      images: []
    };

    await createReview(input);

    const activities = await db.select()
      .from(activitiesTable)
      .where(eq(activitiesTable.id, activityId))
      .execute();

    expect(activities[0].rating).toEqual(5);
  });

  it('should update hotel rating after review creation', async () => {
    const input: CreateReviewInput = {
      user_id: userId,
      venue_id: null,
      activity_id: null,
      hotel_id: hotelId,
      rating: 2,
      title: 'Poor service',
      content: 'Not satisfied with the stay.',
      images: []
    };

    await createReview(input);

    const hotels = await db.select()
      .from(hotelsTable)
      .where(eq(hotelsTable.id, hotelId))
      .execute();

    expect(hotels[0].rating).toEqual(2);
  });

  it('should calculate average rating correctly with multiple reviews', async () => {
    // Create first review (rating: 4)
    const input1 = { ...venueReviewInput, user_id: userId, venue_id: venueId, rating: 4 };
    await createReview(input1);

    // Create second user for second review
    const user2Result = await db.insert(usersTable)
      .values({
        email: 'test2@example.com',
        name: 'Test User 2'
      })
      .returning()
      .execute();
    const user2Id = user2Result[0].id;

    // Create second review (rating: 2)
    const input2: CreateReviewInput = {
      user_id: user2Id,
      venue_id: venueId,
      activity_id: null,
      hotel_id: null,
      rating: 2,
      title: 'Not great',
      content: 'Could be better.',
      images: []
    };
    await createReview(input2);

    const venues = await db.select()
      .from(venuesTable)
      .where(eq(venuesTable.id, venueId))
      .execute();

    // Average of 4 and 2 should be 3
    expect(venues[0].rating).toEqual(3);
  });

  it('should throw error when no target entity is specified', async () => {
    const input: CreateReviewInput = {
      user_id: userId,
      venue_id: null,
      activity_id: null,
      hotel_id: null,
      rating: 4,
      title: 'Review',
      content: 'Content',
      images: []
    };

    expect(createReview(input)).rejects.toThrow(/exactly one entity/i);
  });

  it('should throw error when multiple target entities are specified', async () => {
    const input: CreateReviewInput = {
      user_id: userId,
      venue_id: venueId,
      activity_id: activityId,
      hotel_id: null,
      rating: 4,
      title: 'Review',
      content: 'Content',
      images: []
    };

    expect(createReview(input)).rejects.toThrow(/exactly one entity/i);
  });
});
