import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./Models/User.js";
import Package from "./Models/Package.js";
import Booking from "./Models/Booking.js";
import { connectDB } from "./Config/db.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log("Clearing existing data...");
    await User.deleteMany();
    await Package.deleteMany();
    await Booking.deleteMany();

    console.log("Seeding Users...");
    const admin = await User.create({
      name: "Admin TravelWorld",
      email: "admin@travelworld.com",
      password: "Admin@123",
      role: "admin",
      phone: "+91 9877653215",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
    });

    const user1 = await User.create({
      name: "Rohit",
      email: "rohit@example.com",
      password: "Rohit@123",
      role: "user",
      phone: "+91 8954783265",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80"
    });

    const user2 = await User.create({
      name: "Jay",
      email: "jay@example.com",
      password: "Jay@123",
      role: "user",
      phone: "+91 7845653259",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80"
    });

    console.log("Seeding Packages...");
    const packages = await Package.insertMany([
      {
        title: "Goa Tropical Beach & Nightlife Escape",
        destination: "Goa, India",
        category: "Beach",
        price: 18500,
        duration: 5,
        availableSeats: 14,
        maxSeats: 20,
        description:
          "Experience the sun-kissed shores of North & South Goa with private beach cabanas, authentic Konkani seafood, sunset catamaran cruises, and vibrant nightlife.",
        images: [
          "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Baga & Calangute Beach watersports",
          "Dudhsagar Waterfalls jungle safari",
          "Sunset luxury yacht dinner party",
          "Old Goa Latin Quarter heritage walk"
        ],
        inclusions: [
          "4-Star Beachfront Resort Stay",
          "Buffet Breakfast & Welcome Drinks",
          "Private AC Cab for Sightseeing",
          "Watersports Pass (Jet Ski & Parasailing)"
        ],
        exclusions: ["Airfare to Dabolim/Mopa", "Personal bar expenses", "Discretionary tips"],
        itinerary: [
          { day: 1, title: "Arrival & Beach Sunset", description: "Airport pickup, check-in at beachfront resort, relax by poolside and evening sunset walk at Anjuna." },
          { day: 2, title: "North Goa Sightseeing", description: "Explore Aguada Fort, Chapora Fort, water sports at Calangute and lively beach club dinner." },
          { day: 3, title: "South Goa & Spice Plantation", description: "Visit Basilica of Bom Jesus, Sahakari Spice Farm lunch, and pristine Palolem beach." },
          { day: 4, title: "Dudhsagar Waterfall Jeep Trek", description: "Thrilling 4x4 jungle drive through Mollem National Park and swim under cascading waterfalls." },
          { day: 5, title: "Souvenir Shopping & Departure", description: "Panaji market shopping for cashews and feni before transfer to the airport." }
        ],
        rating: 4.8,
        numReviews: 42,
        isActive: true
      },
      {
        title: "Romantic Bali Honeymoon & Private Villa Sanctuary",
        destination: "Bali, Indonesia",
        category: "Honeymoon",
        price: 49500,
        duration: 7,
        availableSeats: 8,
        maxSeats: 12,
        description:
          "An idyllic romantic getaway in Ubud & Seminyak. Indulge in private infinity pools, floating floral breakfasts, Balinese couple spa therapies, and Mount Batur sunrise panoramas.",
        images: [
          "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Private pool villa in lush Ubud jungle",
          "Romantic cliffside candlelit seafood dinner in Jimbaran",
          "Tegalalang Rice Terraces & Jungle Swing",
          "Uluwatu Temple Sunset & Kecak Dance performance"
        ],
        inclusions: [
          "6 Nights Luxury Villa with Private Pool",
          "Floating Flower Breakfast Experience",
          "90-min Traditional Couple Massage",
          "Dedicated Private English-speaking Chauffeur"
        ],
        exclusions: ["International flights", "Indonesia Visa on Arrival fee", "Personal expenses"],
        itinerary: [
          { day: 1, title: "Arrival in Denpasar", description: "Warm Balinese flower greeting, VIP private transfer to Ubud pool villa." },
          { day: 2, title: "Ubud Culture & Sacred Monkey Forest", description: "Stroll through royal palace, monkey sanctuary, and organic cafe lunch." },
          { day: 3, title: "Tegalalang & Romantic Jungle Swing", description: "Iconic couple photography among rice terraces and river valley swing." },
          { day: 4, title: "Transfer to Seminyak & Spa Day", description: "Check in to beachside suite, followed by rejuvenation herbal couple massage." },
          { day: 5, title: "Nusa Penida Island Tour", description: "Fast boat cruise to Kelingking T-Rex cliff and snorkeling with manta rays." },
          { day: 6, title: "Uluwatu Cliff & Jimbaran Feast", description: "Spectacular fire dance at sunset and candlelit dinner on the beach sand." },
          { day: 7, title: "Farewell Bali", description: "Leisurely brunch, handicraft shopping, and airport transfer." }
        ],
        rating: 4.9,
        numReviews: 67,
        isActive: true
      },
      {
        title: "Swiss Alps & Scenic Glacier Express Expedition",
        destination: "Interlaken & Zermatt, Switzerland",
        category: "Mountain",
        price: 92000,
        duration: 6,
        availableSeats: 6,
        maxSeats: 15,
        description:
          "Traverse the majestic snow-capped peaks of Switzerland. Ride the world-famous Glacier Express train, visit the Top of Europe Jungfraujoch, and marvel at the iconic Matterhorn.",
        images: [
          "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Jungfraujoch 3454m Cogwheel Train to Top of Europe",
          "Glacier Express panoramic rail journey",
          "Matterhorn viewing from Gornergrat ridge",
          "Authentic Swiss cheese fondue in alpine village"
        ],
        inclusions: [
          "Swiss Travel Rail Pass (First Class)",
          "5 Nights 4-Star Alpine Chalet Lodging",
          "Daily Swiss Buffet Breakfast & 3 Dinners",
          "Mountain Cableway Excursion Tickets"
        ],
        exclusions: ["Schengen visa fees", "Ski equipment rental", "International flights"],
        itinerary: [
          { day: 1, title: "Zurich to Lucerne", description: "Arrival in Zurich, train to lakeside Lucerne, Chapel Bridge walk." },
          { day: 2, title: "Mount Titlis Rotair Cableway", description: "Revolving cable car, glacier cliff walk suspension bridge, snow park fun." },
          { day: 3, title: "Interlaken & Jungfraujoch", description: "Ascend to high alpine ice palace and Sphinx observation terrace." },
          { day: 4, title: "Glacier Express to Zermatt", description: "Panoramic train windows showcasing viaducts, gorges, and pristine valleys." },
          { day: 5, title: "Matterhorn & Gornergrat", description: "Unrivaled views of the world's most famous peak and alpine reflection lakes." },
          { day: 6, title: "Geneva Transfer & Departure", description: "Scenic rail return to Geneva International Airport." }
        ],
        rating: 4.9,
        numReviews: 38,
        isActive: true
      },
      {
        title: "Dubai Ultra Luxury Sky & Desert Safari",
        destination: "Dubai, United Arab Emirates",
        category: "Luxury",
        price: 58000,
        duration: 5,
        availableSeats: 10,
        maxSeats: 16,
        description:
          "Embrace the futuristic skyline and Arabian splendor of Dubai. Private yacht marina cruise, Burj Khalifa top floor entry, red dune quad-biking, and gourmet Bedouin desert camp dining.",
        images: [
          "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Burj Khalifa 148th Floor VIP Lounge & Observation",
          "Private 50-ft Luxury Yacht cruise along Dubai Marina",
          "VIP 4x4 Red Dunes Bashing & Tanoura show banquet",
          "Helicopter tour over Palm Jumeirah & Atlantis"
        ],
        inclusions: [
          "5-Star Downtown Dubai Hotel Accommodation",
          "Private Luxury SUV airport transfers",
          "Daily international breakfast buffet",
          "Desert Safari BBQ dinner & Shisha lounge pass"
        ],
        exclusions: ["UAE Tourist Visa", "Personal shopping at Dubai Mall", "Alcoholic beverages"],
        itinerary: [
          { day: 1, title: "Arrival & Marina Lights", description: "Limousine greeting at DXB, check-in, evening private yacht cruise." },
          { day: 2, title: "Modern Dubai & Burj Khalifa", description: "Dubai Frame, Museum of the Future, and Burj Khalifa sky deck." },
          { day: 3, title: "Desert Safari Extravaganza", description: "Thrilling dune bashing, sandboarding, camel rides, and belly dance feast." },
          { day: 4, title: "Palm Jumeirah & Atlantis Aquaventure", description: "Monorail ride, helicopter flight, and world-class water park." },
          { day: 5, title: "Gold & Spice Souk & Departure", description: "Traditional abra boat crossing in Old Dubai and departure." }
        ],
        rating: 4.8,
        numReviews: 53,
        isActive: true
      },
      {
        title: "Kyoto & Tokyo Traditional Heritage & Cherry Blossoms",
        destination: "Kyoto & Tokyo, Japan",
        category: "Heritage",
        price: 76000,
        duration: 7,
        availableSeats: 5,
        maxSeats: 10,
        description:
          "Immerse yourself in Japan's rich tapestry of ancient shrines and neon metropolises. Walk through Fushimi Inari torii gates, participate in authentic tea ceremonies, and ride the Shinkansen bullet train.",
        images: [
          "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Fushimi Inari Taisha 10,000 orange Torii gate walk",
          "Shinkansen bullet train ride past Mount Fuji",
          "Authentic kimono dress-up & Zen matcha tea ceremony",
          "Akihabara & Shibuya Crossing guided nightlife"
        ],
        inclusions: [
          "7-Day Japan Rail Pass",
          "6 Nights Boutique Ryokan & Tokyo City Hotel",
          "Traditional Kaiseki Multicourse Dinner",
          "Local Bilingual Culture Guide"
        ],
        exclusions: ["Japan visa expenses", "Baggage courier beyond 1 piece", "Flights"],
        itinerary: [
          { day: 1, title: "Tokyo Arrival", description: "Arrive at Haneda/Narita, check in at Shinjuku, welcome izakaya dinner." },
          { day: 2, title: "Tokyo High Tech & Historic Asakusa", description: "Senso-ji Temple, teamLab digital art museum, and Shibuya sky." },
          { day: 3, title: "Bullet Train to Kyoto", description: "Travel at 320km/h past Mount Fuji, check in at traditional ryokan." },
          { day: 4, title: "Kyoto Golden Pavilion & Arashiyama", description: "Kinkaku-ji temple and magical bamboo grove stroll." },
          { day: 5, title: "Gion Geisha District & Tea Ceremony", description: "Fushimi Inari hike, historic Gion alleyways, and ceremonial green tea." },
          { day: 6, title: "Nara Deer Park Excursion", description: "Feed friendly bowing deer at Todai-ji Great Buddha temple." },
          { day: 7, title: "Osaka Street Food & Departure", description: "Dotonbori takoyaki and transfer to Kansai Airport." }
        ],
        rating: 4.9,
        numReviews: 29,
        isActive: true
      },
      {
        title: "Himalayan High Altitude Trek & River Rafting",
        destination: "Manali & Leh Ladakh, India",
        category: "Adventure",
        price: 24000,
        duration: 6,
        availableSeats: 3, // Low seats for concurrency testing!
        maxSeats: 12,
        description:
          "For adrenaline seekers: cross soaring Rohtang Pass, raft down the roaring white waters of Beas River, camp beneath starry skies in Pangong Tso, and conquer ATV trails.",
        images: [
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Grade 4 White Water Rafting in Kullu Valley",
          "High altitude camping at Chandra Taal glacial lake",
          "Solang Valley Paragliding & ATV quad expedition",
          "Night stargazing bonfire sessions with live folk music"
        ],
        inclusions: [
          "All Alpine Camping Tents & Sleeping Bags",
          "Experienced Mountaineering Certified Guides",
          "All Meals (High protein trek diet)",
          "Safety Gear, Oxygen cylinders & First-Aid"
        ],
        exclusions: ["Personal trekking boots/jackets", "Porters for extra bags", "Insurance"],
        itinerary: [
          { day: 1, title: "Manali Base Camp Check-in", description: "Acclimatization, gear check, and orientation briefing." },
          { day: 2, title: "Solang Valley Adventures", description: "Tandem paragliding, zorbing, and rock climbing drills." },
          { day: 3, title: "White Water Rafting", description: "14km thrilling rapid descent on the Beas river." },
          { day: 4, title: "Rohtang Pass & Atal Tunnel Trek", description: "Hike through snow corridors with panoramic Pir Panjal peaks." },
          { day: 5, title: "High Altitude Wilderness Camp", description: "Wilderness survival workshop, barbecue by bonfire, astrophotography." },
          { day: 6, title: "Descent & Farewell Gathering", description: "Return hike to town, hot springs dip at Vashisht, departure." }
        ],
        rating: 4.7,
        numReviews: 31,
        isActive: true
      },
      {
        title: "Maldives Overwater Villa & Coral Reef Haven",
        destination: "Male Atoll, Maldives",
        category: "Luxury",
        price: 88000,
        duration: 5,
        availableSeats: 4,
        maxSeats: 8,
        description:
          "Wake up above turquoise lagoons in your glass-bottom overwater bungalow. Snorkel alongside sea turtles and harmless reef sharks, savor all-inclusive island cuisine, and unwind in pure serenity.",
        images: [
          "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Private Overwater Villa with direct lagoon ladder access",
          "All-Inclusive gourmet dining & premium beverages",
          "Guided house reef snorkeling with marine biologists",
          "Sunset dolphin cruise with champagne"
        ],
        inclusions: [
          "4 Nights Luxury Water Villa Stay",
          "Return Seaplane transfer from Male Airport",
          "All meals, premium snacks, and beverages",
          "Complimentary water sport rentals (Kayak, Paddleboard)"
        ],
        exclusions: ["Spa treatments", "Scuba diving certification courses"],
        itinerary: [
          { day: 1, title: "Seaplane Flyover & Welcome", description: "Breathtaking seaplane flight over atolls, check into private overwater bungalow." },
          { day: 2, title: "Snorkel Safari & Lagoon Kayak", description: "Explore the house reef teeming with parrotfish, rays, and corals." },
          { day: 3, title: "Sunset Dolphin Cruise", description: "Sail out at twilight and watch pods of spinner dolphins leap." },
          { day: 4, title: "Floating Lagoon Lunch & Spa", description: "Indulge in an overwater massage and relaxing beach afternoon." },
          { day: 5, title: "Departure", description: "Farewell island breakfast and seaplane transfer to Velana International." }
        ],
        rating: 4.95,
        numReviews: 48,
        isActive: true
      },
      {
        title: "Kenya Maasai Mara Big Five Wildlife Safari",
        destination: "Maasai Mara National Reserve, Kenya",
        category: "Wildlife",
        price: 64000,
        duration: 5,
        availableSeats: 7,
        maxSeats: 12,
        description:
          "Witness nature's greatest spectacle on the African savanna. Search for lions, leopards, rhinos, elephants, and cape buffalo in custom open-roof 4x4 Land Cruisers with expert Maasai trackers.",
        images: [
          "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80"
        ],
        highlights: [
          "Sunrise Hot Air Balloon flight over wildebeest herds",
          "Big Five predator tracking with Maasai naturalists",
          "Mara River hippo and crocodile observation points",
          "Authentic Maasai cultural village cultural dance"
        ],
        inclusions: [
          "4 Nights Luxury Tented Safari Camp",
          "Daily 4x4 open-roof game drives",
          "All Maasai Mara national park conservation fees",
          "Full board safari meals (Breakfast, Bush Lunch, Dinner)"
        ],
        exclusions: ["Kenya e-Visa", "Hot air balloon optional add-on", "Tips for ranger guides"],
        itinerary: [
          { day: 1, title: "Nairobi to Maasai Mara", description: "Scenic flight from Wilson Airport, afternoon inaugural game drive, sundowner drinks." },
          { day: 2, title: "Full Day Big 5 Safari", description: "Dawn-to-dusk tracking of lion prides, cheetahs, and elephant herds across the plains." },
          { day: 3, title: "Mara River & Hippo Pools", description: "Picnic lunch under acacia trees overlooking Nile crocodiles and basking hippos." },
          { day: 4, title: "Maasai Boma Cultural Encounter", description: "Learn ancient fire-making, traditional warrior jumping, and beadwork." },
          { day: 5, title: "Final Dawn Drive & Departure", description: "Early morning sunrise game drive before flight back to Nairobi." }
        ],
        rating: 4.9,
        numReviews: 36,
        isActive: true
      }
    ]);

    console.log("Packages seeded successfully. (Bookings seeding skipped per configuration)");

    console.log("✅ Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedData();

