import type { PhotoName } from "./tour-parts";

export type TourStep = {
    name: string;
    /** Bold lead of the page heading inside the drawn app. */
    pageTitle: string;
    /** Grey second sentence: full on desktop, short on the phone card. */
    pageSub: string;
    pageSubShort: string;
    title: string;
    desc: string;
    /** The two numbered badges drawn on the screen, explained. */
    points: [string, string];
};

export const TOUR_STEPS: TourStep[] = [
    {
        name: "Listings",
        pageTitle: "Add property.",
        pageSub: "One form, one clean listing.",
        pageSubShort: "One clean listing.",
        title: "Add a listing once.",
        desc: "Photos, price and details stay together. Share the listing, never retype it.",
        points: ["One form: price, details and photos.", "It becomes a card you can share."],
    },
    {
        name: "Clients",
        pageTitle: "Clients.",
        pageSub: "Everyone you work with, in one list.",
        pageSubShort: "One list.",
        title: "Keep every client in one place.",
        desc: "Areas, budget and contact sit on one card, so you never search your chats.",
        points: [
            "Budget, areas, then Call or WhatsApp in one tap.",
            "Attach a property and a deal starts.",
        ],
    },
    {
        name: "Visits",
        pageTitle: "Visits.",
        pageSub: "Book it, then see your day in order.",
        pageSubShort: "Your day, in order.",
        title: "Book a site visit in seconds.",
        desc: "Pick the property, the client and a time. The visit lands in your day.",
        points: [
            "Choose the property, client and time.",
            "The booked visit shows the day, time and client.",
        ],
    },
    {
        name: "Pipeline",
        pageTitle: "Pipeline.",
        pageSub: "Every deal, stage by stage.",
        pageSubShort: "Stage by stage.",
        title: "Follow each deal to a close.",
        desc: "Each client sits in one stage. Move the deal on as it moves.",
        points: ["Every deal sits in one stage.", "It ends in Closed."],
    },
    {
        name: "Dashboard",
        pageTitle: "Dashboard.",
        pageSub: "Today\u2019s visits, tasks and deals.",
        pageSubShort: "Today at a glance.",
        title: "See every deal at a glance.",
        desc: "Open the app and know what needs you today.",
        points: [
            "Visits, overdue tasks and active deals.",
            "Today\u2019s visits and where each deal stands.",
        ],
    },
    {
        name: "Tasks",
        pageTitle: "Tasks.",
        pageSub: "Plan the week, one line at a time.",
        pageSubShort: "One line at a time.",
        title: "Plan your days.",
        desc: "Follow-ups by day or by week. Nothing slips because you forgot.",
        points: ["Type it the way you say it.", "It lands on the right day and time."],
    },
    {
        name: "Earnings",
        pageTitle: "Earnings.",
        pageSub: "See what your deals are worth.",
        pageSubShort: "What deals are worth.",
        title: "See what you earn.",
        desc: "Estimated commission by month and by area, from the commission set on each listing.",
        points: ["What you have earned this period.", "Which areas bring it in."],
    },
];

export type PipelineDeal = {
    photo: PhotoName;
    name: string;
    client: string;
    /** Sample price in rupees; shown in the visitor's currency. */
    amountInr: number;
    hot?: boolean;
    done?: boolean;
};

/* `dot` is the stage colour. It uses the app's own stage tokens so the drawn board
   matches the real Pipeline; Closed has no stage hue, so it takes the ink. */
export const PIPELINE: { name: string; dot: string; deals: PipelineDeal[] }[] = [
    {
        name: "New",
        dot: "var(--color-stage-1)",
        deals: [
            { photo: "house", name: "House in Lakeside", client: "Neha P.", amountInr: 9_500_000 },
            {
                photo: "row-house",
                name: "Row house in Old Town",
                client: "Amit K.",
                amountInr: 6_000_000,
            },
        ],
    },
    {
        name: "Site visit",
        dot: "var(--color-stage-3)",
        deals: [{ photo: "bungalow", name: "Bungalow", client: "Sana M.", amountInr: 32_000_000 }],
    },
    {
        name: "Negotiation",
        dot: "var(--color-stage-4)",
        deals: [
            {
                photo: "villa",
                name: "Villa with a pool",
                client: "Rahul S.",
                amountInr: 48_000_000,
                hot: true,
            },
        ],
    },
    {
        name: "Closed",
        dot: "var(--tr-ink)",
        deals: [
            {
                photo: "cottage",
                name: "Cottage in Hillside",
                client: "Kiran D.",
                amountInr: 8_500_000,
                done: true,
            },
        ],
    },
];

export const VISIT_TIMES = ["11:30 AM", "2:00 PM", "5:30 PM"];
export const CLIENT_AREAS = ["Lakeside", "Hillside", "Old Town"];
export const EARN_MONTHS: { m: string; h: number; tone: "dim" | "mid" | "hi" | "now" }[] = [
    { m: "Jul", h: 8, tone: "dim" },
    { m: "Aug", h: 8, tone: "dim" },
    { m: "Sep", h: 16, tone: "dim" },
    { m: "Oct", h: 30, tone: "mid" },
    { m: "Nov", h: 58, tone: "hi" },
    { m: "Dec", h: 92, tone: "now" },
];
export const EARN_AREAS = [
    // Sample earnings in rupees; shown in the visitor's currency.
    { area: "Lakeside", amountInr: 150_000, pct: 100 },
    { area: "Old Town", amountInr: 126_000, pct: 84 },
    { area: "Hillside", amountInr: 46_000, pct: 31 },
];
