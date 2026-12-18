import { MiniGameHighScores, MiniGameId } from '../types';

export interface MiniGameMeta {
  id: MiniGameId;
  title: string;
  subtitle: string;
  badge: string;
  controlsHint: string;
}

export const MINIGAMES_LIST: MiniGameMeta[] = [
  {
    id: 'snake',
    title: 'Snake Neón',
    subtitle: 'Guía a la serpiente morada y recoge gemas doradas sin chocar.',
    badge: 'Arcade clásico',
    controlsHint: 'Cruceta táctil, deslizar o flechas / WASD',
  },
  {
    id: 'memory',
    title: 'Memoria: Cine y Libros',
    subtitle: 'Encuentra las 6 parejas inspiradas en películas de acción y romance.',
    badge: 'Cartas temáticas',
    controlsHint: 'Toca dos cartas para descubrir su pareja',
  },
  {
    id: 'tictactoe',
    title: 'Tres en raya vs Bot',
    subtitle: 'Reta a la máquina al mejor de rondas sumando rachas.',
    badge: 'Estrategia rápida',
    controlsHint: 'Toca una casilla libre para colocar tu X',
  },
  {
    id: 'trivia',
    title: 'Trivial Cine de Acción',
    subtitle: '10 preguntas explosivas sobre escenas, héroes y sagas míticas.',
    badge: '10 preguntas',
    controlsHint: 'Elige una respuesta antes de agotar la racha',
  },
  {
    id: 'dodge',
    title: 'Esquiva Neón',
    subtitle: 'Pon a prueba tus reflejos esquivando meteoritos y sumando estrellas.',
    badge: 'Reflejos',
    controlsHint: 'Botones Izquierda / Derecha o flechas / A y D',
  },
  {
    id: '2048',
    title: '2048 Estelar',
    subtitle: 'Desliza y fusiona gemas numéricas hasta llegar a 2048.',
    badge: 'Puzzle numérico',
    controlsHint: 'Desliza, usa la cruceta o flechas del teclado',
  },
];

export function updateHighScore(
  scores: MiniGameHighScores,
  gameId: MiniGameId,
  candidateScore: number
): { nextScores: MiniGameHighScores; isNewRecord: boolean } {
  const safeScore = Math.max(0, Math.round(candidateScore));
  const prev = scores[gameId] ?? 0;
  if (safeScore > prev) {
    return {
      nextScores: { ...scores, [gameId]: safeScore },
      isNewRecord: true,
    };
  }
  return { nextScores: scores, isNewRecord: false };
}

/* ==================== 1. SNAKE ==================== */

export type GridPoint = { x: number; y: number };
export type SnakeDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export function isOppositeSnakeDirection(a: SnakeDirection, b: SnakeDirection): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function spawnSnakeFood(
  snake: GridPoint[],
  gridSize: number,
  rng: () => number = Math.random
): GridPoint {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const freeCells: GridPoint[] = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }
  if (freeCells.length === 0) return { x: 0, y: 0 };
  return freeCells[Math.floor(rng() * freeCells.length)];
}

export function stepSnake(
  snake: GridPoint[],
  dir: SnakeDirection,
  food: GridPoint,
  gridSize: number,
  rng: () => number = Math.random
): {
  snake: GridPoint[];
  food: GridPoint;
  ateFood: boolean;
  gameOver: boolean;
} {
  const head = snake[0];
  const delta: Record<SnakeDirection, GridPoint> = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 },
  };
  const nextHead = { x: head.x + delta[dir].x, y: head.y + delta[dir].y };

  if (
    nextHead.x < 0 ||
    nextHead.x >= gridSize ||
    nextHead.y < 0 ||
    nextHead.y >= gridSize
  ) {
    return { snake, food, ateFood: false, gameOver: true };
  }

  const ateFood = nextHead.x === food.x && nextHead.y === food.y;
  const bodyToCheck = ateFood ? snake : snake.slice(0, -1);
  if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
    return { snake, food, ateFood: false, gameOver: true };
  }

  const nextSnake = ateFood ? [nextHead, ...snake] : [nextHead, ...snake.slice(0, -1)];
  const nextFood = ateFood ? spawnSnakeFood(nextSnake, gridSize, rng) : food;
  return { snake: nextSnake, food: nextFood, ateFood, gameOver: false };
}

/* ==================== 2. MEMORY (CINE Y LIBROS) ==================== */

