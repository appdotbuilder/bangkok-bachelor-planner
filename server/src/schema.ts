
import { z } from 'zod';

// Enums
export const venueTypeEnum = z.enum(['nightclub', 'bar', 'restaurant', 'rooftop', 'lounge']);
export const activityTypeEnum = z.enum(['day', 'night']);
export const activityDurationEnum = z.enum(['single', 'multi']);
export const activityCategoryEnum = z.enum(['nightlife', 'adventure', 'cultural', 'food', 'entertainment', 'transport']);
export const hotelAmenityEnum = z.enum(['pool', 'spa', 'gym', 'restaurant', 'bar', 'wifi', 'parking', 'concierge']);
export const contentTypeEnum = z.enum(['article', 'listicle', 'guide', 'review']);
export const userRoleEnum = z.enum(['user', 'admin']);

// Venue schema
export const venueSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  type: venueTypeEnum,
  address: z.string(),
  district: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  instagram: z.string().nullable(),
  price_range: z.number().int().min(1).max(4), // 1-4 scale
  rating: z.number().min(0).max(5),
  opening_hours: z.string().nullable(),
  cover_charge: z.number().nullable(),
  dress_code: z.string().nullable(),
  features: z.array(z.string()),
  images: z.array(z.string()),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Venue = z.infer<typeof venueSchema>;

// Activity schema
export const activitySchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  category: activityCategoryEnum,
  type: activityTypeEnum,
  duration: activityDurationEnum,
  price: z.number(),
  max_participants: z.number().int(),
  location: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  provider_name: z.string(),
  provider_contact: z.string().nullable(),
  rating: z.number().min(0).max(5),
  duration_hours: z.number(),
  includes: z.array(z.string()),
  requirements: z.array(z.string()),
  images: z.array(z.string()),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Activity = z.infer<typeof activitySchema>;

// Hotel schema
export const hotelSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  address: z.string(),
  district: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  star_rating: z.number().int().min(1).max(5),
  rating: z.number().min(0).max(5),
  price_per_night: z.number(),
  amenities: z.array(hotelAmenityEnum),
  room_types: z.array(z.string()),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  email: z.string().nullable(),
  images: z.array(z.string()),
  is_party_friendly: z.boolean(),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Hotel = z.infer<typeof hotelSchema>;

// User schema
export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  name: z.string(),
  role: userRoleEnum,
  preferences: z.record(z.any()).nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Itinerary schema
