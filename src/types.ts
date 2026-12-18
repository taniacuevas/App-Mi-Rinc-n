export type TabId = 'inicio' | 'peliculas' | 'libros' | 'juegos' | 'comida' | 'perfil';

export type MovieGenre = 'Acción' | 'Ciencia Ficción' | 'Thriller' | 'Comedia' | 'Animación';

export interface MediaPalette {
  from: string;
  via?: string;
  to: string;
  accent: string;
}

export interface MediaGalleryItem {
  id: string;
  label: string;
  caption: string;
  imageUrl?: string;
  artworkVariant?: string;
  palette: MediaPalette;
}

export interface Movie {
  id: string;
  title: string;
  year: number;
  duration: string;
  rating: number;
  genre: MovieGenre;
  director: string;
  synopsis: string;
  trailerYoutubeId: string;
  trailerCaption: string;
  imageUrl?: string;
  artworkVariant?: string;
  palette: MediaPalette;
  gallery: MediaGalleryItem[];
  featured?: boolean;
}

export type BookGenre = 'Romance' | 'Fantasía' | 'Misterio' | 'Contemporánea';
export type BookReadingStatus = 'Quiero leer' | 'Leyendo' | 'Leído';

export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  pages: number;
  rating: number;
  genre: BookGenre;
  synopsis: string;
  miniSummary: string;
  imageUrl?: string;
  artworkVariant?: string;
  backdropUrl?: string;
  backdropVariant?: string;
  palette: MediaPalette;
  gallery: MediaGalleryItem[];
  featured?: boolean;
}

export type GameGenre = 'RPG' | 'Aventura' | 'Acción' | 'Cozy' | 'Indie';
export type GamePlatform = 'Switch' | 'PS5' | 'PC' | 'Xbox';

export type MiniGameId = 'snake' | 'memory' | 'tictactoe' | 'trivia' | 'dodge' | '2048';

export type MiniGameHighScores = Record<MiniGameId, number>;

export interface VideoGame {
  id: string;
  title: string;
  studio: string;
  year: number;
  rating: number;
  genre: GameGenre;
  platforms: GamePlatform[];
  synopsis: string;
  imageUrl?: string;
  artworkVariant?: string;
  palette: MediaPalette;
  gallery: MediaGalleryItem[];
  playStoreName: string;
  playUrl: string;
  playableMiniGameId?: MiniGameId;
  featured?: boolean;
}

export type CuisineCategory =
  | 'Pizza'
  | 'Hamburguesas'
  | 'Sushi'
  | 'Mexicana'
  | 'Italiana'
  | 'Asiática'
  | 'Postres'
  | 'Saludable';

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  artworkVariant?: string;
  palette: {
    from: string;
    to: string;
    accent: string;
  };
  isPopular?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  cuisineCategory: CuisineCategory;
  deliveryTime: string;
  deliveryFee: number;
  rating: number;
  tagline: string;
  imageUrl?: string;
  artworkVariant?: string;
  palette: MediaPalette;
  menu: MenuItem[];
}

export interface CartItem {
  menuItem: MenuItem;
  restaurantName: string;
  quantity: number;
}

export type AddressPreset = 'Casa' | 'Trabajo' | 'Otra ubicación';

export interface DeliveryAddress {
  preset: AddressPreset;
  label: string;
  street: string;
  details: string;
  notes?: string;
}

export type OrderStatus = 'Preparando' | 'En camino' | 'Entregado';

export interface ActiveOrder {
  id: string;
  restaurantName: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  address: DeliveryAddress;
  status: OrderStatus;
  createdAt: string;
  etaMinutes: number;
}

export interface UserProfile {
  name: string;
  giftMessage: string;
  avatarUrl: string;
  email: string;
  phone: string;
  defaultStreet: string;
  defaultDetails: string;
  favoriteMovieGenres: MovieGenre[];
  favoriteBookGenres: BookGenre[];
  favoriteGameGenres: GameGenre[];
}
