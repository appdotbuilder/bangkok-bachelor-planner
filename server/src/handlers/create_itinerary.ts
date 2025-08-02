
import { db } from '../db';
import { itinerariesTable } from '../db/schema';
import { type CreateItineraryInput, type Itinerary } from '../schema';

export const createItinerary = async (input: CreateItineraryInput): Promise<Itinerary> => {
  try {
    // Insert itinerary record
    const result = await db.insert(itinerariesTable)
      .values({
        user_id: input.user_id,
        name: input.name,
        description: input.description,
        start_date: input.start_date,
        end_date: input.end_date,
        group_size: input.group_size,
        budget: input.budget ? input.budget.toString() : null, // Convert number to string for numeric column
        preferences: input.preferences,
        activities: input.activities,
        venues: input.venues,
        hotels: input.hotels,
        is_public: input.is_public
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers and cast types correctly
    const itinerary = result[0];
    return {
      ...itinerary,
      budget: itinerary.budget ? parseFloat(itinerary.budget) : null, // Convert string back to number
      preferences: itinerary.preferences as Record<string, any>, // Cast to correct type
      activities: itinerary.activities as number[], // Cast to correct type
      venues: itinerary.venues as number[], // Cast to correct type
      hotels: itinerary.hotels as number[] // Cast to correct type
    };
  } catch (error) {
    console.error('Itinerary creation failed:', error);
    throw error;
  }
};
