
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import { 
  createVenueInputSchema, 
  createActivityInputSchema, 
  createHotelInputSchema,
  createItineraryInputSchema,
  generateItineraryInputSchema,
  createContentInputSchema,
  createReviewInputSchema,
  venueFilterSchema,
  activityFilterSchema,
  hotelFilterSchema
} from './schema';

// Import handlers
import { createVenue } from './handlers/create_venue';
import { getVenues } from './handlers/get_venues';
import { getVenueById } from './handlers/get_venue_by_id';
import { createActivity } from './handlers/create_activity';
import { getActivities } from './handlers/get_activities';
import { getActivityById } from './handlers/get_activity_by_id';
import { createHotel } from './handlers/create_hotel';
import { getHotels } from './handlers/get_hotels';
import { getHotelById } from './handlers/get_hotel_by_id';
import { createItinerary } from './handlers/create_itinerary';
import { getItineraries } from './handlers/get_itineraries';
import { getItineraryById } from './handlers/get_itinerary_by_id';
import { generateAiItinerary } from './handlers/generate_ai_itinerary';
import { createContent } from './handlers/create_content';
import { getContent } from './handlers/get_content';
import { getContentBySlug } from './handlers/get_content_by_slug';
import { createReview } from './handlers/create_review';
import { getReviews } from './handlers/get_reviews';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Venue routes
  createVenue: publicProcedure
    .input(createVenueInputSchema)
    .mutation(({ input }) => createVenue(input)),
  getVenues: publicProcedure
    .input(venueFilterSchema.optional())
    .query(({ input }) => getVenues(input)),
  getVenueById: publicProcedure
    .input(z.number())
    .query(({ input }) => getVenueById(input)),

  // Activity routes
  createActivity: publicProcedure
    .input(createActivityInputSchema)
    .mutation(({ input }) => createActivity(input)),
  getActivities: publicProcedure
    .input(activityFilterSchema.optional())
    .query(({ input }) => getActivities(input)),
  getActivityById: publicProcedure
    .input(z.number())
    .query(({ input }) => getActivityById(input)),

  // Hotel routes
  createHotel: publicProcedure
    .input(createHotelInputSchema)
    .mutation(({ input }) => createHotel(input)),
  getHotels: publicProcedure
    .input(hotelFilterSchema.optional())
    .query(({ input }) => getHotels(input)),
  getHotelById: publicProcedure
    .input(z.number())
    .query(({ input }) => getHotelById(input)),

  // Itinerary routes
  createItinerary: publicProcedure
    .input(createItineraryInputSchema)
    .mutation(({ input }) => createItinerary(input)),
  getItineraries: publicProcedure
    .input(z.number().optional())
    .query(({ input }) => getItineraries(input)),
  getItineraryById: publicProcedure
    .input(z.number())
    .query(({ input }) => getItineraryById(input)),
  generateAiItinerary: publicProcedure
    .input(generateItineraryInputSchema)
    .mutation(({ input }) => generateAiItinerary(input)),

  // Content routes
  createContent: publicProcedure
    .input(createContentInputSchema)
    .mutation(({ input }) => createContent(input)),
  getContent: publicProcedure
    .input(z.object({
      type: z.string().optional(),
      isPublished: z.boolean().optional()
    }).optional())
    .query(({ input }) => getContent(input?.type, input?.isPublished)),
  getContentBySlug: publicProcedure
    .input(z.string())
    .query(({ input }) => getContentBySlug(input)),

  // Review routes
  createReview: publicProcedure
    .input(createReviewInputSchema)
    .mutation(({ input }) => createReview(input)),
  getReviews: publicProcedure
    .input(z.object({
      venueId: z.number().optional(),
      activityId: z.number().optional(),
      hotelId: z.number().optional()
    }).optional())
    .query(({ input }) => getReviews(input?.venueId, input?.activityId, input?.hotelId)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`Bangkok Bachelor Party Platform TRPC server listening at port: ${port}`);
}

start();
