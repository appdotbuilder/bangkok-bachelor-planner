
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { hotelsTable, usersTable } from '../db/schema';
import { type CreateHotelInput, type HotelFilter } from '../schema';
import { getHotels } from '../handlers/get_hotels';

// Test hotel data
const testHotel1: CreateHotelInput = {
  name: 'Party Palace Hotel',
  description: 'A vibrant hotel in the heart of the city',
  address: '123 Main Street',
  district: 'Central',
  latitude: 1.2966,
  longitude: 103.8554,
  star_rating: 4,
  price_per_night: 150.00,
  amenities: ['pool', 'bar', 'wifi'],
  room_types: ['standard', 'deluxe'],
  phone: '+65 1234 5678',
  website: 'https://partypalace.com',
  email: 'info@partypalace.com',
  images: ['hotel1.jpg', 'hotel1-room.jpg'],
  is_party_friendly: true
};

const testHotel2: CreateHotelInput = {
  name: 'Quiet Garden Resort',
  description: 'A peaceful retreat',
  address: '456 Garden Road',
  district: 'East',
  latitude: 1.3521,
  longitude: 103.8198,
  star_rating: 5,
  price_per_night: 300.00,
  amenities: ['spa', 'gym', 'restaurant'],
  room_types: ['suite', 'presidential'],
  phone: '+65 9876 5432',
  website: 'https://quietgarden.com',
  email: 'reservations@quietgarden.com',
  images: ['hotel2.jpg'],
  is_party_friendly: false
};

const testHotel3: CreateHotelInput = {
  name: 'Budget Inn',
  description: 'Affordable accommodation',
  address: '789 Budget Street',
  district: 'Central',
  latitude: 1.2800,
  longitude: 103.8500,
  star_rating: 2,
  price_per_night: 50.00,
  amenities: ['wifi'],
  room_types: ['standard'],
  phone: null,
  website: null,
  email: null,
  images: [],
  is_party_friendly: false
};

describe('getHotels', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should get all active hotels', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      }
    ]).execute();

    const result = await getHotels();

    expect(result).toHaveLength(2);
    expect(result[0].name).toEqual('Party Palace Hotel');
    expect(result[0].price_per_night).toEqual(150.00);
    expect(typeof result[0].price_per_night).toEqual('number');
    expect(result[0].amenities).toEqual(['pool', 'bar', 'wifi']);
    expect(result[0].is_party_friendly).toEqual(true);
    expect(result[0].created_at).toBeInstanceOf(Date);
  });

  it('should filter hotels by district', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      }
    ]).execute();

    const filter: HotelFilter = { district: 'Central' };
    const result = await getHotels(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Party Palace Hotel');
    expect(result[0].district).toEqual('Central');
  });

  it('should filter hotels by star rating', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      }
    ]).execute();

    const filter: HotelFilter = { star_rating: 5 };
    const result = await getHotels(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Quiet Garden Resort');
    expect(result[0].star_rating).toEqual(5);
  });

  it('should filter hotels by max price', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      },
      {
        ...testHotel3,
        price_per_night: testHotel3.price_per_night.toString(),
        amenities: JSON.stringify(testHotel3.amenities),
        room_types: JSON.stringify(testHotel3.room_types),
        images: JSON.stringify(testHotel3.images)
      }
    ]).execute();

    const filter: HotelFilter = { max_price: 200 };
    const result = await getHotels(filter);

    expect(result).toHaveLength(2);
    expect(result.every(hotel => hotel.price_per_night <= 200)).toBe(true);
    expect(result.find(hotel => hotel.name === 'Quiet Garden Resort')).toBeUndefined();
  });

  it('should filter hotels by party friendly status', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      }
    ]).execute();

    const filter: HotelFilter = { is_party_friendly: true };
    const result = await getHotels(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Party Palace Hotel');
    expect(result[0].is_party_friendly).toEqual(true);
  });

  it('should filter hotels by amenities', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      }
    ]).execute();

    const filter: HotelFilter = { amenities: ['pool'] };
    const result = await getHotels(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Party Palace Hotel');
    expect(result[0].amenities).toContain('pool');
  });

  it('should filter hotels with multiple amenities (matches any)', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      }
    ]).execute();

    // This should return hotels that have ANY of the specified amenities
    const filter: HotelFilter = { amenities: ['pool', 'spa'] };
    const result = await getHotels(filter);

    expect(result).toHaveLength(2); // Both hotels should match (one has pool, other has spa)
    const hotelNames = result.map(h => h.name);
    expect(hotelNames).toContain('Party Palace Hotel');
    expect(hotelNames).toContain('Quiet Garden Resort');
  });

  it('should handle multiple filters including amenities', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      },
      {
        ...testHotel3,
        price_per_night: testHotel3.price_per_night.toString(),
        amenities: JSON.stringify(testHotel3.amenities),
        room_types: JSON.stringify(testHotel3.room_types),
        images: JSON.stringify(testHotel3.images)
      }
    ]).execute();

    const filter: HotelFilter = { 
      district: 'Central',
      amenities: ['wifi']
    };
    const result = await getHotels(filter);

    expect(result).toHaveLength(2); // Party Palace and Budget Inn both in Central and have wifi
    const hotelNames = result.map(h => h.name);
    expect(hotelNames).toContain('Party Palace Hotel');
    expect(hotelNames).toContain('Budget Inn');
  });

  it('should handle multiple filters', async () => {
    // Create test hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images)
      },
      {
        ...testHotel3,
        price_per_night: testHotel3.price_per_night.toString(),
        amenities: JSON.stringify(testHotel3.amenities),
        room_types: JSON.stringify(testHotel3.room_types),
        images: JSON.stringify(testHotel3.images)
      }
    ]).execute();

    const filter: HotelFilter = { 
      district: 'Central',
      max_price: 200,
      is_party_friendly: false
    };
    const result = await getHotels(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Budget Inn');
    expect(result[0].district).toEqual('Central');
    expect(result[0].price_per_night).toBeLessThanOrEqual(200);
    expect(result[0].is_party_friendly).toEqual(false);
  });

  it('should exclude inactive hotels', async () => {
    // Create active and inactive hotels
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images),
        is_active: true
      },
      {
        ...testHotel2,
        price_per_night: testHotel2.price_per_night.toString(),
        amenities: JSON.stringify(testHotel2.amenities),
        room_types: JSON.stringify(testHotel2.room_types),
        images: JSON.stringify(testHotel2.images),
        is_active: false
      }
    ]).execute();

    const result = await getHotels();

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Party Palace Hotel');
    expect(result[0].is_active).toEqual(true);
  });

  it('should return empty array when no hotels match filters', async () => {
    // Create test hotel
    await db.insert(hotelsTable).values([
      {
        ...testHotel1,
        price_per_night: testHotel1.price_per_night.toString(),
        amenities: JSON.stringify(testHotel1.amenities),
        room_types: JSON.stringify(testHotel1.room_types),
        images: JSON.stringify(testHotel1.images)
      }
    ]).execute();

    const filter: HotelFilter = { district: 'NonexistentDistrict' };
    const result = await getHotels(filter);

    expect(result).toHaveLength(0);
  });
});
