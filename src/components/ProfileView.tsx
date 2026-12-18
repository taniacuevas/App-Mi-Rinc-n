import { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clapperboard,
  Edit3,
  Gamepad2,
  Heart,
  Mail,
  MapPin,
  Phone,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/mockCatalog';
import {
  Book,
  BookGenre,
  BookReadingStatus,
  GameGenre,
  MenuItem,
  Movie,
  MovieGenre,
  TabId,
  UserProfile,
  VideoGame,
} from '../types';
import { formatEuro, toggleFavoriteId, validateProfileDraft } from '../utils/appLogic';
import { MediaArtwork } from './MediaArtwork';

const ALL_MOVIE_GENRES: MovieGenre[] = ['Acción', 'Ciencia Ficción', 'Thriller', 'Comedia', 'Animación'];
const ALL_BOOK_GENRES: BookGenre[] = ['Romance', 'Fantasía', 'Misterio', 'Contemporánea'];
const ALL_GAME_GENRES: GameGenre[] = ['RPG', 'Aventura', 'Acción', 'Cozy', 'Indie'];

interface ProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  favoriteMovies: Movie[];
  favoriteBooks: Book[];
  bookStatuses: Record<string, BookReadingStatus>;
  libraryGames: VideoGame[];
  favoriteDishes: Array<{ dish: MenuItem; restaurantName: string }>;
  onToggleMovie: (id: string) => void;
  onToggleBook: (id: string) => void;
  onToggleGame: (id: string) => void;
  onToggleDish: (id: string) => void;
  onNavigate: (tab: TabId) => void;
  onOpenArcade: () => void;
}

