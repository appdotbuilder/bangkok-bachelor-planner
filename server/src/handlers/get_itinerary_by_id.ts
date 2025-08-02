
import { db } from '../db';
import { itinerariesTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type Itinerary } from '../schema';

export const getItineraryById = async (id: number): Promise<Itinerary | null> => {
  try {
    const results = await db.select()
      .from(itinerariesTable)
      .where(eq(itinerariesTable.id, id))
      .execute();

    if (results.length === 0) {
      return null;
    }

    const itinerary = results[0];
    
    // Convert numeric fields and cast JSON fields to proper types
    return {
      ...itinerary,
      budget: itinerary.budget ? parseFloat(itinerary.budget) : null,
      preferences: itinerary.preferences as Record<string, any>,
      activities: itinerary.activities as number[],
      venues: itinerary.venues as number[],
      hotels: itinerary.hotels as number[]
    };
  } catch (error) {
    console.error('Get itinerary by ID failed:', error);
    throw error;
  }
};
