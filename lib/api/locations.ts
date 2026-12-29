import { apiFetch } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";
import type { Currency } from "@/lib/format/currency";

export type CountryItem = {
    id: string;
    name: string;
    iso2: string;
    iso3: string | null;
    phoneCode: string | null;
    emoji: string | null;
    /** Countries the product operates in — sorted first by the API. */
    isSupported: boolean;
    /** True when states + cities are fully stored server-side. */
    isReady: boolean;
    /** What listings in this country are priced in. */
    currency?: Currency | null;
};

export type StateItem = {
    id: string;
    name: string;
    code: string | null;
    citiesReady: boolean;
};

export type CityItem = {
    id: string;
    name: string;
};

export type LocalityItem = {
    id: string;
    name: string;
    /** Google's secondary line, e.g. "Mumbai, Maharashtra, India". */
    description: string | null;
};

type CountriesResponse = { items: CountryItem[] };
type StatesResponse = { country: CountryItem; importStatus: string; items: StateItem[] };
type CitiesResponse = { state: StateItem; items: CityItem[] };
type LocalitiesResponse = {
    city: { id: string; name: string };
    source: "db" | "google";
    items: LocalityItem[];
};

/**
 * Design-mode fixtures: the launch country, plus the United States, where the
 * demo account in `lib/testing/demo/` works. The real list comes from the API,
 * which imports a country's states and cities on first use.
 */
const MOCK_COUNTRIES: CountryItem[] = [
    {
        id: "country-in",
        name: "India",
        iso2: "IN",
        iso3: "IND",
        phoneCode: "91",
        emoji: "🇮🇳",
        isSupported: true,
        isReady: true,
        currency: { code: "INR", symbol: "₹", name: "Indian Rupee", decimalDigits: 2 },
    },
    {
        id: "country-us",
        name: "United States",
        iso2: "US",
        iso3: "USA",
        phoneCode: "1",
        emoji: "🇺🇸",
        isSupported: true,
        isReady: true,
        currency: { code: "USD", symbol: "$", name: "US Dollar", decimalDigits: 2 },
    },
];

const MOCK_STATES: StateItem[] = [
    { id: "state-gj", name: "Gujarat", code: "GJ", citiesReady: true },
    { id: "state-mh", name: "Maharashtra", code: "MH", citiesReady: true },
    { id: "state-rj", name: "Rajasthan", code: "RJ", citiesReady: true },
    { id: "state-mp", name: "Madhya Pradesh", code: "MP", citiesReady: true },
    { id: "state-dl", name: "Delhi", code: "DL", citiesReady: true },
];

const MOCK_US_STATES: StateItem[] = [
    { id: "state-fl", name: "Florida", code: "FL", citiesReady: true },
    { id: "state-ny", name: "New York", code: "NY", citiesReady: true },
    { id: "state-tx", name: "Texas", code: "TX", citiesReady: true },
    { id: "state-ca", name: "California", code: "CA", citiesReady: true },
];

const MOCK_CITIES: Record<string, CityItem[]> = {
    "state-gj": [
        { id: "city-surat", name: "Surat" },
        { id: "city-ahmedabad", name: "Ahmedabad" },
        { id: "city-vadodara", name: "Vadodara" },
        { id: "city-rajkot", name: "Rajkot" },
    ],
    "state-mh": [
        { id: "city-mumbai", name: "Mumbai" },
        { id: "city-pune", name: "Pune" },
        { id: "city-nagpur", name: "Nagpur" },
    ],
    "state-rj": [
        { id: "city-jaipur", name: "Jaipur" },
        { id: "city-udaipur", name: "Udaipur" },
    ],
    "state-mp": [
        { id: "city-indore", name: "Indore" },
        { id: "city-bhopal", name: "Bhopal" },
    ],
    "state-dl": [{ id: "city-new-delhi", name: "New Delhi" }],
    "state-fl": [
        { id: "city-miami", name: "Miami" },
        { id: "city-miami-beach", name: "Miami Beach" },
        { id: "city-doral", name: "Doral" },
        { id: "city-homestead", name: "Homestead" },
        { id: "city-key-largo", name: "Key Largo" },
    ],
    "state-ny": [{ id: "city-new-york", name: "New York" }],
    "state-tx": [
        { id: "city-austin", name: "Austin" },
        { id: "city-houston", name: "Houston" },
    ],
    "state-ca": [
        { id: "city-los-angeles", name: "Los Angeles" },
        { id: "city-san-diego", name: "San Diego" },
    ],
};

