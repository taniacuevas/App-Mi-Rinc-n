import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ShieldAlert, Sparkles } from 'lucide-react';
import { MiniGameId } from '../../types';
import {
  Board2048,
  canMove2048,
  createEmptyBoard2048,
  DodgeObstacle,
  GridPoint,
  hasWon2048,
  isOppositeSnakeDirection,
  MINIGAMES_LIST,
  Move2048Dir,
  moveBoard2048,
  SnakeDirection,
  spawnSnakeFood,
  spawnTile2048,
  stepDodgeEntities,
  stepSnake,
} from '../../utils/minigamesLogic';
import { MiniGamePhase, MiniGameShell } from './MiniGameShell';

interface GameComponentProps {
  highScore: number;
  onFinishScore: (gameId: MiniGameId, score: number) => boolean;
  onExit: () => void;
}

/* ==================== 1. SNAKE NEÓN ==================== */
const SNAKE_GRID = 15;

interface SnakeState {
  snake: GridPoint[];
  dir: SnakeDirection;
  queuedDir: SnakeDirection;
  food: GridPoint;
  score: number;
}

function createInitialSnakeState(): SnakeState {
  const snake: GridPoint[] = [
    { x: 7, y: 7 },
    { x: 6, y: 7 },
    { x: 5, y: 7 },
  ];
  return {
    snake,
    dir: 'RIGHT',
    queuedDir: 'RIGHT',
    food: { x: 11, y: 7 },
    score: 0,
  };
}

export function SnakeGame({ highScore, onFinishScore, onExit }: GameComponentProps) {
  const meta = MINIGAMES_LIST.find((m) => m.id === 'snake')!;
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [gameState, setGameState] = useState<SnakeState>(createInitialSnakeState);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const stateRef = useRef<SnakeState>(gameState);
  stateRef.current = gameState;

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const startOrRestart = useCallback(() => {
    const fresh = createInitialSnakeState();
    stateRef.current = fresh;
    setGameState(fresh);
    setIsNewRecord(false);
    setPhase('playing');
  }, []);

  const changeDirection = useCallback((nextDir: SnakeDirection) => {
    if (phase !== 'playing') return;
    const current = stateRef.current;
    if (isOppositeSnakeDirection(current.dir, nextDir)) return;
    const updated = { ...current, queuedDir: nextDir };
    stateRef.current = updated;
    setGameState(updated);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const speedMs = Math.max(95, 165 - Math.floor(gameState.score / 40) * 8);

    const timer = window.setInterval(() => {
      const current = stateRef.current;
      const activeDir = isOppositeSnakeDirection(current.dir, current.queuedDir)
        ? current.dir
        : current.queuedDir;

      const stepped = stepSnake(current.snake, activeDir, current.food, SNAKE_GRID);
      if (stepped.gameOver) {
        const rec = onFinishScore('snake', current.score);
        setIsNewRecord(rec);
        setPhase('gameover');
        return;
      }

      const nextScore = stepped.ateFood ? current.score + 10 : current.score;
      const nextState: SnakeState = {
        snake: stepped.snake,
        dir: activeDir,
        queuedDir: activeDir,
        food: stepped.food.x === current.food.x && stepped.food.y === current.food.y && stepped.ateFood
          ? spawnSnakeFood(stepped.snake, SNAKE_GRID)
          : stepped.food,
        score: nextScore,
      };
      stateRef.current = nextState;
      setGameState(nextState);
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [phase, gameState.score, onFinishScore]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        changeDirection('UP');
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        changeDirection('DOWN');
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        changeDirection('LEFT');
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        changeDirection('RIGHT');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, changeDirection]);

  const snakeMap = new Map<string, number>();
  gameState.snake.forEach((seg, idx) => snakeMap.set(`${seg.x},${seg.y}`, idx));

  return (
    <MiniGameShell
      title={meta.title}
      subtitle={meta.subtitle}
      controlsHint={meta.controlsHint}
      phase={phase}
      score={gameState.score}
      highScore={highScore}
      isNewRecord={isNewRecord}
      extraStatLabel="Longitud"
      extraStatValue={String(gameState.snake.length)}
      endHeadline="¡Buen recorrido!"
      endSummary={`Alcanzaste una longitud de ${gameState.snake.length} segmentos en el tablero neón.`}
      onStart={startOrRestart}
      onPauseToggle={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
      onRestart={startOrRestart}
      onExit={onExit}
    >
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        <div
          className="grid aspect-square w-full max-w-[270px] touch-none gap-[2px] rounded-2xl border border-[#3A274F] bg-[#12091B] p-2 sm:max-w-[330px]"
          style={{ gridTemplateColumns: `repeat(${SNAKE_GRID}, minmax(0, 1fr))` }}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touchStartRef.current;
            const touch = e.changedTouches[0];
            if (!start || !touch) return;
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
            if (Math.abs(dx) > Math.abs(dy)) {
              changeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
            } else {
              changeDirection(dy > 0 ? 'DOWN' : 'UP');
            }
          }}
          aria-label="Tablero de Snake"
        >
          {Array.from({ length: SNAKE_GRID * SNAKE_GRID }).map((_, idx) => {
            const x = idx % SNAKE_GRID;
            const y = Math.floor(idx / SNAKE_GRID);
            const segIdx = snakeMap.get(`${x},${y}`);
            const isFood = gameState.food.x === x && gameState.food.y === y;
            const isHead = segIdx === 0;

            return (
              <div
                key={`${x}-${y}`}
                className={`rounded-[4px] transition-colors duration-75 ${
                  isHead
                    ? 'bg-gradient-to-br from-pink-400 to-rose-500 shadow-sm shadow-pink-500/60'
                    : segIdx !== undefined
                      ? 'bg-violet-500/85'
                      : isFood
                        ? 'animate-pulse rounded-full bg-amber-300 shadow-sm shadow-amber-300/60'
                        : 'bg-[#1D112B]'
                }`}
              />
            );
          })}
        </div>

        {/* Tactile D-Pad for Mobile */}
        <div className="grid w-48 grid-cols-3 gap-2" aria-label="Controles táctiles de dirección">
          <div />
          <button
            type="button"
            onClick={() => changeDirection('UP')}
            aria-label="Mover arriba"
            className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => changeDirection('LEFT')}
            aria-label="Mover a la izquierda"
            className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDirection('DOWN')}
            aria-label="Mover abajo"
            className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDirection('RIGHT')}
            aria-label="Mover a la derecha"
            className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </MiniGameShell>
  );
}

