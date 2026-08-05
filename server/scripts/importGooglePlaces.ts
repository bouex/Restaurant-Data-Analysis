/**
 * Bootstraps the Restaurant table from Google Places API (New) Text Search.
 *
 * Requires GOOGLE_PLACES_API_KEY (Places API enabled, billing set up) in .env.
 * Run with: npm run import:places
 */
import "dotenv/config";
import { Region } from "@prisma/client";
import { prisma } from "../src/lib/prisma";

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

interface SearchArea {
  city: string;
  region: Region;
  query: string;
}

// A grid of Lebanese cities/neighborhoods, since one nationwide query would
// miss most results (Text Search caps out well before covering the country).
const SEARCH_AREAS: SearchArea[] = [
  { city: "Beirut - Hamra", region: "BEIRUT", query: "restaurants in Hamra, Beirut, Lebanon" },
  { city: "Beirut - Gemmayze", region: "BEIRUT", query: "restaurants in Gemmayze, Beirut, Lebanon" },
  { city: "Beirut - Mar Mikhael", region: "BEIRUT", query: "restaurants in Mar Mikhael, Beirut, Lebanon" },
  { city: "Beirut - Downtown", region: "BEIRUT", query: "restaurants in Downtown Beirut, Lebanon" },
  { city: "Beirut - Achrafieh", region: "BEIRUT", query: "restaurants in Achrafieh, Beirut, Lebanon" },
  { city: "Beirut - Verdun", region: "BEIRUT", query: "restaurants in Verdun, Beirut, Lebanon" },
  { city: "Jounieh", region: "MOUNT_LEBANON", query: "restaurants in Jounieh, Lebanon" },
  { city: "Byblos", region: "MOUNT_LEBANON", query: "restaurants in Byblos (Jbeil), Lebanon" },
  { city: "Batroun", region: "NORTH", query: "restaurants in Batroun, Lebanon" },
  { city: "Broummana", region: "MOUNT_LEBANON", query: "restaurants in Broummana, Lebanon" },
  { city: "Aley", region: "MOUNT_LEBANON", query: "restaurants in Aley, Lebanon" },
  { city: "Tripoli", region: "NORTH", query: "restaurants in Tripoli, Lebanon" },
  { city: "Zahle", region: "BEKAA", query: "restaurants in Zahle, Lebanon" },
  { city: "Saida", region: "SOUTH", query: "restaurants in Saida (Sidon), Lebanon" },
  { city: "Tyre", region: "SOUTH", query: "restaurants in Tyre (Sour), Lebanon" },
];

interface GooglePlace {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  priceLevel?: string;
  nationalPhoneNumber?: string;
  rating?: number;
  userRatingCount?: number;
  types?: string[];
  photos?: { name: string }[];
}

const PRICE_LEVEL_MAP: Record<string, number> = {
  PRICE_LEVEL_FREE: 0,
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

async function searchArea(area: SearchArea): Promise<GooglePlace[]> {
  const res = await fetch(TEXT_SEARCH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": API_KEY!,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.location,places.priceLevel,places.nationalPhoneNumber,places.rating,places.userRatingCount,places.types,places.photos",
    },
    body: JSON.stringify({ textQuery: area.query, languageCode: "en" }),
  });

  if (!res.ok) {
    throw new Error(`Places API error for "${area.query}": ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { places?: GooglePlace[] };
  return data.places ?? [];
}

function photoUrl(place: GooglePlace): string | undefined {
  const photo = place.photos?.[0];
  if (!photo) return undefined;
  return `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=800&key=${API_KEY}`;
}

async function upsertPlace(place: GooglePlace, area: SearchArea) {
  if (!place.displayName?.text || !place.location) return;

  await prisma.restaurant.upsert({
    where: { googlePlaceId: place.id },
    create: {
      googlePlaceId: place.id,
      name: place.displayName.text,
      address: place.formattedAddress ?? "",
      city: area.city,
      region: area.region,
      lat: place.location.latitude,
      lng: place.location.longitude,
      cuisineTags: (place.types ?? []).filter((t) => t !== "restaurant" && t !== "food" && t !== "point_of_interest"),
      priceLevel: place.priceLevel ? PRICE_LEVEL_MAP[place.priceLevel] : undefined,
      phone: place.nationalPhoneNumber,
      photoUrl: photoUrl(place),
      googleRating: place.rating,
      googleRatingCount: place.userRatingCount,
    },
    update: {
      name: place.displayName.text,
      address: place.formattedAddress ?? "",
      googleRating: place.rating,
      googleRatingCount: place.userRatingCount,
      photoUrl: photoUrl(place),
    },
  });
}

async function main() {
  if (!API_KEY) {
    console.error(
      "GOOGLE_PLACES_API_KEY is not set. Get one from the Google Cloud Console (enable the Places API and billing), then add it to server/.env."
    );
    process.exit(1);
  }

  let imported = 0;
  for (const area of SEARCH_AREAS) {
    console.log(`Searching: ${area.query}`);
    try {
      const places = await searchArea(area);
      for (const place of places) {
        await upsertPlace(place, area);
        imported += 1;
      }
      console.log(`  -> ${places.length} places`);
    } catch (err) {
      console.error(`  !! failed: ${(err as Error).message}`);
    }
    // Stay well under Places API rate limits between area queries.
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log(`Done. Upserted ${imported} restaurants across ${SEARCH_AREAS.length} areas.`);
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
