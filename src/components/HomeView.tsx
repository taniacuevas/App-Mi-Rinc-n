import { BookOpen, ChevronRight, Clapperboard, Gamepad2, Gift, Heart, Star, Utensils } from 'lucide-react';
import { Book, MenuItem, Movie, TabId, UserProfile, VideoGame } from '../types';
import { formatEuro } from '../utils/appLogic';
import { MediaArtwork } from './MediaArtwork';

interface HomeViewProps {
  profile: UserProfile;
  favoriteMovie: Movie;
  favoriteBook: Book;
  favoriteGame: VideoGame;
  favoriteDish: MenuItem;
  favoriteDishRestaurant: string;
  onNavigate: (tab: TabId) => void;
  counts: {
    movies: number;
    books: number;
    games: number;
    foods: number;
  };
}

export function HomeView({
  profile,
  favoriteMovie,
  favoriteBook,
  favoriteGame,
  favoriteDish,
  favoriteDishRestaurant,
  onNavigate,
  counts,
}: HomeViewProps) {
  const quickSections: Array<{
    id: TabId;
    title: string;
    subtitle: string;
    countText: string;
    icon: typeof Clapperboard;
    gradient: string;
    iconColor: string;
  }> = [
    {
      id: 'peliculas',
      title: 'Películas',
      subtitle: 'Cine de acción y tráilers',
      countText: `${counts.movies} ${counts.movies === 1 ? 'favorita' : 'favoritas'}`,
      icon: Clapperboard,
      gradient: 'from-rose-500/20 via-fuchsia-500/10 to-[#1E1329]',
      iconColor: 'text-rose-300',
    },
    {
      id: 'libros',
      title: 'Libros',
      subtitle: 'Romance y mini resúmenes',
      countText: `${counts.books} ${counts.books === 1 ? 'favorito' : 'favoritos'}`,
      icon: BookOpen,
      gradient: 'from-pink-500/20 via-purple-500/10 to-[#1E1329]',
      iconColor: 'text-pink-300',
    },
    {
      id: 'juegos',
      title: 'Juegos',
      subtitle: 'Biblioteca y 6 minijuegos',
      countText: `${counts.games} ${counts.games === 1 ? 'guardado' : 'guardados'}`,
      icon: Gamepad2,
      gradient: 'from-violet-500/20 via-purple-500/10 to-[#1E1329]',
      iconColor: 'text-violet-300',
    },
    {
      id: 'comida',
      title: 'Comida',
      subtitle: 'Antojos a domicilio',
      countText: `${counts.foods} ${counts.foods === 1 ? 'plato fav' : 'platos fav'}`,
      icon: Utensils,
      gradient: 'from-amber-500/20 via-rose-500/10 to-[#1E1329]',
      iconColor: 'text-amber-300',
    },
  ];

  return (
    <div className="space-y-7 animate-soft-enter">
      {/* Gift Hero Banner personalized for Irina */}
      <section className="relative overflow-hidden rounded-3xl border border-[#3A274F] bg-gradient-to-br from-[#2B1740] via-[#221233] to-[#1A0E27] p-5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-pink-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 left-10 h-40 w-40 rounded-full bg-amber-400/10 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-2.5 sm:space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-pink-300">
              <Gift className="h-4 w-4 text-amber-300" />
              <span>Detalle especial · Para {profile.name}</span>
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl [text-wrap:balance]">
              ¡Hola, {profile.name}! Esta app es tu regalo de amigo invisible
            </h1>
            <p className="text-sm leading-relaxed text-[#D7C9E6] sm:text-base">
              {profile.giftMessage}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            className="group hidden shrink-0 items-center gap-3.5 rounded-2xl border border-[#46305E] bg-[#160D21]/80 p-3 pr-4 text-left transition-all duration-200 hover:border-pink-400/50 hover:bg-[#1E1329] active:scale-[0.98] sm:flex"
          >
            <img
              src={profile.avatarUrl}
              alt={`Avatar de ${profile.name}`}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-xl object-cover"
            />
            <div>
              <p className="text-xs text-[#BCA8D4]">Mi perfil</p>
              <p className="font-display text-base font-bold text-white">{profile.name}</p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-pink-300 group-hover:text-pink-200">
                Ver favoritos <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Quick Access 4 Sections */}
      <section aria-labelledby="accesos-rapidos-heading" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 id="accesos-rapidos-heading" className="font-display text-xl font-bold text-white">
            Accesos rápidos
          </h2>
          <span className="text-xs text-[#BCA8D4]">4 mundos para {profile.name}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {quickSections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onNavigate(section.id)}
                className={`group flex min-h-[124px] flex-col justify-between rounded-2xl border border-[#3A274F] bg-gradient-to-br ${section.gradient} p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/45 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-pink-400`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#130B1A]/70 ${section.iconColor}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#A995C4] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-pink-300" />
                </div>
                <div className="mt-3">
                  <p className="font-display text-base font-bold text-white">{section.title}</p>
                  <p className="mt-0.5 text-xs text-[#D7C9E6]">{section.subtitle}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-pink-300 tabular-nums">
                    {section.countText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curated Favorites Summary */}
      <section aria-labelledby="resumen-favoritos-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="resumen-favoritos-heading" className="font-display text-xl font-bold text-white">
              Favoritos de {profile.name}
            </h2>
            <p className="text-xs text-[#BCA8D4]">
              Tu selección de cine, lectura, juegos y comida
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            className="min-h-[44px] whitespace-nowrap shrink-0 px-3 text-xs font-semibold text-pink-300 transition-colors hover:text-pink-200"
          >
            Mi perfil
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('peliculas')}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50 active:scale-[0.98]"
          >
            <MediaArtwork
              kind="movie"
              title={favoriteMovie.title}
              subtitle={favoriteMovie.director}
              imageUrl={favoriteMovie.imageUrl}
              artworkVariant={favoriteMovie.artworkVariant}
              palette={favoriteMovie.palette}
              className="aspect-[4/3] w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-pink-300">
                  <span className="font-medium">Película de acción</span>
                  <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-white line-clamp-1">
                  {favoriteMovie.title}
                </h3>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#BCA8D4] tabular-nums">
                <span>{favoriteMovie.year}</span>
                <span aria-hidden="true">·</span>
                <span>{favoriteMovie.duration}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300" />
                  {favoriteMovie.rating}
                </span>
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('libros')}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50 active:scale-[0.98]"
          >
            <MediaArtwork
              kind="book"
              title={favoriteBook.title}
              subtitle={favoriteBook.author}
              imageUrl={favoriteBook.imageUrl}
              artworkVariant={favoriteBook.artworkVariant}
              palette={favoriteBook.palette}
              className="aspect-[4/3] w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-pink-300">
                  <span className="font-medium">Libro de romance</span>
                  <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-white line-clamp-1">
                  {favoriteBook.title}
                </h3>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#BCA8D4] tabular-nums">
                <span className="truncate">{favoriteBook.author}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300" />
                  {favoriteBook.rating}
                </span>
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('juegos')}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50 active:scale-[0.98]"
          >
            <MediaArtwork
              kind="game"
              title={favoriteGame.title}
              subtitle={favoriteGame.studio}
              imageUrl={favoriteGame.imageUrl}
              artworkVariant={favoriteGame.artworkVariant}
              palette={favoriteGame.palette}
              className="aspect-[4/3] w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-violet-300">
                  <span className="font-medium">Videojuego favorito</span>
                  <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-white line-clamp-1">
                  {favoriteGame.title}
                </h3>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#BCA8D4] tabular-nums">
                <span className="truncate">{favoriteGame.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{favoriteGame.platforms.join(' / ')}</span>
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('comida')}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50 active:scale-[0.98]"
          >
            <MediaArtwork
              kind="food"
              title={favoriteDish.name}
              subtitle={favoriteDishRestaurant}
              imageUrl={favoriteDish.imageUrl}
              artworkVariant={favoriteDish.artworkVariant}
              palette={favoriteDish.palette}
              className="aspect-[4/3] w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-amber-300">
                  <span className="font-medium">Comida preferida</span>
                  <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-white line-clamp-1">
                  {favoriteDish.name}
                </h3>
              </div>
              <p className="mt-2 flex items-center justify-between text-xs text-[#BCA8D4] tabular-nums">
                <span className="truncate">{favoriteDishRestaurant}</span>
                <span className="shrink-0 font-semibold text-white">
                  {formatEuro(favoriteDish.price)}
                </span>
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
