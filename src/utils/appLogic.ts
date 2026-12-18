import {
  Book,
  BookGenre,
  CartItem,
  CuisineCategory,
  DeliveryAddress,
  GameGenre,
  GamePlatform,
  Movie,
  MovieGenre,
  OrderStatus,
  Restaurant,
  UserProfile,
  VideoGame,
} from '../types';

export const MOVIE_GENRES_ORDERED: Array<'Acción' | 'Todas' | Exclude<MovieGenre, 'Acción'>> = [
  'Acción',
  'Todas',
  'Ciencia Ficción',
  'Thriller',
  'Comedia',
  'Animación',
];

export const BOOK_GENRES_ORDERED: Array<'Romance' | 'Todas' | Exclude<BookGenre, 'Romance'>> = [
  'Romance',
  'Todas',
  'Fantasía',
  'Misterio',
  'Contemporánea',
];

export const GAME_GENRES: Array<'Todos' | GameGenre> = [
  'Todos',
  'RPG',
  'Aventura',
  'Acción',
  'Cozy',
  'Indie',
];

export const GAME_PLATFORMS: Array<'Todas' | GamePlatform> = [
  'Todas',
  'Switch',
  'PS5',
  'PC',
  'Xbox',
];

export const CUISINE_FILTERS: Array<'Todas' | CuisineCategory> = [
  'Todas',
  'Pizza',
  'Hamburguesas',
  'Sushi',
  'Mexicana',
  'Italiana',
  'Asiática',
  'Saludable',
  'Postres',
];

export function filterMovies(
  movies: Movie[],
  genre: string,
  searchQuery: string,
  onlyFavorites: boolean,
  favoriteIds: string[]
): Movie[] {
  const normalized = searchQuery.trim().toLowerCase();
  const filtered = movies.filter((movie) => {
    if (onlyFavorites && !favoriteIds.includes(movie.id)) return false;
    if (genre !== 'Todas' && movie.genre !== genre) return false;
    if (!normalized) return true;
    return (
      movie.title.toLowerCase().includes(normalized) ||
      movie.synopsis.toLowerCase().includes(normalized) ||
      movie.director.toLowerCase().includes(normalized)
    );
  });

  // Keep Acción featured at the top when viewing Todas
  return [...filtered].sort((a, b) => {
    const aIsAction = a.genre === 'Acción' ? 0 : 1;
    const bIsAction = b.genre === 'Acción' ? 0 : 1;
    return aIsAction - bIsAction;
  });
}

export function filterBooks(
  books: Book[],
  genre: string,
  searchQuery: string,
  onlyFavorites: boolean,
  favoriteIds: string[]
): Book[] {
  const normalized = searchQuery.trim().toLowerCase();
  const filtered = books.filter((book) => {
    if (onlyFavorites && !favoriteIds.includes(book.id)) return false;
    if (genre !== 'Todas' && book.genre !== genre) return false;
    if (!normalized) return true;
    return (
      book.title.toLowerCase().includes(normalized) ||
      book.author.toLowerCase().includes(normalized) ||
      book.synopsis.toLowerCase().includes(normalized) ||
      book.miniSummary.toLowerCase().includes(normalized)
    );
  });

  // Keep Romance highlighted at the top when viewing Todas
  return [...filtered].sort((a, b) => {
    const aIsRomance = a.genre === 'Romance' ? 0 : 1;
    const bIsRomance = b.genre === 'Romance' ? 0 : 1;
    return aIsRomance - bIsRomance;
  });
}

export function filterGames(
  games: VideoGame[],
  genre: string,
  platform: string,
  searchQuery: string,
  onlyLibrary: boolean,
  libraryIds: string[]
): VideoGame[] {
  const normalized = searchQuery.trim().toLowerCase();
  return games.filter((game) => {
    if (onlyLibrary && !libraryIds.includes(game.id)) return false;
    if (genre !== 'Todos' && game.genre !== genre) return false;
    if (platform !== 'Todas' && !game.platforms.includes(platform as GamePlatform)) return false;
    if (!normalized) return true;
    return (
      game.title.toLowerCase().includes(normalized) ||
      game.studio.toLowerCase().includes(normalized) ||
      game.synopsis.toLowerCase().includes(normalized)
    );
  });
}

export function filterRestaurants(
  restaurants: Restaurant[],
  cuisineCategory: string,
  searchQuery: string
): Restaurant[] {
  const normalized = searchQuery.trim().toLowerCase();
  return restaurants.filter((restaurant) => {
    if (cuisineCategory !== 'Todas' && restaurant.cuisineCategory !== cuisineCategory) {
      return false;
    }
    if (!normalized) return true;
    const matchesRestaurant =
      restaurant.name.toLowerCase().includes(normalized) ||
      restaurant.cuisine.toLowerCase().includes(normalized) ||
      restaurant.tagline.toLowerCase().includes(normalized);
    const matchesDish = restaurant.menu.some(
      (dish) =>
        dish.name.toLowerCase().includes(normalized) ||
        dish.description.toLowerCase().includes(normalized)
    );
    return matchesRestaurant || matchesDish;
  });
}

export function toggleFavoriteId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function addItemToCart(
  cart: CartItem[],
  item: CartItem['menuItem'],
  restaurantName: string
): CartItem[] {
  const existing = cart.find((entry) => entry.menuItem.id === item.id);
  if (existing) {
    return cart.map((entry) =>
      entry.menuItem.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
    );
  }
  return [...cart, { menuItem: item, restaurantName, quantity: 1 }];
}

export function updateCartQuantity(cart: CartItem[], menuItemId: string, delta: number): CartItem[] {
  return cart
    .map((entry) =>
      entry.menuItem.id === menuItemId ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
}

export function calculateCartTotals(cart: CartItem[], deliveryFee: number) {
  const subtotal = cart.reduce((sum, entry) => sum + entry.menuItem.price * entry.quantity, 0);
  const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const appliedFee = itemCount > 0 ? deliveryFee : 0;
  const total = subtotal + appliedFee;
  return {
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee: Number(appliedFee.toFixed(2)),
    total: Number(total.toFixed(2)),
    itemCount,
  };
}

export function validateDeliveryAddress(address: DeliveryAddress): string | null {
  if (!address.street.trim() || address.street.trim().length < 5) {
    return 'Introduce una calle y número válidos para el envío.';
  }
  if (!address.details.trim()) {
    return 'Añade piso, puerta o indicaciones de entrega.';
  }
  return null;
}

export function validateProfileDraft(profile: UserProfile): string | null {
  if (!profile.name.trim() || profile.name.trim().length < 2) {
    return 'Introduce tu nombre (mínimo 2 caracteres).';
  }
  if (!profile.email.trim() || !profile.email.includes('@')) {
    return 'Introduce un correo electrónico válido.';
  }
  if (!profile.phone.trim() || profile.phone.trim().length < 6) {
    return 'Introduce un número de teléfono válido.';
  }
  if (!profile.defaultStreet.trim() || profile.defaultStreet.trim().length < 5) {
    return 'Introduce una dirección de entrega predeterminada válida.';
  }
  return null;
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus {
  if (current === 'Preparando') return 'En camino';
  return 'Entregado';
}

export function formatEuro(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}