export interface MemoryCardItem {
  uid: string;
  pairId: string;
  title: string;
  category: 'Cine' | 'Libro';
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

export const MEMORY_PAIR_THEMES: Array<{
  pairId: string;
  title: string;
  category: 'Cine' | 'Libro';
  symbol: string;
}> = [
  { pairId: 'rooftop', title: 'Furia Azotea', category: 'Cine', symbol: '🎬' },
  { pairId: 'cherries', title: 'Cerezos Octubre', category: 'Libro', symbol: '🌸' },
  { pairId: 'train', title: 'Misión Vértigo', category: 'Cine', symbol: '🚄' },
  { pairId: 'coffee', title: 'Café de las Seis', category: 'Libro', symbol: '☕' },
  { pairId: 'crimson', title: 'Código Carmesí', category: 'Cine', symbol: '🔥' },
  { pairId: 'letters', title: 'Verano Lisboa', category: 'Libro', symbol: '💌' },
];

export function createMemoryDeck(rng: () => number = Math.random): MemoryCardItem[] {
  const doubled = MEMORY_PAIR_THEMES.flatMap((item) => [
    { ...item, uid: `${item.pairId}-a`, flipped: false, matched: false },
    { ...item, uid: `${item.pairId}-b`, flipped: false, matched: false },
  ]);
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function calculateMemoryScore(matches: number, moves: number): number {
  if (matches === 0) return 0;
  const mistakes = Math.max(0, moves - matches);
  return Math.max(50, matches * 150 - mistakes * 15);
}

/* ==================== 3. TRES EN RAYA ==================== */

export type TicTacToeCell = 'X' | 'O' | null;

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkTicTacToeWinner(
  board: TicTacToeCell[]
): { winner: 'X' | 'O' | 'draw' | null; line: number[] | null } {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

export function pickTicTacToeBotMove(
  board: TicTacToeCell[],
  rng: () => number = Math.random
): number {
  const empty = board
    .map((cell, idx) => (cell === null ? idx : -1))
    .filter((idx) => idx !== -1);
  if (empty.length === 0) return -1;

  // 1. Win if possible
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'O';
    if (checkTicTacToeWinner(copy).winner === 'O') return idx;
  }

  // 2. Block player's winning move
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'X';
    if (checkTicTacToeWinner(copy).winner === 'X') return idx;
  }

  // 3. Mix slight playability with center/corner preference so Irina can outsmart it
  if (rng() < 0.72) {
    if (board[4] === null) return 4;
    const corners = [0, 2, 6, 8].filter((idx) => board[idx] === null);
    if (corners.length > 0) return corners[Math.floor(rng() * corners.length)];
  }

  return empty[Math.floor(rng() * empty.length)];
}

/* ==================== 4. TRIVIAL CINE DE ACCIÓN ==================== */

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  fact: string;
}

export const ACTION_TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'tr-1',
    question: '¿Qué director creó la saga «Mad Max» y dirigió «Furia en la carretera» en 2015?',
    options: ['George Miller', 'James Cameron', 'Christopher Nolan', 'Denis Villeneuve'],
    correctIndex: 0,
    fact: 'George Miller rodó la mayor parte de las persecuciones con vehículos y especialistas reales en el desierto de Namibia.',
  },
  {
    id: 'tr-2',
    question: 'En «John Wick», ¿qué objeto personal desencadena el regreso del protagonista?',
    options: ['Un reloj antiguo', 'Un cachorro regalo de su esposa', 'Un cuadro robado', 'Un maletín secreto'],
    correctIndex: 1,
    fact: 'La película nació con el impulso de los coreógrafos de acción Chad Stahelski y David Leitch.',
  },
  {
    id: 'tr-3',
    question: '¿Qué actor realiza personalmente sus saltos en helicóptero, rascacielos y motos en «Misión Imposible»?',
    options: ['Matt Damon', 'Tom Cruise', 'Jason Statham', 'Jeremy Renner'],
    correctIndex: 1,
    fact: 'En «Fallout», Tom Cruise obtuvo licencia de piloto para maniobrar él mismo el helicóptero entre montañas.',
  },
  {
    id: 'tr-4',
    question: '¿Cómo se llama el rascacielos donde transcurre la primera película de «Jungla de Cristal» (Die Hard)?',
    options: ['Torre Stark', 'Nakatomi Plaza', 'Edificio Chrysler', 'Skyline One'],
    correctIndex: 1,
    fact: 'El edificio real es Fox Plaza en Los Ángeles, y John McClane convirtió a Bruce Willis en icono de acción.',
  },
  {
    id: 'tr-5',
    question: 'En «The Matrix» (1999), ¿qué efecto visual revolucionó el cine de acción con cámaras en círculo?',
    options: ['Slow Motion', 'Bullet Time', 'Steadicam 360', 'Hiper-zoom'],
    correctIndex: 1,
    fact: 'El famoso «Bullet Time» utilizó más de 120 cámaras disparando en milésimas de segundo.',
  },
  {
    id: 'tr-6',
    question: '¿En qué vehículo está instalada la bomba que no permite bajar de 80 km/h en «Speed»?',
    options: ['Un autobús urbano', 'Un tren nocturno', 'Un transbordador', 'Un camión blindado'],
    correctIndex: 0,
    fact: 'Sandra Bullock y Keanu Reeves protagonizaron uno de los thrillers de acción más trepidantes de los 90.',
  },
  {
    id: 'tr-7',
    question: '¿Qué arma forja Hattori Hanzo para La Novia en «Kill Bill Vol. 1»?',
    options: ['Dos puñales gemelos', 'Una katana artesanal', 'Un arco compuesto', 'Un látigo de acero'],
    correctIndex: 1,
    fact: 'Quentin Tarantino rindió homenaje al cine de artes marciales clásico y al chambara japonés.',
  },
  {
    id: 'tr-8',
    question: '¿Cuál es el nombre en clave del piloto interpretado por Tom Cruise en «Top Gun: Maverick»?',
    options: ['Rooster', 'Iceman', 'Maverick', 'Phoenix'],
    correctIndex: 2,
    fact: 'Se instalaron cámaras IMAX reales dentro de las cabinas de los cazas F/A-18 durante el rodaje.',
  },
  {
    id: 'tr-9',
    question: '¿Qué frase mítica pronuncia Arnold Schwarzenegger antes de volver en «Terminator»?',
    options: ['Hasta la vista', 'Volveré', 'No hay destino', 'Sígueme si quieres vivir'],
    correctIndex: 1,
    fact: 'Tanto «Volveré» como «Hasta la vista, baby» figuran entre las citas más célebres del cine de acción.',
  },
  {
    id: 'tr-10',
    question: 'En «Casino Royale» (2006), ¿en qué actividad extrema comienza la persecución inicial de James Bond?',
    options: ['Escalada libre en hielo', 'Parkour entre grúas y obras', 'Lancha en Venecia', 'Salto en paracaídas'],
    correctIndex: 1,
    fact: 'Sébastien Foucan, uno de los pioneros del freerunning, interpretó al acróbata perseguido por Bond.',
  },
];

