import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Clapperboard, Gamepad2, Home, Utensils } from 'lucide-react';
import { BooksView } from './components/BooksView';
import { FoodView } from './components/FoodView';
import { GamesSubView, GamesView } from './components/GamesView';
import { HomeView } from './components/HomeView';
import { MoviesView } from './components/MoviesView';
import { ProfileView } from './components/ProfileView';
import {
  BOOKS_CATALOG,
  DEFAULT_PROFILE,
  GAMES_CATALOG,
  INITIAL_BOOK_STATUSES,
  INITIAL_FAVORITE_BOOKS,
  INITIAL_FAVORITE_FOODS,
  INITIAL_FAVORITE_GAMES,
  INITIAL_FAVORITE_MOVIES,
  INITIAL_MINIGAME_HIGH_SCORES,
  MOVIES_CATALOG,
  RESTAURANTS_CATALOG,
} from './data/mockCatalog';
import {
  ActiveOrder,
  BookReadingStatus,
  CartItem,
  DeliveryAddress,
  MenuItem,
  MiniGameHighScores,
  MiniGameId,
  TabId,
  UserProfile,
} from './types';
import {
  addItemToCart,
  calculateCartTotals,
  getNextOrderStatus,
  toggleFavoriteId,
  updateCartQuantity,
} from './utils/appLogic';
import { updateHighScore } from './utils/minigamesLogic';

const STORAGE_KEY = 'mi-rincon-irina-v2';

interface PersistedState {
  profile: UserProfile;
  favoriteMovieIds: string[];
  favoriteBookIds: string[];
  bookStatuses: Record<string, BookReadingStatus>;
  libraryGameIds: string[];
  favoriteFoodIds: string[];
  cart: CartItem[];
  activeOrder: ActiveOrder | null;
  miniGameHighScores: MiniGameHighScores;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
        favoriteMovieIds: parsed.favoriteMovieIds ?? INITIAL_FAVORITE_MOVIES,
        favoriteBookIds: parsed.favoriteBookIds ?? INITIAL_FAVORITE_BOOKS,
        bookStatuses: parsed.bookStatuses ?? INITIAL_BOOK_STATUSES,
        libraryGameIds: parsed.libraryGameIds ?? INITIAL_FAVORITE_GAMES,
        favoriteFoodIds: parsed.favoriteFoodIds ?? INITIAL_FAVORITE_FOODS,
        cart: parsed.cart ?? [],
        activeOrder: parsed.activeOrder ?? null,
        miniGameHighScores: {
          ...INITIAL_MINIGAME_HIGH_SCORES,
          ...(parsed.miniGameHighScores ?? {}),
        },
      };
    }
  } catch {
    // Fallback to clean Irina seed state
  }
  return {
    profile: DEFAULT_PROFILE,
    favoriteMovieIds: INITIAL_FAVORITE_MOVIES,
    favoriteBookIds: INITIAL_FAVORITE_BOOKS,
    bookStatuses: INITIAL_BOOK_STATUSES,
    libraryGameIds: INITIAL_FAVORITE_GAMES,
    favoriteFoodIds: INITIAL_FAVORITE_FOODS,
    cart: [],
    activeOrder: null,
    miniGameHighScores: INITIAL_MINIGAME_HIGH_SCORES,
  };
}

