
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { venuesTable } from '../db/schema';
import { type VenueFilter } from '../schema';
import { getVenues } from '../handlers/get_venues';

describe('getVenues', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no venues exist', async () => {
    const result = await getVenues();
    expect(result).toEqual([]);
  });

  it('should return all active venues', async () => {
    // Create test venues
    await db.insert(venuesTable).values([
      {
        name: 'Test Nightclub',
        type: 'nightclub',
        address: '123 Party St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 3,
        rating: 4.2,
        features: ['dj', 'bar'],
        images: ['image1.jpg'],
        is_active: true
      },
      {
        name: 'Test Bar',
        type: 'bar',
        address: '456 Drink Ave',
        district: 'Marina',
        latitude: 1.2806,
        longitude: 103.8636,
        price_range: 2,
        rating: 4.0,
        features: ['craft_beer'],
        images: ['image2.jpg'],
        is_active: true
      },
      {
        name: 'Inactive Venue',
        type: 'restaurant',
        address: '789 Closed St',
        district: 'Orchard',
        latitude: 1.3048,
        longitude: 103.8318,
        price_range: 4,
        rating: 3.5,
        features: ['fine_dining'],
        images: ['image3.jpg'],
        is_active: false
      }
    ]).execute();

    const result = await getVenues();

    expect(result).toHaveLength(2);
    expect(result[0].name).toEqual('Test Nightclub');
    expect(result[0].type).toEqual('nightclub');
    expect(result[0].is_active).toBe(true);
    expect(result[0].features).toEqual(['dj', 'bar']);
    expect(result[0].images).toEqual(['image1.jpg']);
    expect(result[1].name).toEqual('Test Bar');
    expect(result[1].type).toEqual('bar');
    expect(result[1].is_active).toBe(true);
    expect(result[1].features).toEqual(['craft_beer']);
    expect(result[1].images).toEqual(['image2.jpg']);
  });

  it('should filter venues by type', async () => {
    // Create test venues of different types
    await db.insert(venuesTable).values([
      {
        name: 'Club One',
        type: 'nightclub',
        address: '123 Party St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 3,
        rating: 4.2,
        features: ['dj'],
        images: ['image1.jpg'],
        is_active: true
      },
      {
        name: 'Bar Two',
        type: 'bar',
        address: '456 Drink Ave',
        district: 'Marina',
        latitude: 1.2806,
        longitude: 103.8636,
        price_range: 2,
        rating: 4.0,
        features: ['craft_beer'],
        images: ['image2.jpg'],
        is_active: true
      }
    ]).execute();

    const filter: VenueFilter = { type: 'nightclub' };
    const result = await getVenues(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Club One');
    expect(result[0].type).toEqual('nightclub');
  });

  it('should filter venues by district', async () => {
    // Create test venues in different districts
    await db.insert(venuesTable).values([
      {
        name: 'Central Venue',
        type: 'bar',
        address: '123 Central St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 2,
        rating: 4.0,
        features: ['rooftop'],
        images: ['image1.jpg'],
        is_active: true
      },
      {
        name: 'Marina Venue',
        type: 'bar',
        address: '456 Marina Ave',
        district: 'Marina',
        latitude: 1.2806,
        longitude: 103.8636,
        price_range: 3,
        rating: 4.5,
        features: ['waterfront'],
        images: ['image2.jpg'],
        is_active: true
      }
    ]).execute();

    const filter: VenueFilter = { district: 'Marina' };
    const result = await getVenues(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Marina Venue');
    expect(result[0].district).toEqual('Marina');
  });

  it('should filter venues by price range', async () => {
    // Create test venues with different price ranges
    await db.insert(venuesTable).values([
      {
        name: 'Budget Bar',
        type: 'bar',
        address: '123 Cheap St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 1,
        rating: 3.5,
        features: ['happy_hour'],
        images: ['image1.jpg'],
        is_active: true
      },
      {
        name: 'Luxury Club',
        type: 'nightclub',
        address: '456 Expensive Ave',
        district: 'Marina',
        latitude: 1.2806,
        longitude: 103.8636,
        price_range: 4,
        rating: 4.8,
        features: ['vip_tables'],
        images: ['image2.jpg'],
        is_active: true
      }
    ]).execute();

    const filter: VenueFilter = { price_range: 4 };
    const result = await getVenues(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Luxury Club');
    expect(result[0].price_range).toEqual(4);
  });

  it('should filter venues by minimum rating', async () => {
    // Create test venues with different ratings
    await db.insert(venuesTable).values([
      {
        name: 'Average Venue',
        type: 'bar',
        address: '123 OK St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 2,
        rating: 3.2,
        features: ['basic'],
        images: ['image1.jpg'],
        is_active: true
      },
      {
        name: 'Top Rated Venue',
        type: 'nightclub',
        address: '456 Great Ave',
        district: 'Marina',
        latitude: 1.2806,
        longitude: 103.8636,
        price_range: 3,
        rating: 4.7,
        features: ['excellent_service'],
        images: ['image2.jpg'],
        is_active: true
      }
    ]).execute();

    const filter: VenueFilter = { min_rating: 4.0 };
    const result = await getVenues(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Top Rated Venue');
    expect(result[0].rating).toBeGreaterThanOrEqual(4.0);
  });

  it('should apply multiple filters correctly', async () => {
    // Create test venues
    await db.insert(venuesTable).values([
      {
        name: 'Perfect Match',
        type: 'nightclub',
        address: '123 Party St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 3,
        rating: 4.5,
        features: ['dj', 'bar'],
        images: ['image1.jpg'],
        is_active: true
      },
      {
        name: 'Wrong Type',
        type: 'bar',
        address: '456 Central Ave',
        district: 'Central',
        latitude: 1.2800,
        longitude: 103.8500,
        price_range: 3,
        rating: 4.8,
        features: ['craft_beer'],
        images: ['image2.jpg'],
        is_active: true
      },
      {
        name: 'Wrong District',
        type: 'nightclub',
        address: '789 Marina St',
        district: 'Marina',
        latitude: 1.2806,
        longitude: 103.8636,
        price_range: 3,
        rating: 4.6,
        features: ['dj'],
        images: ['image3.jpg'],
        is_active: true
      }
    ]).execute();

    const filter: VenueFilter = {
      type: 'nightclub',
      district: 'Central',
      price_range: 3,
      min_rating: 4.0
    };
    const result = await getVenues(filter);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Perfect Match');
    expect(result[0].type).toEqual('nightclub');
    expect(result[0].district).toEqual('Central');
    expect(result[0].price_range).toEqual(3);
    expect(result[0].rating).toBeGreaterThanOrEqual(4.0);
  });

  it('should handle cover charge numeric conversion', async () => {
    // Create venue with cover charge
    await db.insert(venuesTable).values([
      {
        name: 'Club with Cover',
        type: 'nightclub',
        address: '123 Party St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 3,
        rating: 4.2,
        cover_charge: '25.50',
        features: ['dj'],
        images: ['image1.jpg'],
        is_active: true
      }
    ]).execute();

    const result = await getVenues();

    expect(result).toHaveLength(1);
    expect(result[0].cover_charge).toEqual(25.50);
    expect(typeof result[0].cover_charge).toBe('number');
  });

  it('should handle null cover charge', async () => {
    // Create venue without cover charge
    await db.insert(venuesTable).values([
      {
        name: 'Free Entry Bar',
        type: 'bar',
        address: '123 Free St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 2,
        rating: 4.0,
        cover_charge: null,
        features: ['happy_hour'],
        images: ['image1.jpg'],
        is_active: true
      }
    ]).execute();

    const result = await getVenues();

    expect(result).toHaveLength(1);
    expect(result[0].cover_charge).toBeNull();
  });

  it('should handle JSON arrays correctly', async () => {
    // Create venue with various features and images
    await db.insert(venuesTable).values([
      {
        name: 'Feature Rich Venue',
        type: 'nightclub',
        address: '123 Feature St',
        district: 'Central',
        latitude: 1.2966,
        longitude: 103.8518,
        price_range: 3,
        rating: 4.5,
        features: ['dj', 'vip_tables', 'outdoor_terrace'],
        images: ['main.jpg', 'interior.jpg', 'bar.jpg'],
        is_active: true
      }
    ]).execute();

    const result = await getVenues();

    expect(result).toHaveLength(1);
    expect(result[0].features).toEqual(['dj', 'vip_tables', 'outdoor_terrace']);
    expect(Array.isArray(result[0].features)).toBe(true);
    expect(result[0].images).toEqual(['main.jpg', 'interior.jpg', 'bar.jpg']);
    expect(Array.isArray(result[0].images)).toBe(true);
  });
});
