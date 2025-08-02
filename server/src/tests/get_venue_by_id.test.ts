
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { venuesTable } from '../db/schema';
import { type CreateVenueInput } from '../schema';
import { getVenueById } from '../handlers/get_venue_by_id';

// Test venue data
const testVenueInput: CreateVenueInput = {
  name: 'Test Nightclub',
  description: 'A great nightclub for testing',
  type: 'nightclub',
  address: '123 Test Street',
  district: 'Test District',
  latitude: 40.7128,
  longitude: -74.0060,
  phone: '+1234567890',
  website: 'https://testnightclub.com',
  instagram: '@testnightclub',
  price_range: 3,
  opening_hours: '10 PM - 4 AM',
  cover_charge: 25.50,
  dress_code: 'Smart casual',
  features: ['VIP area', 'Dance floor', 'Bar'],
  images: ['image1.jpg', 'image2.jpg']
};

describe('getVenueById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return venue by id', async () => {
    // Create test venue
    const insertResult = await db.insert(venuesTable)
      .values({
        ...testVenueInput,
        cover_charge: testVenueInput.cover_charge?.toString()
      })
      .returning()
      .execute();

    const createdVenue = insertResult[0];
    
    // Get venue by ID
    const result = await getVenueById(createdVenue.id);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdVenue.id);
    expect(result!.name).toEqual('Test Nightclub');
    expect(result!.description).toEqual(testVenueInput.description);
    expect(result!.type).toEqual('nightclub');
    expect(result!.address).toEqual(testVenueInput.address);
    expect(result!.district).toEqual(testVenueInput.district);
    expect(result!.latitude).toEqual(testVenueInput.latitude);
    expect(result!.longitude).toEqual(testVenueInput.longitude);
    expect(result!.phone).toEqual(testVenueInput.phone);
    expect(result!.website).toEqual(testVenueInput.website);
    expect(result!.instagram).toEqual(testVenueInput.instagram);
    expect(result!.price_range).toEqual(3);
    expect(result!.opening_hours).toEqual(testVenueInput.opening_hours);
    expect(result!.cover_charge).toEqual(25.50);
    expect(typeof result!.cover_charge).toBe('number');
    expect(result!.dress_code).toEqual(testVenueInput.dress_code);
    expect(result!.features).toEqual(testVenueInput.features);
    expect(result!.images).toEqual(testVenueInput.images);
    expect(result!.rating).toEqual(0); // Default rating
    expect(result!.is_active).toEqual(true); // Default active
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent venue', async () => {
    const result = await getVenueById(999);
    expect(result).toBeNull();
  });

  it('should handle venue with null cover_charge', async () => {
    // Create venue without cover charge
    const venueWithoutCover: CreateVenueInput = {
      ...testVenueInput,
      cover_charge: null
    };

    const insertResult = await db.insert(venuesTable)
      .values({
        ...venueWithoutCover,
        cover_charge: null
      })
      .returning()
      .execute();

    const createdVenue = insertResult[0];
    
    // Get venue by ID
    const result = await getVenueById(createdVenue.id);

    expect(result).not.toBeNull();
    expect(result!.cover_charge).toBeNull();
    expect(result!.name).toEqual('Test Nightclub');
  });

  it('should handle venue with empty arrays', async () => {
    // Create venue with empty features and images
    const venueWithEmptyArrays: CreateVenueInput = {
      ...testVenueInput,
      features: [],
      images: []
    };

    const insertResult = await db.insert(venuesTable)
      .values({
        ...venueWithEmptyArrays,
        cover_charge: venueWithEmptyArrays.cover_charge?.toString()
      })
      .returning()
      .execute();

    const createdVenue = insertResult[0];
    
    // Get venue by ID
    const result = await getVenueById(createdVenue.id);

    expect(result).not.toBeNull();
    expect(result!.features).toEqual([]);
    expect(result!.images).toEqual([]);
    expect(Array.isArray(result!.features)).toBe(true);
    expect(Array.isArray(result!.images)).toBe(true);
  });
});