const BOTTOM_TABS: Array<{ id: Exclude<TabId, 'perfil'>; label: string; icon: typeof Home }> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'peliculas', label: 'Películas', icon: Clapperboard },
  { id: 'libros', label: 'Libros', icon: BookOpen },
  { id: 'juegos', label: 'Juegos', icon: Gamepad2 },
  { id: 'comida', label: 'Comida', icon: Utensils },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('inicio');
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [gamesNavRequest, setGamesNavRequest] = useState<{
    subView: GamesSubView | null;
    miniGameId: MiniGameId | null;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const { profile } = state;

  const defaultHomeAddress: DeliveryAddress = useMemo(
    () => ({
      preset: 'Casa',
      label: 'Casa (Predeterminada)',
      street: profile.defaultStreet,
      details: profile.defaultDetails,
      notes: `Entregar a ${profile.name}`,
    }),
    [profile.defaultStreet, profile.defaultDetails, profile.name]
  );

  const handleNavigate = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishMiniGameScore = (gameId: MiniGameId, candidateScore: number): boolean => {
    const prevScore = state.miniGameHighScores[gameId] ?? 0;
    const isNewRecord = Math.max(0, Math.round(candidateScore)) > prevScore;
    setState((prev) => {
      const { nextScores } = updateHighScore(prev.miniGameHighScores, gameId, candidateScore);
      return {
        ...prev,
        miniGameHighScores: nextScores,
      };
    });
    return isNewRecord;
  };

  const favoriteMovies = useMemo(
    () => MOVIES_CATALOG.filter((m) => state.favoriteMovieIds.includes(m.id)),
    [state.favoriteMovieIds]
  );

  const favoriteBooks = useMemo(
    () => BOOKS_CATALOG.filter((b) => state.favoriteBookIds.includes(b.id)),
    [state.favoriteBookIds]
  );

  const libraryGames = useMemo(
    () => GAMES_CATALOG.filter((g) => state.libraryGameIds.includes(g.id)),
    [state.libraryGameIds]
  );

  const favoriteDishes = useMemo(() => {
    const results: Array<{ dish: MenuItem; restaurantName: string }> = [];
    for (const restaurant of RESTAURANTS_CATALOG) {
      for (const dish of restaurant.menu) {
        if (state.favoriteFoodIds.includes(dish.id)) {
          results.push({ dish, restaurantName: restaurant.name });
        }
      }
    }
    return results;
  }, [state.favoriteFoodIds]);

  const spotlightMovie =
    favoriteMovies.find((m) => m.genre === 'Acción') ??
    favoriteMovies[0] ??
    MOVIES_CATALOG[0];

  const spotlightBook =
    favoriteBooks.find((b) => b.genre === 'Romance') ??
    favoriteBooks[0] ??
    BOOKS_CATALOG[0];

  const spotlightGame = libraryGames[0] ?? GAMES_CATALOG[0];

  const spotlightDishEntry =
    favoriteDishes[0] ?? {
      dish: RESTAURANTS_CATALOG[0].menu[0],
      restaurantName: RESTAURANTS_CATALOG[0].name,
    };

  const cartItemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#130B1A] text-[#FBF7FF]">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-[#2D1D3F] bg-[#130B1A]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => handleNavigate('inicio')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-pink-200"
          >
            Mi Rincón
          </button>

          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6">
            {BOTTOM_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigate(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-h-[44px] text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-pink-300' : 'text-[#D7C9E6] hover:text-white'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'comida' && cartItemCount > 0 && (
                    <span className="ml-1.5 text-xs font-bold text-amber-300 tabular-nums">
                      ({cartItemCount})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => handleNavigate('perfil')}
            aria-label={`Mi perfil de ${profile.name}`}
            aria-current={activeTab === 'perfil' ? 'page' : undefined}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border p-1 pr-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'perfil'
                ? 'border-pink-400 bg-pink-500/20 text-white'
                : 'border-[#3A274F] bg-[#1E1329] text-[#E6D9F5] hover:border-pink-400/50'
            }`}
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-full object-cover"
            />
            <span>{profile.name}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        {activeTab === 'inicio' && (
          <HomeView
            profile={profile}
            favoriteMovie={spotlightMovie}
            favoriteBook={spotlightBook}
            favoriteGame={spotlightGame}
            favoriteDish={spotlightDishEntry.dish}
            favoriteDishRestaurant={spotlightDishEntry.restaurantName}
            onNavigate={handleNavigate}
            counts={{
              movies: state.favoriteMovieIds.length,
              books: state.favoriteBookIds.length,
              games: state.libraryGameIds.length,
              foods: state.favoriteFoodIds.length,
            }}
          />
        )}

        {activeTab === 'peliculas' && (
          <MoviesView
            movies={MOVIES_CATALOG}
            favoriteIds={state.favoriteMovieIds}
            onToggleFavorite={(id) =>
              setState((prev) => ({
                ...prev,
                favoriteMovieIds: toggleFavoriteId(prev.favoriteMovieIds, id),
              }))
            }
          />
        )}

        {activeTab === 'libros' && (
          <BooksView
            books={BOOKS_CATALOG}
            favoriteIds={state.favoriteBookIds}
            readingStatuses={state.bookStatuses}
            onToggleFavorite={(id) =>
              setState((prev) => ({
                ...prev,
                favoriteBookIds: toggleFavoriteId(prev.favoriteBookIds, id),
              }))
            }
            onChangeStatus={(bookId, status) =>
              setState((prev) => ({
                ...prev,
                bookStatuses: { ...prev.bookStatuses, [bookId]: status },
              }))
            }
          />
        )}

        {activeTab === 'juegos' && (
          <GamesView
            games={GAMES_CATALOG}
            libraryIds={state.libraryGameIds}
            onToggleLibrary={(id) =>
              setState((prev) => ({
                ...prev,
                libraryGameIds: toggleFavoriteId(prev.libraryGameIds, id),
              }))
            }
            highScores={state.miniGameHighScores}
            onFinishMiniGameScore={handleFinishMiniGameScore}
            requestedSubView={gamesNavRequest?.subView ?? null}
            requestedMiniGameId={gamesNavRequest?.miniGameId ?? null}
            onConsumeRequest={() => setGamesNavRequest(null)}
          />
        )}

        {activeTab === 'comida' && (
          <FoodView
            restaurants={RESTAURANTS_CATALOG}
            defaultHomeAddress={defaultHomeAddress}
            favoriteFoodIds={state.favoriteFoodIds}
            onToggleFavoriteFood={(dishId) =>
              setState((prev) => ({
                ...prev,
                favoriteFoodIds: toggleFavoriteId(prev.favoriteFoodIds, dishId),
              }))
            }
            cart={state.cart}
            onAddToCart={(item, restaurantName) =>
              setState((prev) => {
                const sameRestaurant =
                  prev.cart.length === 0 ||
                  prev.cart[0].menuItem.restaurantId === item.restaurantId;
                const baseCart = sameRestaurant ? prev.cart : [];
                return {
                  ...prev,
                  cart: addItemToCart(baseCart, item, restaurantName),
                };
              })
            }
            onUpdateCartQuantity={(menuItemId, delta) =>
              setState((prev) => ({
                ...prev,
                cart: updateCartQuantity(prev.cart, menuItemId, delta),
              }))
            }
            onClearCart={() => setState((prev) => ({ ...prev, cart: [] }))}
            activeOrder={state.activeOrder}
            onPlaceOrder={(address: DeliveryAddress, deliveryFee: number) =>
              setState((prev) => {
                const totals = calculateCartTotals(prev.cart, deliveryFee);
                const newOrder: ActiveOrder = {
                  id: String(Math.floor(1000 + Math.random() * 9000)),
                  restaurantName: prev.cart[0]?.restaurantName ?? 'Restaurante',
                  items: prev.cart,
                  subtotal: totals.subtotal,
                  deliveryFee: totals.deliveryFee,
                  total: totals.total,
                  address,
                  status: 'Preparando',
                  createdAt: new Date().toISOString(),
                  etaMinutes: 25,
                };
                return {
                  ...prev,
                  cart: [],
                  activeOrder: newOrder,
                };
              })
            }
            onAdvanceOrderStatus={() =>
              setState((prev) => {
                if (!prev.activeOrder) return prev;
                return {
                  ...prev,
                  activeOrder: {
                    ...prev.activeOrder,
                    status: getNextOrderStatus(prev.activeOrder.status),
                  },
                };
              })
            }
            onResetOrder={() =>
              setState((prev) => ({
                ...prev,
                activeOrder: null,
              }))
            }
          />
        )}

        {activeTab === 'perfil' && (
          <ProfileView
            profile={profile}
            onSaveProfile={(updated) => setState((prev) => ({ ...prev, profile: updated }))}
            favoriteMovies={favoriteMovies}
            favoriteBooks={favoriteBooks}
            bookStatuses={state.bookStatuses}
            libraryGames={libraryGames}
            favoriteDishes={favoriteDishes}
            onToggleMovie={(id) =>
              setState((prev) => ({
                ...prev,
                favoriteMovieIds: toggleFavoriteId(prev.favoriteMovieIds, id),
              }))
            }
            onToggleBook={(id) =>
              setState((prev) => ({
                ...prev,
                favoriteBookIds: toggleFavoriteId(prev.favoriteBookIds, id),
              }))
            }
            onToggleGame={(id) =>
              setState((prev) => ({
                ...prev,
                libraryGameIds: toggleFavoriteId(prev.libraryGameIds, id),
              }))
            }
            onToggleDish={(id) =>
              setState((prev) => ({
                ...prev,
                favoriteFoodIds: toggleFavoriteId(prev.favoriteFoodIds, id),
              }))
            }
            onNavigate={handleNavigate}
            onOpenArcade={() => {
              setGamesNavRequest({ subView: 'arcade', miniGameId: null });
              handleNavigate('juegos');
            }}
          />
        )}
      </main>

      {/* Fixed 5-Tab Bottom Navigation Bar for Mobile */}
      <nav
        aria-label="Menú inferior"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#2D1D3F] bg-[#160D21]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavigate(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-pink-400' : 'text-[#BCA8D4] hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {tab.id === 'comida' && cartItemCount > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pink-500 px-1 text-[9px] font-bold text-white tabular-nums">
                      {cartItemCount}
                    </span>
                  )}
                </div>
                <span className="leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