/* ==================== 5. ESQUIVA NEÓN (REFLEJOS) ==================== */

export interface DodgeObstacle {
  id: number;
  lane: number; // 0..4
  y: number; // 0 (top) .. 100 (bottom)
  kind: 'meteor' | 'star';
}

export function stepDodgeEntities(
  entities: DodgeObstacle[],
  playerLane: number,
  speedPerStep: number
): {
  nextEntities: DodgeObstacle[];
  starsCollected: number;
  hitObstacle: boolean;
} {
  let starsCollected = 0;
  let hitObstacle = false;
  const nextEntities: DodgeObstacle[] = [];

  for (const entity of entities) {
    const nextY = entity.y + speedPerStep;
    const inPlayerZone = nextY >= 78 && nextY <= 94;
    if (inPlayerZone && entity.lane === playerLane) {
      if (entity.kind === 'star') {
        starsCollected += 1;
      } else {
        hitObstacle = true;
      }
      continue;
    }
    if (nextY < 104) {
      nextEntities.push({ ...entity, y: nextY });
    }
  }

  return { nextEntities, starsCollected, hitObstacle };
}

/* ==================== 6. 2048 ==================== */

export type Board2048 = number[][];
export type Move2048Dir = 'LEFT' | 'RIGHT' | 'UP' | 'DOWN';

export function createEmptyBoard2048(): Board2048 {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
}

function slideLineLeft(line: number[]): { row: number[]; points: number } {
  const nonZero = line.filter((n) => n !== 0);
  const merged: number[] = [];
  let points = 0;
  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const value = nonZero[i] * 2;
      merged.push(value);
      points += value;
      i += 2;
    } else {
      merged.push(nonZero[i]);
      i += 1;
    }
  }
  while (merged.length < 4) merged.push(0);
  return { row: merged, points };
}

export function moveBoard2048(
  board: Board2048,
  dir: Move2048Dir
): { board: Board2048; pointsGained: number; changed: boolean } {
  let next = createEmptyBoard2048();
  let pointsGained = 0;

  if (dir === 'LEFT' || dir === 'RIGHT') {
    for (let r = 0; r < 4; r++) {
      const source = dir === 'LEFT' ? board[r] : [...board[r]].reverse();
      const { row, points } = slideLineLeft(source);
      next[r] = dir === 'LEFT' ? row : [...row].reverse();
      pointsGained += points;
    }
  } else {
    for (let c = 0; c < 4; c++) {
      const col = [board[0][c], board[1][c], board[2][c], board[3][c]];
      const source = dir === 'UP' ? col : [...col].reverse();
      const { row, points } = slideLineLeft(source);
      const finalCol = dir === 'UP' ? row : [...row].reverse();
      for (let r = 0; r < 4; r++) {
        next[r][c] = finalCol[r];
      }
      pointsGained += points;
    }
  }

  let changed = false;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] !== board[r][c]) {
        changed = true;
        break;
      }
    }
  }

  return { board: next, pointsGained, changed };
}

export function spawnTile2048(
  board: Board2048,
  rng: () => number = Math.random
): Board2048 {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  const copy = board.map((row) => [...row]);
  copy[r][c] = rng() < 0.9 ? 2 : 4;
  return copy;
}

export function canMove2048(board: Board2048): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (r + 1 < 4 && board[r][c] === board[r + 1][c]) return true;
      if (c + 1 < 4 && board[r][c] === board[r][c + 1]) return true;
    }
  }
  return false;
}

export function hasWon2048(board: Board2048): boolean {
  return board.some((row) => row.some((v) => v >= 2048));
}
