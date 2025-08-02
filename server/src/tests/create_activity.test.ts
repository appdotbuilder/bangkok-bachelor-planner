
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { activitiesTable } from '../db/schema';
import { type CreateActivityInput } from '../schema';
import { createActivity } from '../handlers/create_activity';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateActivityInput = {
  name: 'Sunset Yacht Party',
  description: 'Premium yacht experience with DJ and open bar for bachelor parties',
  category: 'nightlife',
  type: 'night',
  duration: 'single',
  price: 299.99,
  max_participants: 20,
  location: 'Marina Bay',
  latitude: 1.2845,
  longitude: 103.8607,
  provider_name: 'Premium Yacht Rentals',
  provider_contact: '+65 9123 4567',
  duration_hours: 4.5,
  includes: ['DJ', 'Open bar', 'Catering', 'Photography'],
  requirements: ['Valid ID', 'No outside drinks', 'Smart casual dress'],
  images: ['yacht1.jpg', 'yacht2.jpg']
};

describe('createActivity', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create an activity', async () => {
    const result = await createActivity(testInput);

    // Basic field validation
    expect(result.name).toEqual('Sunset Yacht Party');
    expect(result.description).toEqual(testInput.description);
    expect(result.category).toEqual('nightlife');
    expect(result.type).toEqual('night');
    expect(result.duration).toEqual('single');
    expect(result.price).toEqual(299.99);
    expect(typeof result.price).toBe('number');
    expect(result.max_participants).toEqual(20);
    expect(result.location).toEqual('Marina Bay');
    expect(result.latitude).toEqual(1.2845);
    expect(result.longitude).toEqual(103.8607);
    expect(result.provider_name).toEqual('Premium Yacht Rentals');
    expect(result.provider_contact).toEqual('+65 9123 4567');
    expect(result.rating).toEqual(0); // Default value
    expect(result.duration_hours).toEqual(4.5);
    expect(result.includes).toEqual(['DJ', 'Open bar', 'Catering', 'Photography']);
    expect(result.requirements).toEqual(['Valid ID', 'No outside drinks', 'Smart casual dress']);
    expect(result.images).toEqual(['yacht1.jpg', 'yacht2.jpg']);
    expect(result.is_active).toBe(true); // Default value
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save activity to database', async () => {
    const result = await createActivity(testInput);

    // Query database to verify data was saved
    const activities = await db.select()
      .from(activitiesTable)
      .where(eq(activitiesTable.id, result.id))
      .execute();

    expect(activities).toHaveLength(1);
    const savedActivity = activities[0];
    expect(savedActivity.name).toEqual('Sunset Yacht Party');
    expect(savedActivity.description).toEqual(testInput.description);
    expect(savedActivity.category).toEqual('nightlife');
    expect(savedActivity.type).toEqual('night');
    expect(savedActivity.duration).toEqual('single');
    expect(parseFloat(savedActivity.price)).toEqual(299.99); // Numeric field stored as string
    expect(savedActivity.max_participants).toEqual(20);
    expect(savedActivity.provider_name).toEqual('Premium Yacht Rentals');
    expect(savedActivity.duration_hours).toEqual(4.5);
    expect(savedActivity.includes).toEqual(['DJ', 'Open bar', 'Catering', 'Photography']);
    expect(savedActivity.requirements).toEqual(['Valid ID', 'No outside drinks', 'Smart casual dress']);
    expect(savedActivity.is_active).toBe(true);
    expect(savedActivity.created_at).toBeInstanceOf(Date);
  });

  it('should handle nullable fields correctly', async () => {
    const inputWithNulls: CreateActivityInput = {
      ...testInput,
      latitude: null,
      longitude: null,
      provider_contact: null
    };

    const result = await createActivity(inputWithNulls);

    expect(result.latitude).toBeNull();
    expect(result.longitude).toBeNull();
    expect(result.provider_contact).toBeNull();
    expect(result.name).toEqual('Sunset Yacht Party');
    expect(result.provider_name).toEqual('Premium Yacht Rentals');
  });

  it('should handle different activity categories and types', async () => {
    const adventureInput: CreateActivityInput = {
      ...testInput,
      name: 'Bungee Jumping Experience',
      description: 'Extreme bungee jumping for thrill seekers',
      category: 'adventure',
      type: 'day',
      duration: 'multi',
      price: 150.00,
      duration_hours: 2.0,
      includes: ['Safety equipment', 'Professional guide', 'Certificate'],
      requirements: ['Medical clearance', 'Age 18+', 'Weight limit 120kg']
    };

    const result = await createActivity(adventureInput);

    expect(result.name).toEqual('Bungee Jumping Experience');
    expect(result.category).toEqual('adventure');
    expect(result.type).toEqual('day');
    expect(result.duration).toEqual('multi');
    expect(result.price).toEqual(150.00);
    expect(result.duration_hours).toEqual(2.0);
  });
});
