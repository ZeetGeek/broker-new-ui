import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";
import { FOUNDING_PLACES, PLAN_PRICES, TRIAL_DAYS, YEARLY_FREE_MONTHS } from "@/config/pricing";

/**
 * The landing page's common questions. The FAQ section shows them and the page's
 * structured data repeats them word for word, so the two always match.
 */
export const LANDING_FAQS: { q: string; a: string }[] = [
    {
        q: `What is ${APP_NAME}?`,
        a: `${APP_NAME} is a real estate CRM for agents and brokers. It keeps your listings, clients, owners, viewings, deals and tasks in one place, on your phone or your computer.`,
    },
    {
        q: `How much does ${APP_NAME} cost?`,
        a: `Every new account gets the whole product free for ${TRIAL_DAYS} days, with no card. After that it is ₹${PLAN_PRICES.INR.standard} a month in India and US$${PLAN_PRICES.USD.standard} a month everywhere else. The first ${FOUNDING_PLACES} brokers who subscribe pay ₹${PLAN_PRICES.INR.founding} or US$${PLAN_PRICES.USD.founding} a month instead, for as long as they stay subscribed. Paying for a year gets ${YEARLY_FREE_MONTHS} months free.`,
    },
    {
        q: `What happens after the ${TRIAL_DAYS} free days?`,
        a: "Everything you added stays. Subscribe to keep adding and editing; until you do, you can still open and read what you saved.",
    },
    {
        q: "Does it work on my phone?",
        a: "Yes. It is built for phones first, including lower-cost Android phones. It opens in your phone's browser, so there is nothing to install. Add it to your home screen and it opens like an app. You can also sign in on a computer when you want a bigger screen.",
    },
    {
        q: "Do my clients need an account?",
        a: "No. Clients are records you keep for yourself. They never sign up or log in. When you share a listing, they open the link without an account.",
    },
    {
        q: "What does a client see when I share a listing?",
        a: "They see the photos, details and asking price. The exact address, the owner's lowest price and your commission stay hidden. To ask a question or book a viewing, they reply to you.",
    },
    {
        q: "Can I use it in my country?",
        a: `Yes. ${APP_NAME} is made for agents and brokers in any country. You choose your country when you sign up, and prices show in its currency.`,
    },
    {
        q: "Can my team use it?",
        a: "Not yet. Each account is one person's own workspace, made for independent agents and brokers who run their own business. Team accounts are not available yet.",
    },
    {
        q: "What should I add first?",
        a: "One listing. The last step asks for the owner, and you can add them right there. Then add a client who may want the property and book the first viewing.",
    },
    {
        q: "How do I get help?",
        a: `Email ${SUPPORT_EMAIL}.`,
    },
];