export function ProfileView({
  profile,
  onSaveProfile,
  favoriteMovies,
  favoriteBooks,
  bookStatuses,
  libraryGames,
  favoriteDishes,
  onToggleMovie,
  onToggleBook,
  onToggleGame,
  onToggleDish,
  onNavigate,
  onOpenArcade,
}: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const openEditor = () => {
    setDraft(profile);
    setFormError(null);
    setSaveSuccess(false);
    setIsEditing(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateProfileDraft(draft);
    if (error) {
      setFormError(error);
      return;
    }
    const cleanProfile: UserProfile = {
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      defaultStreet: draft.defaultStreet.trim(),
      defaultDetails: draft.defaultDetails.trim() || 'Entrega estándar',
    };
    onSaveProfile(cleanProfile);
    setFormError(null);
    setIsEditing(false);
    setSaveSuccess(true);
  };

  return (
    <div className="space-y-8 animate-soft-enter">
      {/* Confirmation Banner */}
      {saveSuccess && !isEditing && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            Cambios guardados correctamente. Tus datos y dirección ya están actualizados en toda la app.
          </span>
          <button
            type="button"
            onClick={() => setSaveSuccess(false)}
            aria-label="Cerrar confirmación"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-200 hover:bg-emerald-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Profile Header / Edit Form */}
      <section className="rounded-3xl border border-[#3A274F] bg-gradient-to-br from-[#29173D] via-[#1E1329] to-[#170E22] p-6">
        {!isEditing ? (
          <>
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <img
                  src={profile.avatarUrl}
                  alt={`Foto de ${profile.name}`}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 rounded-2xl border border-pink-400/40 object-cover"
                />

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-pink-300">Mi perfil</p>
                  <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                    {profile.name}
                  </h1>
                  <p className="mt-1 text-sm text-[#D7C9E6]">{profile.giftMessage}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={openEditor}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 text-xs font-bold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                <Edit3 className="h-4 w-4" />
                <span>Editar perfil</span>
              </button>
            </div>

            {/* Contact & Default Address & Favorite Genres */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#3A274F] pt-5 md:grid-cols-3">
              <div className="rounded-2xl bg-[#140C1D] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-pink-300">
                  <Mail className="h-3.5 w-3.5" />
                  Contacto
                </p>
                <p className="mt-1.5 text-sm font-medium text-white truncate">{profile.email}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#BCA8D4] tabular-nums">
                  <Phone className="h-3 w-3" />
                  {profile.phone}
                </p>
              </div>

              <div className="rounded-2xl bg-[#140C1D] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-pink-300">
                  <MapPin className="h-3.5 w-3.5" />
                  Dirección predeterminada
                </p>
                <p className="mt-1.5 text-sm font-medium text-white">{profile.defaultStreet}</p>
                <p className="mt-1 text-xs text-[#BCA8D4]">{profile.defaultDetails}</p>
              </div>

              <div className="rounded-2xl bg-[#140C1D] p-4">
                <p className="text-xs font-semibold text-pink-300">Géneros favoritos</p>
                <p className="mt-1.5 text-xs text-[#D7C9E6]">
                  <span className="font-semibold text-white">Cine:</span>{' '}
                  {profile.favoriteMovieGenres.join(', ') || 'Sin definir'}
                </p>
                <p className="mt-1 text-xs text-[#D7C9E6]">
                  <span className="font-semibold text-white">Libros:</span>{' '}
                  {profile.favoriteBookGenres.join(', ') || 'Sin definir'}
                </p>
                <p className="mt-1 text-xs text-[#D7C9E6]">
                  <span className="font-semibold text-white">Juegos:</span>{' '}
                  {profile.favoriteGameGenres.join(', ') || 'Sin definir'}
                </p>
              </div>
            </div>

            {/* Summary Counters */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-[#140C1D] p-3.5">
                <p className="text-xs text-[#BCA8D4]">Películas fav</p>
                <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                  {favoriteMovies.length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#140C1D] p-3.5">
                <p className="text-xs text-[#BCA8D4]">Libros fav</p>
                <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                  {favoriteBooks.length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#140C1D] p-3.5">
                <p className="text-xs text-[#BCA8D4]">Mi biblioteca</p>
                <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                  {libraryGames.length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#140C1D] p-3.5">
                <p className="text-xs text-[#BCA8D4]">Comidas fav</p>
                <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                  {favoriteDishes.length}
                </p>
              </div>
            </div>
          </>
        ) : (
          /* EDIT PROFILE FORM */
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-pink-300">Mi perfil</p>
                <h1 className="font-display text-2xl font-bold text-white">Editar perfil</h1>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#3A274F] bg-[#160D21] px-3.5 text-xs font-semibold text-[#D7C9E6] hover:text-white"
              >
                <X className="h-4 w-4" />
                <span>Cancelar</span>
              </button>
            </div>

            {/* Avatar Selector & Upload */}
            <div className="space-y-3 rounded-2xl bg-[#140C1D] p-4">
              <p className="text-xs font-semibold text-white">Foto o avatar</p>
              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={draft.avatarUrl}
                  alt="Vista previa del avatar"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-2xl border border-pink-400/50 object-cover"
                />

                <div className="flex flex-wrap items-center gap-2">
                  {AVATAR_OPTIONS.map((option) => {
                    const selected = draft.avatarUrl === option.url;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, avatarUrl: option.url }))}
                        aria-pressed={selected}
                        className={`flex items-center gap-2 rounded-xl border p-1.5 pr-3 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-pink-400 bg-pink-500/20 text-white'
                            : 'border-[#3A274F] bg-[#1E1329] text-[#D7C9E6] hover:border-pink-400/40'
                        }`}
                      >
                        <img
                          src={option.url}
                          alt={option.label}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}

                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#3A274F] bg-[#1E1329] px-3.5 text-xs font-semibold text-pink-200 hover:border-pink-400/50">
                    <Upload className="h-4 w-4" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Basic Info & Delivery Address */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-name" className="mb-1.5 block text-xs font-semibold text-white">
                  Nombre
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-email" className="mb-1.5 block text-xs font-semibold text-white">
                  Correo electrónico
                </label>
                <input
                  id="edit-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-phone" className="mb-1.5 block text-xs font-semibold text-white">
                  Teléfono
                </label>
                <input
                  id="edit-phone"
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-street" className="mb-1.5 block text-xs font-semibold text-white">
                  Dirección de entrega predeterminada
                </label>
                <input
                  id="edit-street"
                  type="text"
                  value={draft.defaultStreet}
                  onChange={(e) => setDraft((prev) => ({ ...prev, defaultStreet: e.target.value }))}
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="edit-details" className="mb-1.5 block text-xs font-semibold text-white">
                  Piso, puerta o indicaciones de entrega
                </label>
                <input
                  id="edit-details"
                  type="text"
                  value={draft.defaultDetails}
                  onChange={(e) => setDraft((prev) => ({ ...prev, defaultDetails: e.target.value }))}
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white focus:border-pink-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Favorite Genres */}
            <div className="space-y-4 rounded-2xl bg-[#140C1D] p-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-white">
                  Géneros favoritos de películas
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_MOVIE_GENRES.map((genre) => {
                    const active = draft.favoriteMovieGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            favoriteMovieGenres: toggleFavoriteId(
                              prev.favoriteMovieGenres,
                              genre
                            ) as MovieGenre[],
                          }))
                        }
                        className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-pink-500 text-white'
                            : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6]'
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-white">
                  Géneros favoritos de libros
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_BOOK_GENRES.map((genre) => {
                    const active = draft.favoriteBookGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            favoriteBookGenres: toggleFavoriteId(
                              prev.favoriteBookGenres,
                              genre
                            ) as BookGenre[],
                          }))
                        }
                        className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-pink-500 text-white'
                            : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6]'
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-white">
                  Géneros favoritos de videojuegos
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_GAME_GENRES.map((genre) => {
                    const active = draft.favoriteGameGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            favoriteGameGenres: toggleFavoriteId(
                              prev.favoriteGameGenres,
                              genre
                            ) as GameGenre[],
                          }))
                        }
                        className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-pink-500 text-white'
                            : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6]'
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 text-sm font-bold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                <Check className="h-4 w-4" />
                <span>Guardar cambios</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Favorite Movies */}
      <section aria-labelledby="perfil-peliculas-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="perfil-peliculas-heading" className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
            <Clapperboard className="h-4 w-4 text-rose-300" />
            Películas favoritas
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('peliculas')}
            className="text-xs font-semibold text-pink-300 hover:text-pink-200"
          >
            Explorar cine
          </button>
        </div>

        {favoriteMovies.length === 0 ? (
          <p className="rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4 text-sm text-[#BCA8D4]">
            Aún no has guardado películas favoritas.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteMovies.map((movie) => (
              <div
                key={movie.id}
                className="flex items-center gap-3 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-3"
              >
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-xl">
                  <MediaArtwork
                    kind="movie"
                    title={movie.title}
                    imageUrl={movie.imageUrl}
                    artworkVariant={movie.artworkVariant}
                    palette={movie.palette}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white truncate">{movie.title}</p>
                  <p className="text-xs text-[#BCA8D4] tabular-nums">
                    {movie.genre} · {movie.year}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMovie(movie.id)}
                  aria-label={`Quitar ${movie.title} de favoritas`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-pink-400 hover:bg-[#291B38]"
                >
                  <Heart className="h-4 w-4 fill-pink-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorite Books */}
      <section aria-labelledby="perfil-libros-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="perfil-libros-heading" className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
            <BookOpen className="h-4 w-4 text-pink-300" />
            Libros favoritos
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('libros')}
            className="text-xs font-semibold text-pink-300 hover:text-pink-200"
          >
            Ir a libros
          </button>
        </div>

        {favoriteBooks.length === 0 ? (
          <p className="rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4 text-sm text-[#BCA8D4]">
            Aún no has guardado libros favoritos.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-center gap-3 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-3"
              >
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-xl">
                  <MediaArtwork
                    kind="book"
                    title={book.title}
                    imageUrl={book.imageUrl}
                    artworkVariant={book.artworkVariant}
                    palette={book.palette}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white truncate">{book.title}</p>
                  <p className="text-xs text-[#BCA8D4] truncate">
                    {book.author} · {bookStatuses[book.id] ?? 'Quiero leer'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBook(book.id)}
                  aria-label={`Quitar ${book.title} de favoritos`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-pink-400 hover:bg-[#291B38]"
                >
                  <Heart className="h-4 w-4 fill-pink-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorite Video Games */}
      <section aria-labelledby="perfil-juegos-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="perfil-juegos-heading" className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
            <Gamepad2 className="h-4 w-4 text-violet-300" />
            Juegos en Mi biblioteca
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenArcade}
              className="text-xs font-semibold text-amber-300 hover:text-amber-200"
            >
              Sala de juegos
            </button>
            <button
              type="button"
              onClick={() => onNavigate('juegos')}
              className="text-xs font-semibold text-pink-300 hover:text-pink-200"
            >
              Ver juegos
            </button>
          </div>
        </div>

        {libraryGames.length === 0 ? (
          <p className="rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4 text-sm text-[#BCA8D4]">
            Aún no tienes videojuegos guardados en tu biblioteca.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {libraryGames.map((game) => (
              <div
                key={game.id}
                className="flex items-center gap-3 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-3"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                  <MediaArtwork
                    kind="game"
                    title={game.title}
                    imageUrl={game.imageUrl}
                    artworkVariant={game.artworkVariant}
                    palette={game.palette}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white truncate">{game.title}</p>
                  <p className="text-xs text-[#BCA8D4] truncate">
                    {game.genre} · {game.platforms.join(' / ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleGame(game.id)}
                  aria-label={`Quitar ${game.title} de biblioteca`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-pink-400 hover:bg-[#291B38]"
                >
                  <Heart className="h-4 w-4 fill-pink-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorite Foods */}
      <section aria-labelledby="perfil-comidas-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="perfil-comidas-heading" className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
            <Utensils className="h-4 w-4 text-amber-300" />
            Comidas favoritas
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('comida')}
            className="text-xs font-semibold text-pink-300 hover:text-pink-200"
          >
            Pedir comida
          </button>
        </div>

        {favoriteDishes.length === 0 ? (
          <p className="rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4 text-sm text-[#BCA8D4]">
            Guarda tus platos preferidos desde la carta de cualquier restaurante.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteDishes.map(({ dish, restaurantName }) => (
              <div
                key={dish.id}
                className="flex items-center gap-3 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-3"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                  <MediaArtwork
                    kind="food"
                    title={dish.name}
                    imageUrl={dish.imageUrl}
                    artworkVariant={dish.artworkVariant}
                    palette={{ ...dish.palette, via: dish.palette.to }}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white truncate">{dish.name}</p>
                  <p className="text-xs text-[#BCA8D4] truncate tabular-nums">
                    {restaurantName} · {formatEuro(dish.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleDish(dish.id)}
                  aria-label={`Quitar ${dish.name} de comidas favoritas`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-pink-400 hover:bg-[#291B38]"
                >
                  <Heart className="h-4 w-4 fill-pink-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
