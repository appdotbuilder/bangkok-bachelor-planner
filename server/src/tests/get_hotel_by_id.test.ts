
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { hotelsTable } from '../db/schema';
import { type CreateHotelInput } from '../schema';
import { getHotelById } from '../handlers/get_hotel_by_id';

const testHotelInput: CreateHotelInput = {
  name: 'Test Hotel',
  description: 'A test hotel for testing',
  address: '123 Test Street',
  district: 'Test District',
  latitude: 40.7128,
  longitude: -74.0060,
  star_rating: 4,
  price_per_night: 199.99,
  amenities: ['pool', 'spa', 'wifi'],
  room_types: ['single', 'double', 'suite'],
  phone: '+1234567890',
  website: 'https://testhotel.com',
  email: 'info@testhotel.com',
  images: ['image1.jpg', 'image2.jpg'],
  is_party_friendly: true
};

describe('getHotelById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return hotel by id', async () => {
    // Create a test hotel first
    const insertResult = await db.insert(hotelsTable)
      .values({
        ...testHotelInput,
        price_per_night: testHotelInput.price_per_night.toString()
      })
      .returning()
      .execute();

    const hotelId = insertResult[0].id;

    // Fetch the hotel by ID
    const result = await getHotelById(hotelId);

    expect(result).toBeDefined();
    expect(result!.id).toEqual(hotelId);
    expect(result!.name).toEqual('Test Hotel');
    expect(result!.description).toEqual('A test hotel for testing');
    expect(result!.address).toEqual('123 Test Street');
    expect(result!.district).toEqual('Test District');
    expect(result!.latitude).toEqual(40.7128);
    expect(result!.longitude).toEqual(-74.0060);
    expect(result!.star_rating).toEqual(4);
    expect(result!.price_per_night).toEqual(199.99);
    expect(typeof result!.price_per_night).toBe('number');
    expect(result!.amenities).toEqual(['pool', 'spa', 'wifi']);
    expect(result!.room_types).toEqual(['single', 'double', 'suite']);
    expect(result!.phone).toEqual('+1234567890');
    expect(result!.website).toEqual('https://testhotel.com');
    expect(result!.email).toEqual('info@testhotel.com');
    expect(result!.images).toEqual(['image1.jpg', 'image2.jpg']);
    expect(result!.is_party_friendly).toBe(true);
    expect(result!.is_active).toBe(true);
    expect(result!.rating).toEqual(0);
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent hotel', async () => {
    const result = await getHotelById(99999);
    expect(result).toBeNull();
  });

  it('should handle inactive hotels', async () => {
    // Create an inactive hotel
    const insertResult = await db.insert(hotelsTable)
      .values({
        ...testHotelInput,
        price_per_night: testHotelInput.price_per_night.toString(),
        is_active: false
      })
      .returning()
      .execute();

    const hotelId = insertResult[0].id;

    // Should still return the hotel (is_active is just a flag)
    const result = await getHotelById(hotelId);

    expect(result).toBeDefined();
    expect(result!.id).toEqual(hotelId);
    expect(result!.is_active).toBe(false);
  });
});
