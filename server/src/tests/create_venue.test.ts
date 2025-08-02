
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { venuesTable } from '../db/schema';
import { type CreateVenueInput } from '../schema';
import { createVenue } from '../handlers/create_venue';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateVenueInput = {
  name: 'Test Nightclub',
  description: 'A nightclub for testing',
  type: 'nightclub',
  address: '123 Test Street, Bangkok',
  district: 'Sukhumvit',
  latitude: 13.7563,
  longitude: 100.5018,
  phone: '+66 2 123 4567',
  website: 'https://testnightclub.com',
  instagram: '@testnightclub',
  price_range: 3,
  opening_hours: '22:00 - 04:00',
  cover_charge: 500.00,
  dress_code: 'Smart casual',
  features: ['outdoor_terrace', 'vip_section', 'live_dj'],
  images: ['image1.jpg', 'image2.jpg']
};

describe('createVenue', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a venue with all fields', async () => {
    const result = await createVenue(testInput);

    // Basic field validation
    expect(result.name).toEqual('Test Nightclub');
    expect(result.description).toEqual('A nightclub for testing');
    expect(result.type).toEqual('nightclub');
    expect(result.address).toEqual('123 Test Street, Bangkok');
    expect(result.district).toEqual('Sukhumvit');
    expect(result.latitude).toEqual(13.7563);
    expect(result.longitude).toEqual(100.5018);
    expect(result.phone).toEqual('+66 2 123 4567');
    expect(result.website).toEqual('https://testnightclub.com');
    expect(result.instagram).toEqual('@testnightclub');
    expect(result.price_range).toEqual(3);
    expect(result.opening_hours).toEqual('22:00 - 04:00');
    expect(result.cover_charge).toEqual(500.00);
    expect(typeof result.cover_charge).toEqual('number'); // Verify numeric conversion
    expect(result.dress_code).toEqual('Smart casual');
    expect(result.features).toEqual(['outdoor_terrace', 'vip_section', 'live_dj']);
    expect(result.images).toEqual(['image1.jpg', 'image2.jpg']);
    expect(result.rating).toEqual(0); // Default value
    expect(result.is_active).toEqual(true); // Default value
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save venue to database', async () => {
    const result = await createVenue(testInput);

    // Query using proper drizzle syntax
    const venues = await db.select()
      .from(venuesTable)
      .where(eq(venuesTable.id, result.id))
      .execute();

    expect(venues).toHaveLength(1);
    expect(venues[0].name).toEqual('Test Nightclub');
    expect(venues[0].type).toEqual('nightclub');
    expect(venues[0].district).toEqual('Sukhumvit');
    expect(venues[0].price_range).toEqual(3);
    expect(parseFloat(venues[0].cover_charge!)).toEqual(500.00);
    expect(venues[0].features).toEqual(['outdoor_terrace', 'vip_section', 'live_dj']);
    expect(venues[0].images).toEqual(['image1.jpg', 'image2.jpg']);
    expect(venues[0].is_active).toEqual(true);
    expect(venues[0].created_at).toBeInstanceOf(Date);
  });

  it('should create venue with nullable fields as null', async () => {
    const minimalInput: CreateVenueInput = {
      name: 'Minimal Bar',
      description: null,
      type: 'bar',
      address: '456 Simple Street',
      district: 'Silom',
      latitude: 13.7250,
      longitude: 100.5330,
      phone: null,
      website: null,
      instagram: null,
      price_range: 2,
      opening_hours: null,
      cover_charge: null,
      dress_code: null,
      features: [],
      images: []
    };

    const result = await createVenue(minimalInput);

    expect(result.name).toEqual('Minimal Bar');
    expect(result.description).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.website).toBeNull();
    expect(result.instagram).toBeNull();
    expect(result.opening_hours).toBeNull();
    expect(result.cover_charge).toBeNull();
    expect(result.dress_code).toBeNull();
    expect(result.features).toEqual([]);
    expect(result.images).toEqual([]);
  });

  it('should create venue with different venue types', async () => {
    const restaurantInput: CreateVenueInput = {
      ...testInput,
      name: 'Test Restaurant',
      type: 'restaurant',
      cover_charge: null // Restaurants typically don't have cover charge
    };

    const result = await createVenue(restaurantInput);

    expect(result.name).toEqual('Test Restaurant');
    expect(result.type).toEqual('restaurant');
    expect(result.cover_charge).toBeNull();
  });

  it('should handle numeric cover_charge conversion correctly', async () => {
    const venueWithCharge: CreateVenueInput = {
      ...testInput,
      cover_charge: 1250.50
    };

    const result = await createVenue(venueWithCharge);

    expect(result.cover_charge).toEqual(1250.50);
    expect(typeof result.cover_charge).toEqual('number');

    // Verify in database
    const venues = await db.select()
      .from(venuesTable)
      .where(eq(venuesTable.id, result.id))
      .execute();

    expect(parseFloat(venues[0].cover_charge!)).toEqual(1250.50);
  });
});
