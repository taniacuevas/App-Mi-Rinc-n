import { useMemo, useState } from 'react';
import { BookMarked, BookOpen, Check, Expand, Heart, Images, Search, Sparkles, Star, X } from 'lucide-react';
import { Book, BookReadingStatus } from '../types';
import { BOOK_GENRES_ORDERED, filterBooks } from '../utils/appLogic';
import { GalleryLightboxModal } from './GalleryLightboxModal';
import { MediaArtwork } from './MediaArtwork';

interface BooksViewProps {
  books: Book[];
  favoriteIds: string[];
  readingStatuses: Record<string, BookReadingStatus>;
  onToggleFavorite: (id: string) => void;
  onChangeStatus: (bookId: string, status: BookReadingStatus) => void;
}

const READING_STATUSES: BookReadingStatus[] = ['Quiero leer', 'Leyendo', 'Leído'];

export function BooksView({
  books,
  favoriteIds,
  readingStatuses,
  onToggleFavorite,
  onChangeStatus,
}: BooksViewProps) {
  const [selectedGenre, setSelectedGenre] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredBooks = useMemo(
    () => filterBooks(books, selectedGenre, searchQuery, showFavoritesOnly, favoriteIds),
    [books, selectedGenre, searchQuery, showFavoritesOnly, favoriteIds]
  );

  const romanceBooks = useMemo(
    () => filteredBooks.filter((b) => b.genre === 'Romance'),
    [filteredBooks]
  );
  const otherBooks = useMemo(
    () => filteredBooks.filter((b) => b.genre !== 'Romance'),
    [filteredBooks]
  );

  const openBookModal = (book: Book) => {
    setLightboxIndex(null);
    setActiveBook(book);
  };

  const renderBookCard = (book: Book) => {
    const isFav = favoriteIds.includes(book.id);
    const currentStatus = readingStatuses[book.id] ?? 'Quiero leer';

    return (
      <article
        key={book.id}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] transition-all duration-200 hover:border-pink-400/45"
      >
        <div className="flex flex-col gap-4 p-4 sm:flex-row">
          <button
            type="button"
            onClick={() => openBookModal(book)}
            aria-label={`Abrir ficha y mini resumen de ${book.title}`}
            className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-pink-400 sm:h-52 sm:w-36"
          >
            <MediaArtwork
              kind="book"
              title={book.title}
              subtitle={book.author}
              imageUrl={book.imageUrl}
              artworkVariant={book.artworkVariant}
              palette={book.palette}
              className="h-full w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
          </button>

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs text-[#BCA8D4] tabular-nums">
                  <span className={book.genre === 'Romance' ? 'font-semibold text-pink-300' : ''}>
                    {book.genre}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{book.pages} págs</span>
                </p>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(book.id)}
                  aria-label={
                    isFav
                      ? `Quitar ${book.title} de libros favoritos`
                      : `Añadir ${book.title} a libros favoritos`
                  }
                  aria-pressed={isFav}
                  className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition-transform active:scale-95"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFav ? 'fill-pink-400 text-pink-400' : 'text-[#BCA8D4] hover:text-white'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => openBookModal(book)}
                className="text-left font-display text-lg font-bold leading-snug text-white line-clamp-2 hover:text-pink-200"
              >
                {book.title}
              </button>
              <p className="mt-0.5 text-xs font-medium text-[#D7C9E6]">{book.author}</p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#D7C9E6]">
                {book.synopsis}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-xs tabular-nums">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300" />
                {book.rating.toFixed(1)}
                <span aria-hidden="true" className="text-[#594175]">·</span>
                <span className="font-normal text-[#BCA8D4]">{book.year}</span>
              </span>

              <button
                type="button"
                onClick={() => openBookModal(book)}
                className="text-xs font-semibold text-pink-300 hover:text-pink-200"
              >
                Mini resumen
              </button>
            </div>
          </div>
        </div>

        {/* Reading Status Selector */}
        <div className="mt-auto p-4 pt-0">
          <div
            role="group"
            aria-label={`Estado de lectura para ${book.title}`}
            className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#140C1D] p-1"
          >
            {READING_STATUSES.map((status) => {
              const active = currentStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onChangeStatus(book.id, status)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? status === 'Leído'
                        ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                        : status === 'Leyendo'
                          ? 'bg-pink-500 text-white'
                          : 'bg-[#2E1E40] text-white'
                      : 'text-[#A995C4] hover:text-white'
                  }`}
                >
                  {active && status === 'Leído' && <Check className="h-3 w-3 shrink-0" />}
                  {active && status === 'Leyendo' && <BookMarked className="h-3 w-3 shrink-0" />}
                  <span>{status}</span>
                </button>
              );
            })}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6 animate-soft-enter">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Libros
          </h1>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            Novela romántica destacada arriba, ilustraciones extra y mini resúmenes sin spoilers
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
            Catálogo ({books.length})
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
            Mis libros favoritos ({favoriteIds.length})
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <label htmlFor="book-search" className="sr-only">
          Buscar libros
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A995C4]" />
        <input
          id="book-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar por título, autora o trama..."
          className="h-12 w-full rounded-2xl border border-[#3A274F] bg-[#1E1329] pl-11 pr-4 text-sm text-white placeholder-[#9B86B8] focus:border-pink-400 focus:outline-none"
        />
      </div>

      {/* Genre Filters - Romance first and highlighted */}
      <div
        role="group"
        aria-label="Filtrar libros por género"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        {BOOK_GENRES_ORDERED.map((genre) => {
          const active = selectedGenre === genre;
          const isPriority = genre === 'Romance';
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
                    ? 'border border-pink-400/50 bg-pink-500/15 text-pink-200 hover:bg-pink-500/25'
                    : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6] hover:border-pink-400/40 hover:text-white'
              }`}
            >
              {isPriority && <Sparkles className="h-3.5 w-3.5" />}
              <span>{genre}</span>
            </button>
          );
        })}
      </div>

      {filteredBooks.length === 0 ? (
        <div className="rounded-3xl border border-[#3A274F] bg-[#1E1329] p-8 text-center">
          <p className="font-display text-lg font-bold text-white">
            {showFavoritesOnly
              ? 'No hay libros en Mis libros favoritos'
              : 'No hay libros que coincidan con tu búsqueda'}
          </p>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            Guarda tus historias favoritas con el corazón para verlas aquí.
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
            Mostrar todo el catálogo
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {romanceBooks.length > 0 && (
            <section aria-labelledby="romance-destacado-heading" className="space-y-3">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 fill-pink-400 text-pink-400" />
                <h2
                  id="romance-destacado-heading"
                  className="font-display text-lg font-bold text-white"
                >
                  Romance · Tu rincón favorito
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {romanceBooks.map(renderBookCard)}
              </div>
            </section>
          )}

          {otherBooks.length > 0 && (
            <section aria-labelledby="otros-libros-heading" className="space-y-3">
              <h2
                id="otros-libros-heading"
                className="font-display text-lg font-bold text-white"
              >
                {romanceBooks.length > 0 ? 'Otras lecturas recomendadas' : 'Resultados'}
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {otherBooks.map(renderBookCard)}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Book Detail Modal: Illustrated Backdrop + Large Cover + Mini Resumen + Extra Images */}
      {activeBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#46305E] bg-[#1C1127] sm:rounded-3xl">
            {/* Illustrated Backdrop Banner */}
            <div className="relative h-44 w-full overflow-hidden">
              <MediaArtwork
                kind="book"
                title={activeBook.title}
                subtitle={`Ambientación · ${activeBook.genre}`}
                imageUrl={activeBook.backdropUrl ?? activeBook.imageUrl}
                artworkVariant={activeBook.backdropVariant ?? activeBook.artworkVariant}
                palette={activeBook.palette}
                className="h-full w-full"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1127] via-[#1C1127]/40 to-transparent"
              />
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label="Cerrar ficha del libro"
                className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-xl border border-[#46305E] bg-[#130B1A]/85 text-white backdrop-blur-md hover:bg-[#3A274F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="-mt-16 relative z-10 px-5 pb-6 sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {/* Large Cover Image (tappable for fullscreen) */}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  aria-label={`Ampliar portada de ${activeBook.title}`}
                  className="group/cover relative h-52 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-[#46305E] shadow-xl transition-transform hover:scale-[1.02]"
                >
                  <MediaArtwork
                    kind="book"
                    title={activeBook.title}
                    subtitle={activeBook.author}
                    imageUrl={activeBook.imageUrl}
                    artworkVariant={activeBook.artworkVariant}
                    palette={activeBook.palette}
                    className="h-full w-full"
                  />
                  <span className="absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-lg bg-[#130B1A]/75 text-white">
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </button>

                <div className="min-w-0 flex-1 pb-1">
                  <p className="text-xs font-medium text-pink-300 tabular-nums">
                    {activeBook.genre} · {activeBook.year} · {activeBook.pages} páginas
                  </p>
                  <h3 id="book-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
                    {activeBook.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#D7C9E6]">Por {activeBook.author}</p>
                </div>
              </div>

              {/* Mini Resumen */}
              <section aria-labelledby="mini-resumen-heading" className="mt-5 rounded-2xl bg-[#140C1D] p-4">
                <h4
                  id="mini-resumen-heading"
                  className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-pink-300"
                >
                  <BookOpen className="h-4 w-4" />
                  Mini resumen
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#E3D7F0]">
                  {activeBook.miniSummary}
                </p>
              </section>

              {/* Extra Illustrations / Alternate Edition / Ambient Gallery */}
              <section aria-labelledby="book-gallery-heading" className="mt-5 space-y-2.5">
                <h4
                  id="book-gallery-heading"
                  className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-pink-300"
                >
                  <Images className="h-4 w-4" />
                  Ilustraciones y edición ({activeBook.gallery.length - 1} extras · toca para ampliar)
                </h4>
                <div className="grid grid-cols-3 gap-2.5">
                  {activeBook.gallery.slice(1).map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx + 1)}
                      aria-label={`Ver ${item.label} de ${activeBook.title} a pantalla completa`}
                      className="group/ex relative overflow-hidden rounded-xl border border-[#3A274F] bg-[#140C1D] text-left hover:border-pink-400"
                    >
                      <MediaArtwork
                        kind="book"
                        title={item.label}
                        imageUrl={item.imageUrl}
                        artworkVariant={item.artworkVariant}
                        palette={item.palette}
                        compactFallback
                        className="aspect-[4/3] w-full"
                        imgClassName="transition-transform duration-300 group-hover/ex:scale-105"
                      />
                      <span className="absolute right-1.5 top-1.5 z-20 flex h-7 w-7 items-center justify-center rounded-lg bg-[#130B1A]/75 text-white">
                        <Expand className="h-3 w-3" />
                      </span>
                      <p className="truncate p-2 text-[11px] font-semibold text-white">
                        {item.label}
                      </p>
                    </button>
                  ))}
                </div>
              </section>

              <div className="mt-5">
                <p className="mb-1.5 text-xs font-medium text-[#BCA8D4]">Tu progreso de lectura</p>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#140C1D] p-1">
                  {READING_STATUSES.map((status) => {
                    const active = (readingStatuses[activeBook.id] ?? 'Quiero leer') === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => onChangeStatus(activeBook.id, status)}
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                          active
                            ? status === 'Leído'
                              ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                              : status === 'Leyendo'
                                ? 'bg-pink-500 text-white'
                                : 'bg-[#2E1E40] text-white'
                            : 'text-[#A995C4] hover:text-white'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#322045] pt-4">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 tabular-nums">
                  <Star className="h-4 w-4 fill-amber-300" />
                  {activeBook.rating.toFixed(1)} / 5
                </span>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(activeBook.id)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-semibold transition-colors ${
                    favoriteIds.includes(activeBook.id)
                      ? 'bg-pink-500 text-white'
                      : 'border border-[#46305E] bg-[#291B38] text-white hover:border-pink-400'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      favoriteIds.includes(activeBook.id) ? 'fill-white' : ''
                    }`}
                  />
                  {favoriteIds.includes(activeBook.id)
                    ? 'En Mis libros favoritos'
                    : 'Guardar en favoritos'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activeBook && lightboxIndex !== null && (
        <GalleryLightboxModal
          kind="book"
          items={activeBook.gallery}
          activeIndex={lightboxIndex}
          titlePrefix={activeBook.title}
          onSelectIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
