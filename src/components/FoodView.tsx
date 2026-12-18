import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bike,
  Briefcase,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  Heart,
  Home,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Trash2,
} from 'lucide-react';
import { WORK_ADDRESS } from '../data/mockCatalog';
import {
  ActiveOrder,
  AddressPreset,
  CartItem,
  DeliveryAddress,
  MenuItem,
  OrderStatus,
  Restaurant,
} from '../types';
import {
  calculateCartTotals,
  CUISINE_FILTERS,
  filterRestaurants,
  formatEuro,
  getNextOrderStatus,
  validateDeliveryAddress,
} from '../utils/appLogic';
import { MediaArtwork } from './MediaArtwork';

type FoodStep = 'restaurants' | 'menu' | 'cart' | 'address' | 'tracking';

interface FoodViewProps {
  restaurants: Restaurant[];
  defaultHomeAddress: DeliveryAddress;
  favoriteFoodIds: string[];
  onToggleFavoriteFood: (dishId: string) => void;
  cart: CartItem[];
  onAddToCart: (item: MenuItem, restaurantName: string) => void;
  onUpdateCartQuantity: (menuItemId: string, delta: number) => void;
  onClearCart: () => void;
  activeOrder: ActiveOrder | null;
  onPlaceOrder: (address: DeliveryAddress, deliveryFee: number) => void;
  onAdvanceOrderStatus: () => void;
  onResetOrder: () => void;
}

const ORDER_STEPS: Array<{
  status: OrderStatus;
  title: string;
  description: string;
  icon: typeof ChefHat;
}> = [
  {
    status: 'Preparando',
    title: 'Preparando',
    description: 'El restaurante está cocinando tu pedido con cariño.',
    icon: ChefHat,
  },
  {
    status: 'En camino',
    title: 'En camino',
    description: 'El repartidor va rumbo a tu dirección.',
    icon: Bike,
  },
  {
    status: 'Entregado',
    title: 'Entregado',
    description: '¡Buen provecho! Tu pedido ha llegado.',
    icon: PackageCheck,
  },
];

