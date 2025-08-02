
import { db } from '../db';
import { itinerariesTable } from '../db/schema';
import { type Itinerary } from '../schema';
import { eq } from 'drizzle-orm';

export const getItineraries = async (userId?: number): Promise<Itinerary[]> => {
  try {
    let baseQuery = db.select().from(itinerariesTable);
    
    const finalQuery = userId !== undefined 
      ? baseQuery.where(eq(itinerariesTable.user_id, userId))
      : baseQuery;
    
    const results = await finalQuery.execute();
    
    return results.map((itinerary): Itinerary => ({
      ...itinerary,
      budget: itinerary.budget ? parseFloat(itinerary.budget) : null,
      preferences: itinerary.preferences as Record<string, any>,
      activities: itinerary.activities as number[],
      venues: itinerary.venues as number[],
      hotels: itinerary.hotels as number[]
    }));
  } catch (error) {
    console.error('Failed to fetch itineraries:', error);
    throw error;
  }
};
