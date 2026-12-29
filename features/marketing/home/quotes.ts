/** Words from a broker who uses the product. */
export type BrokerQuote = {
    /** What they said, in their own words. No quote marks; the card adds them. */
    quote: string;
    name: string;
    /** For example "Independent broker". */
    role: string;
    /** City or area, if they are happy to show it. */
    place?: string;
    /** Path under `public/`, for example "/landing/quotes/name.webp". Initials show without it. */
    photo?: string;
};

/**
 * Quotes shown on the landing page. Real brokers only, with their permission:
 * never write, edit or guess one (`AGENTS.md`, "No fabricated claims").
 * While this list is empty the section is not shown at all. One to three fit.
 */
export const BROKER_QUOTES: BrokerQuote[] = [];
