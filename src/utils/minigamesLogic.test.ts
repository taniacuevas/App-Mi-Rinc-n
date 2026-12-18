import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTION_TRIVIA_QUESTIONS,
  calculateMemoryScore,
  canMove2048,
  checkTicTacToeWinner,
  createEmptyBoard2048,
  createMemoryDeck,
  hasWon2048,
  isOppositeSnakeDirection,
  MINIGAMES_LIST,
  moveBoard2048,
  pickTicTacToeBotMove,
  spawnTile2048,
  stepDodgeEntities,
  stepSnake,
  updateHighScore,
} from './minigamesLogic';
import { INITIAL_MINIGAME_HIGH_SCORES } from '../data/mockCatalog';

test('MINIGAMES_LIST includes all 6 requested playable mini-games', () => {
  assert.equal(MINIGAMES_LIST.length, 6);
  const ids = MINIGAMES_LIST.map((m) => m.id);
  assert.deepEqual(ids, ['snake', 'memory', 'tictactoe', 'trivia', 'dodge', '2048']);
});

test('updateHighScore only updates when candidate score beats existing record', () => {
  const first = updateHighScore(INITIAL_MINIGAME_HIGH_SCORES, 'snake', 120);
  assert.equal(first.isNewRecord, true);
  assert.equal(first.nextScores.snake, 120);

  const lower = updateHighScore(first.nextScores, 'snake', 90);
  assert.equal(lower.isNewRecord, false);
  assert.equal(lower.nextScores.snake, 120);
});

test('Snake moves, eats food, grows, and detects wall collision', () => {
  assert.equal(isOppositeSnakeDirection('LEFT', 'RIGHT'), true);
  assert.equal(isOppositeSnakeDirection('UP', 'RIGHT'), false);

  const snake = [
    { x: 3, y: 3 },
    { x: 2, y: 3 },
  ];
  const ate = stepSnake(snake, 'RIGHT', { x: 4, y: 3 }, 10, () => 0);
  assert.equal(ate.gameOver, false);
  assert.equal(ate.ateFood, true);
  assert.equal(ate.snake.length, 3);
  assert.deepEqual(ate.snake[0], { x: 4, y: 3 });

  const crashed = stepSnake([{ x: 9, y: 3 }], 'RIGHT', { x: 0, y: 0 }, 10);
  assert.equal(crashed.gameOver, true);
});

test('Memory creates 12 themed cards (6 pairs) and calculates bounded score', () => {
  const deck = createMemoryDeck(() => 0.4);
  assert.equal(deck.length, 12);
  assert.ok(calculateMemoryScore(6, 6) > calculateMemoryScore(6, 14));
  assert.equal(calculateMemoryScore(0, 4), 0);
});

test('TicTacToe detects winner and bot blocks winning line', () => {
  assert.equal(
    checkTicTacToeWinner(['X', 'X', 'X', null, 'O', null, 'O', null, null]).winner,
    'X'
  );
  const blockMove = pickTicTacToeBotMove(['X', 'X', null, null, 'O', null, null, null, null], () => 0.1);
  assert.equal(blockMove, 2);
});

test('Action Trivia has 10 valid questions with 4 options each', () => {
  assert.equal(ACTION_TRIVIA_QUESTIONS.length, 10);
  for (const q of ACTION_TRIVIA_QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
  }
});

test('Dodge entities detects star collection and meteor collision', () => {
  const result = stepDodgeEntities(
    [
      { id: 1, lane: 2, y: 80, kind: 'star' },
      { id: 2, lane: 0, y: 80, kind: 'meteor' },
    ],
    2,
    4
  );
  assert.equal(result.starsCollected, 1);
  assert.equal(result.hitObstacle, false);

  const hit = stepDodgeEntities([{ id: 3, lane: 2, y: 80, kind: 'meteor' }], 2, 4);
  assert.equal(hit.hitObstacle, true);
});

test('2048 merges equal tiles, spawns new tiles, and detects win/game-over states', () => {
  const board = [
    [2, 2, 4, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const moved = moveBoard2048(board, 'LEFT');
  assert.equal(moved.changed, true);
  assert.equal(moved.pointsGained, 4);
  assert.deepEqual(moved.board[0], [4, 4, 0, 0]);

  const spawned = spawnTile2048(createEmptyBoard2048(), () => 0.2);
  assert.equal(spawned.flat().filter((n) => n > 0).length, 1);

  assert.equal(
    hasWon2048([
      [2048, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]),
    true
  );

  const stuckBoard = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(canMove2048(stuckBoard), false);
});
