
import { db } from '../db';
import { activitiesTable } from '../db/schema';
import { type Activity, type ActivityFilter } from '../schema';
import { eq, lte, gte, and, type SQL } from 'drizzle-orm';

export const getActivities = async (filter?: ActivityFilter): Promise<Activity[]> => {
  try {
    // Build conditions array for filtering
    const conditions: SQL<unknown>[] = [];

    // Add active filter - only return active activities
    conditions.push(eq(activitiesTable.is_active, true));

    if (filter) {
      if (filter.category) {
        conditions.push(eq(activitiesTable.category, filter.category));
      }

      if (filter.type) {
        conditions.push(eq(activitiesTable.type, filter.type));
      }

      if (filter.duration) {
        conditions.push(eq(activitiesTable.duration, filter.duration));
      }

      if (filter.max_price !== undefined) {
        conditions.push(lte(activitiesTable.price, filter.max_price.toString()));
      }

      if (filter.min_rating !== undefined) {
        conditions.push(gte(activitiesTable.rating, filter.min_rating));
      }
    }

    // Build the final query with all conditions
    const results = await db.select()
      .from(activitiesTable)
      .where(conditions.length === 1 ? conditions[0] : and(...conditions))
      .execute();

    // Convert numeric fields back to numbers
    return results.map(activity => ({
      ...activity,
      price: parseFloat(activity.price),
      includes: activity.includes as string[],
      requirements: activity.requirements as string[],
      images: activity.images as string[]
    }));
  } catch (error) {
    console.error('Failed to get activities:', error);
    throw error;
  }
};
