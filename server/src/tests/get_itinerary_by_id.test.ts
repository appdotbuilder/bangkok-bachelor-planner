
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, itinerariesTable } from '../db/schema';
import { getItineraryById } from '../handlers/get_itinerary_by_id';

describe('getItineraryById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return itinerary by id', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create test itinerary
    const testItinerary = {
      user_id: userId,
      name: 'Test Itinerary',
      description: 'A test itinerary',
      start_date: new Date('2024-01-01'),
      end_date: new Date('2024-01-03'),
      group_size: 4,
      budget: '1500.00',
      preferences: { nightlife_intensity: 3 },
      activities: [1, 2, 3],
      venues: [1, 2],
      hotels: [1],
      is_public: true
    };

    const insertResult = await db.insert(itinerariesTable)
      .values(testItinerary)
      .returning()
      .execute();

    const createdItinerary = insertResult[0];

    // Test getting the itinerary
    const result = await getItineraryById(createdItinerary.id);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdItinerary.id);
    expect(result!.name).toEqual('Test Itinerary');
    expect(result!.description).toEqual('A test itinerary');
    expect(result!.user_id).toEqual(userId);
    expect(result!.group_size).toEqual(4);
    expect(result!.budget).toEqual(1500);
    expect(typeof result!.budget).toBe('number');
    expect(result!.preferences).toEqual({ nightlife_intensity: 3 });
    expect(result!.activities).toEqual([1, 2, 3]);
    expect(result!.venues).toEqual([1, 2]);
    expect(result!.hotels).toEqual([1]);
    expect(result!.is_public).toBe(true);
    expect(result!.start_date).toBeInstanceOf(Date);
    expect(result!.end_date).toBeInstanceOf(Date);
    expect(result!.created_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent itinerary', async () => {
    const result = await getItineraryById(999);
    expect(result).toBeNull();
  });

  it('should handle itinerary with null budget', async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test2@example.com',
        name: 'Test User 2',
        role: 'user'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create test itinerary with null budget
    const testItinerary = {
      user_id: userId,
      name: 'Budget-free Itinerary',
      description: 'No budget set',
      start_date: new Date('2024-02-01'),
      end_date: new Date('2024-02-03'),
      group_size: 2,
      budget: null,
      preferences: {},
      activities: [],
      venues: [],
      hotels: [],
      is_public: false
    };

    const insertResult = await db.insert(itinerariesTable)
      .values(testItinerary)
      .returning()
      .execute();

    const createdItinerary = insertResult[0];

    // Test getting the itinerary
    const result = await getItineraryById(createdItinerary.id);

    expect(result).not.toBeNull();
    expect(result!.budget).toBeNull();
    expect(result!.name).toEqual('Budget-free Itinerary');
    expect(result!.is_public).toBe(false);
  });
});
