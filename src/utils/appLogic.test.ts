import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKS_CATALOG,
  DEFAULT_PROFILE,
  GAMES_CATALOG,
  MOVIES_CATALOG,
  RESTAURANTS_CATALOG,
  WORK_ADDRESS,
} from '../data/mockCatalog';
import {
  addItemToCart,
  calculateCartTotals,
  filterBooks,
  filterGames,
  filterMovies,
  filterRestaurants,
  getNextOrderStatus,
  toggleFavoriteId,
  updateCartQuantity,
  validateDeliveryAddress,
  validateProfileDraft,
} from './appLogic';

test('filterMovies keeps Acción movies first when showing Todas and filters by search', () => {
  const all = filterMovies(MOVIES_CATALOG, 'Todas', '', false, []);
  assert.equal(all[0].genre, 'Acción');

  const searched = filterMovies(MOVIES_CATALOG, 'Todas', 'azotea', false, []);
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'mov-1');

  const onlyFavs = filterMovies(MOVIES_CATALOG, 'Todas', '', true, ['mov-4']);
  assert.equal(onlyFavs.length, 1);
  assert.equal(onlyFavs[0].id, 'mov-4');
});

test('filterBooks keeps Romance first when showing Todas and searches miniSummary', () => {
  const all = filterBooks(BOOKS_CATALOG, 'Todas', '', false, []);
  assert.equal(all[0].genre, 'Romance');

  const byAuthor = filterBooks(BOOKS_CATALOG, 'Romance', 'Valeria', false, []);
  assert.equal(byAuthor.length, 1);
  assert.equal(byAuthor[0].id, 'book-1');

  const byMiniSummary = filterBooks(BOOKS_CATALOG, 'Todas', 'canela', false, []);
  assert.equal(byMiniSummary.length, 1);
  assert.equal(byMiniSummary[0].id, 'book-2');
});

test('catalogs have at least 12 movies, 12 books, and 12 games with rich galleries', () => {
  assert.ok(MOVIES_CATALOG.length >= 12);
  const actionCount = MOVIES_CATALOG.filter((m) => m.genre === 'Acción').length;
  assert.ok(actionCount > MOVIES_CATALOG.length / 2);
  for (const movie of MOVIES_CATALOG) {
    assert.ok(movie.gallery.length >= 4, `Movie ${movie.id} should have >= 4 gallery images`);
  }

  assert.ok(BOOKS_CATALOG.length >= 12);
  const romanceCount = BOOKS_CATALOG.filter((b) => b.genre === 'Romance').length;
  assert.ok(romanceCount > BOOKS_CATALOG.length / 2);
  for (const book of BOOKS_CATALOG) {
    assert.ok(book.gallery.length >= 4, `Book ${book.id} should have >= 4 gallery images`);
    assert.ok(Boolean(book.backdropUrl || book.backdropVariant), `Book ${book.id} needs backdrop`);
  }

  assert.ok(GAMES_CATALOG.length >= 12);
  for (const game of GAMES_CATALOG) {
    assert.ok(game.gallery.length >= 4, `Game ${game.id} should have >= 4 gallery images`);
    assert.ok(game.playStoreName.length > 0);
  }
});

test('filterGames filters by genre, platform, and library together', () => {
  const switchRpg = filterGames(GAMES_CATALOG, 'RPG', 'Switch', '', false, []);
  assert.equal(switchRpg.length, 1);
  assert.equal(switchRpg[0].id, 'game-1');

  const libraryOnly = filterGames(GAMES_CATALOG, 'Todos', 'Todas', '', true, ['game-2', 'game-5']);
  assert.equal(libraryOnly.length, 2);
});

test('filterRestaurants filters by cuisine category and dish/restaurant search', () => {
  assert.ok(RESTAURANTS_CATALOG.length >= 8);

  const sushiOnly = filterRestaurants(RESTAURANTS_CATALOG, 'Sushi', '');
  assert.equal(sushiOnly.length, 1);
  assert.equal(sushiOnly[0].name, 'Sakura Bento & Sushi');

  const byDish = filterRestaurants(RESTAURANTS_CATALOG, 'Todas', 'burrata');
  assert.equal(byDish.length, 2);
});

test('toggleFavoriteId adds and removes IDs cleanly', () => {
  const added = toggleFavoriteId(['mov-1'], 'mov-2');
  assert.deepEqual(added, ['mov-1', 'mov-2']);
  const removed = toggleFavoriteId(added, 'mov-1');
  assert.deepEqual(removed, ['mov-2']);
});

test('cart operations calculate totals and remove zero-quantity items', () => {
  const ramen = RESTAURANTS_CATALOG[0].menu[0];
  const gyoza = RESTAURANTS_CATALOG[0].menu[2];

  let cart = addItemToCart([], ramen, 'Kitsune Ramen Bar');
  cart = addItemToCart(cart, ramen, 'Kitsune Ramen Bar');
  cart = addItemToCart(cart, gyoza, 'Kitsune Ramen Bar');

  const totals = calculateCartTotals(cart, 1.9);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, Number((14.5 * 2 + 8.9).toFixed(2)));
  assert.equal(totals.total, Number((14.5 * 2 + 8.9 + 1.9).toFixed(2)));

  cart = updateCartQuantity(cart, gyoza.id, -1);
  assert.equal(cart.length, 1);
});

test('validateDeliveryAddress accepts presets and rejects incomplete custom address', () => {
  assert.equal(validateDeliveryAddress(WORK_ADDRESS), null);
  assert.notEqual(
    validateDeliveryAddress({
      preset: 'Otra ubicación',
      label: 'Otra',
      street: 'ab',
      details: '',
    }),
    null
  );
  assert.equal(
    validateDeliveryAddress({
      preset: 'Otra ubicación',
      label: 'Casa de Ana',
      street: 'Calle Mayor 45',
      details: '2º Izquierda',
    }),
    null
  );
});

test('validateProfileDraft validates Irina profile fields', () => {
  assert.equal(validateProfileDraft(DEFAULT_PROFILE), null);
  assert.notEqual(validateProfileDraft({ ...DEFAULT_PROFILE, email: 'invalido' }), null);
  assert.notEqual(validateProfileDraft({ ...DEFAULT_PROFILE, name: 'I' }), null);
});

test('getNextOrderStatus transitions Preparando -> En camino -> Entregado', () => {
  assert.equal(getNextOrderStatus('Preparando'), 'En camino');
  assert.equal(getNextOrderStatus('En camino'), 'Entregado');
  assert.equal(getNextOrderStatus('Entregado'), 'Entregado');
});
