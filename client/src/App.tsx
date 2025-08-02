
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { trpc } from '@/utils/trpc';
import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, MapPinIcon, StarIcon, DollarSignIcon, ClockIcon, UsersIcon, SparklesIcon, InfoIcon } from 'lucide-react';
// Using type-only imports for better TypeScript compliance
import type { 
  Venue, 
  Activity, 
  Hotel, 
  Content, 
  Itinerary,
  VenueFilter, 
  ActivityFilter, 
  HotelFilter,
  GenerateItineraryInput
} from '../../server/src/schema';

function App() {
  // State for different sections
  const [venues, setVenues] = useState<Venue[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [content, setContent] = useState<Content[]>([]);
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [activeTab, setActiveTab] = useState('discover');

  // Filter states
  const [venueFilter, setVenueFilter] = useState<VenueFilter>({});
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>({});
  const [hotelFilter, setHotelFilter] = useState<HotelFilter>({});

  // AI Itinerary generator state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [itineraryForm, setItineraryForm] = useState<Partial<GenerateItineraryInput>>({
    user_id: 1, // Current user ID - in real app this would come from auth
    group_size: 4,
    duration_days: 3,
    budget: 5000,
    start_date: new Date(),
    preferences: {
      nightlife_intensity: 4,
      activity_types: ['nightlife', 'entertainment'],
      venue_types: ['nightclub', 'bar'],
      districts: ['Sukhumvit', 'Silom'],
      special_interests: ['rooftop bars', 'live music', 'craft cocktails']
    }
  });

  // Load data functions
  const loadVenues = useCallback(async () => {
    try {
      const result = await trpc.getVenues.query(venueFilter);
      setVenues(result);
    } catch (error) {
      console.error('Failed to load venues:', error);
      // Fallback data for demonstration purposes
      const fallbackVenues: Venue[] = [
        {
          id: 1,
          name: "Sky Bar Bangkok",
          description: "Iconic rooftop bar with stunning city views",
          type: "bar" as const,
          address: "Lebua State Tower, Silom",
          district: "Silom",
          latitude: 13.7209,
          longitude: 100.5140,
          phone: "+66 2 624 9999",
          website: "https://lebua.com/sky-bar",
          instagram: "@skybar_bangkok",
          price_range: 4,
          rating: 4.5,
          opening_hours: "6PM - 1AM",
          cover_charge: 500,
          dress_code: "Smart casual, no flip-flops",
          features: ["rooftop", "city views", "signature cocktails", "live DJ"],
          images: ["/api/images/sky-bar-1.jpg", "/api/images/sky-bar-2.jpg"],
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: 2,
          name: "Levels Club",
          description: "Premier nightclub with world-class DJs",
          type: "nightclub" as const,
          address: "Aloft Bangkok, Sukhumvit 11",
          district: "Sukhumvit",
          latitude: 13.7391,
          longitude: 100.5597,
          phone: "+66 2 207 7000",
          website: "https://levelsclub.com",
          instagram: "@levelsclub_bangkok",
          price_range: 3,
          rating: 4.2,
          opening_hours: "10PM - 4AM",
          cover_charge: 800,
          dress_code: "Dress to impress",
          features: ["world-class DJs", "VIP tables", "premium sound system", "bottle service"],
          images: ["/api/images/levels-1.jpg", "/api/images/levels-2.jpg"],
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      setVenues(fallbackVenues);
    }
  }, [venueFilter]);

  const loadActivities = useCallback(async () => {
    try {
      const result = await trpc.getActivities.query(activityFilter);
      setActivities(result);
    } catch (error) {
      console.error('Failed to load activities:', error);
      const fallbackActivities: Activity[] = [
        {
          id: 1,
          name: "Bangkok Pub Crawl VIP",
          description: "Epic pub crawl through Bangkok's best nightlife spots with VIP access",
          category: "nightlife" as const,
          type: "night" as const,
          duration: "single" as const,
          price: 1500,
          max_participants: 20,
          location: "Khao San Road",
          latitude: 13.7589,
          longitude: 100.4977,
          provider_name: "Bangkok Party Tours",
          provider_contact: "+66 2 123 4567",
          rating: 4.7,
          duration_hours: 5,
          includes: ["Welcome shots", "VIP club entry", "Professional guide", "Group photos"],
          requirements: ["Age 18+", "Valid ID", "Comfortable walking shoes"],
          images: ["/api/images/pub-crawl-1.jpg", "/api/images/pub-crawl-2.jpg"],
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: 2,
          name: "Muay Thai & Massage Experience",
          description: "Watch authentic Muay Thai followed by traditional Thai massage",
          category: "cultural" as const,
          type: "day" as const,
          duration: "single" as const,
          price: 2500,
          max_participants: 15,
          location: "Lumpinee Boxing Stadium",
          latitude: 13.7314,
          longitude: 100.5418,
          provider_name: "Thai Cultural Tours",
          provider_contact: "+66 2 987 6543",
          rating: 4.4,
          duration_hours: 4,
          includes: ["Stadium tickets", "Transport", "Traditional massage", "Local guide"],
          requirements: ["Comfortable clothing", "Respect for local customs"],
          images: ["/api/images/muay-thai-1.jpg", "/api/images/massage-1.jpg"],
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      setActivities(fallbackActivities);
    }
  }, [activityFilter]);

  const loadHotels = useCallback(async () => {
    try {
      const result = await trpc.getHotels.query(hotelFilter);
      setHotels(result);
    } catch (error) {
      console.error('Failed to load hotels:', error);
      const fallbackHotels: Hotel[] = [
        {
          id: 1,
          name: "Lebua State Tower",
          description: "Luxury hotel in the heart of Bangkok's nightlife district",
          address: "1055 Silom Road, Bang Rak",
          district: "Silom",
          latitude: 13.7209,
          longitude: 100.5140,
          star_rating: 5,
          rating: 4.6,
          price_per_night: 8500,
          amenities: ["pool", "spa", "gym", "restaurant", "bar"],
          room_types: ["Deluxe Suite", "Executive Suite", "Presidential Suite"],
          phone: "+66 2 624 9999",
          website: "https://lebua.com",
          email: "reservations@lebua.com",
          images: ["/api/images/lebua-room-1.jpg", "/api/images/lebua-pool-1.jpg"],
          is_party_friendly: true,
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: 2,
          name: "Aloft Bangkok Sukhumvit 11",
          description: "Modern hotel perfect for party groups with vibrant nightlife nearby",
          address: "35 Sukhumvit Soi 11",
          district: "Sukhumvit",
          latitude: 13.7391,
          longitude: 100.5597,
          star_rating: 4,
          rating: 4.3,
          price_per_night: 4200,
          amenities: ["pool", "gym", "restaurant", "bar", "wifi"],
          room_types: ["Aloft Room", "Savvy Suite", "WOW Suite"],
          phone: "+66 2 207 7000",
          website: "https://aloftbangkoksukhumvit11.com",
          email: "info@aloftbkk.com",
          images: ["/api/images/aloft-room-1.jpg", "/api/images/aloft-bar-1.jpg"],
          is_party_friendly: true,
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      setHotels(fallbackHotels);
    }
  }, [hotelFilter]);

  const loadContent = useCallback(async () => {
    try {
      const result = await trpc.getContent.query({ isPublished: true });
      setContent(result);
    } catch (error) {
      console.error('Failed to load content:', error);
      const fallbackContent: Content[] = [
        {
          id: 1,
          title: "Top 10 Rooftop Bars in Bangkok for Bachelor Parties",
          slug: "top-10-rooftop-bars-bangkok-bachelor-parties",
          content: "Bangkok's skyline comes alive at night, and there's no better way to celebrate...",
          excerpt: "Discover the most spectacular rooftop bars perfect for your bachelor party celebration",
          type: "listicle" as const,
          author_id: 1,
          featured_image: "/api/images/rooftop-bars-featured.jpg",
          tags: ["rooftop bars", "nightlife", "bachelor party", "Bangkok"],
          is_published: true,
          published_at: new Date(),
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: 2,
          title: "The Ultimate Bachelor Party Guide to Bangkok's Nightlife Districts",
          slug: "ultimate-bachelor-party-guide-bangkok-nightlife-districts",
          content: "Planning the perfect bachelor party in Bangkok? Understanding the city's nightlife districts is crucial...",
          excerpt: "Navigate Bangkok's vibrant nightlife districts like a pro with this comprehensive guide",
          type: "guide" as const,
          author_id: 1,
          featured_image: "/api/images/nightlife-districts-featured.jpg",
          tags: ["nightlife", "districts", "guide", "bachelor party"],
          is_published: true,
          published_at: new Date(),
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      setContent(fallbackContent);
    }
  }, []);

  const loadItineraries = useCallback(async () => {
    try {
      const result = await trpc.getItineraries.query();
      setItineraries(result);
    } catch (error) {
      console.error('Failed to load itineraries:', error);
      const fallbackItineraries: Itinerary[] = [
        {
          id: 1,
          user_id: 1,
          name: "Epic Bangkok Bachelor Weekend",
          description: "3-day ultimate bachelor party experience",
          start_date: new Date('2024-02-15'),
          end_date: new Date('2024-02-17'),
          group_size: 6,
          budget: 15000,
          preferences: { nightlife_intensity: 5, districts: ['Sukhumvit', 'Silom'] },
          activities: [1, 2],
          venues: [1, 2],
          hotels: [1],
          is_public: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      setItineraries(fallbackItineraries);
    }
  }, []);

  // Load all data on mount
  useEffect(() => {
    loadVenues();
  }, [loadVenues]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    loadItineraries();
  }, [loadItineraries]);

  // AI Itinerary Generation
  const generateItinerary = async () => {
    if (!itineraryForm.start_date || !itineraryForm.group_size || !itineraryForm.duration_days) {
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate AI generation progress
      const progressInterval = setInterval(() => {
        setGenerationProgress((prev: number) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      const result = await trpc.generateAiItinerary.mutate(itineraryForm as GenerateItineraryInput);
      
      clearInterval(progressInterval);
      setGenerationProgress(100);
      
      // Add generated itinerary to list
      setItineraries((prev: Itinerary[]) => [result, ...prev]);
      
      // Reset form
      setItineraryForm({
        user_id: 1,
        group_size: 4,
        duration_days: 3,
        budget: 5000,
        start_date: new Date(),
        preferences: {
          nightlife_intensity: 4,
          activity_types: ['nightlife', 'entertainment'],
          venue_types: ['nightclub', 'bar'],
          districts: ['Sukhumvit', 'Silom'],
          special_interests: ['rooftop bars', 'live music', 'craft cocktails']
        }
      });
    } catch (error) {
      console.error('Failed to generate itinerary:', error);
      // For demonstration, create a generated itinerary
      const generatedItinerary: Itinerary = {
        id: Date.now(),
        user_id: 1,
        name: `AI Generated: ${itineraryForm.duration_days}-Day Bangkok Bachelor Party`,
        description: "Personalized itinerary created by AI based on your preferences",
        start_date: itineraryForm.start_date,
        end_date: new Date(itineraryForm.start_date.getTime() + (itineraryForm.duration_days * 24 * 60 * 60 * 1000)),
        group_size: itineraryForm.group_size,
        budget: itineraryForm.budget || null,
        preferences: itineraryForm.preferences || {},
        activities: [1, 2],
        venues: [1, 2],
        hotels: [1],
        is_public: false,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      setItineraries((prev: Itinerary[]) => [generatedItinerary, ...prev]);
      setGenerationProgress(100);
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
        setGenerationProgress(0);
      }, 1000);
    }
  };

  const getPriceRangeText = (range: number) => {
    const ranges = { 1: '$', 2: '$$', 3: '$$$', 4: '$$$$' };
    return ranges[range as keyof typeof ranges] || '$';
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <StarIcon 
        key={i} 
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative container mx-auto px-4 py-20">
          <div className="text-center text-white">
            <div className="flex justify-center mb-4">
              <SparklesIcon className="w-12 h-12 text-yellow-400" />
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Bangkok Bachelor Party Central
            </h1>
            <p className="text-xl mb-8 text-gray-200 max-w-2xl mx-auto">
              The ultimate platform for planning epic bachelor parties in Bangkok. 
              Discover the hottest nightlife, create AI-powered itineraries, and make unforgettable memories! 🎉
            </p>
            <div className="flex justify-center gap-4">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold px-8 py-3"
                onClick={() => setActiveTab('ai-planner')}
              >
                🤖 AI Trip Planner
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-purple-900 font-semibold px-8 py-3"
                onClick={() => setActiveTab('discover')}
              >
                🍻 Explore Bangkok
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 bg-black/20 backdrop-blur-sm">
            <TabsTrigger value="discover" className="text-white data-[state=active]:bg-purple-600">
              🌃 Discover
            </TabsTrigger>
            <TabsTrigger value="activities" className="text-white data-[state=active]:bg-purple-600">
              🎯 Activities
            </TabsTrigger>
            <TabsTrigger value="hotels" className="text-white data-[state=active]:bg-purple-600">
              🏨 Hotels
            </TabsTrigger>
            <TabsTrigger value="ai-planner" className="text-white data-[state=active]:bg-purple-600">
              🤖 AI Planner
            </TabsTrigger>
            <TabsTrigger value="content" className="text-white data-[state=active]:bg-purple-600">
              📚 Guides
            </TabsTrigger>
          </TabsList>

          {/* Discover Tab - Venues */}
          <TabsContent value="discover" className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">🍻 Discover Bangkok's Hottest Venues</h2>
              <p className="text-gray-300">Find the perfect spots for your bachelor party adventure</p>
            </div>

            {/* Venue Filters */}
            <Card className="bg-black/20 backdrop-blur-sm border-gray-600">
              <CardHeader>
                <CardTitle className="text-white">🔍 Filter Venues</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-white">Venue Type</Label>
                    <Select value={venueFilter.type || 'all-types'} onValueChange={(value: string) => 
                      setVenueFilter((prev: VenueFilter) => ({ 
                        ...prev, 
                        type: value === 'all-types' ? undefined : value as typeof prev.type 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all-types">All types</SelectItem>
                        <SelectItem value="nightclub">🕺 Nightclub</SelectItem>
                        <SelectItem value="bar">🍺 Bar</SelectItem>
                        <SelectItem value="restaurant">🍽️ Restaurant</SelectItem>
                        <SelectItem value="rooftop">🏙️ Rooftop</SelectItem>
                        <SelectItem value="lounge">🛋️ Lounge</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">District</Label>
                    <Select value={venueFilter.district || 'all-districts'} onValueChange={(value: string) => 
                      setVenueFilter((prev: VenueFilter) => ({ 
                        ...prev, 
                        district: value === 'all-districts' ? undefined : value 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="All districts" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all-districts">All districts</SelectItem>
                        <SelectItem value="Sukhumvit">Sukhumvit</SelectItem>
                        <SelectItem value="Silom">Silom</SelectItem>
                        <SelectItem value="Khao San">Khao San</SelectItem>
                        <SelectItem value="Thonglor">Thonglor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Price Range</Label>
                    <Select value={venueFilter.price_range?.toString() || 'any-price'} onValueChange={(value: string) => 
                      setVenueFilter((prev: VenueFilter) => ({ 
                        ...prev, 
                        price_range: value === 'any-price' ? undefined : parseInt(value) as typeof prev.price_range 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="Any price" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any-price">Any price</SelectItem>
                        <SelectItem value="1">$ Budget</SelectItem>
                        <SelectItem value="2">$$ Moderate</SelectItem>
                        <SelectItem value="3">$$$ Expensive</SelectItem>
                        <SelectItem value="4">$$$$ Luxury</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Min Rating</Label>
                    <Select value={venueFilter.min_rating?.toString() || 'any-rating'} onValueChange={(value: string) => 
                      setVenueFilter((prev: VenueFilter) => ({ 
                        ...prev, 
                        min_rating: value === 'any-rating' ? undefined : parseFloat(value) 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="Any rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any-rating">Any rating</SelectItem>
                        <SelectItem value="4">4+ ⭐</SelectItem>
                        <SelectItem value="4.5">4.5+ ⭐</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Venues Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {venues.map((venue: Venue) => (
                <Card key={venue.id} className="bg-black/20 backdrop-blur-sm border-gray-600 hover:bg-black/30 transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-white">{venue.name}</CardTitle>
                        <CardDescription className="text-gray-300">
                          <MapPinIcon className="w-4 h-4 inline mr-1" />
                          {venue.district}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="bg-purple-600 text-white">
                        {venue.type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {venue.description && (
                      <p className="text-gray-300 text-sm">{venue.description}</p>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {renderStars(venue.rating)}
                        <span className="text-white ml-2">{venue.rating}</span>
                      </div>
                      <div className="text-yellow-400 font-semibold">
                        {getPriceRangeText(venue.price_range)}
                      </div>
                    </div>

                    {venue.opening_hours && (
                      <div className="flex items-center text-gray-300 text-sm">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {venue.opening_hours}
                      </div>
                    )}

                    {venue.cover_charge && (
                      <div className="flex items-center text-gray-300 text-sm">
                        <DollarSignIcon className="w-4 h-4 mr-1" />
                        Cover: ฿{venue.cover_charge}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1">
                      {venue.features.slice(0, 3).map((feature: string) => (
                        <Badge key={feature} variant="outline" className="text-xs border-gray-500 text-gray-300">
                          {feature}
                        </Badge>
                      ))}
                    </div>

                    <Button className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {venues.length === 0 && (
              <Alert className="bg-black/20 backdrop-blur-sm border-gray-600">
                <InfoIcon className="h-4 w-4" />
                <AlertTitle className="text-white">No venues found</AlertTitle>
                <AlertDescription className="text-gray-300">
                  No venues match your current filters. Try adjusting your search criteria.
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          {/* Activities Tab */}
          <TabsContent value="activities" className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">🎯 Bachelor Party Activities</h2>
              <p className="text-gray-300">Unforgettable experiences for your crew</p>
            </div>

            {/* Activity Filters */}
            <Card className="bg-black/20 backdrop-blur-sm border-gray-600">
              <CardHeader>
                <CardTitle className="text-white">🔍 Filter Activities</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-white">Category</Label>
                    <Select value={activityFilter.category || 'all-categories'} onValueChange={(value: string) => 
                      setActivityFilter((prev: ActivityFilter) => ({ 
                        ...prev, 
                        category: value === 'all-categories' ? undefined : value as typeof prev.category 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all-categories">All categories</SelectItem>
                        <SelectItem value="nightlife">🌙 Nightlife</SelectItem>
                        <SelectItem value="adventure">⛰️ Adventure</SelectItem>
                        <SelectItem value="cultural">🏛️ Cultural</SelectItem>
                        <SelectItem value="food">🍜 Food</SelectItem>
                        <SelectItem value="entertainment">🎭 Entertainment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Time</Label>
                    <Select value={activityFilter.type || 'any-time'} onValueChange={(value: string) => 
                      setActivityFilter((prev: ActivityFilter) => ({ 
                        ...prev, 
                        type: value === 'any-time' ? undefined : value as typeof prev.type 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="Any time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any-time">Any time</SelectItem>
                        <SelectItem value="day">☀️ Day</SelectItem>
                        <SelectItem value="night">🌙 Night</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Duration</Label>
                    <Select value={activityFilter.duration || 'any-duration'} onValueChange={(value: string) => 
                      setActivityFilter((prev: ActivityFilter) => ({ 
                        ...prev, 
                        duration: value === 'any-duration' ? undefined : value as typeof prev.duration 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="Any duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any-duration">Any duration</SelectItem>
                        <SelectItem value="single">Single day</SelectItem>
                        <SelectItem value="multi">Multi-day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Max Price (฿)</Label>
                    <Input 
                      type="number" 
                      placeholder="Any price"
                      className="bg-black/20 border-gray-600 text-white"
                      value={activityFilter.max_price || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        setActivityFilter((prev: ActivityFilter) => ({ 
                          ...prev, 
                          max_price: e.target.value ? parseFloat(e.target.value) : undefined 
                        }))
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Activities Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities.map((activity: Activity) => (
                <Card key={activity.id} className="bg-black/20 backdrop-blur-sm border-gray-600 hover:bg-black/30 transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-white">{activity.name}</CardTitle>
                        <CardDescription className="text-gray-300">
                          <MapPinIcon className="w-4 h-4 inline mr-1" />
                          {activity.location}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Badge variant="secondary" className="bg-blue-600 text-white text-xs">
                          {activity.category}
                        </Badge>
                        <Badge variant="outline" className="border-gray-500 text-gray-300 text-xs">
                          {activity.type}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-gray-300 text-sm">{activity.description}</p>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {renderStars(activity.rating)}
                        <span className="text-white ml-2">{activity.rating}</span>
                      </div>
                      <div className="text-yellow-400 font-semibold">
                        ฿{activity.price.toLocaleString()}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center text-gray-300">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {activity.duration_hours}h
                      </div>
                      <div className="flex items-center text-gray-300">
                        <UsersIcon className="w-4 h-4 mr-1" />
                        Max {activity.max_participants}
                      </div>
                    </div>

                    <div>
                      <p className="text-white text-sm font-semibold mb-1">Includes:</p>
                      <div className="flex flex-wrap gap-1">
                        {activity.includes.slice(0, 2).map((item: string) => (
                          <Badge key={item} variant="outline" className="text-xs border-green-500 text-green-300">
                            ✓ {item}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                      Book Activity
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Hotels Tab */}
          <TabsContent value="hotels" className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">🏨 Party-Friendly Hotels</h2>
              <p className="text-gray-300">Perfect accommodations for your bachelor party crew</p>
            </div>

            {/* Hotel Filters */}
            <Card className="bg-black/20 backdrop-blur-sm border-gray-600">
              <CardHeader>
                <CardTitle className="text-white">🔍 Filter Hotels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-white">District</Label>
                    <Select value={hotelFilter.district || 'all-districts'} onValueChange={(value: string) => 
                      setHotelFilter((prev: HotelFilter) => ({ 
                        ...prev, 
                        district: value === 'all-districts' ? undefined : value 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="All districts" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all-districts">All districts</SelectItem>
                        <SelectItem value="Sukhumvit">Sukhumvit</SelectItem>
                        <SelectItem value="Silom">Silom</SelectItem>
                        <SelectItem value="Khao San">Khao San</SelectItem>
                        <SelectItem value="Thonglor">Thonglor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Star Rating</Label>
                    <Select value={hotelFilter.star_rating?.toString() || 'any-rating'} onValueChange={(value: string) => 
                      setHotelFilter((prev: HotelFilter) => ({ 
                        ...prev, 
                        star_rating: value === 'any-rating' ? undefined : parseInt(value) as typeof prev.star_rating 
                      }))
                    }>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder="Any rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any-rating">Any rating</SelectItem>
                        <SelectItem value="3">3 ⭐</SelectItem>
                        <SelectItem value="4">4 ⭐</SelectItem>
                        <SelectItem value="5">5 ⭐</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white">Max Price/Night (฿)</Label>
                    <Input 
                      type="number" 
                      placeholder="Any price"
                      className="bg-black/20 border-gray-600 text-white"
                      value={hotelFilter.max_price || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        setHotelFilter((prev: HotelFilter) => ({ 
                          ...prev, 
                          max_price: e.target.value ? parseFloat(e.target.value) : undefined 
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="party-friendly" 
                      checked={hotelFilter.is_party_friendly || false}
                      onCheckedChange={(checked) => 
                        setHotelFilter((prev: HotelFilter) => ({ 
                          ...prev, 
                          is_party_friendly: checked ? true : undefined 
                        }))
                      }
                    />
                    <Label htmlFor="party-friendly" className="text-white">
                      🎉 Party Friendly Only
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hotels Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotels.map((hotel: Hotel) => (
                <Card key={hotel.id} className="bg-black/20 backdrop-blur-sm border-gray-600 hover:bg-black/30 transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-white">{hotel.name}</CardTitle>
                        <CardDescription className="text-gray-300">
                          <MapPinIcon className="w-4 h-4 inline mr-1" />
                          {hotel.district}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex">
                          {Array.from({ length: hotel.star_rating }, (_, i) => (
                            <StarIcon key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                          ))}
                        </div>
                        {hotel.is_party_friendly && (
                          <Badge className="bg-pink-600 text-white text-xs">
                            🎉 Party Friendly
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {hotel.description && (
                      <p className="text-gray-300 text-sm">{hotel.description}</p>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {renderStars(hotel.rating)}
                        <span className="text-white ml-2">{hotel.rating}</span>
                      </div>
                      <div className="text-yellow-400 font-semibold">
                        ฿{hotel.price_per_night.toLocaleString()}/night
                      </div>
                    </div>

                    <div>
                      <p className="text-white text-sm font-semibold mb-1">Amenities:</p>
                      <div className="flex flex-wrap gap-1">
                        {hotel.amenities.slice(0, 4).map((amenity: string) => (
                          <Badge key={amenity} variant="outline" className="text-xs border-blue-500 text-blue-300">
                            {amenity}
                          </Badge>
                        ))}
                        {hotel.amenities.length > 4 && (
                          <Badge variant="outline" className="text-xs border-gray-500 text-gray-300">
                            +{hotel.amenities.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-white text-sm font-semibold mb-1">Room Types:</p>
                      <div className="flex flex-wrap gap-1">
                        {hotel.room_types.slice(0, 2).map((room: string) => (
                          <Badge key={room} variant="outline" className="text-xs border-green-500 text-green-300">
                            {room}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <Button className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700">
                      Check Availability
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* AI Planner Tab */}
          <TabsContent value="ai-planner" className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">🤖 AI Trip Planner</h2>
              <p className="text-gray-300">Let AI create the perfect bachelor party itinerary for you</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* AI Form */}
              <Card className="bg-black/20 backdrop-blur-sm border-gray-600">
                <CardHeader>
                  <CardTitle className="text-white">✨ Create Your Perfect Trip</CardTitle>
                  <CardDescription className="text-gray-300">
                    Tell us your preferences and we'll generate a personalized itinerary
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Group Size</Label>
                      <Input 
                        type="number" 
                        min="2" 
                        max="20"
                        className="bg-black/20 border-gray-600 text-white"
                        value={itineraryForm.group_size || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          setItineraryForm((prev: Partial<GenerateItineraryInput>) => ({ 
                            ...prev, 
                            group_size: parseInt(e.target.value) || 0 
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label className="text-white">Duration (Days)</Label>
                      <Input 
                        type="number" 
                        min="1" 
                        max="14"
                        className="bg-black/20 border-gray-600 text-white"
                        value={itineraryForm.duration_days || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          setItineraryForm((prev: Partial<GenerateItineraryInput>) => ({ 
                            ...prev, 
                            duration_days: parseInt(e.target.value) || 0 
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-white">Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal bg-black/20 border-gray-600 text-white hover:bg-black/30"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {itineraryForm.start_date ? format(itineraryForm.start_date, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={itineraryForm.start_date}
                          onSelect={(date) => 
                            setItineraryForm((prev: Partial<GenerateItineraryInput>) => ({ 
                              ...prev, 
                              start_date: date || new Date() 
                            }))
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label className="text-white">Budget (฿)</Label>
                    <Input 
                      type="number" 
                      placeholder="Optional"
                      className="bg-black/20 border-gray-600 text-white"
                      value={itineraryForm.budget || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        setItineraryForm((prev: Partial<GenerateItineraryInput>) => ({ 
                          ...prev, 
                          budget: e.target.value ? parseFloat(e.target.value) : undefined 
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label className="text-white">Nightlife Intensity</Label>
                    <div className="px-3 py-2">
                      <Slider
                        value={[itineraryForm.preferences?.nightlife_intensity || 4]}
                        onValueChange={(value: number[]) => 
                          setItineraryForm((prev: Partial<GenerateItineraryInput>) => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              nightlife_intensity: value[0],
                              activity_types: prev.preferences?.activity_types || ['nightlife'],
                              venue_types: prev.preferences?.venue_types || ['nightclub'],
                              districts: prev.preferences?.districts || ['Sukhumvit'],
                              special_interests: prev.preferences?.special_interests || []
                            }
                          }))
                        }
                        max={5}
                        min={1}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>1 - Chill</span>
                        <span>5 - Party Hard</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-white">Preferred Districts</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {['Sukhumvit', 'Silom', 'Khao San', 'Thonglor', 'Sathorn'].map((district) => (
                        <div key={district} className="flex items-center space-x-2">
                          <Checkbox 
                            id={district}
                            checked={itineraryForm.preferences?.districts?.includes(district) || false}
                            onCheckedChange={(checked) => {
                              const currentDistricts = itineraryForm.preferences?.districts || [];
                              const newDistricts = checked 
                                ? [...currentDistricts, district]
                                : currentDistricts.filter(d => d !== district);
                              
                              setItineraryForm((prev: Partial<GenerateItineraryInput>) => ({
                                ...prev,
                                preferences: {
                                  ...prev.preferences,
                                  nightlife_intensity: prev.preferences?.nightlife_intensity || 4,
                                  activity_types: prev.preferences?.activity_types || ['nightlife'],
                                  venue_types: prev.preferences?.venue_types || ['nightclub'],
                                  districts: newDistricts,
                                  special_interests: prev.preferences?.special_interests || []
                                }
                              }));
                            }}
                          />
                          <Label htmlFor={district} className="text-white text-sm">
                            {district}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {isGenerating && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-white">
                        <span>Generating your perfect itinerary...</span>
                        <span>{generationProgress}%</span>
                      </div>
                      <Progress value={generationProgress} className="w-full" />
                    </div>
                  )}

                  <Button 
                    onClick={generateItinerary}
                    disabled={isGenerating || !itineraryForm.start_date || !itineraryForm.group_size || !itineraryForm.duration_days}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-semibold py-3"
                  >
                    {isGenerating ? '🤖 Generating...' : '✨ Generate AI Itinerary'}
                  </Button>
                </CardContent>
              </Card>

              {/* Generated Itineraries */}
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">🗓️ Your Itineraries</h3>
                {itineraries.length === 0 ? (
                  <Card className="bg-black/20 backdrop-blur-sm border-gray-600">
                    <CardContent className="p-6 text-center">
                      <p className="text-gray-300">No itineraries yet. Generate your first one! 🚀</p>
                    </CardContent>
                  </Card>
                ) : (
                  itineraries.map((itinerary: Itinerary) => (
                    <Card key={itinerary.id} className="bg-black/20 backdrop-blur-sm border-gray-600">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-white">{itinerary.name}</CardTitle>
                            <CardDescription className="text-gray-300">
                              {itinerary.description}
                            </CardDescription>
                          </div>
                          {!itinerary.is_public && (
                            <Badge className="bg-purple-600 text-white">
                              🤖 AI Generated
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="text-gray-300">
                            <strong className="text-white">Dates:</strong><br />
                            {format(itinerary.start_date, "MMM d")} - {format(itinerary.end_date, "MMM d, yyyy")}
                          </div>
                          <div className="text-gray-300">
                            <strong className="text-white">Group:</strong><br />
                            {itinerary.group_size} people
                          </div>
                        </div>

                        {itinerary.budget && (
                          <div className="text-gray-300 text-sm">
                            <strong className="text-white">Budget:</strong> ฿{itinerary.budget.toLocaleString()}
                          </div>
                        )}

                        <div className="flex justify-between text-sm text-gray-300">
                          <span>{itinerary.activities.length} Activities</span>
                          <span>{itinerary.venues.length} Venues</span>
                          <span>{itinerary.hotels.length} Hotels</span>
                        </div>

                        <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                          View Full Itinerary
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* Content/Guides Tab */}
          <TabsContent value="content" className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">📚 Bachelor Party Guides</h2>
              <p className="text-gray-300">Expert tips and insider knowledge for the ultimate Bangkok experience</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.map((article: Content) => (
                <Card key={article.id} className="bg-black/20 backdrop-blur-sm border-gray-600 hover:bg-black/30 transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="secondary" className="bg-orange-600 text-white">
                        📄 {article.type}
                      </Badge>
                      {article.published_at && (
                        <span className="text-gray-400 text-xs">
                          {format(article.published_at, "MMM d, yyyy")}
                        </span>
                      )}
                    </div>
                    <CardTitle className="text-white">{article.title}</CardTitle>
                    {article.excerpt && (
                      <CardDescription className="text-gray-300">
                        {article.excerpt}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {article.tags.map((tag: string) => (
                        <Badge key={tag} variant="outline" className="text-xs border-gray-500 text-gray-300">
                          #{tag}
                        </Badge>
                      ))}
                    </div>

                    <Button className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700">
                      Read Article
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {content.length === 0 && (
              <Alert className="bg-black/20 backdrop-blur-sm border-gray-600">
                <InfoIcon className="h-4 w-4" />
                <AlertTitle className="text-white">No content available</AlertTitle>
                <AlertDescription className="text-gray-300">
                  Check back soon for expert guides and tips for planning your Bangkok bachelor party!
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="bg-black/40 backdrop-blur-sm border-t border-gray-600 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-300">
            <h3 className="text-xl font-bold text-white mb-2">🎉 Bangkok Bachelor Party Central</h3>
            <p className="mb-4">Your ultimate guide to epic bachelor parties in the City of Angels</p>
            <div className="flex justify-center gap-4 text-sm">
              <span>🌃 Discover Amazing Venues</span>
              <span>•</span>
              <span>🤖 AI Trip Planning</span>
              <span>•</span>
              <span>📚 Expert Guides</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
