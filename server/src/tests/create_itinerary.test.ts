
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { itinerariesTable, usersTable } from '../db/schema';
import { type CreateItineraryInput } from '../schema';
import { createItinerary } from '../handlers/create_itinerary';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateItineraryInput = {
  user_id: 1,
  name: 'Epic Bachelor Party in Vegas',
  description: 'A weekend of unforgettable experiences',
  start_date: new Date('2024-06-15'),
  end_date: new Date('2024-06-17'),
  group_size: 8,
  budget: 5000.00,
  preferences: {
    nightlife_intensity: 5,
    activity_types: ['nightlife', 'entertainment'],
    venue_types: ['nightclub', 'bar'],
    districts: ['Strip', 'Downtown']
  },
  activities: [1, 2, 3],
  venues: [1, 2],
  hotels: [1],
  is_public: false
};

describe('createItinerary', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create an itinerary', async () => {
    // Create prerequisite user first
    await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .execute();

    const result = await createItinerary(testInput);

    // Basic field validation
    expect(result.user_id).toEqual(1);
    expect(result.name).toEqual('Epic Bachelor Party in Vegas');
    expect(result.description).toEqual(testInput.description);
    expect(result.start_date).toEqual(testInput.start_date);
    expect(result.end_date).toEqual(testInput.end_date);
    expect(result.group_size).toEqual(8);
    expect(result.budget).toEqual(5000.00);
    expect(typeof result.budget).toBe('number');
    expect(result.preferences).toEqual(testInput.preferences);
    expect(result.activities).toEqual([1, 2, 3]);
    expect(result.venues).toEqual([1, 2]);
    expect(result.hotels).toEqual([1]);
    expect(result.is_public).toEqual(false);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save itinerary to database', async () => {
    // Create prerequisite user first
    await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .execute();

    const result = await createItinerary(testInput);

    // Query using proper drizzle syntax
    const itineraries = await db.select()
      .from(itinerariesTable)
      .where(eq(itinerariesTable.id, result.id))
      .execute();

    expect(itineraries).toHaveLength(1);
    expect(itineraries[0].name).toEqual('Epic Bachelor Party in Vegas');
    expect(itineraries[0].description).toEqual(testInput.description);
    expect(itineraries[0].user_id).toEqual(1);
    expect(itineraries[0].group_size).toEqual(8);
    expect(itineraries[0].budget).toBeDefined();
    expect(parseFloat(itineraries[0].budget!)).toEqual(5000.00);
    expect(itineraries[0].preferences).toEqual(testInput.preferences);
    expect(itineraries[0].activities).toEqual([1, 2, 3]);
    expect(itineraries[0].venues).toEqual([1, 2]);
    expect(itineraries[0].hotels).toEqual([1]);
    expect(itineraries[0].is_public).toEqual(false);
    expect(itineraries[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle null budget correctly', async () => {
    // Create prerequisite user first
    await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .execute();

    const inputWithoutBudget: CreateItineraryInput = {
      ...testInput,
      budget: null
    };

    const result = await createItinerary(inputWithoutBudget);

    expect(result.budget).toBeNull();

    // Verify in database
    const itineraries = await db.select()
      .from(itinerariesTable)
      .where(eq(itinerariesTable.id, result.id))
      .execute();

    expect(itineraries[0].budget).toBeNull();
  });

  it('should handle empty arrays correctly', async () => {
    // Create prerequisite user first
    await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .execute();

    const inputWithEmptyArrays: CreateItineraryInput = {
      ...testInput,
      activities: [],
      venues: [],
      hotels: []
    };

    const result = await createItinerary(inputWithEmptyArrays);

    expect(result.activities).toEqual([]);
    expect(result.venues).toEqual([]);
    expect(result.hotels).toEqual([]);

    // Verify in database
    const itineraries = await db.select()
      .from(itinerariesTable)
      .where(eq(itinerariesTable.id, result.id))
      .execute();

    expect(itineraries[0].activities).toEqual([]);
    expect(itineraries[0].venues).toEqual([]);
    expect(itineraries[0].hotels).toEqual([]);
  });
});
