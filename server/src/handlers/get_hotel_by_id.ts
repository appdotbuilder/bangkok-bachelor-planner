
import { db } from '../db';
import { hotelsTable } from '../db/schema';
import { type Hotel } from '../schema';
import { eq } from 'drizzle-orm';

export const getHotelById = async (id: number): Promise<Hotel | null> => {
  try {
    const results = await db.select()
      .from(hotelsTable)
      .where(eq(hotelsTable.id, id))
      .execute();

    if (results.length === 0) {
      return null;
    }

    const hotel = results[0];
    return {
      ...hotel,
      price_per_night: parseFloat(hotel.price_per_night),
      amenities: hotel.amenities as Hotel['amenities'],
      room_types: hotel.room_types as string[],
      images: hotel.images as string[]
    };
  } catch (error) {
    console.error('Hotel fetch failed:', error);
    throw error;
  }
};
