import { ReactNode, useEffect } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw, Trophy } from 'lucide-react';

export type MiniGamePhase = 'title' | 'playing' | 'paused' | 'gameover';

interface MiniGameShellProps {
  title: string;
  subtitle: string;
  controlsHint: string;
  phase: MiniGamePhase;
  score: number;
  highScore: number;
  isNewRecord?: boolean;
  extraStatLabel?: string;
  extraStatValue?: string;
  endHeadline?: string;
  endSummary?: string;
  onStart: () => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  onExit: () => void;
  children: ReactNode;
}

export function MiniGameShell({
  title,
  subtitle,
  controlsHint,
  phase,
  score,
  highScore,
  isNewRecord = false,
  extraStatLabel,
  extraStatValue,
  endHeadline = 'Fin del juego',
  endSummary,
  onStart,
  onPauseToggle,
  onRestart,
  onExit,
  children,
}: MiniGameShellProps) {
  useEffect(() => {
    document.body.dataset.state = phase;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onStart();
      } else if ((phase === 'playing' || phase === 'paused') && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        onPauseToggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, onStart, onPauseToggle]);

  return (
    <section
      aria-label={`Minijuego ${title}`}
      className="mx-auto max-w-2xl rounded-3xl border border-[#3A274F] bg-[#190F24] p-4 sm:p-6"
    >
      {/* Top Perimeter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E1E40] pb-3.5">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#3A274F] bg-[#140C1D] px-3 text-xs font-semibold text-[#D7C9E6] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Sala de juegos</span>
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A995C4]">Puntos</p>
            <p className="font-display text-lg font-bold text-white tabular-nums" data-testid="minigame-score">
              {score}
            </p>
          </div>
          {extraStatLabel && extraStatValue !== undefined && (
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A995C4]">
                {extraStatLabel}
              </p>
              <p className="font-display text-lg font-bold text-pink-300 tabular-nums">
                {extraStatValue}
              </p>
            </div>
          )}
          <div className="text-right">
            <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <Trophy className="h-3 w-3" />
              Récord
            </p>
            <p className="font-display text-lg font-bold text-amber-300 tabular-nums" data-testid="minigame-highscore">
              {Math.max(highScore, score)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(phase === 'playing' || phase === 'paused') && (
            <button
              type="button"
              onClick={onPauseToggle}
              aria-label={phase === 'paused' ? 'Reanudar partida' : 'Pausar partida'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#3A274F] bg-[#241633] px-3 text-xs font-semibold text-white hover:border-pink-400"
            >
              {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{phase === 'paused' ? 'Reanudar' : 'Pausar'}</span>
            </button>
          )}
          {phase !== 'title' && (
            <button
              type="button"
              onClick={onRestart}
              aria-label="Reiniciar partida"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#3A274F] bg-[#241633] px-3 text-xs font-semibold text-white hover:border-pink-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reiniciar</span>
            </button>
          )}
        </div>
      </div>

      {/* Stage Area */}
      <div className="relative mt-4 min-h-[360px]">
        {phase === 'title' && (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-[#322045] bg-gradient-to-br from-[#28163B] via-[#1C1029] to-[#140B1E] p-6 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 tabular-nums">
              <Trophy className="h-4 w-4" />
              Récord guardado: {highScore} pts
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#D7C9E6]">{subtitle}</p>
            <p className="mt-4 text-xs text-[#A995C4]">{controlsHint}</p>

            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-8 text-sm font-bold text-white shadow-lg shadow-pink-500/25 transition-transform hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>¡Jugar!</span>
            </button>
          </div>
        )}

        {phase !== 'title' && (
          <div className={phase === 'paused' ? 'pointer-events-none opacity-25 select-none' : ''}>
            {children}
          </div>
        )}

        {phase === 'paused' && (
          <div
            role="dialog"
            aria-label="Juego en pausa"
            className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#110818]/90 p-5"
          >
            <div className="w-full max-w-xs rounded-2xl border border-[#46305E] bg-[#1E1329] p-6 text-center shadow-2xl">
              <h3 className="font-display text-xl font-bold text-white">Juego en pausa</h3>
              <p className="mt-1 text-xs text-[#BCA8D4]">Tu puntuación actual es {score} pts</p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-xs font-bold text-white"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>Reanudar</span>
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#3A274F] bg-[#291B38] text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reiniciar</span>
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#3A274F] bg-[#140C1D] text-xs font-semibold text-[#BCA8D4] hover:text-white"
                >
                  Salir a Sala de juegos
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'gameover' && (
          <div
            role="dialog"
            aria-label="Fin del juego"
            className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#110818]/92 p-5"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#46305E] bg-[#1E1329] p-6 text-center shadow-2xl">
              {isNewRecord && (
                <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Trophy className="h-4 w-4" />
                  ¡Nuevo récord personal!
                </p>
              )}
              <h3 className="font-display text-2xl font-bold text-white">{endHeadline}</h3>
              {endSummary && <p className="mt-1.5 text-xs text-[#D7C9E6]">{endSummary}</p>}

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-[#140C1D] p-3.5">
                <div>
                  <p className="text-[11px] text-[#BCA8D4]">Tu puntuación</p>
                  <p className="mt-0.5 font-display text-2xl font-bold text-white tabular-nums">
                    {score}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-amber-300">Puntuación máxima</p>
                  <p className="mt-0.5 font-display text-2xl font-bold text-amber-300 tabular-nums">
                    {Math.max(highScore, score)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  data-start="true"
                  onClick={onRestart}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Volver a jugar</span>
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-xs font-semibold text-white hover:border-pink-400"
                >
                  Otros juegos
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