export function FoodView({
  restaurants,
  defaultHomeAddress,
  favoriteFoodIds,
  onToggleFavoriteFood,
  cart,
  onAddToCart,
  onUpdateCartQuantity,
  onClearCart,
  activeOrder,
  onPlaceOrder,
  onAdvanceOrderStatus,
  onResetOrder,
}: FoodViewProps) {
  const [step, setStep] = useState<FoodStep>(activeOrder ? 'tracking' : 'restaurants');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(restaurants[0].id);
  const [selectedCuisine, setSelectedCuisine] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  const [addressPreset, setAddressPreset] = useState<AddressPreset>('Casa');
  const [customStreet, setCustomStreet] = useState('');
  const [customDetails, setCustomDetails] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  const filteredRestaurants = useMemo(
    () => filterRestaurants(restaurants, selectedCuisine, searchQuery),
    [restaurants, selectedCuisine, searchQuery]
  );

  const selectedRestaurant =
    restaurants.find((r) => r.id === selectedRestaurantId) ?? restaurants[0];

  const cartRestaurant =
    cart.length > 0
      ? restaurants.find((r) => r.id === cart[0].menuItem.restaurantId) ?? selectedRestaurant
      : selectedRestaurant;

  const totals = calculateCartTotals(cart, cartRestaurant.deliveryFee);

  useEffect(() => {
    if (step !== 'tracking' || !activeOrder || activeOrder.status === 'Entregado') return;
    const timer = window.setTimeout(() => {
      onAdvanceOrderStatus();
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [step, activeOrder, onAdvanceOrderStatus]);

  const handleOpenRestaurant = (restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    setStep('menu');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenAddress: DeliveryAddress =
      addressPreset === 'Otra ubicación'
        ? {
            preset: 'Otra ubicación',
            label: 'Otra ubicación',
            street: customStreet.trim(),
            details: customDetails.trim(),
            notes: customNotes.trim(),
          }
        : addressPreset === 'Casa'
          ? defaultHomeAddress
          : WORK_ADDRESS;

    const validationError = validateDeliveryAddress(chosenAddress);
    if (validationError) {
      setAddressError(validationError);
      return;
    }

    setAddressError(null);
    onPlaceOrder(chosenAddress, cartRestaurant.deliveryFee);
    setStep('tracking');
  };

  // --- TRACKING VIEW ---
  if (step === 'tracking' && activeOrder) {
    const activeIndex = ORDER_STEPS.findIndex((s) => s.status === activeOrder.status);
    const nextStatus = getNextOrderStatus(activeOrder.status);

    return (
      <div className="space-y-6 animate-soft-enter">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep('restaurants')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#3A274F] bg-[#1E1329] px-3.5 text-xs font-semibold text-white hover:border-pink-400/50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Restaurantes</span>
          </button>
          <span className="text-xs font-semibold text-pink-300 tabular-nums">
            Pedido #{activeOrder.id}
          </span>
        </div>

        <section className="rounded-3xl border border-[#3A274F] bg-[#1E1329] p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-pink-300">{activeOrder.restaurantName}</p>
              <h1 className="mt-0.5 font-display text-2xl font-bold text-white">
                Seguimiento del pedido
              </h1>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-xl bg-[#291B38] px-3.5 py-2 text-xs font-semibold text-amber-300 tabular-nums">
              <Clock className="h-4 w-4" />
              <span>
                {activeOrder.status === 'Entregado'
                  ? 'Entregado'
                  : `Llegada aprox. ${activeOrder.etaMinutes} min`}
              </span>
            </div>
          </div>

          <ol className="mt-6 space-y-4" aria-label="Estados del pedido">
            {ORDER_STEPS.map((orderStep, index) => {
              const Icon = orderStep.icon;
              const isCompleted = index < activeIndex || activeOrder.status === 'Entregado';
              const isCurrent = index === activeIndex && activeOrder.status !== 'Entregado';

              return (
                <li
                  key={orderStep.status}
                  className={`flex items-start gap-4 rounded-2xl border p-4 transition-colors ${
                    isCurrent
                      ? 'border-pink-400/60 bg-pink-500/10'
                      : isCompleted
                        ? 'border-emerald-400/35 bg-emerald-500/10'
                        : 'border-[#322045] bg-[#160D21]/60 opacity-65'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isCurrent
                        ? 'bg-pink-500 text-white'
                        : isCompleted
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'bg-[#291B38] text-[#A995C4]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-base font-bold text-white">
                        {orderStep.title}
                      </p>
                      {isCurrent && (
                        <span className="text-xs font-semibold text-pink-300">En curso</span>
                      )}
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Listo
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#D7C9E6]">{orderStep.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#322045] pt-5 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#160D21] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-pink-300">
                <MapPin className="h-3.5 w-3.5" />
                Dirección de entrega ({activeOrder.address.label})
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">{activeOrder.address.street}</p>
              <p className="text-xs text-[#BCA8D4]">{activeOrder.address.details}</p>
            </div>

            <div className="rounded-2xl bg-[#160D21] p-4">
              <p className="text-xs font-semibold text-pink-300">Resumen pagado</p>
              <ul className="mt-1.5 space-y-1 text-xs text-[#D7C9E6]">
                {activeOrder.items.map((item) => (
                  <li key={item.menuItem.id} className="flex justify-between gap-2 tabular-nums">
                    <span className="truncate">
                      {item.quantity}x {item.menuItem.name}
                    </span>
                    <span className="shrink-0 font-medium text-white">
                      {formatEuro(item.menuItem.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-[#322045] pt-2 text-sm font-bold text-white tabular-nums">
                <span>Total</span>
                <span>{formatEuro(activeOrder.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {activeOrder.status !== 'Entregado' ? (
              <button
                type="button"
                onClick={onAdvanceOrderStatus}
                className="min-h-[44px] rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 text-xs font-semibold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                Avanzar estado a &ldquo;{nextStatus}&rdquo;
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onResetOrder();
                  setStep('restaurants');
                }}
                className="min-h-[44px] rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 text-xs font-semibold text-white"
              >
                Hacer otro pedido
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // --- ADDRESS SCREEN ---
  if (step === 'address') {
    return (
      <div className="space-y-6 animate-soft-enter">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep('cart')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#3A274F] bg-[#1E1329] px-3.5 text-xs font-semibold text-white hover:border-pink-400/50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al carrito</span>
          </button>
        </div>

        <form onSubmit={handleConfirmOrder} className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Dirección de entrega
            </h1>
            <p className="mt-1 text-sm text-[#BCA8D4]">
              Elige dónde quieres recibir tu comida ahora mismo
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Seleccionar ubicación de entrega"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {(
              [
                {
                  id: 'Casa' as AddressPreset,
                  icon: Home,
                  title: 'Casa (Predeterminada)',
                  subtitle: defaultHomeAddress.street,
                },
                {
                  id: 'Trabajo' as AddressPreset,
                  icon: Briefcase,
                  title: 'Trabajo',
                  subtitle: WORK_ADDRESS.street,
                },
                {
                  id: 'Otra ubicación' as AddressPreset,
                  icon: MapPin,
                  title: 'Otra ubicación',
                  subtitle: 'Introduce una dirección nueva',
                },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const selected = addressPreset === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setAddressPreset(option.id);
                    setAddressError(null);
                  }}
                  className={`flex min-h-[96px] flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-pink-400 bg-pink-500/15'
                      : 'border-[#3A274F] bg-[#1E1329] hover:border-pink-400/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className={`h-5 w-5 ${selected ? 'text-pink-300' : 'text-[#BCA8D4]'}`}
                    />
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        selected ? 'border-pink-400 bg-pink-400' : 'border-[#6D528C]'
                      }`}
                    />
                  </div>
                  <div className="mt-2">
                    <p className="font-display text-sm font-bold text-white">{option.title}</p>
                    <p className="mt-0.5 text-xs text-[#BCA8D4] line-clamp-1">{option.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {addressPreset === 'Otra ubicación' ? (
            <div className="space-y-4 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-5">
              <div>
                <label htmlFor="custom-street" className="mb-1.5 block text-xs font-semibold text-white">
                  Calle y número
                </label>
                <input
                  id="custom-street"
                  type="text"
                  value={customStreet}
                  onChange={(e) => {
                    setCustomStreet(e.target.value);
                    setAddressError(null);
                  }}
                  placeholder="Ej. Calle Gran Vía 28"
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white placeholder-[#8B75A8] focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="custom-details" className="mb-1.5 block text-xs font-semibold text-white">
                  Piso, puerta o referencia
                </label>
                <input
                  id="custom-details"
                  type="text"
                  value={customDetails}
                  onChange={(e) => {
                    setCustomDetails(e.target.value);
                    setAddressError(null);
                  }}
                  placeholder="Ej. 3º A · Escalera derecha"
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white placeholder-[#8B75A8] focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="custom-notes" className="mb-1.5 block text-xs font-semibold text-[#D7C9E6]">
                  Notas para el repartidor (opcional)
                </label>
                <input
                  id="custom-notes"
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Ej. Timbre estropeado, avisar al llegar"
                  className="h-12 w-full rounded-xl border border-[#3A274F] bg-[#140C1D] px-4 text-sm text-white placeholder-[#8B75A8] focus:border-pink-400 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4">
              <p className="text-xs font-semibold text-pink-300">
                Detalles guardados de {addressPreset}
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {addressPreset === 'Casa' ? defaultHomeAddress.street : WORK_ADDRESS.street}
              </p>
              <p className="text-xs text-[#BCA8D4]">
                {addressPreset === 'Casa' ? defaultHomeAddress.details : WORK_ADDRESS.details}
              </p>
            </div>
          )}

          {addressError && (
            <p role="alert" className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200">
              {addressError}
            </p>
          )}

          <div className="rounded-2xl border border-[#3A274F] bg-[#1E1329] p-5">
            <div className="flex items-center justify-between text-xs text-[#D7C9E6]">
              <span className="inline-flex items-center gap-2 font-medium text-white">
                <CreditCard className="h-4 w-4 text-pink-300" />
                Pago simulado · Tarjeta regalo Amigo Invisible
              </span>
              <span className="tabular-nums font-bold text-white">{formatEuro(totals.total)}</span>
            </div>

            <button
              type="submit"
              className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 text-sm font-bold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
            >
              Confirmar pedido ({formatEuro(totals.total)})
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- CART VIEW ---
  if (step === 'cart') {
    return (
      <div className="space-y-6 animate-soft-enter">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep('menu')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#3A274F] bg-[#1E1329] px-3.5 text-xs font-semibold text-white hover:border-pink-400/50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Seguir eligiendo</span>
          </button>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
            >
              <Trash2 className="h-4 w-4" />
              <span>Vaciar</span>
            </button>
          )}
        </div>

        <div>
          <h1 className="font-display text-2xl font-bold text-white">Tu carrito</h1>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            {cart.length > 0
              ? `Pedido en ${cart[0].restaurantName}`
              : 'Añade tus platos favoritos para empezar'}
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-[#3A274F] bg-[#1E1329] p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-pink-300" />
            <p className="mt-3 font-display text-lg font-bold text-white">Tu carrito está vacío</p>
            <p className="mt-1 text-sm text-[#BCA8D4]">
              Explora los restaurantes y añade lo que más te apetezca hoy.
            </p>
            <button
              type="button"
              onClick={() => setStep('restaurants')}
              className="mt-4 min-h-[44px] rounded-xl bg-pink-500 px-5 text-xs font-semibold text-white"
            >
              Ver restaurantes
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <ul className="space-y-3">
              {cart.map((entry) => (
                <li
                  key={entry.menuItem.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base font-bold text-white truncate">
                      {entry.menuItem.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#BCA8D4] tabular-nums">
                      {formatEuro(entry.menuItem.price)} c/u
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateCartQuantity(entry.menuItem.id, -1)}
                      aria-label={`Quitar una unidad de ${entry.menuItem.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3A274F] bg-[#291B38] text-white hover:bg-[#3A274F]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-white tabular-nums">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateCartQuantity(entry.menuItem.id, 1)}
                      aria-label={`Añadir una unidad más de ${entry.menuItem.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3A274F] bg-[#291B38] text-white hover:bg-[#3A274F]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-5 text-sm tabular-nums">
              <div className="flex justify-between text-[#D7C9E6]">
                <span>Subtotal</span>
                <span>{formatEuro(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#D7C9E6]">
                <span>Gastos de envío</span>
                <span>{formatEuro(totals.deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[#322045] pt-3 text-base font-bold text-white">
                <span>Total</span>
                <span>{formatEuro(totals.total)}</span>
              </div>

              <button
                type="button"
                onClick={() => setStep('address')}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 text-sm font-bold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                Elegir dirección de entrega
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- RESTAURANT MENU VIEW ---
  if (step === 'menu') {
    return (
      <div className="space-y-6 animate-soft-enter">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep('restaurants')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#3A274F] bg-[#1E1329] px-3.5 text-xs font-semibold text-white hover:border-pink-400/50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Todos los restaurantes</span>
          </button>

          {totals.itemCount > 0 && (
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-pink-500 px-4 text-xs font-bold text-white tabular-nums"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                Ver carrito ({totals.itemCount}) · {formatEuro(totals.total)}
              </span>
            </button>
          )}
        </div>

        <section className="overflow-hidden rounded-3xl border border-[#3A274F] bg-[#1E1329]">
          <MediaArtwork
            kind="food"
            title={selectedRestaurant.name}
            subtitle={selectedRestaurant.cuisine}
            imageUrl={selectedRestaurant.imageUrl}
            artworkVariant={selectedRestaurant.artworkVariant}
            palette={selectedRestaurant.palette}
            className="aspect-[16/7] w-full"
          />
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-2xl font-bold text-white">
                {selectedRestaurant.name}
              </h1>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-300 tabular-nums">
                <Star className="h-4 w-4 fill-amber-300" />
                {selectedRestaurant.rating.toFixed(1)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#BCA8D4] tabular-nums">
              {selectedRestaurant.cuisine} · {selectedRestaurant.deliveryTime} · Envío{' '}
              {formatEuro(selectedRestaurant.deliveryFee)}
            </p>
            <p className="mt-2 text-sm text-[#D7C9E6]">{selectedRestaurant.tagline}</p>
          </div>
        </section>

        <section aria-labelledby="menu-platos-heading" className="space-y-3">
          <h2 id="menu-platos-heading" className="font-display text-lg font-bold text-white">
            Carta de platos
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {selectedRestaurant.menu.map((dish) => {
              const inCart = cart.find((c) => c.menuItem.id === dish.id);
              const isFav = favoriteFoodIds.includes(dish.id);

              return (
                <article
                  key={dish.id}
                  className="flex gap-3.5 rounded-2xl border border-[#3A274F] bg-[#1E1329] p-3.5"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                    <MediaArtwork
                      kind="food"
                      title={dish.name}
                      subtitle={dish.category}
                      imageUrl={dish.imageUrl}
                      artworkVariant={dish.artworkVariant}
                      palette={{ ...dish.palette, via: dish.palette.to }}
                      className="h-full w-full"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-pink-300">
                            {dish.category}
                            {dish.isPopular ? ' · Top ventas' : ''}
                          </p>
                          <h3 className="font-display text-base font-bold leading-snug text-white">
                            {dish.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFavoriteFood(dish.id)}
                          aria-label={
                            isFav
                              ? `Quitar ${dish.name} de comidas favoritas`
                              : `Guardar ${dish.name} en comidas favoritas`
                          }
                          aria-pressed={isFav}
                          className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isFav ? 'fill-pink-400 text-pink-400' : 'text-[#BCA8D4]'
                            }`}
                          />
                        </button>
                      </div>

                      <p className="mt-1 line-clamp-2 text-xs text-[#D7C9E6]">
                        {dish.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white tabular-nums">
                        {formatEuro(dish.price)}
                      </span>

                      {inCart ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQuantity(dish.id, -1)}
                            aria-label={`Restar ${dish.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#291B38] text-white hover:bg-[#3A274F]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-white tabular-nums">
                            {inCart.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQuantity(dish.id, 1)}
                            aria-label={`Sumar ${dish.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-500 text-white hover:bg-pink-400"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToCart(dish, selectedRestaurant.name)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-pink-500 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-pink-400"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Añadir</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {totals.itemCount > 0 && (
          <div className="sticky bottom-20 z-20 md:bottom-4">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="flex min-h-[52px] w-full items-center justify-between rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 text-sm font-bold text-white shadow-lg shadow-black/40 transition-transform hover:brightness-110 active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                Ir al carrito ({totals.itemCount})
              </span>
              <span className="tabular-nums">{formatEuro(totals.total)}</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // --- RESTAURANTS LIST VIEW ---
  return (
    <div className="space-y-6 animate-soft-enter">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Comida a domicilio
          </h1>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            {restaurants.length} restaurantes seleccionados para tus antojos
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeOrder && (
            <button
              type="button"
              onClick={() => setStep('tracking')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-400/15 px-4 text-xs font-semibold text-amber-200 hover:bg-amber-400/25"
            >
              <Bike className="h-4 w-4" />
              <span>Seguir pedido ({activeOrder.status})</span>
            </button>
          )}
          {totals.itemCount > 0 && (
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-pink-500 px-4 text-xs font-bold text-white tabular-nums"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                Carrito ({totals.itemCount}) · {formatEuro(totals.total)}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <label htmlFor="food-search" className="sr-only">
          Buscar restaurantes o platos
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A995C4]" />
        <input
          id="food-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar restaurante, tipo de cocina o plato (ej. sushi, burrata, ramen)..."
          className="h-12 w-full rounded-2xl border border-[#3A274F] bg-[#1E1329] pl-11 pr-4 text-sm text-white placeholder-[#9B86B8] focus:border-pink-400 focus:outline-none"
        />
      </div>

      {/* Cuisine Category Filters */}
      <div
        role="group"
        aria-label="Filtrar restaurantes por tipo de cocina"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        {CUISINE_FILTERS.map((cuisine) => {
          const active = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              onClick={() => setSelectedCuisine(cuisine)}
              aria-pressed={active}
              className={`min-h-[44px] whitespace-nowrap shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white'
                  : 'border border-[#3A274F] bg-[#1E1329] text-[#D7C9E6] hover:border-pink-400/40 hover:text-white'
              }`}
            >
              {cuisine}
            </button>
          );
        })}
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="rounded-3xl border border-[#3A274F] bg-[#1E1329] p-8 text-center">
          <p className="font-display text-lg font-bold text-white">
            No encontramos restaurantes con esa búsqueda
          </p>
          <p className="mt-1 text-sm text-[#BCA8D4]">
            Prueba otra cocina o muestra todos los restaurantes disponibles.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCuisine('Todas');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-pink-500 px-5 text-xs font-semibold text-white"
          >
            Ver todos los restaurantes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRestaurants.map((restaurant) => (
            <button
              key={restaurant.id}
              type="button"
              onClick={() => handleOpenRestaurant(restaurant.id)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#3A274F] bg-[#1E1329] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50 active:scale-[0.98]"
            >
              <MediaArtwork
                kind="food"
                title={restaurant.name}
                subtitle={restaurant.cuisine}
                imageUrl={restaurant.imageUrl}
                artworkVariant={restaurant.artworkVariant}
                palette={restaurant.palette}
                className="aspect-[16/10] w-full"
                imgClassName="transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-white">
                      {restaurant.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-300" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#BCA8D4] tabular-nums">
                    {restaurant.cuisine} · {restaurant.deliveryTime} · Envío{' '}
                    {formatEuro(restaurant.deliveryFee)}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#D7C9E6]">
                    {restaurant.tagline}
                  </p>
                </div>
                <p className="mt-3 text-xs font-semibold text-pink-300 group-hover:text-pink-200">
                  Ver menú ({restaurant.menu.length} platos)
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
