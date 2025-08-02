
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, itinerariesTable } from '../db/schema';
import { type CreateItineraryInput } from '../schema';
import { getItineraries } from '../handlers/get_itineraries';

describe('getItineraries', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return all itineraries when no userId provided', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test itineraries
    const testItinerary1: CreateItineraryInput = {
      user_id: userId,
      name: 'Test Itinerary 1',
      description: 'First test itinerary',
      start_date: new Date('2024-01-15'),
      end_date: new Date('2024-01-17'),
      group_size: 2,
      budget: 1500.50,
      preferences: { nightlife: true },
      activities: [1, 2],
      venues: [3, 4],
      hotels: [5],
      is_public: true
    };

    const testItinerary2: CreateItineraryInput = {
      user_id: userId,
      name: 'Test Itinerary 2', 
      description: 'Second test itinerary',
      start_date: new Date('2024-02-01'),
      end_date: new Date('2024-02-03'),
      group_size: 4,
      budget: null,
      preferences: { adventure: true },
      activities: [6, 7],
      venues: [8],
      hotels: [9, 10],
      is_public: false
    };

    await db.insert(itinerariesTable)
      .values([
        {
          ...testItinerary1,
          budget: testItinerary1.budget?.toString()
        },
        {
          ...testItinerary2,
          budget: testItinerary2.budget?.toString() || null
        }
      ])
      .execute();

    const result = await getItineraries();

    expect(result).toHaveLength(2);
    expect(result[0].name).toBe('Test Itinerary 1');
    expect(result[0].budget).toBe(1500.50);
    expect(typeof result[0].budget).toBe('number');
    expect(result[1].name).toBe('Test Itinerary 2');
    expect(result[1].budget).toBeNull();
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
  });

  it('should return itineraries filtered by user ID', async () => {
    // Create two test users
    const userResults = await db.insert(usersTable)
      .values([
        {
          email: 'user1@example.com',
          name: 'User 1',
          role: 'user'
        },
        {
          email: 'user2@example.com', 
          name: 'User 2',
          role: 'user'
        }
      ])
      .returning()
      .execute();
    
    const user1Id = userResults[0].id;
    const user2Id = userResults[1].id;

    // Create itineraries for both users
    const user1Itinerary: CreateItineraryInput = {
      user_id: user1Id,
      name: 'User 1 Itinerary',
      description: 'Itinerary for user 1',
      start_date: new Date('2024-01-15'),
      end_date: new Date('2024-01-17'),
      group_size: 2,
      budget: 1000.00,
      preferences: { nightlife: true },
      activities: [1],
      venues: [2],
      hotels: [3],
      is_public: true
    };

    const user2Itinerary: CreateItineraryInput = {
      user_id: user2Id,
      name: 'User 2 Itinerary',
      description: 'Itinerary for user 2',
      start_date: new Date('2024-02-01'),
      end_date: new Date('2024-02-03'),
      group_size: 3,
      budget: 2000.00,
      preferences: { adventure: true },
      activities: [4],
      venues: [5],
      hotels: [6],
      is_public: false
    };

    await db.insert(itinerariesTable)
      .values([
        {
          ...user1Itinerary,
          budget: user1Itinerary.budget?.toString()
        },
        {
          ...user2Itinerary,
          budget: user2Itinerary.budget?.toString()
        }
      ])
      .execute();

    const result = await getItineraries(user1Id);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('User 1 Itinerary');
    expect(result[0].user_id).toBe(user1Id);
    expect(result[0].budget).toBe(1000.00);
    expect(typeof result[0].budget).toBe('number');
  });

  it('should return empty array when user has no itineraries', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    const result = await getItineraries(userId);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return empty array when no itineraries exist', async () => {
    const result = await getItineraries();

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should handle complex preferences and arrays correctly', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create itinerary with complex data
    const complexItinerary: CreateItineraryInput = {
      user_id: userId,
      name: 'Complex Itinerary',
      description: 'Itinerary with complex data structures',
      start_date: new Date('2024-03-01'),
      end_date: new Date('2024-03-05'),
      group_size: 6,
      budget: 3500.75,
      preferences: {
        nightlife_intensity: 4,
        districts: ['Zona Rosa', 'Condesa'],
        special_interests: ['rooftop bars', 'cultural sites']
      },
      activities: [1, 2, 3, 4, 5],
      venues: [10, 20, 30],
      hotels: [100, 200],
      is_public: true
    };

    await db.insert(itinerariesTable)
      .values({
        ...complexItinerary,
        budget: complexItinerary.budget?.toString()
      })
      .execute();

    const result = await getItineraries(userId);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Complex Itinerary');
    expect(result[0].preferences).toEqual({
      nightlife_intensity: 4,
      districts: ['Zona Rosa', 'Condesa'],
      special_interests: ['rooftop bars', 'cultural sites']
    });
    expect(result[0].activities).toEqual([1, 2, 3, 4, 5]);
    expect(result[0].venues).toEqual([10, 20, 30]);
    expect(result[0].hotels).toEqual([100, 200]);
    expect(result[0].budget).toBe(3500.75);
    expect(typeof result[0].budget).toBe('number');
  });
});
