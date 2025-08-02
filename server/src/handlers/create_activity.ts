
import { db } from '../db';
import { activitiesTable } from '../db/schema';
import { type CreateActivityInput, type Activity } from '../schema';

export const createActivity = async (input: CreateActivityInput): Promise<Activity> => {
  try {
    // Insert activity record
    const result = await db.insert(activitiesTable)
      .values({
        name: input.name,
        description: input.description,
        category: input.category,
        type: input.type,
        duration: input.duration,
        price: input.price.toString(), // Convert number to string for numeric column
        max_participants: input.max_participants,
        location: input.location,
        latitude: input.latitude,
        longitude: input.longitude,
        provider_name: input.provider_name,
        provider_contact: input.provider_contact,
        duration_hours: input.duration_hours,
        includes: input.includes,
        requirements: input.requirements,
        images: input.images
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers and ensure proper types for arrays
    const activity = result[0];
    return {
      ...activity,
      price: parseFloat(activity.price), // Convert string back to number
      includes: activity.includes as string[], // Type assertion for JSON array
      requirements: activity.requirements as string[], // Type assertion for JSON array
      images: activity.images as string[] // Type assertion for JSON array
    };
  } catch (error) {
    console.error('Activity creation failed:', error);
    throw error;
  }
};
