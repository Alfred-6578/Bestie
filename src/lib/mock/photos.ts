/**
 * MOCK food photos from Wikimedia Commons, used until real vendor photos exist.
 * Most are CC BY-SA 4.0, which REQUIRES crediting the author (the /credits page was removed; the credits are kept in docs/photo-credits.md).
 * Files live in public/mock/photos/ (640px-wide thumbnails).
 */
export type PhotoKey =
  | "abacha"
  | "akara"
  | "amala"
  | "dodo"
  | "dodo2"
  | "egusi"
  | "friedrice"
  | "jollof"
  | "jollof2"
  | "moimoi";

export const photoUrl = (key: PhotoKey) => `/mock/photos/${key}.jpg`;

export const PHOTO_CREDITS: { key: PhotoKey; title: string; author: string; license: string; source: string }[] = [
  { key: "abacha", title: "A plate of abacha (african salad) ready for consumption", author: "NiferO", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:A_plate_of_abacha_(african_salad)_ready_for_consumption.jpg" },
  { key: "akara", title: "Bean cake (Akara)", author: "Ceentia", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Bean_cake_(Akara).jpg" },
  { key: "amala", title: "Amala, ewedu and assorted meat", author: "Omolarabasirat", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Amala,_ewedu_and_assorted_meat.jpg" },
  { key: "dodo", title: "Dodo (Fried ripe plantains) and Chicken", author: "Adesolive", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Dodo(Fried_ripe_plantains)_and_Chicken.jpg" },
  { key: "dodo2", title: "Fried plantain (dodo)", author: "Obasi Ogbeyialu Precious", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Fried_plantain_(dodo).jpg" },
  { key: "egusi", title: "Egusi soup with pounded yam and assorted meats", author: "Onyenachi64", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Egusi_soup_with_pounded_yam_and_assorted_meats.jpg" },
  { key: "friedrice", title: "Nigerian Party Fried Rice with Salad and Fried Meat", author: "Johnnybam", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Nigerian_Party_Fried_Rice_with_Salad_and_Fried_Meat.jpg" },
  { key: "jollof", title: "Jollof rice with boiled egg and fried chicken", author: "daSupremo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Jollof_rice_with_boiled_egg_and_fried_chicken.jpg" },
  { key: "jollof2", title: "Ghana Jollof Rice with Chicken", author: "Queen Murja10", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Ghana_Jollof_Rice_with_Chicken.jpg" },
  { key: "moimoi", title: "Moi-moi with stew", author: "MOIBARDE", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Moi-moi_with_stew.jpg" },
];
