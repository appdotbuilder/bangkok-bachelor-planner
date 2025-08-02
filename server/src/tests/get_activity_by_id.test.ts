
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { activitiesTable } from '../db/schema';
import { type CreateActivityInput } from '../schema';
import { getActivityById } from '../handlers/get_activity_by_id';

const testActivityInput: CreateActivityInput = {
  name: 'Beach Party Tour',
  description: 'Experience the best beach parties in Mykonos',
  category: 'nightlife',
  type: 'night',
  duration: 'single',
  price: 75.50,
  max_participants: 20,
  location: 'Paradise Beach',
  latitude: 37.4155,
  longitude: 25.3341,
  provider_name: 'Party Tours Mykonos',
  provider_contact: '+30 123 456 789',
  duration_hours: 6.5,
  includes: ['Transportation', 'Welcome drink', 'Beach access'],
  requirements: ['ID required', 'Age 18+'],
  images: ['beach1.jpg', 'party2.jpg']
};

describe('getActivityById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return activity when found', async () => {
    // Create test activity
    const insertResult = await db.insert(activitiesTable)
      .values({
        ...testActivityInput,
        price: testActivityInput.price.toString()
      })
      .returning()
      .execute();

    const createdActivity = insertResult[0];
    
    // Get activity by ID
    const result = await getActivityById(createdActivity.id);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdActivity.id);
    expect(result!.name).toEqual('Beach Party Tour');
    expect(result!.description).toEqual(testActivityInput.description);
    expect(result!.category).toEqual('nightlife');
    expect(result!.type).toEqual('night');
    expect(result!.duration).toEqual('single');
    expect(result!.price).toEqual(75.50);
    expect(typeof result!.price).toBe('number');
    expect(result!.max_participants).toEqual(20);
    expect(result!.location).toEqual('Paradise Beach');
    expect(result!.latitude).toEqual(37.4155);
    expect(result!.longitude).toEqual(25.3341);
    expect(result!.provider_name).toEqual('Party Tours Mykonos');
    expect(result!.provider_contact).toEqual('+30 123 456 789');
    expect(result!.rating).toEqual(0);
    expect(result!.duration_hours).toEqual(6.5);
    expect(result!.includes).toEqual(['Transportation', 'Welcome drink', 'Beach access']);
    expect(result!.requirements).toEqual(['ID required', 'Age 18+']);
    expect(result!.images).toEqual(['beach1.jpg', 'party2.jpg']);
    expect(result!.is_active).toBe(true);
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null when activity not found', async () => {
    const result = await getActivityById(999);
    expect(result).toBeNull();
  });

  it('should handle activity with minimal data', async () => {
    // Create activity with minimal required fields
    const minimalInput: CreateActivityInput = {
      name: 'Simple Activity',
      description: 'Basic description',
      category: 'cultural',
      type: 'day',
      duration: 'single',
      price: 25.00,
      max_participants: 10,
      location: 'Town Center',
      latitude: null,
      longitude: null,
      provider_name: 'Local Guide',
      provider_contact: null,
      duration_hours: 2.0,
      includes: [],
      requirements: [],
      images: []
    };

    const insertResult = await db.insert(activitiesTable)
      .values({
        ...minimalInput,
        price: minimalInput.price.toString()
      })
      .returning()
      .execute();

    const createdActivity = insertResult[0];
    const result = await getActivityById(createdActivity.id);

    expect(result).not.toBeNull();
    expect(result!.name).toEqual('Simple Activity');
    expect(result!.latitude).toBeNull();
    expect(result!.longitude).toBeNull();
    expect(result!.provider_contact).toBeNull();
    expect(result!.includes).toEqual([]);
    expect(result!.requirements).toEqual([]);
    expect(result!.images).toEqual([]);
    expect(result!.price).toEqual(25.00);
    expect(typeof result!.price).toBe('number');
  });
});
