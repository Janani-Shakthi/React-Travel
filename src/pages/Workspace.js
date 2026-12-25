import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiCompass,
  FiMap,
  FiPlus,
  FiCalendar,
  FiDollarSign,
  FiBookmark,
  FiAward,
  FiUser,
  FiLogOut,
  FiSearch,
  FiArrowUpRight,
  FiTrash2,
  FiEdit2,
  FiCheck,
  FiX,
  FiDownload,
  FiRefreshCw,
  FiMapPin,
  FiArrowLeft,
  FiCopy,
  FiMenu,
  FiChevronDown,
  FiCheckCircle,
} from "react-icons/fi";
import hero from "../assets/2.jpg";
import paris from "../assets/3.jpg";
import mountain from "../assets/4.jpg";
import venice from "../assets/5.jpg";
import island from "../assets/8.jpg";
import coast from "../assets/1.jpg";
import kyoto from "../assets/img.jpg";
import resort from "../assets/6.jpg";
import desert from "../assets/9.jpg";
import rainforest from "../assets/10.jpg";
import village from "../assets/11.jpg";
import lake from "../assets/12.jpg";
import coastalVillage from "../assets/j7.jpg";
import nightMarket from "../assets/night.jpg";
import {
  API_CONFIGURED,
  apiRequest,
  mapApiTrip,
  mapApiExpense,
  mapApiSavedPlace,
  mapApiItinerary,
} from "../services/api";
import "../demo.css";
import { createDemoData } from "../services/demoData";

