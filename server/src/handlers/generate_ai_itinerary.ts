
import { db } from '../db';
import { venuesTable, activitiesTable, hotelsTable, itinerariesTable } from '../db/schema';
import { type GenerateItineraryInput, type Itinerary } from '../schema';
import { eq, and, lte, gte, inArray, SQL } from 'drizzle-orm';

export const generateAiItinerary = async (input: GenerateItineraryInput): Promise<Itinerary> => {
  try {
    // Calculate end date
    const endDate = new Date(input.start_date);
    endDate.setDate(endDate.getDate() + input.duration_days - 1);

    // Step 1: Find suitable hotels based on preferences
    const hotelConditions: SQL<unknown>[] = [eq(hotelsTable.is_active, true)];

    if (input.budget) {
      // More generous budget allocation: 60% for accommodation per night total for group
      const maxHotelPrice = (input.budget * 0.6) / input.duration_days;
      hotelConditions.push(lte(hotelsTable.price_per_night, maxHotelPrice.toString()));
    }

    if (input.preferences.districts.length > 0) {
      hotelConditions.push(inArray(hotelsTable.district, input.preferences.districts));
    }

    // Party-friendly preference based on nightlife intensity
    if (input.preferences.nightlife_intensity >= 4) {
      hotelConditions.push(eq(hotelsTable.is_party_friendly, true));
    }

    const availableHotels = await db.select()
      .from(hotelsTable)
      .where(hotelConditions.length === 1 ? hotelConditions[0] : and(...hotelConditions))
      .execute();
    
    // Select top-rated hotels (limit to 2 for variety)
    const selectedHotels = availableHotels
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 2)
      .map(hotel => hotel.id);

    // Step 2: Find activities based on preferences
    const activityConditions: SQL<unknown>[] = [eq(activitiesTable.is_active, true)];

    if (input.preferences.activity_types.length > 0) {
      activityConditions.push(inArray(activitiesTable.category, input.preferences.activity_types));
    }

    if (input.budget) {
      // More generous activity budget: 30% of total budget divided by duration and expected number of activities
      // Assume 2 activities per day on average
      const expectedActivities = input.duration_days * 2;
      const maxActivityPrice = (input.budget * 0.3) / expectedActivities;
      activityConditions.push(lte(activitiesTable.price, maxActivityPrice.toString()));
    }

    // Check group size constraints
    activityConditions.push(gte(activitiesTable.max_participants, input.group_size));

    const availableActivities = await db.select()
      .from(activitiesTable)
      .where(activityConditions.length === 1 ? activityConditions[0] : and(...activityConditions))
      .execute();

    // Select activities based on duration and variety (2-3 per day)
    const activitiesPerDay = Math.min(3, Math.max(2, Math.floor(availableActivities.length / input.duration_days)));
    const totalActivities = activitiesPerDay * input.duration_days;
    
    const selectedActivities = availableActivities
      .sort((a, b) => b.rating - a.rating)
      .slice(0, totalActivities)
      .map(activity => activity.id);

    // Step 3: Find venues based on preferences
    const venueConditions: SQL<unknown>[] = [eq(venuesTable.is_active, true)];

    if (input.preferences.venue_types.length > 0) {
      venueConditions.push(inArray(venuesTable.type, input.preferences.venue_types));
    }

    if (input.preferences.districts.length > 0) {
      venueConditions.push(inArray(venuesTable.district, input.preferences.districts));
    }

    // Price range based on nightlife intensity and budget
    if (input.budget) {
      const maxPriceRange = input.preferences.nightlife_intensity >= 4 ? 4 : 3;
      venueConditions.push(lte(venuesTable.price_range, maxPriceRange));
    }

    const availableVenues = await db.select()
      .from(venuesTable)
      .where(venueConditions.length === 1 ? venueConditions[0] : and(...venueConditions))
      .execute();

    // Select venues for nightlife (2-4 per night based on intensity)
    const venuesPerNight = Math.min(4, Math.max(2, input.preferences.nightlife_intensity));
    const totalVenues = venuesPerNight * input.duration_days;
    
    const selectedVenues = availableVenues
      .sort((a, b) => b.rating - a.rating)
      .slice(0, totalVenues)
      .map(venue => venue.id);

    // Step 4: Create the itinerary
    const itineraryName = `AI Generated ${input.duration_days}-Day Bangkok Bachelor Party`;
    const description = `Personalized ${input.duration_days}-day bachelor party itinerary for ${input.group_size} people. Nightlife intensity: ${input.preferences.nightlife_intensity}/5. Generated based on your preferences for ${input.preferences.activity_types.join(', ')} activities and ${input.preferences.venue_types.join(', ')} venues.`;

    const result = await db.insert(itinerariesTable)
      .values({
        user_id: input.user_id,
        name: itineraryName,
        description: description,
        start_date: input.start_date,
        end_date: endDate,
        group_size: input.group_size,
        budget: input.budget?.toString(),
        preferences: input.preferences,
        activities: selectedActivities,
        venues: selectedVenues,
        hotels: selectedHotels,
        is_public: false
      })
      .returning()
      .execute();

    const itinerary = result[0];
    return {
      id: itinerary.id,
      user_id: itinerary.user_id,
      name: itinerary.name,
      description: itinerary.description,
      start_date: itinerary.start_date,
      end_date: itinerary.end_date,
      group_size: itinerary.group_size,
      budget: itinerary.budget ? parseFloat(itinerary.budget) : null,
      preferences: itinerary.preferences as Record<string, any>,
      activities: itinerary.activities as number[],
      venues: itinerary.venues as number[],
      hotels: itinerary.hotels as number[],
      is_public: itinerary.is_public,
      created_at: itinerary.created_at,
      updated_at: itinerary.updated_at
    };
  } catch (error) {
    console.error('AI itinerary generation failed:', error);
    throw error;
  }
};
