
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { activitiesTable } from '../db/schema';
import { type CreateActivityInput, type ActivityFilter } from '../schema';
import { getActivities } from '../handlers/get_activities';

// Test activity data
const testActivity1: CreateActivityInput = {
  name: 'Bangkok Pub Crawl',
  description: 'Epic night out in Khao San Road',
  category: 'nightlife',
  type: 'night',
  duration: 'single',
  price: 50.00,
  max_participants: 20,
  location: 'Khao San Road',
  latitude: 13.7563,
  longitude: 100.5018,
  provider_name: 'Bangkok Night Tours',
  provider_contact: 'contact@bangkoknighttours.com',
  duration_hours: 4.5,
  includes: ['Welcome drinks', 'Entry to 4 venues', 'Local guide'],
  requirements: ['Must be 18+', 'Valid ID required'],
  images: ['pub-crawl-1.jpg', 'pub-crawl-2.jpg']
};

const testActivity2: CreateActivityInput = {
  name: 'Muay Thai Experience',
  description: 'Learn traditional Thai boxing',
  category: 'cultural',
  type: 'day',
  duration: 'single',
  price: 75.00,
  max_participants: 12,
  location: 'Lumpinee Stadium',
  latitude: 13.7307,
  longitude: 100.5418,
  provider_name: 'Thai Boxing Academy',
  provider_contact: null,
  duration_hours: 2.0,
  includes: ['Equipment provided', 'Professional instructor'],
  requirements: ['Basic fitness level'],
  images: ['muay-thai-1.jpg']
};

const testActivity3: CreateActivityInput = {
  name: 'Expensive Adventure',
  description: 'Premium experience for high budget',
  category: 'adventure',
  type: 'day',
  duration: 'multi',
  price: 200.00,
  max_participants: 8,
  location: 'Chiang Mai',
  latitude: 18.7883,
  longitude: 98.9853,
  provider_name: 'Premium Adventures',
  provider_contact: 'info@premiumadventures.com',
  duration_hours: 8.0,
  includes: ['Luxury transport', 'Gourmet lunch'],
  requirements: ['Advanced booking required'],
  images: ['adventure-1.jpg', 'adventure-2.jpg']
};

describe('getActivities', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return all active activities when no filter provided', async () => {
    // Create test activities
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity2,
        price: testActivity2.price.toString(),
        includes: JSON.stringify(testActivity2.includes),
        requirements: JSON.stringify(testActivity2.requirements),
        images: JSON.stringify(testActivity2.images)
      }
    ]).execute();

    const results = await getActivities();

    expect(results).toHaveLength(2);
    expect(results[0].name).toEqual('Bangkok Pub Crawl');
    expect(results[0].price).toEqual(50.00);
    expect(typeof results[0].price).toBe('number');
    expect(results[0].includes).toEqual(['Welcome drinks', 'Entry to 4 venues', 'Local guide']);
    expect(results[1].name).toEqual('Muay Thai Experience');
    expect(results[1].price).toEqual(75.00);
  });

  it('should filter activities by category', async () => {
    // Create test activities
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity2,
        price: testActivity2.price.toString(),
        includes: JSON.stringify(testActivity2.includes),
        requirements: JSON.stringify(testActivity2.requirements),
        images: JSON.stringify(testActivity2.images)
      }
    ]).execute();

    const filter: ActivityFilter = { category: 'nightlife' };
    const results = await getActivities(filter);

    expect(results).toHaveLength(1);
    expect(results[0].name).toEqual('Bangkok Pub Crawl');
    expect(results[0].category).toEqual('nightlife');
  });

  it('should filter activities by type', async () => {
    // Create test activities
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity2,
        price: testActivity2.price.toString(),
        includes: JSON.stringify(testActivity2.includes),
        requirements: JSON.stringify(testActivity2.requirements),
        images: JSON.stringify(testActivity2.images)
      }
    ]).execute();

    const filter: ActivityFilter = { type: 'day' };
    const results = await getActivities(filter);

    expect(results).toHaveLength(1);
    expect(results[0].name).toEqual('Muay Thai Experience');
    expect(results[0].type).toEqual('day');
  });

  it('should filter activities by max price', async () => {
    // Create test activities
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity3,
        price: testActivity3.price.toString(),
        includes: JSON.stringify(testActivity3.includes),
        requirements: JSON.stringify(testActivity3.requirements),
        images: JSON.stringify(testActivity3.images)
      }
    ]).execute();

    const filter: ActivityFilter = { max_price: 100 };
    const results = await getActivities(filter);

    expect(results).toHaveLength(1);
    expect(results[0].name).toEqual('Bangkok Pub Crawl');
    expect(results[0].price).toBeLessThanOrEqual(100);
  });

  it('should filter activities by minimum rating', async () => {
    // Create activities with different ratings
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        rating: 4.5,
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity2,
        price: testActivity2.price.toString(),
        rating: 3.0,
        includes: JSON.stringify(testActivity2.includes),
        requirements: JSON.stringify(testActivity2.requirements),
        images: JSON.stringify(testActivity2.images)
      }
    ]).execute();

    const filter: ActivityFilter = { min_rating: 4.0 };
    const results = await getActivities(filter);

    expect(results).toHaveLength(1);
    expect(results[0].name).toEqual('Bangkok Pub Crawl');
    expect(results[0].rating).toBeGreaterThanOrEqual(4.0);
  });

  it('should apply multiple filters together', async () => {
    // Create test activities
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity2,
        price: testActivity2.price.toString(),
        includes: JSON.stringify(testActivity2.includes),
        requirements: JSON.stringify(testActivity2.requirements),
        images: JSON.stringify(testActivity2.images)
      },
      {
        ...testActivity3,
        price: testActivity3.price.toString(),
        includes: JSON.stringify(testActivity3.includes),
        requirements: JSON.stringify(testActivity3.requirements),
        images: JSON.stringify(testActivity3.images)
      }
    ]).execute();

    const filter: ActivityFilter = {
      type: 'day',
      max_price: 100
    };
    const results = await getActivities(filter);

    expect(results).toHaveLength(1);
    expect(results[0].name).toEqual('Muay Thai Experience');
    expect(results[0].type).toEqual('day');
    expect(results[0].price).toBeLessThanOrEqual(100);
  });

  it('should only return active activities', async () => {
    // Create one active and one inactive activity
    await db.insert(activitiesTable).values([
      {
        ...testActivity1,
        price: testActivity1.price.toString(),
        is_active: true,
        includes: JSON.stringify(testActivity1.includes),
        requirements: JSON.stringify(testActivity1.requirements),
        images: JSON.stringify(testActivity1.images)
      },
      {
        ...testActivity2,
        price: testActivity2.price.toString(),
        is_active: false,
        includes: JSON.stringify(testActivity2.includes),
        requirements: JSON.stringify(testActivity2.requirements),
        images: JSON.stringify(testActivity2.images)
      }
    ]).execute();

    const results = await getActivities();

    expect(results).toHaveLength(1);
    expect(results[0].name).toEqual('Bangkok Pub Crawl');
    expect(results[0].is_active).toBe(true);
  });

  it('should return empty array when no activities match filter', async () => {
    // Create test activity
    await db.insert(activitiesTable).values({
      ...testActivity1,
      price: testActivity1.price.toString(),
      includes: JSON.stringify(testActivity1.includes),
      requirements: JSON.stringify(testActivity1.requirements),
      images: JSON.stringify(testActivity1.images)
    }).execute();

    const filter: ActivityFilter = { category: 'transport' };
    const results = await getActivities(filter);

    expect(results).toHaveLength(0);
  });
});
