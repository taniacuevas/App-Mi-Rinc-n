import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Flame, Heart, Images, Play, Search, Star, X } from 'lucide-react';
import { Movie } from '../types';
import { filterMovies, MOVIE_GENRES_ORDERED } from '../utils/appLogic';
import { GalleryLightboxModal } from './GalleryLightboxModal';
import { MediaArtwork } from './MediaArtwork';

interface MoviesViewProps {
  movies: Movie[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
}

export function MoviesView({ movies, favoriteIds, onToggleFavorite }: MoviesViewProps) {
  const [selectedGenre, setSelectedGenre] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const filteredMovies = useMemo(
    () => filterMovies(movies, selectedGenre, searchQuery, showFavoritesOnly, favoriteIds),
    [movies, selectedGenre, searchQuery, showFavoritesOnly, favoriteIds]
  );

  const actionMovies = useMemo(
    () => filteredMovies.filter((m) => m.genre === 'Acción'),
    [filteredMovies]
  );
  const otherMovies = useMemo(
    () => filteredMovies.filter((m) => m.genre !== 'Acción'),
    [filteredMovies]
  );

  const openMovieModal = (movie: Movie) => {
    setTrailerPlaying(false);
    setLightboxIndex(null);
    setActiveMovie(movie);
  };

  const scrollCarousel = (dir: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  const renderMovieCard = (movie: Movie) => {
    const isFav = favoriteIds.includes(movie.id);
    return (
      <article
        key={movie.id}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] transition-all duration-200 hover:border-pink-400/45"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => openMovieModal(movie)}
            aria-label={`Ver detalles, galería y tráiler de ${movie.title}`}
            className="block w-full text-left focus-visible:outline-2 focus-visible:outline-pink-400"
          >
            <MediaArtwork
              kind="movie"
              title={movie.title}
              subtitle={movie.director}
              imageUrl={movie.imageUrl}
              artworkVariant={movie.artworkVariant}
              palette={movie.palette}
              className="aspect-[4/5] w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(movie.id)}
            aria-label={
              isFav ? `Quitar ${movie.title} de favoritas` : `Añadir ${movie.title} a favoritas`
            }
            aria-pressed={isFav}
            className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#130B1A]/80 text-white backdrop-blur-md transition-transform duration-150 hover:scale-105 active:scale-95"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                isFav ? 'fill-pink-400 text-pink-400' : 'text-white/90'
              }`}
            />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <p className="flex flex-wrap items-center gap-1.5 text-xs text-[#BCA8D4] tabular-nums">
              <span className={movie.genre === 'Acción' ? 'font-semibold text-amber-300' : ''}>
                {movie.genre}
              </span>
              <span aria-hidden="true">·</span>
              <span>{movie.year}</span>
              <span aria-hidden="true">·</span>
              <span>{movie.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{movie.gallery.length} fotos</span>
            </p>
            <button
              type="button"
              onClick={() => openMovieModal(movie)}
              className="mt-1 text-left font-display text-lg font-bold leading-snug text-white hover:text-pink-200"
            >
              {movie.title}
            </button>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#D7C9E6]">
              {movie.synopsis}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#322045] pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-300" />
              {movie.rating.toFixed(1)}
            </span>
            <button
              type="button"
              onClick={() => openMovieModal(movie)}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-pink-300 hover:text-pink-200"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Ver ficha y tráiler</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6 animate-soft-enter">
      {/* Header & View Switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Películas
          </h1>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            Tu cartelera con cine de acción destacado arriba, galería y tráiler en cada ficha
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl border border-[#3A274F] bg-[#1E1329] p-1">
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(false)}
            className={`min-h-[44px] whitespace-nowrap shrink-0 rounded-lg px-4 text-xs font-semibold transition-colors ${
              !showFavoritesOnly
                ? 'bg-pink-500 text-white'
                : 'text-[#D7C9E6] hover:text-white'
            }`}
          >
            Catálogo ({movies.length})
          </button>
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(true)}
            className={`min-h-[44px] whitespace-nowrap shrink-0 rounded-lg px-4 text-xs font-semibold transition-colors ${
              showFavoritesOnly
                ? 'bg-pink-500 text-white'
                : 'text-[#D7C9E6] hover:text-white'
            }`}
          >
            Mis favoritas ({favoriteIds.length})
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <label htmlFor="movie-search" className="sr-only">
          Buscar películas
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A995C4]" />
        <input
          id="movie-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar película por título, director o sinopsis..."
          className="h-12 w-full rounded-2xl border border-[#3A274F] bg-[#1E1329] pl-11 pr-4 text-sm text-white placeholder-[#9B86B8] focus:border-pink-400 focus:outline-none"
        />
      </div>

      {/* Genre Filters - Acción first and highlighted */}
      <div
        role="group"
        aria-label="Filtrar películas por género"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        {MOVIE_GENRES_ORDERED.map((genre) => {
          const active = selectedGenre === genre;
          const isPriority = genre === 'Acción';
          return (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              aria-pressed={active}
              className={`inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-all ${
                active
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm'
                  : isPriority
                    ? 'border border-amber-400/45 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20'
                    : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6] hover:border-pink-400/40 hover:text-white'
              }`}
            >
              {isPriority && <Flame className="h-3.5 w-3.5" />}
              <span>{genre}</span>
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredMovies.length === 0 ? (
        <div className="rounded-3xl border border-[#3A274F] bg-[#1E1329] p-8 text-center">
          <p className="font-display text-lg font-bold text-white">
            {showFavoritesOnly
              ? 'Aún no tienes películas en Mis favoritas'
              : 'No encontramos películas con esa búsqueda'}
          </p>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            {showFavoritesOnly
              ? 'Pulsa el corazón en cualquier película para guardarla aquí.'
              : 'Prueba con otro título o limpia los filtros.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedGenre('Todas');
              setShowFavoritesOnly(false);
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-pink-500 px-5 text-xs font-semibold text-white hover:bg-pink-400"
          >
            Ver todas las películas
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {actionMovies.length > 0 && (
            <section aria-labelledby="accion-destacada-heading" className="space-y-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-300" />
                <h2
                  id="accion-destacada-heading"
                  className="font-display text-lg font-bold text-white"
                >
                  Acción · Tu género favorito
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {actionMovies.map(renderMovieCard)}
              </div>
            </section>
          )}

          {otherMovies.length > 0 && (
            <section aria-labelledby="otras-peliculas-heading" className="space-y-3">
              <h2
                id="otras-peliculas-heading"
                className="font-display text-lg font-bold text-white"
              >
                {actionMovies.length > 0 ? 'Más géneros para explorar' : 'Resultados'}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {otherMovies.map(renderMovieCard)}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Detail Modal with Swipeable Gallery + Integrated Mini Trailer */}
      {activeMovie && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="movie-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#46305E] bg-[#1C1127] p-5 sm:rounded-3xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-pink-300 tabular-nums">
                  {activeMovie.genre} · {activeMovie.year} · {activeMovie.duration}
                </p>
                <h3 id="movie-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
                  {activeMovie.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#BCA8D4]">
                  Dirección: {activeMovie.director}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMovie(null)}
                aria-label="Cerrar ficha de película"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#3A274F] bg-[#291B38] text-white hover:bg-[#3A274F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Swipeable Gallery Carousel (4 images, opens fullscreen on tap) */}
            <section aria-labelledby="movie-gallery-heading" className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4
                  id="movie-gallery-heading"
                  className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-pink-300"
                >
                  <Images className="h-4 w-4" />
                  Galería ({activeMovie.gallery.length} imágenes · toca para ampliar)
                </h4>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollCarousel(-1)}
                    aria-label="Desplazar galería a la izquierda"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3A274F] bg-[#140C1D] text-white hover:border-pink-400"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel(1)}
                    aria-label="Desplazar galería a la derecha"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3A274F] bg-[#140C1D] text-white hover:border-pink-400"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={carouselRef}
                className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 no-scrollbar"
              >
                {activeMovie.gallery.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Abrir ${item.label} de ${activeMovie.title} a pantalla completa`}
                    className="group/gal relative w-60 shrink-0 snap-start overflow-hidden rounded-2xl border border-[#3A274F] bg-[#140C1D] text-left transition-colors hover:border-pink-400 sm:w-64"
                  >
                    <MediaArtwork
                      kind="movie"
                      title={item.label}
                      subtitle={activeMovie.title}
                      imageUrl={item.imageUrl}
                      artworkVariant={item.artworkVariant}
                      palette={item.palette}
                      className="aspect-video w-full"
                      imgClassName="transition-transform duration-300 group-hover/gal:scale-105"
                    />
                    <span className="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-lg bg-[#130B1A]/75 text-white">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-white truncate">{item.label}</p>
                      <p className="text-[11px] text-[#BCA8D4] truncate">{item.caption}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Integrated Trailer Section */}
            <section aria-labelledby="trailer-heading" className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 id="trailer-heading" className="font-display text-sm font-bold text-pink-300">
                  Tráiler
                </h4>
                <span className="text-[11px] text-[#BCA8D4] truncate">{activeMovie.trailerCaption}</span>
              </div>

              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#3A274F] bg-[#130B1A]">
                {trailerPlaying ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeMovie.trailerYoutubeId}?autoplay=1&rel=0`}
                    title={`Tráiler de ${activeMovie.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <div className="relative h-full w-full">
                    <MediaArtwork
                      kind="movie"
                      title={activeMovie.title}
                      subtitle={activeMovie.trailerCaption}
                      imageUrl={activeMovie.imageUrl}
                      artworkVariant={activeMovie.artworkVariant}
                      palette={activeMovie.palette}
                      className="h-full w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setTrailerPlaying(true)}
                      aria-label={`Reproducir tráiler de ${activeMovie.title}`}
                      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/35 text-white transition-colors hover:bg-black/25"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pink-500 text-white shadow-lg shadow-pink-500/30 transition-transform hover:scale-105">
                        <Play className="ml-0.5 h-6 w-6 fill-white" />
                      </span>
                      <span className="rounded-full bg-[#130B1A]/85 px-3.5 py-1 text-xs font-semibold backdrop-blur-sm">
                        Reproducir mini tráiler
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            <p className="mt-4 text-sm leading-relaxed text-[#E3D7F0]">
              {activeMovie.synopsis}
            </p>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#322045] pt-4">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 tabular-nums">
                <Star className="h-4 w-4 fill-amber-300" />
                {activeMovie.rating.toFixed(1)} / 5
              </span>
              <button
                type="button"
                onClick={() => onToggleFavorite(activeMovie.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-semibold transition-colors ${
                  favoriteIds.includes(activeMovie.id)
                    ? 'bg-pink-500 text-white'
                    : 'border border-[#46305E] bg-[#291B38] text-white hover:border-pink-400'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${
                    favoriteIds.includes(activeMovie.id) ? 'fill-white' : ''
                  }`}
                />
                {favoriteIds.includes(activeMovie.id)
                  ? 'En Mis favoritas'
                  : 'Guardar en favoritas'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activeMovie && lightboxIndex !== null && (
        <GalleryLightboxModal
          kind="movie"
          items={activeMovie.gallery}
          activeIndex={lightboxIndex}
          titlePrefix={activeMovie.title}
          onSelectIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
