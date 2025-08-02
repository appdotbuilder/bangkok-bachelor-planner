
import { db } from '../db';
import { reviewsTable, venuesTable, activitiesTable, hotelsTable } from '../db/schema';
import { type CreateReviewInput, type Review } from '../schema';
import { eq, avg } from 'drizzle-orm';

export const createReview = async (input: CreateReviewInput): Promise<Review> => {
  try {
    // Validate that exactly one target entity is specified
    const targetCount = [input.venue_id, input.activity_id, input.hotel_id].filter(id => id !== null).length;
    if (targetCount !== 1) {
      throw new Error('Review must target exactly one entity (venue, activity, or hotel)');
    }

    // Insert review record
    const result = await db.insert(reviewsTable)
      .values({
        user_id: input.user_id,
        venue_id: input.venue_id,
        activity_id: input.activity_id,
        hotel_id: input.hotel_id,
        rating: input.rating,
        title: input.title,
        content: input.content,
        images: input.images
      })
      .returning()
      .execute();

    const review = result[0];

    // Update average rating for the reviewed entity
    if (input.venue_id) {
      await updateVenueRating(input.venue_id);
    } else if (input.activity_id) {
      await updateActivityRating(input.activity_id);
    } else if (input.hotel_id) {
      await updateHotelRating(input.hotel_id);
    }

    // Convert images from jsonb to string array for type safety
    return {
      ...review,
      images: review.images as string[]
    };
  } catch (error) {
    console.error('Review creation failed:', error);
    throw error;
  }
};

const updateVenueRating = async (venueId: number): Promise<void> => {
  const avgResult = await db.select({
    avgRating: avg(reviewsTable.rating)
  })
    .from(reviewsTable)
    .where(eq(reviewsTable.venue_id, venueId))
    .execute();

  const newRating = avgResult[0]?.avgRating ? parseFloat(avgResult[0].avgRating) : 0;

  await db.update(venuesTable)
    .set({ rating: newRating })
    .where(eq(venuesTable.id, venueId))
    .execute();
};

const updateActivityRating = async (activityId: number): Promise<void> => {
  const avgResult = await db.select({
    avgRating: avg(reviewsTable.rating)
  })
    .from(reviewsTable)
    .where(eq(reviewsTable.activity_id, activityId))
    .execute();

  const newRating = avgResult[0]?.avgRating ? parseFloat(avgResult[0].avgRating) : 0;

  await db.update(activitiesTable)
    .set({ rating: newRating })
    .where(eq(activitiesTable.id, activityId))
    .execute();
};

const updateHotelRating = async (hotelId: number): Promise<void> => {
  const avgResult = await db.select({
    avgRating: avg(reviewsTable.rating)
  })
    .from(reviewsTable)
    .where(eq(reviewsTable.hotel_id, hotelId))
    .execute();

  const newRating = avgResult[0]?.avgRating ? parseFloat(avgResult[0].avgRating) : 0;

  await db.update(hotelsTable)
    .set({ rating: newRating })
    .where(eq(hotelsTable.id, hotelId))
    .execute();
};
