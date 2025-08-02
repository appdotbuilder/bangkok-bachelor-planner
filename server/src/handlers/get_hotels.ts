
import { db } from '../db';
import { hotelsTable } from '../db/schema';
import { type Hotel, type HotelFilter } from '../schema';
import { eq, lte, and, type SQL } from 'drizzle-orm';

export const getHotels = async (filter?: HotelFilter): Promise<Hotel[]> => {
  try {
    let query = db.select().from(hotelsTable);

    const conditions: SQL<unknown>[] = [];

    // Add active filter by default
    conditions.push(eq(hotelsTable.is_active, true));

    if (filter) {
      if (filter.district) {
        conditions.push(eq(hotelsTable.district, filter.district));
      }

      if (filter.star_rating !== undefined) {
        conditions.push(eq(hotelsTable.star_rating, filter.star_rating));
      }

      if (filter.max_price !== undefined) {
        conditions.push(lte(hotelsTable.price_per_night, filter.max_price.toString()));
      }

      if (filter.is_party_friendly !== undefined) {
        conditions.push(eq(hotelsTable.is_party_friendly, filter.is_party_friendly));
      }
    }

    const finalQuery = conditions.length > 0 
      ? query.where(conditions.length === 1 ? conditions[0] : and(...conditions))
      : query;

    const results = await finalQuery.execute();

    // Convert numeric fields and cast JSONB fields back to proper types
    let hotels = results.map(hotel => ({
      ...hotel,
      price_per_night: parseFloat(hotel.price_per_night),
      amenities: hotel.amenities as any,
      room_types: hotel.room_types as string[],
      images: hotel.images as string[]
    }));

    // Filter by amenities in JavaScript since JSONB queries are complex
    if (filter?.amenities && filter.amenities.length > 0) {
      hotels = hotels.filter(hotel => {
        const hotelAmenities = hotel.amenities as string[];
        return filter.amenities!.some(amenity => hotelAmenities.includes(amenity));
      });
    }

    return hotels;
  } catch (error) {
    console.error('Get hotels failed:', error);
    throw error;
  }
};
