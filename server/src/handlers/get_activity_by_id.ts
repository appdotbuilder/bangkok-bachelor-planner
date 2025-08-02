
import { db } from '../db';
import { activitiesTable } from '../db/schema';
import { type Activity } from '../schema';
import { eq } from 'drizzle-orm';

export const getActivityById = async (id: number): Promise<Activity | null> => {
  try {
    const results = await db.select()
      .from(activitiesTable)
      .where(eq(activitiesTable.id, id))
      .execute();

    if (results.length === 0) {
      return null;
    }

    const activity = results[0];
    
    // Convert numeric fields and ensure array fields are properly typed
    return {
      ...activity,
      price: parseFloat(activity.price),
      includes: activity.includes as string[],
      requirements: activity.requirements as string[],
      images: activity.images as string[]
    };
  } catch (error) {
    console.error('Failed to get activity by ID:', error);
    throw error;
  }
};
