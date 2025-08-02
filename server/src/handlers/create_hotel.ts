
import { db } from '../db';
import { hotelsTable } from '../db/schema';
import { type CreateHotelInput, type Hotel } from '../schema';

export const createHotel = async (input: CreateHotelInput): Promise<Hotel> => {
  try {
    // Insert hotel record
    const result = await db.insert(hotelsTable)
      .values({
        name: input.name,
        description: input.description,
        address: input.address,
        district: input.district,
        latitude: input.latitude,
        longitude: input.longitude,
        star_rating: input.star_rating,
        price_per_night: input.price_per_night.toString(), // Convert number to string for numeric column
        amenities: JSON.stringify(input.amenities),
        room_types: JSON.stringify(input.room_types),
        phone: input.phone,
        website: input.website,
        email: input.email,
        images: JSON.stringify(input.images),
        is_party_friendly: input.is_party_friendly
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const hotel = result[0];
    return {
      ...hotel,
      price_per_night: parseFloat(hotel.price_per_night), // Convert string back to number
      amenities: hotel.amenities as any, // JSONB field - already parsed
      room_types: hotel.room_types as any, // JSONB field - already parsed
      images: hotel.images as any // JSONB field - already parsed
    };
  } catch (error) {
    console.error('Hotel creation failed:', error);
    throw error;
  }
};
