import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Gamepad2,
  Heart,
  Images,
  Play,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { MiniGameHighScores, MiniGameId, VideoGame } from '../types';
import { filterGames, GAME_GENRES, GAME_PLATFORMS } from '../utils/appLogic';
import { ArcadeHub } from './ArcadeHub';
import { GalleryLightboxModal } from './GalleryLightboxModal';
import { MediaArtwork } from './MediaArtwork';

export type GamesSubView = 'catalog' | 'library' | 'arcade';

interface GamesViewProps {
  games: VideoGame[];
  libraryIds: string[];
  onToggleLibrary: (id: string) => void;
  highScores: MiniGameHighScores;
  onFinishMiniGameScore: (gameId: MiniGameId, score: number) => boolean;
  requestedSubView?: GamesSubView | null;
  requestedMiniGameId?: MiniGameId | null;
  onConsumeRequest?: () => void;
}

export function GamesView({
  games,
  libraryIds,
  onToggleLibrary,
  highScores,
  onFinishMiniGameScore,
  requestedSubView = null,
  requestedMiniGameId = null,
  onConsumeRequest,
}: GamesViewProps) {
  const [subView, setSubView] = useState<GamesSubView>(requestedSubView ?? 'catalog');
  const [activeMiniGameId, setActiveMiniGameId] = useState<MiniGameId | null>(
    requestedMiniGameId ?? null
  );
  const [selectedGenre, setSelectedGenre] = useState<string>('Todos');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGame, setActiveGame] = useState<VideoGame | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    game: VideoGame;
    index: number;
  } | null>(null);
  const [externalPlayTarget, setExternalPlayTarget] = useState<VideoGame | null>(null);

  useEffect(() => {
    if (requestedSubView || requestedMiniGameId) {
      if (requestedSubView) setSubView(requestedSubView);
      if (requestedMiniGameId !== undefined) setActiveMiniGameId(requestedMiniGameId);
      onConsumeRequest?.();
    }
  }, [requestedSubView, requestedMiniGameId, onConsumeRequest]);

  const showLibraryOnly = subView === 'library';

  const favoriteLibraryGames = useMemo(
    () => games.filter((g) => libraryIds.includes(g.id)),
    [games, libraryIds]
  );

  const filteredGames = useMemo(
    () =>
      filterGames(
        games,
        selectedGenre,
        selectedPlatform,
        searchQuery,
        showLibraryOnly,
        libraryIds
      ),
    [games, selectedGenre, selectedPlatform, searchQuery, showLibraryOnly, libraryIds]
  );

  const handlePlayGame = (game: VideoGame) => {
    if (game.playableMiniGameId) {
      setActiveGame(null);
      setSubView('arcade');
      setActiveMiniGameId(game.playableMiniGameId);
      return;
    }
    setExternalPlayTarget(game);
  };

  return (
    <div className="space-y-6 animate-soft-enter">
      {/* Header & 3-mode Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Videojuegos y Sala de juegos
          </h1>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            Catálogo ampliado con galerías, tus favoritos y 6 minijuegos jugables
          </p>
        </div>

        <div className="inline-flex flex-wrap self-start rounded-xl border border-[#3A274F] bg-[#1E1329] p-1">
          <button
            type="button"
            onClick={() => {
              setSubView('catalog');
              setActiveMiniGameId(null);
            }}
            className={`min-h-[42px] whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              subView === 'catalog'
                ? 'bg-pink-500 text-white'
                : 'text-[#D7C9E6] hover:text-white'
            }`}
          >
            Catálogo ({games.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubView('library');
              setActiveMiniGameId(null);
            }}
            className={`min-h-[42px] whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              subView === 'library'
                ? 'bg-pink-500 text-white'
                : 'text-[#D7C9E6] hover:text-white'
            }`}
          >
            Mi biblioteca ({libraryIds.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('arcade')}
            className={`inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              subView === 'arcade'
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white'
                : 'text-amber-300 hover:text-amber-200'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>Sala de juegos (6)</span>
          </button>
        </div>
      </div>

      {/* ARCADE HUB VIEW */}
      {subView === 'arcade' ? (
        <ArcadeHub
          highScores={highScores}
          activeMiniGameId={activeMiniGameId}
          onSelectMiniGame={setActiveMiniGameId}
          onFinishScore={onFinishMiniGameScore}
        />
      ) : (
        <>
          {/* Highlighted Favorites Shortcut Banner inside Mi biblioteca */}
          {subView === 'library' && favoriteLibraryGames.length > 0 && (
            <section
              aria-labelledby="favoritos-biblioteca-heading"
              className="rounded-3xl border border-pink-400/35 bg-gradient-to-br from-[#2C1642] via-[#201230] to-[#170E22] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-300">
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    Favoritos destacados de Irina
                  </p>
                  <h2
                    id="favoritos-biblioteca-heading"
                    className="mt-0.5 font-display text-lg font-bold text-white"
                  >
                    Acceso directo para jugar
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSubView('arcade')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-pink-400/40 bg-pink-500/15 px-3 text-xs font-semibold text-pink-200 hover:bg-pink-500/25"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>Ir a Sala de juegos</span>
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {favoriteLibraryGames.map((favGame) => (
                  <div
                    key={favGame.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#3E2857] bg-[#140C1D]/90 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveGame(favGame)}
                      className="h-16 w-20 shrink-0 overflow-hidden rounded-xl"
                      aria-label={`Ver ficha de ${favGame.title}`}
                    >
                      <MediaArtwork
                        kind="game"
                        title={favGame.title}
                        imageUrl={favGame.imageUrl}
                        artworkVariant={favGame.artworkVariant}
                        palette={favGame.palette}
                        compactFallback
                        className="h-full w-full"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-white truncate">
                        {favGame.title}
                      </p>
                      <p className="text-[11px] text-[#BCA8D4] truncate">
                        {favGame.genre} · {favGame.playableMiniGameId ? 'Jugable en app' : favGame.playStoreName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePlayGame(favGame)}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-3.5 text-xs font-bold text-white transition-transform hover:brightness-110 active:scale-95"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      <span>¡Jugar!</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Search */}
          <div className="relative">
            <label htmlFor="game-search" className="sr-only">
              Buscar videojuegos
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A995C4]" />
            <input
              id="game-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar videojuego o estudio..."
              className="h-12 w-full rounded-2xl border border-[#3A274F] bg-[#1E1329] pl-11 pr-4 text-sm text-white placeholder-[#9B86B8] focus:border-pink-400 focus:outline-none"
            />
          </div>

          {/* Dual Filter Bar: Genre + Platform */}
          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-[#BCA8D4]">Género</p>
              <div
                role="group"
                aria-label="Filtrar videojuegos por género"
                className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
              >
                {GAME_GENRES.map((genre) => {
                  const active = selectedGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => setSelectedGenre(genre)}
                      aria-pressed={active}
                      className={`min-h-[44px] whitespace-nowrap shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white'
                          : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6] hover:border-pink-400/40 hover:text-white'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-[#BCA8D4]">Plataforma</p>
              <div
                role="group"
                aria-label="Filtrar videojuegos por plataforma"
                className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
              >
                {GAME_PLATFORMS.map((platform) => {
                  const active = selectedPlatform === platform;
                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => setSelectedPlatform(platform)}
                      aria-pressed={active}
                      className={`min-h-[44px] whitespace-nowrap shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#4B2970] text-pink-200 ring-1 ring-pink-400/50'
                          : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6] hover:border-pink-400/40 hover:text-white'
                      }`}
                    >
                      {platform}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Games Grid */}
          {filteredGames.length === 0 ? (
            <div className="rounded-3xl border border-[#3A274F] bg-[#1E1329] p-8 text-center">
              <p className="font-display text-lg font-bold text-white">
                {showLibraryOnly
                  ? 'Tu biblioteca está vacía'
                  : 'No hay juegos con esa combinación de filtros'}
              </p>
              <p className="mt-1 text-sm text-[#BCA8D4]">
                Prueba otra plataforma o guarda juegos desde el catálogo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedGenre('Todos');
                  setSelectedPlatform('Todas');
                  setSearchQuery('');
                  setSubView('catalog');
                }}
                className="mt-4 min-h-[44px] rounded-xl bg-pink-500 px-5 text-xs font-semibold text-white hover:bg-pink-400"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGames.map((game) => {
                const inLibrary = libraryIds.includes(game.id);
                return (
                  <article
                    key={game.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] transition-all duration-200 hover:border-pink-400/45"
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setActiveGame(game)}
                        aria-label={`Ver ficha y galería de ${game.title}`}
                        className="block w-full text-left"
                      >
                        <MediaArtwork
                          kind="game"
                          title={game.title}
                          subtitle={game.studio}
                          imageUrl={game.imageUrl}
                          artworkVariant={game.artworkVariant}
                          palette={game.palette}
                          className="aspect-[16/10] w-full"
                          imgClassName="transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleLibrary(game.id)}
                        aria-label={
                          inLibrary
                            ? `Quitar ${game.title} de Mi biblioteca`
                            : `Añadir ${game.title} a Mi biblioteca`
                        }
                        aria-pressed={inLibrary}
                        className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#130B1A]/80 text-white backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
                      >
                        <Heart
                          className={`h-5 w-5 ${
                            inLibrary ? 'fill-pink-400 text-pink-400' : 'text-white/90'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="flex flex-wrap items-center gap-1.5 text-xs text-[#BCA8D4] tabular-nums">
                          <span className="font-semibold text-violet-300">{game.genre}</span>
                          <span aria-hidden="true">·</span>
                          <span>{game.platforms.join(' / ')}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveGame(game)}
                          className="mt-1 text-left font-display text-lg font-bold text-white hover:text-pink-200"
                        >
                          {game.title}
                        </button>
                        <p className="text-xs text-[#A995C4]">
                          {game.studio} · {game.year}
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#D7C9E6]">
                          {game.synopsis}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#322045] pt-3">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-amber-300" />
                          {game.rating.toFixed(1)}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleLibrary(game.id)}
                            className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 text-xs font-semibold transition-colors ${
                              inLibrary
                                ? 'bg-pink-500/20 text-pink-200 ring-1 ring-pink-400/40'
                                : 'bg-[#291B38] text-white hover:bg-[#3A274F]'
                            }`}
                          >
                            {inLibrary ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                            <span>{inLibrary ? 'Guardado' : 'Guardar'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveGame(game)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-3 text-xs font-bold text-white hover:brightness-110"
                          >
                            <span>Ficha</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Game Detail Modal with 4-image Gallery & Big "¡Jugar!" CTA */}
      {activeGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setActiveGame(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#46305E] bg-[#1A1025] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-violet-300">
                  {activeGame.genre} · {activeGame.platforms.join(' / ')}
                </p>
                <h2
                  id="game-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-white"
                >
                  {activeGame.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#BCA8D4]">
                  {activeGame.studio} · {activeGame.year} · ★ {activeGame.rating.toFixed(1)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                aria-label="Cerrar detalle del videojuego"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#291B38] text-white hover:bg-[#3A274F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 4-image Gallery */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-300">
                  <Images className="h-3.5 w-3.5" />
                  Galería ({activeGame.gallery.length} imágenes · toca para ampliar)
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {activeGame.gallery.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxState({ game: activeGame, index: idx })}
                    aria-label={`Ampliar ${item.label} de ${activeGame.title}`}
                    className={`group overflow-hidden rounded-2xl border border-[#3A274F] bg-[#140C1D] text-left transition-transform hover:border-pink-400/60 active:scale-[0.98] ${
                      idx === 0 ? 'col-span-2 sm:col-span-2' : ''
                    }`}
                  >
                    <MediaArtwork
                      kind="game"
                      title={activeGame.title}
                      subtitle={item.label}
                      imageUrl={item.imageUrl}
                      artworkVariant={item.artworkVariant}
                      palette={activeGame.palette}
                      compactFallback={idx > 0}
                      className={idx === 0 ? 'aspect-[16/9] w-full' : 'aspect-[4/3] w-full'}
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                    <p className="truncate px-2.5 py-1.5 text-[11px] font-medium text-[#D7C9E6]">
                      {item.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#E3D7F0]">{activeGame.synopsis}</p>

            {/* Big "¡Jugar!" CTA & Library Toggle */}
            <div className="mt-5 space-y-3 border-t border-[#322045] pt-4">
              <button
                type="button"
                onClick={() => handlePlayGame(activeGame)}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/25 transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>¡Jugar!</span>
                <span className="text-xs font-medium text-pink-100">
                  {activeGame.playableMiniGameId
                    ? '(En Sala de juegos)'
                    : `(${activeGame.playStoreName})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleLibrary(activeGame.id)}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                  libraryIds.includes(activeGame.id)
                    ? 'border-pink-400/50 bg-pink-500/20 text-pink-200'
                    : 'border-[#3A274F] bg-[#241633] text-white hover:border-pink-400/40'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${
                    libraryIds.includes(activeGame.id) ? 'fill-pink-400 text-pink-400' : ''
                  }`}
                />
                <span>
                  {libraryIds.includes(activeGame.id)
                    ? 'En Mi biblioteca'
                    : 'Añadir a Mi biblioteca'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* External Store Link Warning Modal */}
      {externalPlayTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="external-play-warning-title"
          className="fixed inset-0 z-[55] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setExternalPlayTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-amber-400/40 bg-[#1A1025] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-300">Aviso de enlace externo</p>
                <h3
                  id="external-play-warning-title"
                  className="mt-0.5 font-display text-lg font-bold text-white"
                >
                  Se abrirá fuera de la app
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#E3D7F0]">
              «{externalPlayTarget.title}» no puede ejecutarse dentro de Mi Rincón. Al pulsar continuar,
              se abrirá una pestaña nueva en{' '}
              <span className="font-bold text-white">{externalPlayTarget.playStoreName}</span>.
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={externalPlayTarget.playUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setExternalPlayTarget(null)}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 text-xs font-bold text-white hover:brightness-110"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Abrir en {externalPlayTarget.playStoreName}</span>
              </a>
              <button
                type="button"
                onClick={() => setExternalPlayTarget(null)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#3A274F] bg-[#140C1D] px-5 text-xs font-semibold text-[#D7C9E6] hover:text-white"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxState && (
        <GalleryLightboxModal
          kind="game"
          items={lightboxState.game.gallery}
          activeIndex={lightboxState.index}
          titlePrefix={lightboxState.game.title}
          onSelectIndex={(index) =>
            setLightboxState((prev) => (prev ? { ...prev, index } : null))
          }
          onClose={() => setLightboxState(null)}
        />
      )}
    </div>
  );
}
