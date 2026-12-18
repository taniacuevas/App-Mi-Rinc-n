import {
  Brain,
  Film,
  Gamepad2,
  Grid3X3,
  Layers,
  Play,
  Trophy,
  Zap,
} from 'lucide-react';
import { MiniGameHighScores, MiniGameId } from '../types';
import { MINIGAMES_LIST } from '../utils/minigamesLogic';
import { ActionTriviaGame, MemoryGame, TicTacToeGame } from './games/BrainAndTriviaGames';
import { DodgeGame, Game2048, SnakeGame } from './games/ClassicArcadeGames';

interface ArcadeHubProps {
  highScores: MiniGameHighScores;
  activeMiniGameId: MiniGameId | null;
  onSelectMiniGame: (id: MiniGameId | null) => void;
  onFinishScore: (gameId: MiniGameId, score: number) => boolean;
}

const GAME_VISUALS: Record<
  MiniGameId,
  { icon: typeof Gamepad2; gradient: string; accent: string }
> = {
  snake: {
    icon: Gamepad2,
    gradient: 'from-violet-600/35 via-fuchsia-600/20 to-[#1E1329]',
    accent: 'text-pink-300',
  },
  memory: {
    icon: Brain,
    gradient: 'from-pink-600/35 via-rose-600/20 to-[#1E1329]',
    accent: 'text-rose-300',
  },
  tictactoe: {
    icon: Grid3X3,
    gradient: 'from-amber-500/30 via-rose-600/20 to-[#1E1329]',
    accent: 'text-amber-300',
  },
  trivia: {
    icon: Film,
    gradient: 'from-rose-600/35 via-purple-700/25 to-[#1E1329]',
    accent: 'text-rose-300',
  },
  dodge: {
    icon: Zap,
    gradient: 'from-fuchsia-600/35 via-indigo-700/25 to-[#1E1329]',
    accent: 'text-amber-300',
  },
  '2048': {
    icon: Layers,
    gradient: 'from-purple-600/35 via-pink-600/20 to-[#1E1329]',
    accent: 'text-violet-300',
  },
};

export function ArcadeHub({
  highScores,
  activeMiniGameId,
  onSelectMiniGame,
  onFinishScore,
}: ArcadeHubProps) {
  if (activeMiniGameId) {
    const commonProps = {
      highScore: highScores[activeMiniGameId] ?? 0,
      onFinishScore,
      onExit: () => onSelectMiniGame(null),
    };

    return (
      <div className="animate-soft-enter">
        {activeMiniGameId === 'snake' && <SnakeGame {...commonProps} />}
        {activeMiniGameId === 'memory' && <MemoryGame {...commonProps} />}
        {activeMiniGameId === 'tictactoe' && <TicTacToeGame {...commonProps} />}
        {activeMiniGameId === 'trivia' && <ActionTriviaGame {...commonProps} />}
        {activeMiniGameId === 'dodge' && <DodgeGame {...commonProps} />}
        {activeMiniGameId === '2048' && <Game2048 {...commonProps} />}
      </div>
    );
  }

  const totalRecordScore = (Object.values(highScores) as number[]).reduce(
    (sum, val) => sum + (val || 0),
    0
  );

  return (
    <section aria-labelledby="sala-juegos-heading" className="space-y-5 animate-soft-enter">
      <div className="rounded-3xl border border-[#3A274F] bg-gradient-to-br from-[#2B1740] via-[#1E1329] to-[#170E22] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-300">
              <Gamepad2 className="h-4 w-4 text-amber-300" />
              Sala de juegos de Irina
            </p>
            <h2 id="sala-juegos-heading" className="mt-1 font-display text-2xl font-bold text-white">
              6 minijuegos jugables aquí mismo
            </h2>
            <p className="mt-1 text-sm text-[#D7C9E6]">
              Controles táctiles para móvil, pausa, reinicio y récords guardados automáticamente.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-amber-400/30 bg-[#140C1D] px-4 py-2.5 text-xs font-semibold text-amber-300 tabular-nums">
            <Trophy className="h-4 w-4" />
            <span>Total récords: {totalRecordScore} pts</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MINIGAMES_LIST.map((game) => {
          const visual = GAME_VISUALS[game.id];
          const Icon = visual.icon;
          const record = highScores[game.id] ?? 0;

          return (
            <article
              key={game.id}
              className={`flex flex-col justify-between rounded-3xl border border-[#3A274F] bg-gradient-to-br ${visual.gradient} p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-[#140C1D]/80 ${visual.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <div className="flex flex-col items-end gap-1 text-right">
                    <span className="text-[11px] font-semibold text-pink-200">{game.badge}</span>
                    <p className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 tabular-nums">
                      <Trophy className="h-3.5 w-3.5" />
                      Récord: {record} pts
                    </p>
                  </div>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-white">{game.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#D7C9E6]">{game.subtitle}</p>
              </div>

              <div className="mt-5 space-y-3 border-t border-white/10 pt-3.5">
                <p className="text-[11px] text-[#BCA8D4]">{game.controlsHint}</p>
                <button
                  type="button"
                  onClick={() => onSelectMiniGame(game.id)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition-transform hover:brightness-110 active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>¡Jugar!</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
