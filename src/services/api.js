const API_BASE_URL = (process.env.REACT_APP_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_CONFIGURED = Boolean(API_BASE_URL);

const SESSION_KEY = 'vcation.demo.session.v1';

function sessionToken() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')?.token || '';
  } catch {
    return '';
  }
}

export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  if (!API_CONFIGURED) {
    throw new Error('The Vcation API URL has not been configured yet. Browser demo mode is active.');
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? sessionToken() : '';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new Error('Vcation could not reach its server. Check the connection and try again.');
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'object' && payload
      ? payload.detail || payload.message || payload.error || payload.title
      : payload;
    throw new Error(message || `Request failed (${response.status}).`);
  }
  return payload;
}

export function mapApiTrip(trip) {
  return {
    id: trip.id,
    name: trip.name,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    travellers: trip.travellers,
    tripType: (trip.tripType || 'LEISURE').toLowerCase().replace(/^\w/, character => character.toUpperCase()),
    startingLocation: trip.startingLocation || '',
    interests: (() => { try { return JSON.parse(trip.interestsJson || '[]'); } catch { return []; } })(),
    budget: trip.budgetAmount == null ? 0 : Number(trip.budgetAmount),
    currency: trip.currency || 'INR',
    status: trip.status,
    createdAt: trip.createdAt || null
  };
}

export function mapApiExpense(expense, tripId) {
  return {
    id: expense.id,
    tripId,
    category: expense.category,
    description: expense.description,
    amount: Number(expense.amount),
    currency: expense.currency || 'INR',
    date: expense.expenseDate
  };
}

export function mapApiSavedPlace(place) {
  return {
    id: place.id,
    name: place.name,
    country: place.country || '',
    category: place.category,
    note: place.note || '',
    image: place.imageUrl || '',
    createdAt: place.createdAt || null
  };
}

export function mapApiItinerary(version) {
  let content = {};
  try {
    content = typeof version.content === 'string' ? JSON.parse(version.content) : (version.content || {});
  } catch {
    content = {};
  }
  return {
    id: version.id,
    version: version.versionNumber,
    title: version.title,
    source: content.source || 'Saved itinerary',
    destination: content.destination || '',
    days: Array.isArray(content.days) ? content.days : [],
    active: Boolean(version.active),
    savedAt: version.createdAt
  };
}