export const itinerarySchema = z.object({
  id: z.number(),
  user_id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  group_size: z.number().int(),
  budget: z.number().nullable(),
  preferences: z.record(z.any()),
  activities: z.array(z.number()), // Activity IDs
  venues: z.array(z.number()), // Venue IDs
  hotels: z.array(z.number()), // Hotel IDs
  is_public: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Itinerary = z.infer<typeof itinerarySchema>;

// Content schema
export const contentSchema = z.object({
  id: z.number(),
  title: z.string(),
  slug: z.string(),
  content: z.string(),
  excerpt: z.string().nullable(),
  type: contentTypeEnum,
  author_id: z.number(),
  featured_image: z.string().nullable(),
  tags: z.array(z.string()),
  is_published: z.boolean(),
  published_at: z.coerce.date().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Content = z.infer<typeof contentSchema>;

// Review schema
export const reviewSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  venue_id: z.number().nullable(),
  activity_id: z.number().nullable(),
  hotel_id: z.number().nullable(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  content: z.string(),
  images: z.array(z.string()),
  is_verified: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Review = z.infer<typeof reviewSchema>;

// Input schemas for creating
export const createVenueInputSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  type: venueTypeEnum,
  address: z.string(),
  district: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  instagram: z.string().nullable(),
  price_range: z.number().int().min(1).max(4),
  opening_hours: z.string().nullable(),
  cover_charge: z.number().nullable(),
  dress_code: z.string().nullable(),
  features: z.array(z.string()),
  images: z.array(z.string())
});

export type CreateVenueInput = z.infer<typeof createVenueInputSchema>;

export const createActivityInputSchema = z.object({
  name: z.string(),
  description: z.string(),
  category: activityCategoryEnum,
  type: activityTypeEnum,
  duration: activityDurationEnum,
  price: z.number(),
  max_participants: z.number().int(),
  location: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  provider_name: z.string(),
  provider_contact: z.string().nullable(),
  duration_hours: z.number(),
  includes: z.array(z.string()),
  requirements: z.array(z.string()),
  images: z.array(z.string())
});

export type CreateActivityInput = z.infer<typeof createActivityInputSchema>;

export const createHotelInputSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  address: z.string(),
  district: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  star_rating: z.number().int().min(1).max(5),
  price_per_night: z.number(),
  amenities: z.array(hotelAmenityEnum),
  room_types: z.array(z.string()),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  email: z.string().nullable(),
  images: z.array(z.string()),
  is_party_friendly: z.boolean()
});

export type CreateHotelInput = z.infer<typeof createHotelInputSchema>;

export const createItineraryInputSchema = z.object({
  user_id: z.number(),
  name: z.string(), 
  description: z.string().nullable(),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  group_size: z.number().int(),
  budget: z.number().nullable(),
  preferences: z.record(z.any()),
  activities: z.array(z.number()),
  venues: z.array(z.number()),
  hotels: z.array(z.number()),
  is_public: z.boolean()
});

export type CreateItineraryInput = z.infer<typeof createItineraryInputSchema>;

export const createContentInputSchema = z.object({
  title: z.string(),
  slug: z.string(),
  content: z.string(),
  excerpt: z.string().nullable(),
  type: contentTypeEnum,
  author_id: z.number(),
  featured_image: z.string().nullable(),
  tags: z.array(z.string()),
  is_published: z.boolean()
});

export type CreateContentInput = z.infer<typeof createContentInputSchema>;

export const createReviewInputSchema = z.object({
  user_id: z.number(),
  venue_id: z.number().nullable(),
  activity_id: z.number().nullable(),
  hotel_id: z.number().nullable(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  content: z.string(),
  images: z.array(z.string())
});

export type CreateReviewInput = z.infer<typeof createReviewInputSchema>;

// AI Itinerary generation input
export const generateItineraryInputSchema = z.object({
  user_id: z.number(),
  group_size: z.number().int().min(1),
  duration_days: z.number().int().min(1).max(14),
  budget: z.number().nullable(),
  start_date: z.coerce.date(),
  preferences: z.object({
    nightlife_intensity: z.number().min(1).max(5), // 1=chill, 5=party hard
    activity_types: z.array(activityCategoryEnum),
    venue_types: z.array(venueTypeEnum),
    districts: z.array(z.string()),
    special_interests: z.array(z.string())
  })
});

export type GenerateItineraryInput = z.infer<typeof generateItineraryInputSchema>;

// Filter schemas
export const venueFilterSchema = z.object({
  type: venueTypeEnum.optional(),
  district: z.string().optional(),
  price_range: z.number().int().min(1).max(4).optional(),
  min_rating: z.number().min(0).max(5).optional()
});

export type VenueFilter = z.infer<typeof venueFilterSchema>;

export const activityFilterSchema = z.object({
  category: activityCategoryEnum.optional(),
  type: activityTypeEnum.optional(),
  duration: activityDurationEnum.optional(),
  max_price: z.number().optional(),
  min_rating: z.number().min(0).max(5).optional()
});

export type ActivityFilter = z.infer<typeof activityFilterSchema>;

export const hotelFilterSchema = z.object({
  district: z.string().optional(),
  star_rating: z.number().int().min(1).max(5).optional(),
  max_price: z.number().optional(),
  amenities: z.array(hotelAmenityEnum).optional(),
  is_party_friendly: z.boolean().optional()
});

export type HotelFilter = z.infer<typeof hotelFilterSchema>;
