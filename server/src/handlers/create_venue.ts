
import { db } from '../db';
import { venuesTable } from '../db/schema';
import { type CreateVenueInput, type Venue } from '../schema';

export const createVenue = async (input: CreateVenueInput): Promise<Venue> => {
  try {
    // Insert venue record
    const result = await db.insert(venuesTable)
      .values({
        name: input.name,
        description: input.description,
        type: input.type,
        address: input.address,
        district: input.district,
        latitude: input.latitude,
        longitude: input.longitude,
        phone: input.phone,
        website: input.website,
        instagram: input.instagram,
        price_range: input.price_range,
        opening_hours: input.opening_hours,
        cover_charge: input.cover_charge ? input.cover_charge.toString() : null, // Convert number to string for numeric column
        dress_code: input.dress_code,
        features: input.features,
        images: input.images
      })
      .returning()
      .execute();

    // Convert numeric fields and type arrays correctly before returning
    const venue = result[0];
    return {
      ...venue,
      cover_charge: venue.cover_charge ? parseFloat(venue.cover_charge) : null, // Convert string back to number
      features: venue.features as string[], // Type assertion for JSON arrays
      images: venue.images as string[] // Type assertion for JSON arrays
    };
  } catch (error) {
    console.error('Venue creation failed:', error);
    throw error;
  }
};
