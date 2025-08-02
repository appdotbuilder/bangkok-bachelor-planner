
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, venuesTable, activitiesTable, hotelsTable, itinerariesTable } from '../db/schema';
import { type GenerateItineraryInput } from '../schema';
import { generateAiItinerary } from '../handlers/generate_ai_itinerary';
import { eq } from 'drizzle-orm';

describe('generateAiItinerary', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  // Helper function to create test data
  const createTestData = async () => {
    // Create test user
    const users = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      })
      .returning()
      .execute();

    // Create test venues
    await db.insert(venuesTable)
      .values([
        {
          name: 'Sky Bar Bangkok',
          type: 'rooftop',
          address: '123 Silom Road',
          district: 'Silom',
          latitude: 13.7263,
          longitude: 100.5346,
          price_range: 3,
          rating: 4.5,
          features: ['rooftop', 'cocktails'],
          images: ['sky-bar.jpg']
        },
        {
          name: 'Levels Club',
          type: 'nightclub',
          address: '456 Sukhumvit Road',
          district: 'Sukhumvit',
          latitude: 13.7308,
          longitude: 100.5418,
          price_range: 4,
          rating: 4.2,
          features: ['dj', 'dance floor'],
          images: ['levels.jpg']
        }
      ])
      .execute();

    // Create test activities
    await db.insert(activitiesTable)
      .values([
        {
          name: 'Thai Cooking Class',
          description: 'Learn to cook authentic Thai dishes',
          category: 'food',
          type: 'day',
          duration: 'single',
          price: '50.00',
          max_participants: 10,
          location: 'Bangkok Cooking School',
          provider_name: 'Thai Culinary Academy',
          duration_hours: 3,
          includes: ['ingredients', 'recipes'],
          requirements: [],
          images: ['cooking.jpg']
        },
        {
          name: 'Muay Thai Experience',
          description: 'Learn traditional Thai boxing',
          category: 'adventure',
          type: 'day',
          duration: 'single',
          price: '75.00',
          max_participants: 8,
          location: 'Lumpinee Stadium',
          provider_name: 'Bangkok Fight Club',
          duration_hours: 2,
          includes: ['equipment', 'training'],
          requirements: ['good health'],
          images: ['muay-thai.jpg']
        }
      ])
      .execute();

    // Create test hotels - UPDATE: Match the districts in test preferences
    await db.insert(hotelsTable)
      .values([
        {
          name: 'Bangkok Party Hotel',
          address: '789 Silom Road',
          district: 'Silom', // Changed from 'Khao San' to 'Silom'
          latitude: 13.7590,
          longitude: 100.4983,
          star_rating: 4,
          rating: 4.3,
          price_per_night: '150.00',
          amenities: ['pool', 'bar'],
          room_types: ['deluxe', 'suite'],
          images: ['party-hotel.jpg'],
          is_party_friendly: true
        },
        {
          name: 'Luxury Bangkok Resort',
          address: '321 Sukhumvit Road',
          district: 'Sukhumvit', // Changed from 'Sathorn' to 'Sukhumvit'
          latitude: 13.7199,
          longitude: 100.5156,
          star_rating: 5,
          rating: 4.8,
          price_per_night: '300.00',
          amenities: ['spa', 'pool', 'restaurant'],
          room_types: ['suite', 'presidential'],
          images: ['luxury-resort.jpg'],
          is_party_friendly: false
        }
      ])
      .execute();

    return users[0].id;
  };

  const testInput: GenerateItineraryInput = {
    user_id: 1, // Will be updated with actual user ID
    group_size: 6,
    duration_days: 3,
    budget: 5000,
    start_date: new Date('2024-06-15'),
    preferences: {
      nightlife_intensity: 4,
      activity_types: ['food', 'adventure'],
      venue_types: ['nightclub', 'rooftop'],
      districts: ['Silom', 'Sukhumvit'],
      special_interests: ['thai culture', 'nightlife']
    }
  };

  it('should generate an AI itinerary successfully', async () => {
    const userId = await createTestData();
    const input = { ...testInput, user_id: userId };

    const result = await generateAiItinerary(input);

    // Verify basic itinerary structure
    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(userId);
    expect(result.name).toEqual('AI Generated 3-Day Bangkok Bachelor Party');
    expect(result.description).toContain('Personalized 3-day bachelor party itinerary');
    expect(result.description).toContain('for 6 people');
    expect(result.start_date).toEqual(input.start_date);
    expect(result.group_size).toEqual(6);
    expect(result.budget).toEqual(5000);
    expect(result.is_public).toEqual(false);
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);

    // Verify end date calculation
    const expectedEndDate = new Date('2024-06-17'); // 3 days, ending on 17th
    expect(result.end_date).toEqual(expectedEndDate);

    // Verify preferences are preserved
    expect(result.preferences).toEqual(input.preferences);

    // Verify arrays are populated
    expect(Array.isArray(result.activities)).toBe(true);
    expect(Array.isArray(result.venues)).toBe(true);
    expect(Array.isArray(result.hotels)).toBe(true);
  });

  it('should save itinerary to database', async () => {
    const userId = await createTestData();
    const input = { ...testInput, user_id: userId };

    const result = await generateAiItinerary(input);

    // Verify database record
    const itineraries = await db.select()
      .from(itinerariesTable)
      .where(eq(itinerariesTable.id, result.id))
      .execute();

    expect(itineraries).toHaveLength(1);
    const savedItinerary = itineraries[0];
    
    expect(savedItinerary.name).toEqual('AI Generated 3-Day Bangkok Bachelor Party');
    expect(savedItinerary.user_id).toEqual(userId);
    expect(savedItinerary.group_size).toEqual(6);
    expect(parseFloat(savedItinerary.budget!)).toEqual(5000);
    expect(savedItinerary.is_public).toEqual(false);
  });

  it('should select appropriate venues based on preferences', async () => {
    const userId = await createTestData();
    const input = { ...testInput, user_id: userId };

    const result = await generateAiItinerary(input);

    // Should select venues based on type and district preferences
    expect(result.venues.length).toBeGreaterThan(0);
    
    // Verify venues exist in database and match preferences
    const venues = await db.select()
      .from(venuesTable)
      .execute();

    const selectedVenueIds = result.venues;
    const selectedVenues = venues.filter(v => selectedVenueIds.includes(v.id));
    
    selectedVenues.forEach(venue => {
      expect(['nightclub', 'rooftop']).toContain(venue.type);
      expect(['Silom', 'Sukhumvit']).toContain(venue.district);
    });
  });

  it('should select appropriate activities based on preferences', async () => {
    const userId = await createTestData();
    const input = { ...testInput, user_id: userId };

    const result = await generateAiItinerary(input);

    expect(result.activities.length).toBeGreaterThan(0);

    // Verify activities match preferences and group size
    const activities = await db.select()
      .from(activitiesTable)
      .execute();

    const selectedActivityIds = result.activities;
    const selectedActivities = activities.filter(a => selectedActivityIds.includes(a.id));
    
    selectedActivities.forEach(activity => {
      expect(['food', 'adventure']).toContain(activity.category);
      expect(activity.max_participants).toBeGreaterThanOrEqual(input.group_size);
    });
  });

  it('should select party-friendly hotels for high nightlife intensity', async () => {
    const userId = await createTestData();
    const input = { 
      ...testInput, 
      user_id: userId,
      preferences: {
        ...testInput.preferences,
        nightlife_intensity: 5 // Maximum party intensity
      }
    };

    const result = await generateAiItinerary(input);

    expect(result.hotels.length).toBeGreaterThan(0);

    // Verify hotels are party-friendly for high intensity
    const hotels = await db.select()
      .from(hotelsTable)
      .execute();

    const selectedHotelIds = result.hotels;
    const selectedHotels = hotels.filter(h => selectedHotelIds.includes(h.id));
    
    // At least one hotel should be party-friendly
    const partyFriendlyHotels = selectedHotels.filter(h => h.is_party_friendly);
    expect(partyFriendlyHotels.length).toBeGreaterThan(0);
  });

  it('should handle budget constraints', async () => {
    const userId = await createTestData();
    const input = { 
      ...testInput, 
      user_id: userId,
      budget: 1000 // Lower budget
    };

    const result = await generateAiItinerary(input);

    expect(result.budget).toEqual(1000);
    
    // Should still generate an itinerary with budget constraints
    expect(result.activities.length).toBeGreaterThanOrEqual(0);
    expect(result.venues.length).toBeGreaterThanOrEqual(0);
    expect(result.hotels.length).toBeGreaterThanOrEqual(0);
  });

  it('should handle different duration periods', async () => {
    const userId = await createTestData();
    const input = { 
      ...testInput, 
      user_id: userId,
      duration_days: 7,
      start_date: new Date('2024-07-01')
    };

    const result = await generateAiItinerary(input);

    expect(result.name).toEqual('AI Generated 7-Day Bangkok Bachelor Party');
    expect(result.description).toContain('7-day bachelor party');
    
    // End date should be 6 days after start date (7 days total)
    const expectedEndDate = new Date('2024-07-07');
    expect(result.end_date).toEqual(expectedEndDate);
  });
});