/* ==================== 5. ESQUIVA NEÓN (REFLEJOS) ==================== */
interface DodgeState {
  playerLane: number;
  entities: DodgeObstacle[];
  score: number;
  stars: number;
  elapsedMs: number;
  nextEntityId: number;
  spawnCooldownMs: number;
}

function createInitialDodgeState(): DodgeState {
  return {
    playerLane: 2,
    entities: [],
    score: 0,
    stars: 0,
    elapsedMs: 0,
    nextEntityId: 1,
    spawnCooldownMs: 320,
  };
}

export function DodgeGame({ highScore, onFinishScore, onExit }: GameComponentProps) {
  const meta = MINIGAMES_LIST.find((m) => m.id === 'dodge')!;
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [state, setState] = useState<DodgeState>(createInitialDodgeState);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const stateRef = useRef<DodgeState>(state);
  stateRef.current = state;

  const startOrRestart = useCallback(() => {
    const fresh = createInitialDodgeState();
    stateRef.current = fresh;
    setState(fresh);
    setIsNewRecord(false);
    setPhase('playing');
  }, []);

  const movePlayer = useCallback(
    (delta: -1 | 1) => {
      if (phase !== 'playing') return;
      const cur = stateRef.current;
      const nextLane = Math.max(0, Math.min(4, cur.playerLane + delta));
      if (nextLane === cur.playerLane) return;
      const updated = { ...cur, playerLane: nextLane };
      stateRef.current = updated;
      setState(updated);
    },
    [phase]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const TICK_MS = 45;

    const timer = window.setInterval(() => {
      const cur = stateRef.current;
      const nextElapsed = cur.elapsedMs + TICK_MS;
      const speedBoost = Math.min(1.8, cur.score / 550);
      const stepY = 2.0 + speedBoost;

      const stepped = stepDodgeEntities(cur.entities, cur.playerLane, stepY);
      if (stepped.hitObstacle) {
        const rec = onFinishScore('dodge', cur.score);
        setIsNewRecord(rec);
        setPhase('gameover');
        return;
      }

      let nextEntities = stepped.nextEntities;
      let nextEntityId = cur.nextEntityId;
      let nextCooldown = cur.spawnCooldownMs - TICK_MS;

      if (nextCooldown <= 0) {
        // Guaranteed safe open lane(s): spawn 1-2 meteors or a collectible star
        const meteorLane = Math.floor(Math.random() * 5);
        nextEntities = [
          ...nextEntities,
          { id: nextEntityId++, lane: meteorLane, y: -4, kind: 'meteor' },
        ];
        if (nextElapsed > 4500 && Math.random() < 0.45) {
          const secondLane = (meteorLane + 1 + Math.floor(Math.random() * 3)) % 5;
          nextEntities.push({ id: nextEntityId++, lane: secondLane, y: -4, kind: 'meteor' });
        }
        if (Math.random() < 0.42) {
          const freeLanes = [0, 1, 2, 3, 4].filter((l) => l !== meteorLane);
          const starLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
          nextEntities.push({ id: nextEntityId++, lane: starLane, y: -6, kind: 'star' });
        }
        nextCooldown = Math.max(380, 740 - Math.floor(cur.score / 3));
      }

      const survivalTickBonus = Math.floor(nextElapsed / 500) > Math.floor(cur.elapsedMs / 500) ? 5 : 0;
      const nextScore = cur.score + survivalTickBonus + stepped.starsCollected * 25;

      const updated: DodgeState = {
        playerLane: cur.playerLane,
        entities: nextEntities,
        score: nextScore,
        stars: cur.stars + stepped.starsCollected,
        elapsedMs: nextElapsed,
        nextEntityId,
        spawnCooldownMs: nextCooldown,
      };
      stateRef.current = updated;
      setState(updated);
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [phase, onFinishScore]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        movePlayer(-1);
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        movePlayer(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, movePlayer]);

  return (
    <MiniGameShell
      title={meta.title}
      subtitle={meta.subtitle}
      controlsHint={meta.controlsHint}
      phase={phase}
      score={state.score}
      highScore={highScore}
      isNewRecord={isNewRecord}
      extraStatLabel="Estrellas"
      extraStatValue={String(state.stars)}
      endHeadline="¡Impacto estelar!"
      endSummary={`Esquivaste meteoritos durante ${Math.round(state.elapsedMs / 1000)} s y recogiste ${state.stars} estrellas.`}
      onStart={startOrRestart}
      onPauseToggle={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
      onRestart={startOrRestart}
      onExit={onExit}
    >
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        {/* 5-lane Neon Arena */}
        <div
          className="relative h-[270px] w-full max-w-[280px] overflow-hidden rounded-2xl border border-[#3A274F] bg-gradient-to-b from-[#1A0D2B] via-[#13091F] to-[#230E2C] sm:h-[330px] sm:max-w-[330px]"
          aria-label="Arena de Esquiva Neón"
        >
          {/* Lane Guides */}
          <div className="absolute inset-0 grid grid-cols-5">
            {[0, 1, 2, 3, 4].map((lane) => (
              <button
                key={lane}
                type="button"
                aria-label={`Mover al carril ${lane + 1}`}
                onClick={() => {
                  if (phase !== 'playing') return;
                  const updated = { ...stateRef.current, playerLane: lane };
                  stateRef.current = updated;
                  setState(updated);
                }}
                className="h-full border-r border-white/5 last:border-r-0 focus:outline-none"
              />
            ))}
          </div>

          {/* Falling Entities */}
          {state.entities.map((entity) => (
            <div
              key={entity.id}
              style={{
                left: `${entity.lane * 20 + 10}%`,
                top: `${entity.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-none absolute flex h-9 w-9 items-center justify-center"
            >
              {entity.kind === 'meteor' ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-300/60 bg-gradient-to-br from-rose-500 to-purple-900 shadow-lg shadow-rose-500/40">
                  <ShieldAlert className="h-4 w-4 text-rose-100" />
                </div>
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-300/20 text-amber-300 ring-1 ring-amber-300/60">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {/* Player Ship */}
          <div
            style={{
              left: `${state.playerLane * 20 + 10}%`,
              top: '86%',
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute flex h-11 w-11 items-center justify-center transition-all duration-100"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-t from-pink-500 via-fuchsia-400 to-amber-200 shadow-lg shadow-pink-500/50 ring-2 ring-white/40" />
          </div>
        </div>

        {/* Left / Right Tactile Controls */}
        <div className="grid w-full max-w-[330px] grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => movePlayer(-1)}
            aria-label="Mover a la izquierda"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#3A274F] bg-[#241633] text-sm font-bold text-white active:scale-95 active:bg-pink-500"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Izquierda</span>
          </button>
          <button
            type="button"
            onClick={() => movePlayer(1)}
            aria-label="Mover a la derecha"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#3A274F] bg-[#241633] text-sm font-bold text-white active:scale-95 active:bg-pink-500"
          >
            <span>Derecha</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </MiniGameShell>
  );
}

/* ==================== 6. 2048 ESTELAR ==================== */
function createInitialBoard2048(): Board2048 {
  return spawnTile2048(spawnTile2048(createEmptyBoard2048()));
}

function getTileClasses2048(value: number): string {
  switch (value) {
    case 0:
      return 'bg-[#1D112B] text-transparent';
    case 2:
      return 'bg-[#351F4F] text-[#FBF7FF]';
    case 4:
      return 'bg-[#4D2973] text-white';
    case 8:
      return 'bg-purple-600 text-white';
    case 16:
      return 'bg-fuchsia-600 text-white';
    case 32:
      return 'bg-pink-600 text-white';
    case 64:
      return 'bg-rose-600 text-white';
    case 128:
      return 'bg-gradient-to-br from-pink-500 to-amber-500 text-white';
    case 256:
      return 'bg-gradient-to-br from-rose-500 to-amber-400 text-white';
    case 512:
      return 'bg-gradient-to-br from-fuchsia-500 to-amber-300 text-[#130B1A]';
    default:
      return 'bg-gradient-to-br from-amber-300 to-pink-400 text-[#130B1A]';
  }
}

export function Game2048({ highScore, onFinishScore, onExit }: GameComponentProps) {
  const meta = MINIGAMES_LIST.find((m) => m.id === '2048')!;
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [board, setBoard] = useState<Board2048>(createInitialBoard2048);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const startOrRestart = useCallback(() => {
    setBoard(createInitialBoard2048());
    setScore(0);
    setWon(false);
    setIsNewRecord(false);
    setPhase('playing');
  }, []);

  const highestTile = Math.max(...board.flat());

  const handleMove = useCallback(
    (dir: Move2048Dir) => {
      if (phase !== 'playing') return;
      const moved = moveBoard2048(board, dir);
      if (!moved.changed) return;

      const withTile = spawnTile2048(moved.board);
      const nextScore = score + moved.pointsGained;
      setBoard(withTile);
      setScore(nextScore);

      if (hasWon2048(withTile)) {
        setWon(true);
        const rec = onFinishScore('2048', nextScore);
        setIsNewRecord(rec);
        setPhase('gameover');
        return;
      }

      if (!canMove2048(withTile)) {
        const rec = onFinishScore('2048', nextScore);
        setIsNewRecord(rec);
        setPhase('gameover');
      }
    },
    [phase, board, score, onFinishScore]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        handleMove('LEFT');
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        handleMove('RIGHT');
      } else if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        handleMove('UP');
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        handleMove('DOWN');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleMove]);

  return (
    <MiniGameShell
      title={meta.title}
      subtitle={meta.subtitle}
      controlsHint={meta.controlsHint}
      phase={phase}
      score={score}
      highScore={highScore}
      isNewRecord={isNewRecord}
      extraStatLabel="Ficha máx"
      extraStatValue={String(highestTile)}
      endHeadline={won ? '¡Llegaste a 2048!' : 'Sin movimientos'}
      endSummary={`Tu gema más alta fue ${highestTile}.`}
      onStart={startOrRestart}
      onPauseToggle={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
      onRestart={startOrRestart}
      onExit={onExit}
    >
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        {/* 4x4 Grid */}
        <div
          className="grid aspect-square w-full max-w-[270px] touch-none grid-cols-4 gap-2 rounded-2xl border border-[#3A274F] bg-[#12091B] p-2.5 sm:max-w-[330px] sm:gap-2.5 sm:p-3"
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touchStartRef.current;
            const touch = e.changedTouches[0];
            if (!start || !touch) return;
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
            if (Math.abs(dx) > Math.abs(dy)) {
              handleMove(dx > 0 ? 'RIGHT' : 'LEFT');
            } else {
              handleMove(dy > 0 ? 'DOWN' : 'UP');
            }
          }}
          aria-label="Tablero 2048"
        >
          {board.flat().map((value, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-center rounded-xl font-display font-bold tabular-nums transition-all duration-100 ${
                value >= 1000 ? 'text-lg' : value >= 100 ? 'text-xl' : 'text-2xl'
              } ${getTileClasses2048(value)}`}
            >
              {value > 0 ? value : ''}
            </div>
          ))}
        </div>

        {/* Tactile 4-way controls + Save early */}
        <div className="flex flex-col items-center gap-3">
          <div className="grid w-48 grid-cols-3 gap-2">
            <div />
            <button
              type="button"
              onClick={() => handleMove('UP')}
              aria-label="Deslizar arriba"
              className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => handleMove('LEFT')}
              aria-label="Deslizar izquierda"
              className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleMove('DOWN')}
              aria-label="Deslizar abajo"
              className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
            >
              <ArrowDown className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleMove('RIGHT')}
              aria-label="Deslizar derecha"
              className="flex h-12 items-center justify-center rounded-xl border border-[#3A274F] bg-[#241633] text-white active:scale-95 active:bg-pink-500"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const rec = onFinishScore('2048', score);
              setIsNewRecord(rec);
              setPhase('gameover');
            }}
            className="min-h-[40px] rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-xs font-semibold text-[#D7C9E6] hover:text-white"
          >
            Terminar y guardar récord
          </button>
        </div>
      </div>
    </MiniGameShell>
  );
}
