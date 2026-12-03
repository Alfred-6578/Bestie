/**
 * MOCK DATA for frontend development only. Vendors, dishes and prices are invented.
 * Area coordinates are approximate and only used to produce believable distances.
 * Replace with API calls once the backend exists.
 */
import type { Area, DishCategory, Vendor } from "@/lib/types";
import type { PhotoKey } from "./photos";

export const AREAS: Area[] = [
  { id: "independence-layout", name: "Independence Layout", lat: 6.455, lng: 7.515 },
  { id: "gra", name: "GRA", lat: 6.452, lng: 7.495 },
  { id: "new-haven", name: "New Haven", lat: 6.448, lng: 7.522 },
  { id: "ogui", name: "Ogui", lat: 6.438, lng: 7.497 },
  { id: "uwani", name: "Uwani", lat: 6.427, lng: 7.494 },
  { id: "achara-layout", name: "Achara Layout", lat: 6.418, lng: 7.503 },
  { id: "asata", name: "Asata", lat: 6.44, lng: 7.488 },
  { id: "coal-camp", name: "Coal Camp", lat: 6.433, lng: 7.48 },
  { id: "trans-ekulu", name: "Trans-Ekulu", lat: 6.475, lng: 7.51 },
  { id: "abakpa", name: "Abakpa Nike", lat: 6.49, lng: 7.53 },
  { id: "emene", name: "Emene", lat: 6.475, lng: 7.59 },
];

export const VENDORS: Vendor[] = [
  { id: "v1", name: "Mama Nkechi's Kitchen", areaId: "independence-layout", lat: 6.457, lng: 7.517, verified: true, rating: 4.7, ratingCount: 212, opensAt: "08:00", closesAt: "19:00", isOpen: true, deliveryFee: 400, etaMinutes: 25 },
  { id: "v2", name: "Nne Ada Abacha Spot", areaId: "new-haven", lat: 6.447, lng: 7.524, verified: true, rating: 4.8, ratingCount: 340, opensAt: "11:00", closesAt: "21:00", isOpen: true },
  { id: "v3", name: "Ogui Road Canteen", areaId: "ogui", lat: 6.439, lng: 7.499, verified: true, rating: 4.5, ratingCount: 158, opensAt: "07:00", closesAt: "18:00", isOpen: true, deliveryFee: 300, etaMinutes: 30 },
  { id: "v4", name: "Coal Camp Mama Put", areaId: "coal-camp", lat: 6.434, lng: 7.481, verified: false, rating: 4.3, ratingCount: 64, opensAt: "07:00", closesAt: "16:00", isOpen: true, deliveryFee: 350, etaMinutes: 20 },
  { id: "v5", name: "Iya Basira Amala Joint", areaId: "uwani", lat: 6.428, lng: 7.495, verified: true, rating: 4.6, ratingCount: 97, opensAt: "10:00", closesAt: "20:00", isOpen: true, deliveryFee: 400, etaMinutes: 35 },
  { id: "v6", name: "UNEC Gate Canteen", areaId: "gra", lat: 6.451, lng: 7.493, verified: true, rating: 4.4, ratingCount: 410, opensAt: "07:00", closesAt: "21:00", isOpen: true, deliveryFee: 250, etaMinutes: 20 },
  { id: "v7", name: "Trans-Ekulu Breakfast Stop", areaId: "trans-ekulu", lat: 6.476, lng: 7.511, verified: false, rating: 4.2, ratingCount: 38, opensAt: "06:00", closesAt: "12:00", isOpen: false, deliveryFee: 450, etaMinutes: 30 },
  { id: "v8", name: "Achara Suya & Grills", areaId: "achara-layout", lat: 6.419, lng: 7.504, verified: true, rating: 4.6, ratingCount: 129, opensAt: "17:00", closesAt: "23:00", isOpen: false, deliveryFee: 500, etaMinutes: 40 },
  { id: "v9", name: "Abakpa Mama Chidi", areaId: "abakpa", lat: 6.491, lng: 7.531, verified: true, rating: 4.5, ratingCount: 76, opensAt: "08:00", closesAt: "20:00", isOpen: true, deliveryFee: 450, etaMinutes: 35 },
  { id: "v10", name: "Emene Junction Foods", areaId: "emene", lat: 6.474, lng: 7.588, verified: false, rating: 4.1, ratingCount: 22, opensAt: "09:00", closesAt: "19:00", isOpen: true, deliveryFee: 600, etaMinutes: 45 },
];

export type RawDish = {
  id: string;
  vendorId: string;
  name: string;
  price: number;
  category: DishCategory;
  /** Minutes since the vendor last confirmed this price. */
  updatedMinsAgo: number;
  available: boolean;
  popularity: number;
  /** Mock photo; omitted when no matching photo exists (UI falls back to a placeholder tone). */
  photo?: PhotoKey;
};

