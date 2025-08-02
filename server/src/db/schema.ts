
import { serial, text, pgTable, timestamp, numeric, integer, boolean, jsonb, pgEnum, real } from 'drizzle-orm/pg-core';

// Enums
export const venueTypeEnum = pgEnum('venue_type', ['nightclub', 'bar', 'restaurant', 'rooftop', 'lounge']);
export const activityTypeEnum = pgEnum('activity_type', ['day', 'night']);
export const activityDurationEnum = pgEnum('activity_duration', ['single', 'multi']);
export const activityCategoryEnum = pgEnum('activity_category', ['nightlife', 'adventure', 'cultural', 'food', 'entertainment', 'transport']);
export const hotelAmenityEnum = pgEnum('hotel_amenity', ['pool', 'spa', 'gym', 'restaurant', 'bar', 'wifi', 'parking', 'concierge']);
export const contentTypeEnum = pgEnum('content_type', ['article', 'listicle', 'guide', 'review']);
export const userRoleEnum = pgEnum('user_role', ['user', 'admin']);

export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: userRoleEnum('role').notNull().default('user'),
  preferences: jsonb('preferences'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const venuesTable = pgTable('venues', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  type: venueTypeEnum('type').notNull(),
  address: text('address').notNull(),
  district: text('district').notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  phone: text('phone'),
  website: text('website'),
  instagram: text('instagram'),
  price_range: integer('price_range').notNull(), // 1-4 scale
  rating: real('rating').notNull().default(0),
  opening_hours: text('opening_hours'),
  cover_charge: numeric('cover_charge', { precision: 10, scale: 2 }),
  dress_code: text('dress_code'),
  features: jsonb('features').notNull().default('[]'),
  images: jsonb('images').notNull().default('[]'),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const activitiesTable = pgTable('activities', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  category: activityCategoryEnum('category').notNull(),
  type: activityTypeEnum('type').notNull(),
  duration: activityDurationEnum('duration').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  max_participants: integer('max_participants').notNull(),
  location: text('location').notNull(),
  latitude: real('latitude'),
  longitude: real('longitude'),
  provider_name: text('provider_name').notNull(),
  provider_contact: text('provider_contact'),
  rating: real('rating').notNull().default(0),
  duration_hours: real('duration_hours').notNull(),
  includes: jsonb('includes').notNull().default('[]'),
  requirements: jsonb('requirements').notNull().default('[]'),
  images: jsonb('images').notNull().default('[]'),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const hotelsTable = pgTable('hotels', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  address: text('address').notNull(),
  district: text('district').notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  star_rating: integer('star_rating').notNull(),
  rating: real('rating').notNull().default(0),
  price_per_night: numeric('price_per_night', { precision: 10, scale: 2 }).notNull(),
  amenities: jsonb('amenities').notNull().default('[]'),
  room_types: jsonb('room_types').notNull().default('[]'),
  phone: text('phone'),
  website: text('website'),
  email: text('email'),
  images: jsonb('images').notNull().default('[]'),
  is_party_friendly: boolean('is_party_friendly').notNull().default(false),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const itinerariesTable = pgTable('itineraries', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  start_date: timestamp('start_date').notNull(),
  end_date: timestamp('end_date').notNull(),
  group_size: integer('group_size').notNull(),
  budget: numeric('budget', { precision: 10, scale: 2 }),
  preferences: jsonb('preferences').notNull().default('{}'),
  activities: jsonb('activities').notNull().default('[]'), // Array of activity IDs
  venues: jsonb('venues').notNull().default('[]'), // Array of venue IDs
  hotels: jsonb('hotels').notNull().default('[]'), // Array of hotel IDs
  is_public: boolean('is_public').notNull().default(false),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const contentTable = pgTable('content', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content').notNull(),
  excerpt: text('excerpt'),
  type: contentTypeEnum('type').notNull(),
  author_id: integer('author_id').notNull(),
  featured_image: text('featured_image'),
  tags: jsonb('tags').notNull().default('[]'),
  is_published: boolean('is_published').notNull().default(false),
  published_at: timestamp('published_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const reviewsTable = pgTable('reviews', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  venue_id: integer('venue_id'),
  activity_id: integer('activity_id'),
  hotel_id: integer('hotel_id'),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  images: jsonb('images').notNull().default('[]'),
  is_verified: boolean('is_verified').notNull().default(false),  
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Export all tables for relation queries
export const tables = {
  users: usersTable,
  venues: venuesTable,
  activities: activitiesTable,
  hotels: hotelsTable,
  itineraries: itinerariesTable,
  content: contentTable,
  reviews: reviewsTable,
};
