
import { db } from '../db';
import { venuesTable } from '../db/schema';
import { type Venue } from '../schema';
import { eq } from 'drizzle-orm';

export const getVenueById = async (id: number): Promise<Venue | null> => {
  try {
    const results = await db.select()
      .from(venuesTable)
      .where(eq(venuesTable.id, id))
      .execute();

    if (results.length === 0) {
      return null;
    }

    const venue = results[0];
    
    // Convert numeric fields and cast JSON fields to proper types
    return {
      ...venue,
      cover_charge: venue.cover_charge ? parseFloat(venue.cover_charge) : null,
      features: venue.features as string[],
      images: venue.images as string[]
    };
  } catch (error) {
    console.error('Get venue by ID failed:', error);
    throw error;
  }
};
