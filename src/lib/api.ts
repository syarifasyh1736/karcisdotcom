const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:23101';
export const API_BASE = RAW_BASE.replace(/\/+$/, '');
export const MAILPIT_URL = ((import.meta.env.VITE_MAILPIT_URL as string | undefined) ?? 'http://localhost:28125').replace(/\/+$/, '');
export const TOKEN_KEY = 'karcis_token';
export const USER_KEY = 'karcis_user';

export type Paging = {
  page: number;
  size: number;
  total_item: number;
  total_page: number;
};

type Envelope<T> = {
  data: T;
  paging: Paging | null;
  error_message: string;
  error_detail: string;
};

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(message: string, status: number, detail = '') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export type ApiResult<T> = {
  data: T;
  paging: Paging | null;
};

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function notifyAuthCleared() {
  window.dispatchEvent(new Event('karcis-auth-change'));
}

async function request<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server Karcis. Pastikan backend sudah berjalan di ' + API_BASE + '.',
      0,
    );
  }

  const text = await response.text();
  let payload: Partial<Envelope<T>> = {};
  if (text) {
    try {
      payload = JSON.parse(text) as Partial<Envelope<T>>;
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !path.includes('/_login')) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      notifyAuthCleared();
    }
    const message =
      payload.error_message?.trim() ||
      (response.status === 404
        ? 'Data yang kamu cari tidak ditemukan.'
        : response.status === 429
          ? 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
          : 'Permintaan belum berhasil. Coba lagi.');
    throw new ApiError(message, response.status, payload.error_detail ?? '');
  }

  if (payload.data === undefined) {
    return { data: undefined as T, paging: payload.paging ?? null };
  }
  return { data: payload.data, paging: payload.paging ?? null };
}

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type UserLogin = {
  id: number;
  username: string;
  name: string;
  avatar_url: string;
  token: string;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: number;
  username: string;
  name: string;
  avatar_url: string;
  bio: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type FlightSort = 'price' | 'duration' | 'departure';
export type CabinClass = 'ECONOMY' | 'BUSINESS';

export type FlightSearchParams = {
  origin: string;
  destination: string;
  departure_date: string;
  passengers: number;
  cabin_class: CabinClass;
  sort: FlightSort;
  page: number;
  size: number;
};

export type FlightSearchItem = {
  schedule_id: number;
  airline_code: string;
  flight_number: string;
  origin_code: string;
  destination_code: string;
  departure_at: string;
  arrival_at: string;
  duration_minutes: number;
  cabin_class: string;
  fare_basis_code: string;
  base_price_cents: number;
  tax_cents: number;
  fee_cents: number;
  price_cents: number;
  total_price_cents: number;
  seats_left: number;
  baggage_allowance_kg: number;
  refundable: boolean;
};

export type FlightSearchResponse = {
  origin: string;
  destination: string;
  departure_date: string;
  return_date?: string;
  passengers: number;
  cabin_class: string;
  sort: string;
  flights: FlightSearchItem[] | null;
  return_flights?: FlightSearchItem[];
  page: number;
  size: number;
  total_item: number;
  total_page: number;
  return_total_item?: number | null;
  return_total_page?: number | null;
};

export type FlightFare = {
  schedule_id: number;
  airline_code: string;
  flight_number: string;
  origin_code: string;
  destination_code: string;
  departure_at: string;
  arrival_at: string;
  duration_minutes: number;
  date: string;
  cabin_class: string;
  fare_basis_code: string;
  base_price_cents: number;
  tax_cents: number;
  fee_cents: number;
  total_per_passenger_cents: number;
  total_price_cents: number;
  passengers: number;
  baggage_allowance_kg: number;
  refundable: boolean;
  seats_left: number;
};

export type BookingStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CANCELLED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'EXPIRED'
  | string;

export type PaymentStatus = 'UNPAID' | 'FAILED' | 'PAID' | 'REFUNDED' | string;
export type TicketStatus = 'NOT_ISSUED' | 'ISSUED' | 'INVALIDATED' | string;

export type BookingCreated = {
  code: string;
  user_id: number;
  schedule_id: number;
  fare_class_id?: number;
  airline_code: string;
  flight_number: string;
  origin_code: string;
  destination_code: string;
  departure_at: string;
  arrival_at: string;
  cabin_class: string;
  fare_basis_code: string;
  base_price_cents: number;
  tax_cents: number;
  fee_cents: number;
  total_per_passenger_cents: number;
  total_price_cents: number;
  passenger_count: number;
  status: BookingStatus;
  hold_expires_at: string;
  created_at: string;
};

export type PassengerType = 'ADULT' | 'CHILD' | 'INFANT';
export type PassengerTitle = 'MR' | 'MRS' | 'MS' | 'MISS' | 'DR';

export type PassengerInput = {
  type: PassengerType;
  title: PassengerTitle;
  first_name: string;
  last_name: string;
  id_number?: string;
};

export type Passenger = {
  id: number;
  booking_id: number;
  type: PassengerType;
  title: PassengerTitle;
  first_name: string;
  last_name: string;
  id_number?: string;
  created_at: string;
};

export type PassengersResponse = {
  code: string;
  passenger_count: number;
  passengers: Passenger[] | null;
};

export type PaymentResponse = {
  code: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  amount_cents: number;
  payment_amount_cents: number;
  passenger_count: number;
  paid_at?: string;
  hold_expires_at: string;
};

export type Ticket = {
  code: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  airline_code: string;
  flight_number: string;
  origin_code: string;
  destination_code: string;
  departure_at: string;
  arrival_at: string;
  cabin_class: string;
  fare_basis_code: string;
  passenger_count: number;
  total_price_cents: number;
  paid_at?: string;
  passengers: Passenger[] | null;
  qr_payload: string;
};

export type OrderItem = {
  code: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  airline_code: string;
  flight_number: string;
  origin_code: string;
  destination_code: string;
  departure_at: string;
  arrival_at: string;
  cabin_class: string;
  fare_basis_code: string;
  passenger_count: number;
  total_price_cents: number;
  payment_amount_cents: number;
  paid_at?: string;
  cancel_reason?: string;
  cancelled_at?: string;
  refund_amount_cents: number;
  refunded_at?: string;
  hold_expires_at: string;
  created_at: string;
  ticket_status: TicketStatus;
  qr_payload?: string;
};

export type OrdersResponse = {
  orders: OrderItem[] | null;
  status?: string;
  page: number;
  size: number;
  total_item: number;
  total_page: number;
};

export type Order = OrderItem & {
  base_price_cents: number;
  tax_cents: number;
  fee_cents: number;
  total_per_passenger_cents: number;
  passengers: Passenger[] | null;
};

export type CancelResponse = {
  code: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  cancel_reason: string;
  refund_amount_cents: number;
  cancelled_at?: string;
  refunded_at?: string;
};

/* -------------------------------------------------------------------------- */
/*                                  Requests                                  */
/* -------------------------------------------------------------------------- */

function qs(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value) !== '') {
      search.set(key, String(value));
    }
  }
  const raw = search.toString();
  return raw ? `?${raw}` : '';
}

