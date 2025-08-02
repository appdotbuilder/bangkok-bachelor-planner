
import { db } from '../db';
import { reviewsTable } from '../db/schema';
import { type Review } from '../schema';
import { eq, or } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';

export const getReviews = async (venueId?: number, activityId?: number, hotelId?: number): Promise<Review[]> => {
  try {
    const conditions: SQL<unknown>[] = [];

    if (venueId !== undefined) {
      conditions.push(eq(reviewsTable.venue_id, venueId));
    }

    if (activityId !== undefined) {
      conditions.push(eq(reviewsTable.activity_id, activityId));
    }

    if (hotelId !== undefined) {
      conditions.push(eq(reviewsTable.hotel_id, hotelId));
    }

    const baseQuery = db.select().from(reviewsTable);
    
    const results = conditions.length > 0
      ? await baseQuery.where(conditions.length === 1 ? conditions[0] : or(...conditions)).execute()
      : await baseQuery.execute();

    return results.map(review => ({
      ...review,
      images: review.images as string[], // Cast unknown to string[]
      created_at: review.created_at,
      updated_at: review.updated_at
    }));
  } catch (error) {
    console.error('Failed to fetch reviews:', error);
    throw error;
  }
};