const MOCK_LOCALITIES: Record<string, string[]> = {
    "city-surat": [
        "Adajan",
        "Althan",
        "Athwa",
        "Bhatar",
        "Citylight",
        "Katargam",
        "Pal",
        "Piplod",
        "Varachha",
        "Vesu",
    ],
    "city-ahmedabad": [
        "Bodakdev",
        "Bopal",
        "Maninagar",
        "Navrangpura",
        "Prahlad Nagar",
        "Satellite",
    ],
    "city-mumbai": ["Andheri West", "Bandra West", "Borivali", "Malad", "Powai", "Thane West"],
    "city-pune": ["Baner", "Hinjewadi", "Kothrud", "Viman Nagar", "Wakad"],
    "city-miami": [
        "Brickell",
        "Coconut Grove",
        "Downtown",
        "Edgewater",
        "Kendall",
        "Midtown",
        "Upper East Side",
        "Wynwood",
    ],
    "city-miami-beach": ["Mid-Beach", "North Beach", "South Beach"],
    "city-doral": ["Doral Isles", "Downtown Doral"],
    "city-homestead": ["Redland"],
    "city-key-largo": ["Port Largo"],
};

function matchesSearch(name: string, search: string | undefined): boolean {
    const needle = search?.trim().toLowerCase();
    return !needle || name.toLowerCase().includes(needle);
}

export const locationsApi = {
    async countries(options: { supportedOnly?: boolean } = {}): Promise<CountryItem[]> {
        if (isMockMode()) return MOCK_COUNTRIES;

        const search = new URLSearchParams();
        if (options.supportedOnly) search.set("supportedOnly", "true");
        const query = search.toString();

        // Public endpoint: the signup form needs it before there is a session.
        const response = await apiFetch<CountriesResponse>(
            `/locations/countries${query ? `?${query}` : ""}`,
            { skipAuth: true },
        );
        return response.items ?? [];
    },

    /**
     * All states of a country. The first call for a country the backend has not
     * seen imports it from the provider, so this can take a moment once.
     */
    async states(countryIso2: string): Promise<StateItem[]> {
        if (isMockMode()) return countryIso2.toUpperCase() === "US" ? MOCK_US_STATES : MOCK_STATES;

        const response = await apiFetch<StatesResponse>(
            `/locations/countries/${encodeURIComponent(countryIso2)}/states`,
        );
        return response.items ?? [];
    },

    /** All cities of a state. */
    async cities(stateId: string): Promise<CityItem[]> {
        if (isMockMode()) return MOCK_CITIES[stateId] ?? [];

        const response = await apiFetch<CitiesResponse>(
            `/locations/states/${encodeURIComponent(stateId)}/cities`,
        );
        return response.items ?? [];
    },

    /**
     * Locality autocomplete for a city. The backend answers from its own table
     * and only asks Google Maps when nothing stored matches the search.
     */
    async localities(
        cityId: string,
        options: { search?: string; limit?: number } = {},
    ): Promise<LocalityItem[]> {
        if (isMockMode()) {
            return (MOCK_LOCALITIES[cityId] ?? [])
                .filter((name) => matchesSearch(name, options.search))
                .slice(0, options.limit ?? 20)
                .map((name) => ({ id: `${cityId}-${name}`, name, description: null }));
        }

        const search = new URLSearchParams();
        if (options.search?.trim()) search.set("search", options.search.trim());
        if (options.limit) search.set("limit", String(options.limit));
        const query = search.toString();

        const response = await apiFetch<LocalitiesResponse>(
            `/locations/cities/${encodeURIComponent(cityId)}/localities${query ? `?${query}` : ""}`,
        );
        return response.items ?? [];
    },
};
