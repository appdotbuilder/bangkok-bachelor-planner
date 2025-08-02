
import { db } from '../db';
import { venuesTable } from '../db/schema';
import { type Venue, type VenueFilter } from '../schema';
import { eq, gte, and, type SQL } from 'drizzle-orm';

export const getVenues = async (filter?: VenueFilter): Promise<Venue[]> => {
  try {
    const conditions: SQL<unknown>[] = [];

    // Only show active venues
    conditions.push(eq(venuesTable.is_active, true));

    if (filter) {
      if (filter.type) {
        conditions.push(eq(venuesTable.type, filter.type));
      }

      if (filter.district) {
        conditions.push(eq(venuesTable.district, filter.district));
      }

      if (filter.price_range) {
        conditions.push(eq(venuesTable.price_range, filter.price_range));
      }

      if (filter.min_rating !== undefined) {
        conditions.push(gte(venuesTable.rating, filter.min_rating));
      }
    }

    // Build query with conditions
    const results = await db.select()
      .from(venuesTable)
      .where(conditions.length === 1 ? conditions[0] : and(...conditions))
      .execute();

    // Convert numeric and JSON fields to proper types
    return results.map(venue => ({
      ...venue,
      cover_charge: venue.cover_charge ? parseFloat(venue.cover_charge) : null,
      features: Array.isArray(venue.features) ? venue.features as string[] : [],
      images: Array.isArray(venue.images) ? venue.images as string[] : []
    }));
  } catch (error) {
    console.error('Failed to fetch venues:', error);
    throw error;
  }
};
