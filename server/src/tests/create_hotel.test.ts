
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { hotelsTable } from '../db/schema';
import { type CreateHotelInput } from '../schema';
import { createHotel } from '../handlers/create_hotel';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateHotelInput = {
  name: 'Party Hotel Bangkok',
  description: 'A vibrant hotel in the heart of Bangkok party district',
  address: '123 Khao San Road',
  district: 'Banglamphu',
  latitude: 13.7563,
  longitude: 100.5018,
  star_rating: 4,
  price_per_night: 150.00,
  amenities: ['pool', 'bar', 'wifi', 'gym'],
  room_types: ['standard', 'deluxe', 'suite'],
  phone: '+66-2-123-4567',
  website: 'https://partyhotel.com',
  email: 'info@partyhotel.com',
  images: ['hotel1.jpg', 'hotel2.jpg', 'pool.jpg'],
  is_party_friendly: true
};

describe('createHotel', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a hotel', async () => {
    const result = await createHotel(testInput);

    // Basic field validation
    expect(result.name).toEqual('Party Hotel Bangkok');
    expect(result.description).toEqual(testInput.description);
    expect(result.address).toEqual('123 Khao San Road');
    expect(result.district).toEqual('Banglamphu');
    expect(result.latitude).toEqual(13.7563);
    expect(result.longitude).toEqual(100.5018);
    expect(result.star_rating).toEqual(4);
    expect(result.price_per_night).toEqual(150.00);
    expect(typeof result.price_per_night).toEqual('number');
    expect(result.amenities).toEqual(['pool', 'bar', 'wifi', 'gym']);
    expect(result.room_types).toEqual(['standard', 'deluxe', 'suite']);
    expect(result.phone).toEqual('+66-2-123-4567');
    expect(result.website).toEqual('https://partyhotel.com');
    expect(result.email).toEqual('info@partyhotel.com');
    expect(result.images).toEqual(['hotel1.jpg', 'hotel2.jpg', 'pool.jpg']);
    expect(result.is_party_friendly).toEqual(true);
    expect(result.is_active).toEqual(true);
    expect(result.rating).toEqual(0); // Default rating
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save hotel to database', async () => {
    const result = await createHotel(testInput);

    // Query using proper drizzle syntax
    const hotels = await db.select()
      .from(hotelsTable)
      .where(eq(hotelsTable.id, result.id))
      .execute();

    expect(hotels).toHaveLength(1);
    expect(hotels[0].name).toEqual('Party Hotel Bangkok');
    expect(hotels[0].description).toEqual(testInput.description);
    expect(hotels[0].district).toEqual('Banglamphu');
    expect(hotels[0].star_rating).toEqual(4);
    expect(parseFloat(hotels[0].price_per_night)).toEqual(150.00);
    expect(hotels[0].amenities).toEqual(['pool', 'bar', 'wifi', 'gym']);
    expect(hotels[0].room_types).toEqual(['standard', 'deluxe', 'suite']);
    expect(hotels[0].is_party_friendly).toEqual(true);
    expect(hotels[0].is_active).toEqual(true);
    expect(hotels[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle nullable fields correctly', async () => {
    const minimalInput: CreateHotelInput = {
      name: 'Minimal Hotel',
      description: null,
      address: '456 Test Street',
      district: 'Test District',
      latitude: 13.7563,
      longitude: 100.5018,
      star_rating: 3,
      price_per_night: 75.50,
      amenities: ['wifi'],
      room_types: ['standard'],
      phone: null,
      website: null,
      email: null,
      images: [],
      is_party_friendly: false
    };

    const result = await createHotel(minimalInput);

    expect(result.name).toEqual('Minimal Hotel');
    expect(result.description).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.website).toBeNull();
    expect(result.email).toBeNull();
    expect(result.images).toEqual([]);
    expect(result.is_party_friendly).toEqual(false);
    expect(result.price_per_night).toEqual(75.50);
    expect(typeof result.price_per_night).toEqual('number');
  });

  it('should handle different amenity combinations', async () => {
    const luxuryInput: CreateHotelInput = {
      ...testInput,
      name: 'Luxury Hotel',
      amenities: ['pool', 'spa', 'gym', 'restaurant', 'bar', 'wifi', 'parking', 'concierge'],
      star_rating: 5,
      price_per_night: 300.00
    };

    const result = await createHotel(luxuryInput);

    expect(result.amenities).toEqual(['pool', 'spa', 'gym', 'restaurant', 'bar', 'wifi', 'parking', 'concierge']);
    expect(result.star_rating).toEqual(5);
    expect(result.price_per_night).toEqual(300.00);

    // Verify in database
    const hotels = await db.select()
      .from(hotelsTable)
      .where(eq(hotelsTable.id, result.id))
      .execute();

    expect(hotels[0].amenities).toEqual(['pool', 'spa', 'gym', 'restaurant', 'bar', 'wifi', 'parking', 'concierge']);
  });
});