const STORAGE_KEY = "vcation.demo.data.v1";
const SESSION_KEY = "vcation.demo.session.v1";
const EMPTY_EXPENSES = [];
const DEFAULT_PREFERENCES = {
  style: "Balanced",
  interests: ["Nature", "Food"],
  pace: "Balanced",
};
const normalizePreferences = (value) => ({
  style: value?.style || DEFAULT_PREFERENCES.style,
  interests: Array.isArray(value?.interests)
    ? value.interests
    : [...DEFAULT_PREFERENCES.interests],
  pace: value?.pace || DEFAULT_PREFERENCES.pace,
});
const todayISO = () => new Date().toLocaleDateString("en-CA");
const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString("en-CA");
};
const uid = () =>
  window.crypto?.randomUUID
    ? window.crypto.randomUUID()
    : `vc-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const money = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
const dateLabel = (
  value,
  options = { day: "numeric", month: "short", year: "numeric" },
) =>
  value
    ? new Date(value + "T00:00:00").toLocaleDateString("en-IN", options)
    : "Date not set";
const readData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    if (!parsed || typeof parsed !== "object") return createDemoData();

    const hasSavedRecords =
      ["trips", "expenses", "savedPlaces"].some(
        (key) => Array.isArray(parsed[key]) && parsed[key].length > 0,
      ) ||
      Object.values(parsed.itineraries || {}).some(
        (versions) => Array.isArray(versions) && versions.length > 0,
      );

    // Older public previews may have stored an empty workspace before sample
    // data was introduced. Seed only those empty legacy workspaces and preserve
    // any preferences the visitor may already have changed.
    if (!hasSavedRecords && !parsed.demoSeeded) {
      const sample = createDemoData();
      return {
        ...sample,
        preferences: parsed.preferences || sample.preferences,
      };
    }
    return parsed;
  } catch {
    return createDemoData();
  }
};
const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

const destinationIdeas = [
  {
    name: "Kyoto",
    country: "Japan",
    category: "Culture",
    image: kyoto,
    note: "Quiet lanes, temples and thoughtful stays.",
  },
  {
    name: "Paris",
    country: "France",
    category: "City breaks",
    image: paris,
    note: "Museums, cafés and evening walks.",
  },
  {
    name: "Dolomites",
    country: "Italy",
    category: "Adventure",
    image: mountain,
    note: "Mountain air and open trails.",
  },
  {
    name: "Venice",
    country: "Italy",
    category: "City breaks",
    image: venice,
    note: "Canals, hidden courtyards and slow days.",
  },
  {
    name: "Tropical Islands",
    country: "Southeast Asia",
    category: "Beach",
    image: island,
    note: "Warm water and a slower rhythm.",
  },
  {
    name: "Ha Long Bay",
    country: "Vietnam",
    category: "Nature",
    image: coast,
    note: "Limestone cliffs and quiet water.",
  },
  {
    name: "Amalfi Coast",
    country: "Italy",
    category: "Beach",
    image: resort,
    note: "Sea views and slow coastal days.",
  },
  {
    name: "Arches",
    country: "United States",
    category: "Adventure",
    image: desert,
    note: "Wide-open landscapes and red rock.",
  },
  {
    name: "Rainforest Falls",
    country: "Costa Rica",
    category: "Nature",
    image: rainforest,
    note: "Lush trails and hidden waterfalls.",
  },
  {
    name: "Burano",
    country: "Italy",
    category: "Culture",
    image: village,
    note: "Colourful lanes beside the water.",
  },
  {
    name: "Lake District",
    country: "United Kingdom",
    category: "Nature",
    image: lake,
    note: "Quiet lakes and hillside walks.",
  },
  {
    name: "Coastal Village",
    country: "Southeast Asia",
    category: "Beach",
    image: coastalVillage,
    note: "A slower pace by the water.",
  },
  {
    name: "Night Market",
    country: "Asia",
    category: "Food",
    image: nightMarket,
    note: "An evening of local flavours.",
  },
];

const travelImages = [
  hero,
  paris,
  mountain,
  venice,
  island,
  coast,
  kyoto,
  resort,
  desert,
  rainforest,
  village,
  lake,
  coastalVillage,
  nightMarket,
];
const getTravelImage = (label, index = 0, suppliedImage = "") => {
  if (suppliedImage) return suppliedImage;
  const normalized = String(label || "")
    .toLowerCase()
    .trim();
  const match = destinationIdeas.find((place) => {
    const name = place.name.toLowerCase();
    return (
      normalized === name ||
      normalized.includes(name) ||
      name.includes(normalized)
    );
  });
  if (match) return match.image;
  // Use the card's position as the fallback so neighbouring unknown destinations
  // do not collide on the same image hash.
  return travelImages[Math.abs(index) % travelImages.length];
};

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      { id: "dashboard", label: "Overview", icon: FiHome },
      { id: "trips", label: "My Trips", icon: FiMap },
      { id: "create", label: "Create a Trip", icon: FiPlus },
      { id: "itineraries", label: "Itineraries", icon: FiCalendar },
    ],
  },
  {
    label: "YOUR TRAVEL",
    items: [
      { id: "budget", label: "Budget & Expenses", icon: FiDollarSign },
      { id: "saved", label: "Saved Places", icon: FiBookmark },
      { id: "wrapped", label: "Travel Wrapped", icon: FiAward },
    ],
  },
  {
    label: "ACCOUNT",
    items: [{ id: "profile", label: "Profile Settings", icon: FiUser }],
  },
];

function AuthPage({ onEnter }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError("Enter a valid email address.");
    if (mode === "forgot") {
      if (!API_CONFIGURED)
        return setError(
          "Password recovery is available when a Vcation API is connected.",
        );
      setBusy(true);
      try {
        const response = await apiRequest("/api/v1/auth/forgot-password", {
          method: "POST",
          auth: false,
          body: { email: email.trim().toLowerCase() },
        });
        setNotice(
          response.message ||
            "If an account exists, a reset email will be sent when mail delivery is configured.",
        );
      } catch (requestError) {
        setError(
          requestError.message ||
            "We could not request a password reset. Please try again.",
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    if (password.length < 8)
      return setError("Password must contain at least 8 characters.");
    if (mode === "register" && name.trim().length < 2)
      return setError("Please enter your name.");
    if (mode === "register" && password !== confirmPassword)
      return setError("The passwords do not match.");
    setBusy(true);
    try {
      if (API_CONFIGURED) {
        const response = await apiRequest(
          mode === "register" ? "/api/v1/auth/register" : "/api/v1/auth/login",
          {
            method: "POST",
            auth: false,
            body:
              mode === "register"
                ? {
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                  }
                : { email: email.trim().toLowerCase(), password },
          },
        );
        onEnter({
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          mode: "api",
          token: response.token,
        });
      } else {
        const user = {
          id: uid(),
          name:
            mode === "register"
              ? name.trim()
              : (email.split("@")[0] || "Traveller").replace(/[._-]/g, " "),
          email: email.trim().toLowerCase(),
          mode: "browser-demo",
        };
        onEnter(user);
      }
    } catch (requestError) {
      setError(
        requestError.message || "We could not sign you in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-page">
      <div
        className="auth-visual"
        style={{
          backgroundImage: `linear-gradient(180deg,rgba(21,54,41,.12),rgba(17,49,37,.78)),url(${hero})`,
        }}
      >
        <Link to="/" className="auth-brand">
          Vcation
        </Link>
        <div className="auth-visual-copy">
          <span className="eyebrow eyebrow-light">
            A LITTLE SPACE FOR BIG JOURNEYS
          </span>
          <h1>
            Make room for
            <br />
            <em>your somewhere.</em>
          </h1>
          <p>Discover places. Plan journeys. Manage budgets. Keep memories.</p>
        </div>
        <span className="auth-photo-note">FIND YOUR SOMEWHERE · VCATION</span>
      </div>
      <div className="auth-form-side">
        <Link to="/" className="auth-mobile-brand">
          Vcation
        </Link>
        <div className="auth-form-wrap">
          <Link to="/explore" className="auth-back-link">
            <FiArrowLeft /> Back to Explore
          </Link>
          <span className="eyebrow">
            {mode === "register"
              ? "START YOUR JOURNEY"
              : mode === "forgot"
                ? "ACCOUNT RECOVERY"
                : "WELCOME BACK"}
          </span>
          <h2>
            {mode === "register"
              ? "Create your space."
              : mode === "forgot"
                ? "Find your way back."
                : "Your journeys, together."}
          </h2>
          <p className="auth-subtitle">
            {mode === "forgot"
              ? "Enter your account email and we’ll send a reset link when mail delivery is enabled."
              : "Sign in to keep your travel plans in one place."}
          </p>
          <form onSubmit={submit} className="auth-form">
            {mode === "register" && (
              <label>
                Your name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="How should we call you?"
                  maxLength={120}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            {mode !== "forgot" && (
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    API_CONFIGURED
                      ? "At least 8 characters"
                      : "Enter any password for this demo"
                  }
                  minLength={8}
                  required
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                />
              </label>
            )}
            {mode === "register" && (
              <label>
                Confirm password
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again"
                  minLength={8}
                  required
                  autoComplete="new-password"
                />
              </label>
            )}
            {mode === "login" && (
              <button
                type="button"
                className="auth-forgot-link"
                onClick={() => {
                  setMode("forgot");
                  setError("");
                  setNotice("");
                }}
              >
                Forgot password?
              </button>
            )}
            {error && <p className="form-error">{error}</p>}
            {notice && <p className="auth-success-note">{notice}</p>}
            <button className="button button-green auth-submit" disabled={busy}>
              {busy
                ? mode === "forgot"
                  ? "Sending reset link…"
                  : "Opening your space…"
                : mode === "register"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Sign in"}{" "}
              <span>↗</span>
            </button>
          </form>
          <div className="auth-switch">
            {mode === "register"
              ? "Already have a space?"
              : mode === "forgot"
                ? "Remembered your password?"
                : "New to Vcation?"}{" "}
            <button
              onClick={() => {
                setMode(
                  mode === "register" || mode === "forgot"
                    ? "login"
                    : "register",
                );
                setError("");
                setNotice("");
              }}
            >
              {mode === "register" || mode === "forgot"
                ? "Sign in"
                : "Create an account"}
            </button>
          </div>
          <div className="demo-note">
            <FiInfoIcon />{" "}
            <span>
              <strong>
                {API_CONFIGURED
                  ? "Secure account mode."
                  : "Interactive preview."}
              </strong>{" "}
              {API_CONFIGURED
                ? "Your account and travel records are handled by the Vcation API."
                : "This hosted preview stores data in this browser only. It does not sync across devices or users."}
            </span>
          </div>
          {mode === "login" && !API_CONFIGURED && (
            <button
              className="demo-enter"
              onClick={() =>
                onEnter({
                  id: "demo-guest",
                  name: "Demo Traveller",
                  email: "demo@vcation.local",
                  mode: "browser-demo",
                })
              }
            >
              Explore with a demo profile <FiArrowUpRight />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FiInfoIcon() {
  return (
    <span className="info-symbol" aria-hidden="true">
      i
    </span>
  );
}

function Workspace({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname.split("/")[2] || "dashboard";
  const isApiUser = user.mode === "api" && API_CONFIGURED;
  const [data, setData] = useState(() =>
    isApiUser
      ? {
          trips: [],
          expenses: [],
          savedPlaces: [],
          itineraries: {},
          preferences: DEFAULT_PREFERENCES,
        }
      : readData(),
  );
  const [remoteLoading, setRemoteLoading] = useState(isApiUser);
  const [remoteError, setRemoteError] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [tripFilter, setTripFilter] = useState("All");
  const [selectedTrip, setSelectedTrip] = useState("");
  const [draft, setDraft] = useState(null);
  const [editingTrip, setEditingTrip] = useState(null);
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [placeFormOpen, setPlaceFormOpen] = useState(false);
  const [profileName, setProfileName] = useState(user.name);
  const [preferences, setPreferences] = useState(() =>
    normalizePreferences(data.preferences),
  );

  useEffect(() => {
    if (!isApiUser) {
      setRemoteLoading(false);
      return undefined;
    }
    let cancelled = false;
    const loadAccountData = async () => {
      setRemoteLoading(true);
      setRemoteError("");
      try {
        const [apiTrips, apiPlaces, profile] = await Promise.all([
          apiRequest("/api/v1/trips"),
          apiRequest("/api/v1/saved-places"),
          apiRequest("/api/v1/profile"),
        ]);
        const mappedTrips = apiTrips.map(mapApiTrip);
        const tripDetails = await Promise.all(
          mappedTrips.map(async (trip) => {
            const [apiExpenses, apiVersions] = await Promise.all([
              apiRequest(`/api/v1/trips/${trip.id}/expenses`),
              apiRequest(`/api/v1/trips/${trip.id}/itineraries`),
            ]);
            return {
              expenses: apiExpenses.map((expense) =>
                mapApiExpense(expense, trip.id),
              ),
              itineraries: [trip.id, apiVersions.map(mapApiItinerary)],
            };
          }),
        );
        const allExpenses = tripDetails.flatMap((detail) => detail.expenses);
        const itineraryMap = Object.fromEntries(
          tripDetails.map((detail) => detail.itineraries),
        );
        let parsedPreferences = {};
        try {
          parsedPreferences = JSON.parse(profile.travelPreferences || "{}");
        } catch {
          parsedPreferences = {};
        }
        if (!cancelled) {
          setData({
            trips: mappedTrips,
            expenses: allExpenses,
            savedPlaces: apiPlaces.map(mapApiSavedPlace),
            itineraries: itineraryMap,
            preferences: normalizePreferences(parsedPreferences),
          });
          setPreferences(normalizePreferences(parsedPreferences));
          setProfileName(profile.name || user.name);
          setSelectedTrip(mappedTrips[0]?.id || "");
        }
      } catch (loadError) {
        if (!cancelled)
          setRemoteError(
            loadError.message || "Your account data could not be loaded.",
          );
      } finally {
        if (!cancelled) setRemoteLoading(false);
      }
    };
    loadAccountData();
    return () => {
      cancelled = true;
    };
  }, [isApiUser, user.id, user.name]);

  useEffect(() => {
    if (!isApiUser) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, isApiUser]);

  useEffect(() => {
    if (toast) {
      const timer = window.setTimeout(() => setToast(""), 2800);
      return () => window.clearTimeout(timer);
    }
  }, [toast]);

  const trips = data.trips || [];
  const expenses = data.expenses || EMPTY_EXPENSES;
  const savedPlaces = data.savedPlaces || [];
  const currentTrip =
    trips.find((t) => t.id === selectedTrip) || trips[0] || null;
  const activeItineraries = currentTrip
    ? data.itineraries?.[currentTrip.id] || []
    : [];
  const setSection = (id, options = {}) => {
    navigate("/app/" + id);
    setMobileNav(false);
    if (!options.keepDraft) setDraft(null);
  };
  const update = (patch) => setData((prev) => ({ ...prev, ...patch }));

  const showRequestError = (message, fallback) => setToast(message || fallback);

  const addTrip = async (trip) => {
    try {
      let next;
      if (isApiUser) {
        const created = await apiRequest("/api/v1/trips", {
          method: "POST",
          body: {
            name: trip.name,
            destination: trip.destination,
            startDate: trip.startDate,
            endDate: trip.endDate,
            travellers: Number(trip.travellers),
            tripType: trip.tripType,
            startingLocation: trip.startingLocation,
            interestsJson: JSON.stringify(trip.interests || []),
            budgetAmount: trip.budget || null,
            currency: trip.currency || "INR",
          },
        });
        next = mapApiTrip(created);
      } else {
        next = {
          ...trip,
          id: uid(),
          status: "UPCOMING",
          createdAt: new Date().toISOString(),
        };
      }
      setData((prev) => ({ ...prev, trips: [next, ...prev.trips] }));
      setSelectedTrip(next.id);
      setToast("Your trip has been created.");
      setSection("trips");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not create this trip.");
    }
  };

  const removeTrip = async (id) => {
    if (
      !window.confirm(
        "Delete this trip and its itinerary and expenses? This cannot be undone.",
      )
    )
      return;
    try {
      if (isApiUser)
        await apiRequest(`/api/v1/trips/${id}`, { method: "DELETE" });
      setData((prev) => {
        const itineraries = { ...prev.itineraries };
        delete itineraries[id];
        return {
          ...prev,
          trips: prev.trips.filter((t) => t.id !== id),
          expenses: prev.expenses.filter((e) => e.tripId !== id),
          itineraries,
        };
      });
      setToast("Trip deleted.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not delete this trip.");
    }
  };

  const updateTrip = async (trip) => {
    try {
      let saved = trip;
      if (isApiUser) {
        const response = await apiRequest(`/api/v1/trips/${trip.id}`, {
          method: "PUT",
          body: {
            name: trip.name,
            destination: trip.destination,
            startDate: trip.startDate,
            endDate: trip.endDate,
            travellers: Number(trip.travellers),
            tripType: trip.tripType,
            startingLocation: trip.startingLocation,
            interestsJson: JSON.stringify(trip.interests || []),
            budgetAmount: trip.budget || null,
            currency: trip.currency || "INR",
          },
        });
        saved = mapApiTrip(response);
      }
      setData((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === trip.id ? { ...t, ...saved } : t,
        ),
      }));
      setEditingTrip(null);
      setToast("Trip updated.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not update this trip.");
    }
  };

  const completeTrip = async (id) => {
    try {
      if (isApiUser)
        await apiRequest(`/api/v1/trips/${id}/complete`, { method: "POST" });
      setData((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === id ? { ...t, status: "COMPLETED" } : t,
        ),
      }));
      setToast("Trip marked as completed.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not complete this trip.");
    }
  };

  const addExpense = async (expense) => {
    if (!currentTrip) return;
    try {
      let next;
      if (isApiUser) {
        const response = await apiRequest(
          `/api/v1/trips/${currentTrip.id}/expenses`,
          {
            method: "POST",
            body: {
              category: expense.category,
              description: expense.description,
              amount: Number(expense.amount),
              expenseDate: expense.date,
            },
          },
        );
        next = mapApiExpense(response, currentTrip.id);
      } else {
        next = {
          ...expense,
          id: uid(),
          tripId: currentTrip.id,
          currency: currentTrip.currency,
        };
      }
      setData((prev) => ({ ...prev, expenses: [next, ...prev.expenses] }));
      setExpenseFormOpen(false);
      setToast("Expense recorded.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not record this expense.");
    }
  };

  const updateExpense = async (expense) => {
    try {
      let saved = expense;
      if (isApiUser) {
        const response = await apiRequest(
          `/api/v1/trips/${expense.tripId}/expenses/${expense.id}`,
          {
            method: "PUT",
            body: {
              category: expense.category,
              description: expense.description,
              amount: Number(expense.amount),
              expenseDate: expense.date,
            },
          },
        );
        saved = mapApiExpense(response, expense.tripId);
      }
      setData((prev) => ({
        ...prev,
        expenses: prev.expenses.map((item) =>
          item.id === expense.id ? saved : item,
        ),
      }));
      setExpenseFormOpen(false);
      setEditingExpense(null);
      setToast("Expense updated.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not update this expense.");
    }
  };

  const removeExpense = async (id) => {
    if (!window.confirm("Remove this expense?")) return;
    const expense = expenses.find((item) => item.id === id);
    try {
      if (isApiUser && expense)
        await apiRequest(`/api/v1/trips/${expense.tripId}/expenses/${id}`, {
          method: "DELETE",
        });
      setData((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      setToast("Expense removed.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not remove this expense.");
    }
  };

  const addPlace = async (place) => {
    try {
      let next;
      if (isApiUser) {
        const response = await apiRequest("/api/v1/saved-places", {
          method: "POST",
          body: {
            name: place.name,
            country: place.country,
            category: place.category,
            note: place.note,
            imageUrl: place.image || null,
          },
        });
        next = mapApiSavedPlace(response);
      } else {
        next = { ...place, id: uid(), createdAt: new Date().toISOString() };
      }
      setData((prev) => ({
        ...prev,
        savedPlaces: [next, ...prev.savedPlaces],
      }));
      setPlaceFormOpen(false);
      setToast("Place saved.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not save this place.");
    }
  };

  const removePlace = async (id) => {
    try {
      if (isApiUser)
        await apiRequest(`/api/v1/saved-places/${id}`, { method: "DELETE" });
      setData((prev) => ({
        ...prev,
        savedPlaces: prev.savedPlaces.filter((p) => p.id !== id),
      }));
      setToast("Place removed.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not remove this place.");
    }
  };

  const generateItinerary = async () => {
    if (!currentTrip) return;
    if (isApiUser) {
      try {
        const response = await apiRequest(
          `/api/v1/trips/${currentTrip.id}/itineraries/generate-preview`,
          { method: "POST", body: {} },
        );
        const content = JSON.parse(response.content);
        setSelectedTrip(currentTrip.id);
        setDraft({
          id: uid(),
          title: response.title,
          source: content.source || response.source,
          destination: content.destination,
          days: content.days,
        });
        setSection("itineraries", { keepDraft: true });
      } catch (requestError) {
        showRequestError(
          requestError.message,
          "Could not generate an itinerary preview.",
        );
      }
      return;
    }
    const count = Math.min(
      14,
      Math.max(
        1,
        Math.ceil(
          (new Date(currentTrip.endDate) - new Date(currentTrip.startDate)) /
            86400000,
        ) + 1,
      ),
    );
    const morning = [
      "Explore the historic centre",
      "Visit a local landmark",
      "Take a neighbourhood walking tour",
      "Discover a local market",
    ];
    const afternoon = [
      "Try a regional lunch spot",
      "Visit a museum or cultural space",
      "Explore a scenic viewpoint",
      "Take a relaxed local experience",
    ];
    const evening = [
      "Watch the sunset at a scenic spot",
      "Explore the evening food scene",
      "Take a waterfront walk",
      "Enjoy a quiet evening",
    ];
    const days = Array.from({ length: count }, (_, i) => ({
      day: i + 1,
      date: new Date(new Date(currentTrip.startDate).getTime() + i * 86400000)
        .toISOString()
        .slice(0, 10),
      activities: [
        {
          time: "Morning",
          title: morning[i % morning.length],
          detail: "Start gently and leave room to explore.",
        },
        {
          time: "Afternoon",
          title: afternoon[(i + 1) % afternoon.length],
          detail: "Enjoy a local meal and one main activity.",
        },
        {
          time: "Evening",
          title: evening[(i + 2) % evening.length],
          detail: "Keep this part flexible for your own discoveries.",
        },
      ],
    }));
    setSelectedTrip(currentTrip.id);
    setDraft({
      id: uid(),
      title: "A thoughtful plan for " + currentTrip.destination,
      source: "Rule-based itinerary starter",
      destination: currentTrip.destination,
      days,
    });
    setSection("itineraries", { keepDraft: true });
  };

  const saveItinerary = async () => {
    if (!currentTrip || !draft) return;
    try {
      if (isApiUser) {
        const content = JSON.stringify({
          source: draft.source || "Edited itinerary",
          destination: draft.destination || currentTrip.destination,
          days: draft.days,
        });
        const saved = draft.existingVersionId
          ? await apiRequest(
              `/api/v1/trips/${currentTrip.id}/itineraries/${draft.existingVersionId}`,
              { method: "PUT", body: { title: draft.title, content } },
            )
          : await apiRequest(
              `/api/v1/trips/${currentTrip.id}/itineraries`,
              { method: "POST", body: { title: draft.title, content } },
            );
        const next = mapApiItinerary(saved);
        setData((prev) => {
          const previous = prev.itineraries?.[currentTrip.id] || [];
          const updated = draft.existingVersionId
            ? previous.map((v) =>
                v.id === draft.existingVersionId ? next : v,
              )
            : [next, ...previous.map((v) => ({ ...v, active: false }))];
          return {
            ...prev,
            itineraries: {
              ...prev.itineraries,
              [currentTrip.id]: updated,
            },
          };
        });
      } else {
        setData((prev) => {
          const previous = prev.itineraries?.[currentTrip.id] || [];
          if (draft.existingVersionId) {
            return {
              ...prev,
              itineraries: {
                ...prev.itineraries,
                [currentTrip.id]: previous.map((v) =>
                  v.id === draft.existingVersionId
                    ? {
                        ...v,
                        title: draft.title,
                        source: draft.source,
                        destination: draft.destination,
                        days: draft.days,
                      }
                    : v,
                ),
              },
            };
          }
          const nextVersion =
            previous.reduce((max, v) => Math.max(max, v.version), 0) + 1;
          return {
            ...prev,
            itineraries: {
              ...prev.itineraries,
              [currentTrip.id]: [
                {
                  ...draft,
                  version: nextVersion,
                  savedAt: new Date().toISOString(),
                  active: true,
                },
                ...previous.map((v) => ({ ...v, active: false })),
              ],
            },
          };
        });
      }
      setDraft(null);
      setToast(
        draft.existingVersionId
          ? "Itinerary updated."
          : "Itinerary version saved.",
      );
    } catch (requestError) {
      showRequestError(
        requestError.message,
        "Could not save this itinerary version.",
      );
    }
  };

  const applyItineraryVersion = async (versionId) => {
    try {
      if (isApiUser)
        await apiRequest(
          `/api/v1/trips/${currentTrip.id}/itineraries/${versionId}/activate`,
          { method: "POST" },
        );
      setData((prev) => ({
        ...prev,
        itineraries: {
          ...prev.itineraries,
          [currentTrip.id]: (prev.itineraries[currentTrip.id] || []).map(
            (v) => ({ ...v, active: v.id === versionId }),
          ),
        },
      }));
      setToast("Selected itinerary version is now active.");
    } catch (requestError) {
      showRequestError(
        requestError.message,
        "Could not activate this itinerary version.",
      );
    }
  };

  const deleteItineraryVersion = async (versionId) => {
    if (!window.confirm("Delete this itinerary version?")) return;
    try {
      if (isApiUser)
        await apiRequest(
          `/api/v1/trips/${currentTrip.id}/itineraries/${versionId}`,
          { method: "DELETE" },
        );
      setData((prev) => ({
        ...prev,
        itineraries: {
          ...prev.itineraries,
          [currentTrip.id]: (prev.itineraries[currentTrip.id] || []).filter(
            (v) => v.id !== versionId,
          ),
        },
      }));
      setToast("Itinerary version deleted.");
    } catch (requestError) {
      showRequestError(
        requestError.message,
        "Could not delete this version. Select another active version first.",
      );
    }
  };

  const updateBudget = async (amount) => {
    if (!currentTrip) return;
    try {
      if (isApiUser) {
        const response = await apiRequest(
          `/api/v1/trips/${currentTrip.id}/budget`,
          {
            method: "PUT",
            body: {
              amount: amount === "" ? null : Number(amount),
              currency: currentTrip.currency,
            },
          },
        );
        const saved = mapApiTrip(response);
        setData((prev) => ({
          ...prev,
          trips: prev.trips.map((t) => (t.id === currentTrip.id ? saved : t)),
        }));
      } else {
        setData((prev) => ({
          ...prev,
          trips: prev.trips.map((t) =>
            t.id === currentTrip.id ? { ...t, budget: Number(amount) } : t,
          ),
        }));
      }
      setToast("Trip budget updated.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not update this budget.");
    }
  };

  const changeAccountPassword = async ({ currentPassword, newPassword }) => {
    if (!isApiUser) return false;
    try {
      await apiRequest("/api/v1/profile/password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      setToast("Your password has been changed.");
      return true;
    } catch (requestError) {
      showRequestError(requestError.message, "Could not change your password.");
      return false;
    }
  };

  const saveProfile = async () => {
    try {
      if (isApiUser)
        await apiRequest("/api/v1/profile", {
          method: "PUT",
          body: {
            name: profileName,
            avatarUrl: null,
            travelPreferences: JSON.stringify(preferences),
          },
        });
      update({ preferences });
      setToast("Your profile and preferences have been saved.");
    } catch (requestError) {
      showRequestError(requestError.message, "Could not save your profile.");
    }
  };

  const deleteProfile = async () => {
    if (
      !window.confirm(
        "Delete your Vcation account and all associated trips, itineraries, expenses and saved places? This cannot be undone.",
      )
    )
      return;
    try {
      if (isApiUser) await apiRequest("/api/v1/profile", { method: "DELETE" });
      localStorage.removeItem(STORAGE_KEY);
      onLogout();
    } catch (requestError) {
      showRequestError(requestError.message, "Could not delete your account.");
    }
  };

  const activeTitle =
    navGroups.flatMap((g) => g.items).find((i) => i.id === section)?.label ||
    "Overview";
  const totals = useMemo(() => {
    const spent = expenses
      .filter((e) => e.tripId === currentTrip?.id)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    return {
      spent,
      budget: Number(currentTrip?.budget || 0),
      remaining: Number(currentTrip?.budget || 0) - spent,
    };
  }, [expenses, currentTrip]);
  if (isApiUser && remoteLoading) {
    return (
      <div className="workspace-shell">
        <div className="workspace-main">
          <div className="api-status" role="status">
            Loading your Vcation account...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-shell">
      <aside className={`app-sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Link
            to="/"
            onClick={() => setMobileNav(false)}
            aria-label="Back to Vcation home"
          >
            <span className="brand-dot">v</span>
            <strong>Vcation</strong>
          </Link>
          <button
            className="sidebar-close"
            onClick={() => setMobileNav(false)}
            aria-label="Close menu"
          >
            <FiX />
          </button>
        </div>
        <div className="sidebar-user">
          <div className="avatar-circle">
            {(user.name || "D").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <strong>{user.name}</strong>
            <small>Personal workspace</small>
          </div>
          <FiChevronDown />
        </div>
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <span className="nav-group-label">{group.label}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`side-link ${section === item.id ? "active" : ""}`}
                  onClick={() => setSection(item.id)}
                >
                  <Icon />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
        <div className="nav-group">
          <span className="nav-group-label">DISCOVER</span>
          <Link
            className="side-link"
            to="/explore"
            onClick={() => setMobileNav(false)}
          >
            <FiCompass />
            <span>Explore places</span>
            <FiArrowUpRight />
          </Link>
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>✳</span>
            <strong>A little reminder</strong>
            <p>The best journeys leave room for the unexpected.</p>
          </div>
          <button className="side-link logout-link" onClick={onLogout}>
            <FiLogOut />
            <span>Sign out</span>
          </button>
          <span className="sidebar-version">
            {isApiUser
              ? "VCATION · CONNECTED ACCOUNT"
              : "VCATION · BROWSER PREVIEW"}
          </span>
        </div>
      </aside>
      {mobileNav && (
        <button
          className="sidebar-scrim"
          aria-label="Close menu"
          onClick={() => setMobileNav(false)}
        />
      )}
      <div className="workspace-main">
        <header className="workspace-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileNav(true)}
              aria-label="Open menu"
            >
              <FiMenu />
            </button>
            <div>
              <span className="topbar-crumb">Workspace /</span>
              <strong>{activeTitle}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <span className="demo-pill">
              {isApiUser ? "ACCOUNT DATA" : "DEMO DATA"}
            </span>
            <button
              className="topbar-profile"
              onClick={() => setSection("profile")}
            >
              <span className="avatar-small">
                {(user.name || "D").slice(0, 1).toUpperCase()}
              </span>
              <span>{user.name}</span>
              <FiChevronDown />
            </button>
            <button className="topbar-signout" onClick={onLogout}>
              <FiLogOut />
              <span>Sign out</span>
            </button>
          </div>
        </header>
        {remoteLoading && (
          <div className="api-status">Syncing your Vcation account…</div>
        )}
        {remoteError && (
          <div className="api-warning" role="alert">
            {remoteError}{" "}
            <button onClick={() => window.location.reload()}>Retry</button>
          </div>
        )}
        <main className="workspace-content">
          {section === "dashboard" && (
            <Dashboard
              user={user}
              trips={trips}
              savedPlaces={savedPlaces}
              go={setSection}
              isDemo={!isApiUser}
            />
          )}
          {section === "trips" && (
            <TripsPage
              trips={trips}
              filter={tripFilter}
              setFilter={setTripFilter}
              search={search}
              setSearch={setSearch}
              onCreate={() => setSection("create")}
              onDuplicate={(trip) =>
                addTrip({ ...trip, id: undefined, name: `${trip.name} (copy)` })
              }
              onComplete={completeTrip}
              onEdit={(t) => {
                setEditingTrip(t);
                setSection("create");
              }}
              onDelete={removeTrip}
              onView={(id) => {
                setSelectedTrip(id);
                setSection("itineraries");
              }}
            />
          )}
          {section === "create" && (
            <CreateTripPage
              onCreate={addTrip}
              editingTrip={editingTrip}
              onUpdate={updateTrip}
              onCancel={() => {
                setEditingTrip(null);
                setSection("trips");
              }}
            />
          )}
          {section === "itineraries" && (
            <ItineraryPage
              trips={trips}
              currentTrip={currentTrip}
              selectedTrip={selectedTrip}
              setSelectedTrip={setSelectedTrip}
              versions={activeItineraries}
              draft={draft}
              setDraft={setDraft}
              onGenerate={generateItinerary}
              onSave={saveItinerary}
              onApply={applyItineraryVersion}
              onDelete={deleteItineraryVersion}
            />
          )}
          {section === "budget" && (
            <BudgetPage
              trips={trips}
              currentTrip={currentTrip}
              selectedTrip={selectedTrip}
              setSelectedTrip={setSelectedTrip}
              expenses={expenses.filter((e) => e.tripId === currentTrip?.id)}
              totals={totals}
              onAdd={() => {
                setEditingExpense(null);
                setExpenseFormOpen(true);
              }}
              onEdit={(expense) => {
                setEditingExpense(expense);
                setExpenseFormOpen(true);
              }}
              onDelete={removeExpense}
              onBudget={updateBudget}
            />
          )}
          {section === "saved" && (
            <SavedPlacesPage
              places={savedPlaces}
              search={search}
              setSearch={setSearch}
              onAdd={() => setPlaceFormOpen(true)}
              onDelete={removePlace}
            />
          )}
          {section === "wrapped" && <WrappedPage trips={trips} />}
          {section === "profile" && (
            <ProfilePage
              user={user}
              isApiUser={isApiUser}
              profileName={profileName}
              setProfileName={setProfileName}
              preferences={preferences}
              setPreferences={setPreferences}
              onSave={saveProfile}
              onChangePassword={changeAccountPassword}
              onDelete={deleteProfile}
            />
          )}
        </main>
        {toast && (
          <div className="toast">
            <FiCheckCircle />
            {toast}
          </div>
        )}
      </div>
      {expenseFormOpen && (
        <ExpenseModal
          currency={currentTrip?.currency || "INR"}
          existingExpense={editingExpense}
          onClose={() => {
            setExpenseFormOpen(false);
            setEditingExpense(null);
          }}
          onSave={addExpense}
          onUpdate={updateExpense}
        />
      )}
      {placeFormOpen && (
        <PlaceModal onClose={() => setPlaceFormOpen(false)} onSave={addPlace} />
      )}
    </div>
  );
}

