import { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { MiniGameId } from '../../types';
import {
  ACTION_TRIVIA_QUESTIONS,
  calculateMemoryScore,
  checkTicTacToeWinner,
  createMemoryDeck,
  MemoryCardItem,
  MINIGAMES_LIST,
  pickTicTacToeBotMove,
  TicTacToeCell,
} from '../../utils/minigamesLogic';
import { MiniGamePhase, MiniGameShell } from './MiniGameShell';

interface GameComponentProps {
  highScore: number;
  onFinishScore: (gameId: MiniGameId, score: number) => boolean;
  onExit: () => void;
}

/* ==================== MEMORY: CINE Y LIBROS ==================== */
export function MemoryGame({ highScore, onFinishScore, onExit }: GameComponentProps) {
  const meta = MINIGAMES_LIST.find((m) => m.id === 'memory')!;
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [cards, setCards] = useState<MemoryCardItem[]>(() => createMemoryDeck());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const startOrRestart = () => {
    setCards(createMemoryDeck());
    setSelectedIndices([]);
    setMoves(0);
    setMatches(0);
    setScore(0);
    setIsNewRecord(false);
    setPhase('playing');
  };

  useEffect(() => {
    if (selectedIndices.length !== 2) return;
    const [firstIdx, secondIdx] = selectedIndices;
    const first = cards[firstIdx];
    const second = cards[secondIdx];
    if (!first || !second) return;

    if (first.pairId === second.pairId) {
      const nextMatches = matches + 1;
      const nextMoves = moves + 1;
      const nextScore = calculateMemoryScore(nextMatches, nextMoves);
      const timer = window.setTimeout(() => {
        setCards((prev) =>
          prev.map((c, idx) =>
            idx === firstIdx || idx === secondIdx ? { ...c, matched: true, flipped: true } : c
          )
        );
        setMatches(nextMatches);
        setMoves(nextMoves);
        setScore(nextScore);
        setSelectedIndices([]);
        if (nextMatches === 6) {
          const rec = onFinishScore('memory', nextScore);
          setIsNewRecord(rec);
          setPhase('gameover');
        }
      }, 280);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setCards((prev) =>
        prev.map((c, idx) =>
          idx === firstIdx || idx === secondIdx ? { ...c, flipped: false } : c
        )
      );
      setMoves((m) => m + 1);
      setSelectedIndices([]);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [selectedIndices, cards, matches, moves, onFinishScore]);

  const handleCardTap = (index: number) => {
    if (phase !== 'playing') return;
    if (selectedIndices.length >= 2) return;
    const card = cards[index];
    if (!card || card.flipped || card.matched) return;

    setCards((prev) => prev.map((c, i) => (i === index ? { ...c, flipped: true } : c)));
    setSelectedIndices((prev) => [...prev, index]);
  };

  return (
    <MiniGameShell
      title={meta.title}
      subtitle={meta.subtitle}
      controlsHint={meta.controlsHint}
      phase={phase}
      score={score}
      highScore={highScore}
      isNewRecord={isNewRecord}
      extraStatLabel="Parejas"
      extraStatValue={`${matches}/6`}
      endHeadline={matches === 6 ? '¡Memoria perfecta!' : 'Fin del juego'}
      endSummary={`Completaste las 6 parejas temáticas en ${moves} intentos.`}
      onStart={startOrRestart}
      onPauseToggle={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
      onRestart={startOrRestart}
      onExit={onExit}
    >
      <div className="space-y-3">
        <p className="text-center text-xs text-[#BCA8D4] tabular-nums">
          Intentos realizados: <span className="font-bold text-white">{moves}</span>
        </p>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {cards.map((card, idx) => {
            const revealed = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardTap(idx)}
                disabled={revealed}
                aria-label={
                  revealed ? `${card.title} (${card.category})` : `Carta boca abajo ${idx + 1}`
                }
                className={`flex min-h-[86px] flex-col items-center justify-center rounded-2xl border p-2 text-center transition-all duration-150 active:scale-95 sm:min-h-[96px] ${
                  card.matched
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                    : revealed
                      ? 'border-pink-400 bg-[#2C1842] text-white'
                      : 'border-[#3A274F] bg-gradient-to-br from-[#2B1740] to-[#1A0E27] text-pink-300 hover:border-pink-400/50'
                }`}
              >
                {revealed ? (
                  <>
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {card.symbol}
                    </span>
                    <span className="mt-1.5 text-[11px] font-bold leading-tight text-white">
                      {card.title}
                    </span>
                    <span className="text-[10px] text-pink-300">{card.category}</span>
                  </>
                ) : (
                  <Sparkles className="h-5 w-5 opacity-70" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </MiniGameShell>
  );
}

/* ==================== TRES EN RAYA VS MÁQUINA ==================== */
export function TicTacToeGame({ highScore, onFinishScore, onExit }: GameComponentProps) {
  const meta = MINIGAMES_LIST.find((m) => m.id === 'tictactoe')!;
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [board, setBoard] = useState<TicTacToeCell[]>(Array(9).fill(null));
  const [score, setScore] = useState(0);
  const [roundResult, setRoundResult] = useState<'X' | 'O' | 'draw' | null>(null);
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const startOrRestart = () => {
    setBoard(Array(9).fill(null));
    setScore(0);
    setRoundResult(null);
    setWinLine(null);
    setBotThinking(false);
    setRoundsPlayed(0);
    setIsNewRecord(false);
    setPhase('playing');
  };

  const nextRound = () => {
    setBoard(Array(9).fill(null));
    setRoundResult(null);
    setWinLine(null);
    setBotThinking(false);
  };

  const finishMatch = (finalScore: number) => {
    const rec = onFinishScore('tictactoe', finalScore);
    setIsNewRecord(rec);
    setPhase('gameover');
  };

  const handleCellTap = (idx: number) => {
    if (phase !== 'playing' || botThinking || roundResult || board[idx] !== null) return;
    const afterPlayer = [...board];
    afterPlayer[idx] = 'X';
    setBoard(afterPlayer);

    const playerCheck = checkTicTacToeWinner(afterPlayer);
    if (playerCheck.winner) {
      setRoundResult(playerCheck.winner);
      setWinLine(playerCheck.line);
      setRoundsPlayed((r) => r + 1);
      if (playerCheck.winner === 'X') {
        const nextScore = score + 100;
        setScore(nextScore);
        onFinishScore('tictactoe', nextScore);
      } else if (playerCheck.winner === 'draw') {
        const nextScore = score + 30;
        setScore(nextScore);
        onFinishScore('tictactoe', nextScore);
      }
      return;
    }

    setBotThinking(true);
    window.setTimeout(() => {
      const botIdx = pickTicTacToeBotMove(afterPlayer);
      if (botIdx === -1) {
        setBotThinking(false);
        return;
      }
      const afterBot = [...afterPlayer];
      afterBot[botIdx] = 'O';
      setBoard(afterBot);
      setBotThinking(false);

      const botCheck = checkTicTacToeWinner(afterBot);
      if (botCheck.winner) {
        setRoundResult(botCheck.winner);
        setWinLine(botCheck.line);
        setRoundsPlayed((r) => r + 1);
        if (botCheck.winner === 'draw') {
          const nextScore = score + 30;
          setScore(nextScore);
          onFinishScore('tictactoe', nextScore);
        }
      }
    }, 360);
  };

  return (
    <MiniGameShell
      title={meta.title}
      subtitle={meta.subtitle}
      controlsHint={meta.controlsHint}
      phase={phase}
      score={score}
      highScore={highScore}
      isNewRecord={isNewRecord}
      extraStatLabel="Rondas"
      extraStatValue={String(roundsPlayed)}
      endHeadline={score >= 200 ? '¡Gran partida!' : 'Fin del juego'}
      endSummary={`Terminaste la sesión con ${score} puntos en ${roundsPlayed} rondas.`}
      onStart={startOrRestart}
      onPauseToggle={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
      onRestart={startOrRestart}
      onExit={onExit}
    >
      <div className="flex flex-col items-center space-y-4">
        <p className="text-xs font-medium text-[#D7C9E6]">
          {roundResult === 'X'
            ? '¡Ganaste la ronda! (+100 pts)'
            : roundResult === 'O'
              ? 'Ganó la máquina esta ronda'
              : roundResult === 'draw'
                ? 'Empate táctico (+30 pts)'
                : botThinking
                  ? 'La máquina está pensando...'
                  : 'Tu turno · Coloca una X'}
        </p>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="grid" aria-label="Tablero tres en raya">
          {board.map((cell, idx) => {
            const isWinCell = winLine?.includes(idx) ?? false;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellTap(idx)}
                disabled={cell !== null || Boolean(roundResult) || botThinking}
                aria-label={`Casilla ${idx + 1}: ${cell ? cell : 'vacía'}`}
                className={`flex h-24 w-24 items-center justify-center rounded-2xl border text-4xl font-bold transition-all active:scale-95 sm:h-28 sm:w-28 ${
                  isWinCell
                    ? 'border-pink-400 bg-pink-500/25'
                    : 'border-[#3A274F] bg-[#140C1D] hover:border-pink-400/50'
                }`}
              >
                {cell === 'X' && <span className="text-pink-400">X</span>}
                {cell === 'O' && <span className="text-amber-300">O</span>}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {roundResult && (
            <button
              type="button"
              onClick={nextRound}
              className="min-h-[44px] rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 text-xs font-bold text-white"
            >
              Siguiente ronda
            </button>
          )}
          <button
            type="button"
            onClick={() => finishMatch(score)}
            className="min-h-[44px] rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-xs font-semibold text-[#D7C9E6] hover:text-white"
          >
            Terminar y guardar récord
          </button>
        </div>
      </div>
    </MiniGameShell>
  );
}

/* ==================== TRIVIAL CINE DE ACCIÓN (10 PREGUNTAS) ==================== */
export function ActionTriviaGame({ highScore, onFinishScore, onExit }: GameComponentProps) {
  const meta = MINIGAMES_LIST.find((m) => m.id === 'trivia')!;
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const currentQuestion = ACTION_TRIVIA_QUESTIONS[index];
  const totalQuestions = ACTION_TRIVIA_QUESTIONS.length;

  const startOrRestart = () => {
    setIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setIsNewRecord(false);
    setPhase('playing');
  };

  const handleSelectOption = (optIdx: number) => {
    if (phase !== 'playing' || selectedOption !== null) return;
    setSelectedOption(optIdx);
    const isCorrect = optIdx === currentQuestion.correctIndex;
    if (isCorrect) {
      const nextStreak = streak + 1;
      const gained = 100 + (nextStreak > 1 ? 25 * (nextStreak - 1) : 0);
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + gained);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= totalQuestions) {
      const rec = onFinishScore('trivia', score);
      setIsNewRecord(rec);
      setPhase('gameover');
    } else {
      setIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  return (
    <MiniGameShell
      title={meta.title}
      subtitle={meta.subtitle}
      controlsHint={meta.controlsHint}
      phase={phase}
      score={score}
      highScore={highScore}
      isNewRecord={isNewRecord}
      extraStatLabel="Pregunta"
      extraStatValue={`${index + 1}/${totalQuestions}`}
      endHeadline={`¡${correctCount} de ${totalQuestions} aciertos!`}
      endSummary={
        correctCount >= 8
          ? 'Nivel experta en cine de acción.'
          : 'Buen pulso cinéfilo, vuelve a intentarlo para superar tu récord.'
      }
      onStart={startOrRestart}
      onPauseToggle={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
      onRestart={startOrRestart}
      onExit={onExit}
    >
      {currentQuestion && (
        <div className="space-y-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#140C1D]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-500 to-amber-400 transition-all duration-300"
              style={{ width: `${((index + 1) / totalQuestions) * 100}%` }}
            />
          </div>

          <div className="rounded-2xl border border-[#322045] bg-[#140C1D] p-4 sm:p-5">
            <p className="text-xs font-semibold text-amber-300 tabular-nums">
              Pregunta {index + 1} de {totalQuestions}
              {streak > 1 && ` · Racha x${streak}`}
            </p>
            <h3 className="mt-2 font-display text-lg font-bold leading-snug text-white">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {currentQuestion.options.map((opt, optIdx) => {
              const answered = selectedOption !== null;
              const isCorrect = optIdx === currentQuestion.correctIndex;
              const isChosen = optIdx === selectedOption;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition-all ${
                    !answered
                      ? 'border-[#3A274F] bg-[#221530] text-white hover:border-pink-400'
                      : isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : isChosen
                          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                          : 'border-[#2D1D3F] bg-[#160D21] text-[#8E78A8]'
                  }`}
                >
                  <span>{opt}</span>
                  {answered && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />}
                  {answered && isChosen && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-rose-300" />}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="space-y-3 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4">
              <p className="text-xs leading-relaxed text-[#E3D7F0]">{currentQuestion.fact}</p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-xs font-bold text-white"
              >
                {index + 1 >= totalQuestions ? 'Ver puntuación final' : 'Siguiente pregunta'}
              </button>
            </div>
          )}
        </div>
      )}
    </MiniGameShell>
  );
}