export const RAW_DISHES: RawDish[] = [
  { id: "d1", vendorId: "v1", name: "Jollof rice, chicken & plantain", price: 2500, category: "rice", updatedMinsAgo: 40, available: true, popularity: 95, photo: "jollof" },
  { id: "d2", vendorId: "v1", name: "White rice & ofe akwu", price: 1800, category: "rice", updatedMinsAgo: 40, available: true, popularity: 70, photo: "jollof2" },
  { id: "d3", vendorId: "v1", name: "Fried rice & turkey", price: 3500, category: "rice", updatedMinsAgo: 40, available: true, popularity: 65, photo: "friedrice" },
  { id: "d4", vendorId: "v2", name: "Abacha & ugba with fish", price: 1800, category: "snacks", updatedMinsAgo: 15, available: true, popularity: 92, photo: "abacha" },
  { id: "d5", vendorId: "v2", name: "Abacha special (with ponmo)", price: 1500, category: "snacks", updatedMinsAgo: 15, available: true, popularity: 80, photo: "abacha" },
  { id: "d6", vendorId: "v3", name: "Ofe onugbu & 2 wraps of fufu", price: 3300, category: "swallow", updatedMinsAgo: 130, available: true, popularity: 88, photo: "egusi" },
  { id: "d7", vendorId: "v3", name: "Okro soup & garri", price: 1600, category: "swallow", updatedMinsAgo: 130, available: true, popularity: 60, photo: "egusi" },
  { id: "d8", vendorId: "v4", name: "Beans & dodo", price: 1200, category: "beans", updatedMinsAgo: 300, available: false, popularity: 55, photo: "dodo2" },
  { id: "d9", vendorId: "v4", name: "Rice & stew with egg", price: 1300, category: "rice", updatedMinsAgo: 60, available: true, popularity: 75, photo: "jollof2" },
  { id: "d10", vendorId: "v5", name: "Amala & ewedu with goat meat", price: 2800, category: "swallow", updatedMinsAgo: 25, available: true, popularity: 84, photo: "amala" },
  { id: "d11", vendorId: "v5", name: "Amala & gbegiri", price: 1700, category: "swallow", updatedMinsAgo: 25, available: true, popularity: 66, photo: "amala" },
  { id: "d12", vendorId: "v6", name: "Spaghetti jollof & egg", price: 1400, category: "rice", updatedMinsAgo: 10, available: true, popularity: 78, photo: "jollof2" },
  { id: "d13", vendorId: "v6", name: "Indomie & egg", price: 1100, category: "noodles", updatedMinsAgo: 10, available: true, popularity: 90 },
  { id: "d14", vendorId: "v6", name: "Zobo (50cl)", price: 300, category: "drinks", updatedMinsAgo: 10, available: true, popularity: 50 },
  { id: "d15", vendorId: "v7", name: "Akara & pap", price: 900, category: "breakfast", updatedMinsAgo: 480, available: true, popularity: 72, photo: "akara" },
  { id: "d16", vendorId: "v7", name: "Moi moi & pap", price: 1000, category: "breakfast", updatedMinsAgo: 480, available: true, popularity: 58, photo: "moimoi" },
  { id: "d17", vendorId: "v8", name: "Beef suya (₦1,500 pack)", price: 1500, category: "grills", updatedMinsAgo: 200, available: true, popularity: 86 },
  { id: "d18", vendorId: "v9", name: "Nsala soup & pounded yam", price: 3000, category: "swallow", updatedMinsAgo: 55, available: true, popularity: 74, photo: "egusi" },
  { id: "d19", vendorId: "v9", name: "Egusi soup & semo", price: 2200, category: "swallow", updatedMinsAgo: 55, available: true, popularity: 69, photo: "egusi" },
  { id: "d20", vendorId: "v10", name: "Ji mmanu (yam & palm oil sauce)", price: 1500, category: "breakfast", updatedMinsAgo: 90, available: true, popularity: 52, photo: "dodo" },
  { id: "d21", vendorId: "v3", name: "Chapman (bottle)", price: 700, category: "drinks", updatedMinsAgo: 130, available: true, popularity: 40 },
  { id: "d22", vendorId: "v8", name: "Goat meat pepper soup", price: 2500, category: "soup", updatedMinsAgo: 200, available: true, popularity: 82 },
  { id: "d23", vendorId: "v5", name: "Catfish pepper soup", price: 3000, category: "soup", updatedMinsAgo: 25, available: true, popularity: 77 },
  { id: "d24", vendorId: "v9", name: "Egusi soup (bowl, no swallow)", price: 1500, category: "soup", updatedMinsAgo: 55, available: true, popularity: 63, photo: "egusi" },
  // Beans, noodles and grills have no mock photos yet: cards fall back to the category cut-out.
  { id: "d25", vendorId: "v8", name: "Grilled catfish & plantain", price: 3500, category: "grills", updatedMinsAgo: 200, available: true, popularity: 70 },
  { id: "d26", vendorId: "v8", name: "Chicken suya (half pack)", price: 1800, category: "grills", updatedMinsAgo: 200, available: true, popularity: 76 },
  { id: "d27", vendorId: "v6", name: "Fried noodles & chicken", price: 1800, category: "noodles", updatedMinsAgo: 10, available: true, popularity: 68 },
  { id: "d28", vendorId: "v6", name: "Indomie special (egg & sausage)", price: 1500, category: "noodles", updatedMinsAgo: 10, available: true, popularity: 62 },
  { id: "d29", vendorId: "v4", name: "Ewa agoyin & agege bread", price: 800, category: "beans", updatedMinsAgo: 60, available: true, popularity: 71 },
  { id: "d30", vendorId: "v10", name: "Beans porridge & plantain", price: 1100, category: "beans", updatedMinsAgo: 90, available: true, popularity: 56 },
];