function PageIntro({ eyebrow, title, description, action, children }) {
  return (
    <div className="page-intro">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action || children}
    </div>
  );
}
function StatCard({ label, value, note, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        <Icon />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}
function EmptyState({ title, text, action, icon = "✳" }) {
  return (
    <div className="empty-state">
      <span className="empty-illustration">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

function Dashboard({ user, trips, savedPlaces, go, isDemo }) {
  const upcoming = trips.filter(
    (t) => t.status !== "COMPLETED" && t.endDate >= todayISO(),
  );
  const completed = trips.filter((t) => t.status === "COMPLETED");
  return (
    <>
      {isDemo && (
        <div className="demo-sample-note" role="note">
          <strong>Sample workspace</strong>
          <span>
            These example trips and expenses are stored only in this browser.
            Try editing them, or create your own journey.
          </span>
        </div>
      )}
      <PageIntro
        eyebrow="YOUR TRAVEL SPACE"
        title={`A little more room to wander, ${(user.name || "traveller").split(" ")[0]}.`}
        description="Your trips, plans and little travel details — all together."
        action={
          <button className="button button-green" onClick={() => go("create")}>
            <FiPlus /> Plan a new trip
          </button>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="Trips planned"
          value={trips.length}
          note="Your journeys in one place"
          icon={FiMap}
        />
        <StatCard
          label="Places explored"
          value={new Set(completed.map((t) => t.destination)).size}
          note="From completed trips"
          icon={FiCompass}
        />
        <StatCard
          label="Travel days"
          value={completed.reduce(
            (n, t) =>
              n +
              Math.max(
                1,
                Math.round(
                  (new Date(t.endDate) - new Date(t.startDate)) / 86400000,
                ) + 1,
              ),
            0,
          )}
          note="Based on completed trips"
          icon={FiCalendar}
        />
        <StatCard
          label="Saved places"
          value={savedPlaces.length}
          note="Ideas for another day"
          icon={FiBookmark}
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel trips-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">COMING UP</span>
              <h2>Your trips</h2>
            </div>
            <button className="quiet-link" onClick={() => go("trips")}>
              View all <FiArrowUpRight />
            </button>
          </div>
          {upcoming.length ? (
            <div className="upcoming-list">
              {upcoming.slice(0, 3).map((t, index) => (
                <div className="upcoming-row" key={t.id}>
                  <div
                    className="mini-trip-image"
                    style={{
                      backgroundImage: `url(${getTravelImage(t.destination, index)})`,
                    }}
                  />
                  <div className="upcoming-copy">
                    <strong>{t.name}</strong>
                    <span>
                      <FiMapPin />
                      {t.destination}
                    </span>
                    <small>
                      <FiCalendar />
                      {dateLabel(t.startDate, {
                        day: "numeric",
                        month: "short",
                      })}{" "}
                      –{" "}
                      {dateLabel(t.endDate, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </small>
                  </div>
                  <span className="status-tag">
                    {t.status === "COMPLETED" ? "Completed" : "Planned"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Your next adventure starts here"
              text="Create your first trip and bring your ideas together."
              action={
                <button
                  className="button button-green"
                  onClick={() => go("create")}
                >
                  Create your first trip <FiArrowUpRight />
                </button>
              }
            />
          )}
        </section>
        <section className="panel welcome-panel">
          <div
            className="welcome-art"
            style={{
              backgroundImage: `linear-gradient(90deg,rgba(29,67,49,.05),rgba(29,67,49,.05)),url(${island})`,
            }}
          />
          <span className="eyebrow">A LITTLE INSPIRATION</span>
          <h2>
            Make room for
            <br />
            <em>the unexpected.</em>
          </h2>
          <p>Keep a few ideas close. The best trips often begin with one.</p>
          <button
            className="button button-outline-green"
            onClick={() => go("saved")}
          >
            Browse saved places <FiArrowUpRight />
          </button>
        </section>
      </div>
      <div className="quick-actions">
        <div>
          <span className="eyebrow">KEEP THINGS MOVING</span>
          <h2>Quick actions</h2>
        </div>
        <button onClick={() => go("saved")}>
          <FiBookmark />
          <span>
            <strong>Saved places</strong>
            <small>Keep inspiration close</small>
          </span>
          <FiArrowUpRight />
        </button>
        <button onClick={() => go("budget")}>
          <FiDollarSign />
          <span>
            <strong>Plan a budget</strong>
            <small>Track trip spending</small>
          </span>
          <FiArrowUpRight />
        </button>
        <button onClick={() => go("wrapped")}>
          <FiAward />
          <span>
            <strong>Travel Wrapped</strong>
            <small>Look back on your year</small>
          </span>
          <FiArrowUpRight />
        </button>
      </div>
    </>
  );
}

function TripsPage({
  trips,
  filter,
  setFilter,
  search,
  setSearch,
  onCreate,
  onDuplicate,
  onComplete,
  onEdit,
  onDelete,
  onView,
}) {
  const filtered = trips.filter(
    (t) =>
      (filter === "All" ||
        (filter === "Upcoming"
          ? t.status !== "COMPLETED" && t.endDate >= todayISO()
          : filter === "Completed"
            ? t.status === "COMPLETED"
            : t.startDate <= todayISO() && t.endDate >= todayISO())) &&
      (t.name + t.destination).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageIntro
        eyebrow="YOUR JOURNEYS"
        title="My Trips"
        description="Every journey begins with a little idea."
        action={
          <button className="button button-green" onClick={onCreate}>
            <FiPlus /> Create a trip
          </button>
        }
      />
      <div className="list-toolbar">
        <div className="tab-list">
          {["All", "Upcoming", "Ongoing", "Completed"].map((x) => (
            <button
              key={x}
              className={filter === x ? "selected" : ""}
              onClick={() => setFilter(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <label className="small-search">
          <FiSearch />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a trip"
          />
        </label>
      </div>
      {filtered.length ? (
        <div className="trip-card-grid">
          {filtered.map((t, index) => (
            <TripCard
              key={t.id}
              trip={t}
              index={index}
              onDuplicate={onDuplicate}
              onComplete={onComplete}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            trips.length
              ? "No trips match this view"
              : "Your travel story starts with one trip"
          }
          text={
            trips.length
              ? "Try another filter or search term."
              : "Add a destination, choose your dates and start shaping your next adventure."
          }
          action={
            <button className="button button-green" onClick={onCreate}>
              <FiPlus /> Create your first trip
            </button>
          }
        />
      )}
    </>
  );
}
function TripCard({
  trip,
  index,
  onDuplicate,
  onComplete,
  onEdit,
  onDelete,
  onView,
}) {
  const image = getTravelImage(trip.destination, index);
  return (
    <article className="trip-card">
      <button
        className="trip-card-image"
        style={{
          backgroundImage: `linear-gradient(0deg,rgba(20,45,34,.42),transparent 60%),url(${image})`,
        }}
        onClick={() => onView(trip.id)}
        aria-label={`Open ${trip.name}`}
      >
        <span className="trip-status">
          {trip.status === "COMPLETED" ? "COMPLETED" : trip.status}
        </span>
        <strong>{trip.destination}</strong>
      </button>
      <div className="trip-card-body">
        <div className="trip-card-dates">
          <FiCalendar />
          {dateLabel(trip.startDate, { day: "numeric", month: "short" })} –{" "}
          {dateLabel(trip.endDate, {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
        <h3>{trip.name}</h3>
        <p>
          {trip.travellers} traveller{trip.travellers === 1 ? "" : "s"} ·{" "}
          {trip.tripType}
        </p>
        <div className="trip-card-footer">
          <button onClick={() => onView(trip.id)}>
            Open trip <FiArrowUpRight />
          </button>
          <div className="trip-actions">
            <button title="Duplicate trip" onClick={() => onDuplicate(trip)}>
              <FiCopy />
            </button>
            <button title="Edit trip" onClick={() => onEdit(trip)}>
              <FiEdit2 />
            </button>
            {trip.status !== "COMPLETED" && (
              <button title="Mark complete" onClick={() => onComplete(trip.id)}>
                <FiCheck />
              </button>
            )}
            <button title="Delete trip" onClick={() => onDelete(trip.id)}>
              <FiTrash2 />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function CreateTripPage({ onCreate, editingTrip, onUpdate, onCancel }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() =>
    editingTrip
      ? { ...editingTrip }
      : {
          name: "",
          destination: "",
          startDate: tomorrowISO(),
          endDate: tomorrowISO(),
          travellers: 1,
          tripType: "Leisure",
          startingLocation: "",
          budget: "",
          currency: "INR",
          interests: [],
        },
  );
  const [error, setError] = useState("");
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const toggle = (value) =>
    set(
      "interests",
      form.interests.includes(value)
        ? form.interests.filter((x) => x !== value)
        : [...form.interests, value],
    );
  const next = () => {
    setError("");
    if (step === 1 && !form.destination.trim())
      return setError("Please add a destination.");
    if (
      step === 2 &&
      (!form.startDate ||
        !form.endDate ||
        form.endDate < form.startDate ||
        Number(form.travellers) < 1)
    )
      return setError("Check your dates and traveller count.");
    setStep(step + 1);
  };
  const submit = (e) => {
    e.preventDefault();
    if (!form.destination.trim() || form.endDate < form.startDate)
      return setError("Please review your trip details.");
    const clean = {
      ...form,
      travellers: Number(form.travellers),
      budget: form.budget === "" ? 0 : Number(form.budget),
      interests: form.interests || [],
    };
    editingTrip ? onUpdate(clean) : onCreate(clean);
  };
  return (
    <>
      <PageIntro
        eyebrow={editingTrip ? "EDIT YOUR JOURNEY" : "LET’S PLAN SOMETHING"}
        title={editingTrip ? "Edit your trip" : "Create a new trip"}
        description="A few details now make the rest of planning feel easier."
        action={<span className="step-indicator">STEP {step} OF 3</span>}
      />
      <div className="wizard-layout">
        <form className="wizard-card" onSubmit={submit}>
          <div className="wizard-progress">
            <span style={{ width: `${(step / 3) * 100}%` }} />
          </div>
          {step === 1 && (
            <>
              <span className="eyebrow">01 · THE BASICS</span>
              <h2>Where are you headed?</h2>
              <p>Start with the place that has been on your mind.</p>
              <label>
                Destination
                <input
                  value={form.destination}
                  onChange={(e) => set("destination", e.target.value)}
                  placeholder="e.g. Kyoto, Japan"
                  required
                />
              </label>
              <label>
                Trip name <small>(optional)</small>
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="A slow week in Kyoto"
                />
              </label>
              <label>
                Trip type
                <select
                  value={form.tripType}
                  onChange={(e) => set("tripType", e.target.value)}
                >
                  <option>Leisure</option>
                  <option>Adventure</option>
                  <option>Family</option>
                  <option>Solo</option>
                  <option>Workation</option>
                  <option>Honeymoon</option>
                </select>
              </label>
            </>
          )}
          {step === 2 && (
            <>
              <span className="eyebrow">02 · THE DETAILS</span>
              <h2>When will you go?</h2>
              <p>Choose your dates and the people joining you.</p>
              <div className="form-two">
                <label>
                  Start date
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => set("startDate", e.target.value)}
                    required
                  />
                </label>
                <label>
                  End date
                  <input
                    type="date"
                    min={form.startDate}
                    value={form.endDate}
                    onChange={(e) => set("endDate", e.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="form-two">
                <label>
                  Travellers
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={form.travellers}
                    onChange={(e) => set("travellers", e.target.value)}
                  />
                </label>
                <label>
                  Starting location
                  <input
                    value={form.startingLocation || ""}
                    onChange={(e) => set("startingLocation", e.target.value)}
                    placeholder="e.g. Chennai"
                  />
                </label>
              </div>
              <label>What are you interested in?</label>
              <div className="interest-pills">
                {[
                  "Nature",
                  "Food",
                  "Culture",
                  "Photography",
                  "Shopping",
                  "Adventure",
                  "Relaxation",
                  "History",
                ].map((x) => (
                  <button
                    type="button"
                    className={form.interests.includes(x) ? "chosen" : ""}
                    onClick={() => toggle(x)}
                    key={x}
                  >
                    {form.interests.includes(x) ? "✓ " : ""}
                    {x}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <span className="eyebrow">03 · YOUR BUDGET</span>
              <h2>Set a comfortable budget.</h2>
              <p>This is optional. You can add or change it later.</p>
              <div className="form-two">
                <label>
                  Budget amount
                  <input
                    type="number"
                    min="0"
                    value={form.budget}
                    onChange={(e) => set("budget", e.target.value)}
                    placeholder="e.g. 50000"
                  />
                </label>
                <label>
                  Currency
                  <select
                    value={form.currency}
                    onChange={(e) => set("currency", e.target.value)}
                  >
                    <option value="INR">INR · ₹</option>
                    <option value="USD">USD · $</option>
                    <option value="EUR">EUR · €</option>
                    <option value="GBP">GBP · £</option>
                    <option value="JPY">JPY · ¥</option>
                    <option value="SGD">SGD · S$</option>
                  </select>
                </label>
              </div>
              <div className="review-card">
                <strong>
                  {form.name || form.destination || "Your new trip"}
                </strong>
                <span>{form.destination}</span>
                <small>
                  {dateLabel(form.startDate)} – {dateLabel(form.endDate)} ·{" "}
                  {form.travellers} traveller(s)
                </small>
                <small>
                  {form.budget
                    ? money(form.budget, form.currency)
                    : "No budget set"}
                </small>
              </div>
            </>
          )}
          {error && <p className="form-error">{error}</p>}
          <div className="wizard-actions">
            {step > 1 && (
              <button
                type="button"
                className="button button-outline-green"
                onClick={() => setStep(step - 1)}
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                className="button button-green"
                onClick={next}
              >
                Continue <FiArrowUpRight />
              </button>
            ) : (
              <button className="button button-green">
                {editingTrip ? "Save changes" : "Create trip"} <FiCheck />
              </button>
            )}
          </div>
        </form>
        <aside className="wizard-aside">
          <div
            className="wizard-aside-image"
            style={{ backgroundImage: `url(${island})` }}
          />
          <span className="eyebrow">A SMALL NOTE</span>
          <h3>Good plans leave room for surprise.</h3>
          <p>Keep the essentials together, then let the journey unfold.</p>
          <div className="wizard-aside-step">
            <span>01</span> Choose your place and trip style
          </div>
          <div className="wizard-aside-step">
            <span>02</span> Add dates and people
          </div>
          <div className="wizard-aside-step">
            <span>03</span> Shape your budget and plan
          </div>
        </aside>
      </div>
    </>
  );
}

function ItineraryPage({
  trips,
  currentTrip,
  selectedTrip,
  setSelectedTrip,
  versions,
  draft,
  setDraft,
  onGenerate,
  onSave,
  onApply,
  onDelete,
}) {
  const [selectedVersion, setSelectedVersion] = useState("");
  const version =
    versions.find((v) => v.id === selectedVersion) ||
    versions.find((v) => v.active) ||
    versions[0];
  const visible = draft || version;

  const editVersion = () => {
    if (!version) return;
    setDraft({
      ...version,
      existingVersionId: version.id,
      title:
        version.title ||
        `Itinerary for ${currentTrip?.destination || "your trip"}`,
      days: version.days.map((day) => ({
        ...day,
        activities: day.activities.map((activity) => ({ ...activity })),
      })),
      source: "Edited saved itinerary",
    });
  };

  const updateActivity = (dayNumber, activityIndex, field, value) => {
    setDraft((previous) => ({
      ...previous,
      days: previous.days.map((day) =>
        day.day !== dayNumber
          ? day
          : {
              ...day,
              activities: day.activities.map((activity, index) =>
                index === activityIndex
                  ? { ...activity, [field]: value }
                  : activity,
              ),
            },
      ),
    }));
  };

  return (
    <>
      <PageIntro
        eyebrow="MAKE THE MOST OF YOUR DAYS"
        title="Itinerary Manager"
        description="Build a thoughtful rhythm for your trip, then adjust it as you go."
      />
      <div className="itinerary-toolbar">
        <label className="select-trip">
          Choose a trip
          <select
            value={currentTrip?.id || ""}
            onChange={(e) => {
              setSelectedTrip(e.target.value);
              setDraft(null);
              setSelectedVersion("");
            }}
          >
            <option value="">Select a trip</option>
            {trips.map((t) => (
              <option value={t.id} key={t.id}>
                {t.name} · {t.destination}
              </option>
            ))}
          </select>
        </label>
        {currentTrip && (
          <button className="button button-green" onClick={onGenerate}>
            <FiRefreshCw />{" "}
            {versions.length ? "Generate new version" : "Generate an itinerary"}
          </button>
        )}
      </div>
      {!currentTrip ? (
        <EmptyState
          title="Choose a trip first"
          text="Create a trip before building an itinerary."
          action={
            <span className="muted-small">Use My Trips → Create a trip</span>
          }
        />
      ) : (
        <div className="itinerary-layout">
          <section className="itinerary-main panel">
            <div className="panel-heading">
              <div className="itinerary-title-wrap">
                <span className="eyebrow">
                  {draft
                    ? "EDITABLE DRAFT · NOT SAVED"
                    : "YOUR DAY-BY-DAY PLAN"}
                </span>
                {draft ? (
                  <input
                    className="itinerary-title-input"
                    aria-label="Itinerary title"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((previous) => ({
                        ...previous,
                        title: e.target.value,
                      }))
                    }
                  />
                ) : (
                  <h2>{visible?.title || currentTrip.destination}</h2>
                )}
              </div>
              {draft ? (
                <span className="draft-label">DRAFT</span>
              ) : (
                version && (
                  <button
                    className="button button-outline-green itinerary-edit-button"
                    onClick={editVersion}
                  >
                    <FiEdit2 /> Edit itinerary
                  </button>
                )
              )}
            </div>
            {draft && (
              <div className="draft-callout">
                You can edit activity names and notes below. Saving updates the
                selected itinerary; use Generate new version to keep a separate version. Suggestions are
                not verified for current hours, prices or availability.
              </div>
            )}
            {visible ? (
              <div className="day-list">
                {visible.days.map((day) => (
                  <article className="day-card" key={day.day}>
                    <div className="day-heading">
                      <span>DAY {String(day.day).padStart(2, "0")}</span>
                      <strong>
                        {dateLabel(day.date, {
                          weekday: "short",
                          day: "numeric",
                          month: "long",
                        })}
                      </strong>
                    </div>
                    {day.activities.map((a, i) => (
                      <div className="activity-row" key={i}>
                        <span className="activity-time">{a.time}</span>
                        <div className={draft ? "activity-edit-fields" : ""}>
                          {draft ? (
                            <>
                              <input
                                className="itinerary-edit-input"
                                aria-label={`Day ${day.day} ${a.time} activity`}
                                value={a.title}
                                onChange={(e) =>
                                  updateActivity(
                                    day.day,
                                    i,
                                    "title",
                                    e.target.value,
                                  )
                                }
                              />
                              <textarea
                                className="itinerary-edit-textarea"
                                aria-label={`Day ${day.day} ${a.time} notes`}
                                rows="2"
                                value={a.detail}
                                onChange={(e) =>
                                  updateActivity(
                                    day.day,
                                    i,
                                    "detail",
                                    e.target.value,
                                  )
                                }
                              />
                            </>
                          ) : (
                            <>
                              <strong>{a.title}</strong>
                              <p>{a.detail}</p>
                            </>
                          )}
                          <small>
                            Suggested idea · verify locally before you go
                          </small>
                        </div>
                      </div>
                    ))}
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Your itinerary is waiting"
                text="Generate a starter plan for this trip. You can review it before saving."
                action={
                  <button className="button button-green" onClick={onGenerate}>
                    Generate itinerary <FiArrowUpRight />
                  </button>
                }
              />
            )}
            {draft && (
              <div className="wizard-actions">
                <button
                  className="button button-outline-green"
                  onClick={() => setDraft(null)}
                >
                  Discard draft
                </button>
                <button
                  className="button button-green"
                  onClick={onSave}
                >
                  {draft.existingVersionId
                    ? "Save changes"
                    : "Save as a new version"}{" "}
                  <FiCheck />
                </button>
              </div>
            )}
          </section>
          <aside className="itinerary-aside panel">
            <span className="eyebrow">TRIP SUMMARY</span>
            <h3>{currentTrip.destination}</h3>
            <div className="summary-line">
              <FiCalendar />
              {dateLabel(currentTrip.startDate)} –{" "}
              {dateLabel(currentTrip.endDate)}
            </div>
            <div className="summary-line">
              <FiUser />
              {currentTrip.travellers} traveller(s)
            </div>
            <div className="summary-line">
              <FiMapPin />
              {currentTrip.startingLocation || "Starting location not set"}
            </div>
            <div className="aside-divider" />
            <span className="eyebrow">SAVED VERSIONS</span>
            {versions.length ? (
              versions.map((v) => (
                <div
                  className={`version-row ${v.active ? "version-active" : ""}`}
                  key={v.id}
                >
                  <button
                    onClick={() => {
                      setSelectedVersion(v.id);
                      setDraft(null);
                    }}
                  >
                    <strong>Version {v.version}</strong>
                    <small>
                      {v.active
                        ? "Active version"
                        : new Date(v.savedAt).toLocaleDateString()}
                    </small>
                  </button>
                  <div>
                    {!v.active && (
                      <button onClick={() => onApply(v.id)} title="Make active">
                        <FiCheck />
                      </button>
                    )}
                    {!v.active && (
                      <button
                        onClick={() => onDelete(v.id)}
                        title="Delete version"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="muted-small">No saved versions yet.</p>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

function BudgetPage({
  trips,
  currentTrip,
  selectedTrip,
  setSelectedTrip,
  expenses,
  totals,
  onAdd,
  onEdit,
  onDelete,
  onBudget,
}) {
  const [budgetEdit, setBudgetEdit] = useState(false);
  const [budgetValue, setBudgetValue] = useState(currentTrip?.budget || "");
  const categories = [
    "Stay",
    "Food",
    "Transport",
    "Activities",
    "Shopping",
    "Other",
  ];
  const colors = [
    "#315e49",
    "#8ba98e",
    "#d2a46e",
    "#7d9ca0",
    "#c28b83",
    "#b5bca9",
  ];
  const breakdown = categories
    .map((c, i) => ({
      name: c,
      amount: expenses
        .filter((e) => e.category === c)
        .reduce((s, e) => s + Number(e.amount), 0),
      color: colors[i],
    }))
    .filter((x) => x.amount > 0);
  return (
    <>
      <PageIntro
        eyebrow="SPEND WITH A LITTLE MORE CLARITY"
        title="Budget & Expenses"
        description="Keep an eye on the numbers without losing sight of the journey."
      />
      {!trips.length ? (
        <EmptyState
          title="Add a trip to plan its budget"
          text="Every expense belongs to a trip, so start by creating one."
        />
      ) : (
        <>
          <div className="itinerary-toolbar">
            <label className="select-trip">
              Choose a trip
              <select
                value={currentTrip?.id || ""}
                onChange={(e) => setSelectedTrip(e.target.value)}
              >
                {trips.map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.name} · {t.destination}
                  </option>
                ))}
              </select>
            </label>
            <button className="button button-green" onClick={onAdd}>
              <FiPlus /> Add expense
            </button>
          </div>
          <div className="budget-stat-grid">
            <div className="budget-stat">
              <span>Trip budget</span>
              <strong>
                {currentTrip?.budget
                  ? money(currentTrip.budget, currentTrip.currency)
                  : "Not set"}
              </strong>
              <button onClick={() => setBudgetEdit(!budgetEdit)}>
                <FiEdit2 /> {budgetEdit ? "Cancel" : "Set budget"}
              </button>
              {budgetEdit && (
                <div className="inline-budget">
                  <input
                    type="number"
                    min="0"
                    value={budgetValue}
                    onChange={(e) => setBudgetValue(e.target.value)}
                    placeholder="Budget amount"
                  />
                  <button
                    onClick={() => {
                      onBudget(budgetValue);
                      setBudgetEdit(false);
                    }}
                  >
                    Save
                  </button>
                </div>
              )}
            </div>
            <div className="budget-stat">
              <span>Recorded spending</span>
              <strong>{money(totals.spent, currentTrip?.currency)}</strong>
              <small>Based on expenses you added</small>
            </div>
            <div className="budget-stat">
              <span>Remaining</span>
              <strong>
                {currentTrip?.budget
                  ? money(totals.remaining, currentTrip.currency)
                  : "—"}
              </strong>
              <small>
                {currentTrip?.budget
                  ? "Budget minus recorded spending"
                  : "Set a budget to see remaining funds"}
              </small>
            </div>
          </div>
          <div className="budget-main-grid">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">WHERE IT GOES</span>
                  <h2>Spending by category</h2>
                </div>
              </div>
              {breakdown.length ? (
                <>
                  <div className="donut-wrap">
                    <div
                      className="donut"
                      style={{
                        background: `conic-gradient(${breakdown
                          .map((b, i) => {
                            const total = breakdown.reduce(
                              (s, x) => s + x.amount,
                              0,
                            );
                            const before = breakdown
                              .slice(0, i)
                              .reduce((s, x) => s + x.amount, 0);
                            const start = (before / total) * 100;
                            const end = ((before + b.amount) / total) * 100;
                            return `${b.color} ${start}% ${end}%`;
                          })
                          .join(",")})`,
                      }}
                    >
                      <div>
                        <strong>
                          {money(totals.spent, currentTrip?.currency)}
                        </strong>
                        <small>Total recorded</small>
                      </div>
                    </div>
                    <div className="legend-list">
                      {breakdown.map((b) => (
                        <div key={b.name}>
                          <i style={{ background: b.color }} />
                          <span>{b.name}</span>
                          <strong>
                            {money(b.amount, currentTrip?.currency)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <EmptyState
                  title="No expenses recorded yet"
                  text="Add your first expense to see a category breakdown."
                />
              )}
            </section>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">RECENT ACTIVITY</span>
                  <h2>Expenses</h2>
                </div>
                <button className="quiet-link" onClick={onAdd}>
                  Add new <FiPlus />
                </button>
              </div>
              {expenses.length ? (
                <div className="expense-list">
                  {expenses
                    .slice()
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((e) => (
                      <div className="expense-row" key={e.id}>
                        <span className="expense-dot">
                          {e.category === "Food"
                            ? "◒"
                            : e.category === "Transport"
                              ? "↗"
                              : e.category === "Stay"
                                ? "⌂"
                                : "✳"}
                        </span>
                        <div>
                          <strong>{e.description}</strong>
                          <small>
                            {e.category} ·{" "}
                            {dateLabel(e.date, {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </small>
                        </div>
                        <strong>{money(e.amount, e.currency)}</strong>
                        <button
                          onClick={() => onEdit(e)}
                          aria-label="Edit expense"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => onDelete(e.id)}
                          aria-label="Delete expense"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="muted-small">
                  Nothing recorded yet. Expenses you add will appear here.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}

function SavedPlacesPage({ places, search, setSearch, onAdd, onDelete }) {
  const [filter, setFilter] = useState("All");
  const all = places.filter(
    (p) =>
      (filter === "All" || p.category === filter) &&
      (p.name + p.country).toLowerCase().includes(search.toLowerCase()),
  );
  const filters = ["All", "Destination", "Stay", "Restaurant", "Activity"];
  return (
    <>
      <PageIntro
        eyebrow="KEEP A FEW IDEAS CLOSE"
        title="Saved Places"
        description="A personal collection of places you might want to visit."
        action={
          <button className="button button-green" onClick={onAdd}>
            <FiPlus /> Save a place
          </button>
        }
      />
      <div className="list-toolbar">
        <div className="tab-list">
          {filters.map((x) => (
            <button
              className={filter === x ? "selected" : ""}
              onClick={() => setFilter(x)}
              key={x}
            >
              {x}
            </button>
          ))}
        </div>
        <label className="small-search">
          <FiSearch />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved places"
          />
        </label>
      </div>
      {all.length ? (
        <div className="saved-place-list">
          {all.map((p, index) => (
            <article className="saved-place-row" key={p.id}>
              <div
                className="saved-thumb"
                style={{
                  backgroundImage: `url(${getTravelImage(p.name + " " + (p.country || ""), index, p.image)})`,
                }}
              />
              <div>
                <span className="eyebrow">{p.category}</span>
                <h3>{p.name}</h3>
                <p>
                  {p.country || "Country not set"} {p.note ? "· " + p.note : ""}
                </p>
              </div>
              <button onClick={() => onDelete(p.id)} title="Remove saved place">
                <FiTrash2 />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Your saved list is a blank canvas"
          text="Save a destination, stay, restaurant or activity to keep it close."
          action={
            <button className="button button-green" onClick={onAdd}>
              Save your first place <FiPlus />
            </button>
          }
        />
      )}
    </>
  );
}

function WrappedPage({ trips }) {
  const thisYear = new Date().getFullYear();
  const years = Array.from(
    new Set([
      thisYear,
      ...trips
        .filter((t) => t.status === "COMPLETED")
        .map((t) => new Date(t.startDate + "T00:00:00").getFullYear()),
    ]),
  ).sort((a, b) => b - a);
  const [year, setYear] = useState(thisYear);
  const completed = trips.filter(
    (t) =>
      t.status === "COMPLETED" &&
      new Date(t.startDate + "T00:00:00").getFullYear() === year,
  );
  const days = completed.reduce(
    (n, t) =>
      n +
      Math.max(
        1,
        Math.round((new Date(t.endDate) - new Date(t.startDate)) / 86400000) +
          1,
      ),
    0,
  );
  const destinations = [...new Set(completed.map((t) => t.destination))];
  return (
    <div className="wrapped-page">
      <PageIntro
        eyebrow="A YEAR IN PLACES"
        title="Your Travel Wrapped"
        description="A little look back at the journeys you marked complete."
      />
      <div className="wrapped-toolbar">
        <label>
          Choose a year
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <span>
          {year === thisYear ? "Year-to-date preview" : "Annual recap"}
        </span>
      </div>
      {completed.length ? (
        <div className="wrapped-poster">
          <div
            className="wrapped-photo"
            style={{ backgroundImage: `url(${mountain})` }}
          >
            <div className="wrapped-top">
              <span>VCATION · {year}</span>
              <span>A YEAR IN PLACES</span>
            </div>
            <div className="wrapped-copy">
              <span className="eyebrow eyebrow-light">
                YOU MADE TIME TO WANDER
              </span>
              <h2>
                A year of
                <br />
                <em>getting out there.</em>
              </h2>
            </div>
          </div>
          <div className="wrapped-body">
            <div className="wrapped-stats">
              <div>
                <strong>{String(completed.length).padStart(2, "0")}</strong>
                <span>Trips completed</span>
              </div>
              <div>
                <strong>{String(destinations.length).padStart(2, "0")}</strong>
                <span>Places visited</span>
              </div>
              <div>
                <strong>{String(days).padStart(2, "0")}</strong>
                <span>Travel days</span>
              </div>
            </div>
            <div className="wrapped-destinations">
              {destinations.slice(0, 3).map((d, i) => (
                <div key={d}>
                  <span>0{i + 1}</span>
                  <strong>{d}</strong>
                </div>
              ))}
            </div>
            <small>
              Based only on trips you marked completed. Private browser preview.
            </small>
            <button
              className="button button-green"
              onClick={() => window.print()}
            >
              <FiDownload /> Print / save recap
            </button>
          </div>
        </div>
      ) : (
        <EmptyState
          title={
            year === thisYear
              ? "Your story is still unfolding"
              : "No completed trips for this year"
          }
          text="When you mark a trip as completed, your real travel stats will appear here. No filler numbers, just your journeys."
          icon="✧"
        />
      )}
    </div>
  );
}

function ProfilePage({
  user,
  isApiUser,
  profileName,
  setProfileName,
  preferences,
  setPreferences,
  onSave,
  onChangePassword,
  onDelete,
}) {
  const toggleInterest = (x) =>
    setPreferences((p) => ({
      ...p,
      interests: (Array.isArray(p.interests) ? p.interests : []).includes(x)
        ? p.interests.filter((i) => i !== x)
        : [...(Array.isArray(p.interests) ? p.interests : []), x],
    }));
  return (
    <>
      <PageIntro
        eyebrow="YOUR SPACE, YOUR WAY"
        title="Profile Settings"
        description="Keep your details and travel preferences up to date."
      />
      <div className="profile-layout">
        <section className="panel profile-card">
          <span className="eyebrow">PERSONAL INFORMATION</span>
          <div className="profile-avatar">
            {(profileName || "D").slice(0, 1).toUpperCase()}
          </div>
          <label>
            Display name
            <input
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
            />
          </label>
          <label>
            Email address
            <input value={user.email} disabled />
          </label>
          <p className="muted-small">
            {isApiUser
              ? "Email address is linked to your account."
              : "Email is fixed in this browser preview."}
          </p>
          <button className="button button-green" onClick={onSave}>
            Save profile <FiCheck />
          </button>
        </section>
        <section className="panel">
          <span className="eyebrow">TRAVEL PREFERENCES</span>
          <h2>What kind of traveller are you?</h2>
          <label>
            Travel style
            <select
              value={preferences.style}
              onChange={(e) =>
                setPreferences((p) => ({ ...p, style: e.target.value }))
              }
            >
              <option>Balanced</option>
              <option>Budget-conscious</option>
              <option>Comfort-first</option>
              <option>Adventure-led</option>
              <option>Slow travel</option>
            </select>
          </label>
          <label>
            Preferred pace
            <select
              value={preferences.pace}
              onChange={(e) =>
                setPreferences((p) => ({ ...p, pace: e.target.value }))
              }
            >
              <option>Balanced</option>
              <option>Relaxed</option>
              <option>Full days</option>
            </select>
          </label>
          <label>Interests</label>
          <div className="interest-pills">
            {[
              "Nature",
              "Food",
              "Culture",
              "Photography",
              "Shopping",
              "Adventure",
              "Relaxation",
              "History",
            ].map((x) => (
              <button
                className={preferences.interests.includes(x) ? "chosen" : ""}
                key={x}
                onClick={() => toggleInterest(x)}
              >
                {preferences.interests.includes(x) ? "✓ " : ""}
                {x}
              </button>
            ))}
          </div>
          <button className="button button-green" onClick={onSave}>
            Save preferences <FiCheck />
          </button>
        </section>
      </div>
      <section className="panel profile-security">
        <span className="eyebrow">ACCOUNT SECURITY</span>
        <h2>Change password</h2>
        {isApiUser ? (
          <PasswordChangeForm onChange={onChangePassword} />
        ) : (
          <p className="muted-small">
            Password changes are available when a real Vcation account is
            connected. Browser demo mode does not use a real password.
          </p>
        )}
      </section>
      <section className="danger-zone">
        <div>
          <strong>
            {isApiUser ? "Delete your account" : "Delete browser demo data"}
          </strong>
          <p>
            {isApiUser
              ? "Permanently remove your account and its trips, itineraries, expenses and saved places."
              : "Remove trips, saved places, expenses and this demo session from this browser."}
          </p>
        </div>
        <button onClick={onDelete}>
          <FiTrash2 /> {isApiUser ? "Delete account" : "Delete demo data"}
        </button>
      </section>
    </>
  );
}

function PasswordChangeForm({ onChange }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (newPassword.length < 8)
      return setError("Use at least 8 characters for the new password.");
    if (newPassword !== confirmPassword)
      return setError("The new passwords do not match.");
    setBusy(true);
    const changed = await onChange({ currentPassword, newPassword });
    setBusy(false);
    if (changed) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else setError("Check your current password and try again.");
  };
  return (
    <form className="password-change-form" onSubmit={submit}>
      <label>
        Current password
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      <div className="form-two">
        <label>
          New password
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button className="button button-green" disabled={busy}>
        {busy ? "Updating…" : "Update password"} <FiCheck />
      </button>
    </form>
  );
}

function ExpenseModal({
  currency,
  existingExpense,
  onClose,
  onSave,
  onUpdate,
}) {
  const [form, setForm] = useState(() =>
    existingExpense
      ? {
          category: existingExpense.category,
          description: existingExpense.description,
          amount: String(existingExpense.amount),
          date: existingExpense.date,
        }
      : { category: "Food", description: "", amount: "", date: todayISO() },
  );
  const submit = (event) => {
    event.preventDefault();
    if (Number(form.amount) <= 0) return;
    const value = { ...form, amount: Number(form.amount) };
    existingExpense
      ? onUpdate({ ...existingExpense, ...value })
      : onSave(value);
  };
  return (
    <ModalShell
      title={existingExpense ? "Edit an expense" : "Add an expense"}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <label>
          Category
          <select
            value={form.category}
            onChange={(e) =>
              setForm((p) => ({ ...p, category: e.target.value }))
            }
          >
            {[
              "Stay",
              "Food",
              "Transport",
              "Activities",
              "Shopping",
              "Other",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Description
          <input
            required
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="e.g. Dinner at a local café"
          />
        </label>
        <div className="form-two">
          <label>
            Amount ({currency})
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={form.amount}
              onChange={(e) =>
                setForm((p) => ({ ...p, amount: e.target.value }))
              }
            />
          </label>
          <label>
            Date
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
            />
          </label>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="button button-outline-green"
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="button button-green">
            {existingExpense ? "Save changes" : "Save expense"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
function PlaceModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    country: "",
    category: "Destination",
    note: "",
    image: "",
  });
  return (
    <ModalShell title="Save a place" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
      >
        <label>
          Name
          <input
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Place or experience"
          />
        </label>
        <div className="form-two">
          <label>
            Country / area
            <input
              value={form.country}
              onChange={(e) =>
                setForm((p) => ({ ...p, country: e.target.value }))
              }
              placeholder="Country"
            />
          </label>
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: e.target.value }))
              }
            >
              {["Destination", "Stay", "Restaurant", "Activity"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Note
          <input
            value={form.note}
            onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
            placeholder="Why did you save it?"
          />
        </label>
        <div className="modal-actions">
          <button
            type="button"
            className="button button-outline-green"
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="button button-green">Save place</button>
        </div>
      </form>
    </ModalShell>
  );
}
function ModalShell({ title, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="panel-heading">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function WorkspaceRouter() {
  const navigate = useNavigate();
  const [session, setSession] = useState(readSession);
  const enter = (user) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    setSession(user);
    navigate("/app/dashboard");
  };
  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    navigate("/login");
  };
  if (!session) return <AuthPage onEnter={enter} />;
  return <Workspace user={session} onLogout={logout} />;
}