export const api = {
  login(body: { username: string; password: string }) {
    return request<UserLogin>('/api/users/_login', { method: 'POST', body: JSON.stringify(body) });
  },

  register(body: { username: string; password: string; name: string; email: string }) {
    return request<User>('/api/users', { method: 'POST', body: JSON.stringify(body) });
  },

  currentUser(signal?: AbortSignal) {
    return request<User>('/api/users/_current', { signal });
  },

  updateCurrentUser(body: {
    name?: string;
    bio?: string;
    avatar_url?: string;
    current_password?: string;
    password?: string;
  }) {
    return request<User>('/api/users/_current', { method: 'PATCH', body: JSON.stringify(body) });
  },

  searchFlights(params: FlightSearchParams, signal?: AbortSignal) {
    return request<FlightSearchResponse>(
      '/api/flights/search' +
        qs({
          origin: params.origin,
          destination: params.destination,
          departure_date: params.departure_date,
          passengers: params.passengers,
          cabin_class: params.cabin_class,
          sort: params.sort,
          page: params.page,
          size: params.size,
        }),
      { signal },
    );
  },

  getFare(
    scheduleId: number | string,
    params: { date?: string; passengers?: number; cabin_class?: CabinClass | string },
    signal?: AbortSignal,
  ) {
    return request<FlightFare>(
      `/api/flights/${scheduleId}/fare` +
        qs({
          date: params.date,
          passengers: params.passengers,
          cabin_class: params.cabin_class,
        }),
      { signal },
    );
  },

  createBooking(body: { schedule_id: number; passenger_count: number; cabin_class: string }) {
    return request<BookingCreated>('/api/bookings', { method: 'POST', body: JSON.stringify(body) });
  },

  addPassengers(code: string, passengers: PassengerInput[]) {
    return request<PassengersResponse>(`/api/bookings/${encodeURIComponent(code)}/passengers`, {
      method: 'POST',
      body: JSON.stringify({ passengers }),
    });
  },

  listPassengers(code: string, signal?: AbortSignal) {
    return request<PassengersResponse>(`/api/bookings/${encodeURIComponent(code)}/passengers`, { signal });
  },

  mockPayment(code: string, result: 'SUCCESS' | 'FAILED') {
    return request<PaymentResponse>(`/api/bookings/${encodeURIComponent(code)}/payment/mock`, {
      method: 'POST',
      body: JSON.stringify({ result }),
    });
  },

  ticket(code: string, signal?: AbortSignal) {
    return request<Ticket>(`/api/bookings/${encodeURIComponent(code)}/ticket`, { signal });
  },

  listOrders(
    params: { status?: string; page?: number; size?: number },
    signal?: AbortSignal,
  ) {
    return request<OrdersResponse>('/api/orders' + qs(params), { signal });
  },

  order(code: string, signal?: AbortSignal) {
    return request<Order>(`/api/orders/${encodeURIComponent(code)}`, { signal });
  },

  cancelOrder(code: string, reason: string) {
    return request<CancelResponse>(`/api/orders/${encodeURIComponent(code)}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};
