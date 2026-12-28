import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";
import { FOUNDING_PLACES, PLAN_PRICES, TRIAL_DAYS, YEARLY_FREE_MONTHS } from "@/config/pricing";

import { LegalPage, type LegalSection } from "./legal-page";

// Starting text written for launch. It has not been reviewed by a lawyer yet; have it
// checked, and add the company's legal name and governing law, before relying on it.
const SECTIONS: LegalSection[] = [
    {
        title: "What these terms cover",
        body: [
            `${APP_NAME} is a CRM for real estate agents and brokers. You use it to keep your listings, clients, owners, viewings, deals and tasks in one place.`,
            `These terms are the agreement between you and ${APP_NAME} when you create an account or use the service. If you do not agree with them, please do not use ${APP_NAME}.`,
        ],
    },
    {
        title: "Your account",
        body: ["To use the service you need an account. When you create one, you agree to:"],
        points: [
            "Give correct information and keep it up to date",
            "Keep your password private and not share your account",
            "Be at least 18 years old and allowed to work as an agent or broker where you operate",
            `Tell us at ${SUPPORT_EMAIL} if you think someone else has used your account`,
        ],
    },
    {
        title: "What you add stays yours",
        body: [
            `Listings, photos, client and owner details, notes and everything else you add remain yours. You give ${APP_NAME} permission to store and show that information only so the service can work for you, for example to show a listing to someone you send its link to.`,
            "You are responsible for what you add. Make sure you have the right to store and share it, including the contact details of your clients and property owners.",
        ],
    },
    {
        title: "Using the service fairly",
        body: ["Please do not use the service to:"],
        points: [
            "Post listings that are false, misleading or that you have no right to advertise",
            "Store or share other people's details in a way the law where you work does not allow",
            "Send spam or messages people have not agreed to receive",
            "Break into, overload or copy the service, or get around its limits",
            "Do anything illegal",
        ],
    },
    {
        title: "Shared listing links",
        body: [
            "You can share a listing with a link. Anyone who has the link can open it, so share it only with people you want to see it.",
            "A shared listing shows the photos, details and asking price. The exact address, the owner's lowest price and your commission are not shown.",
        ],
    },
    {
        title: "Plans and price",
        body: [
            `${APP_NAME} has one paid plan. It costs ₹${PLAN_PRICES.INR.standard} a month for accounts billed in India and US$${PLAN_PRICES.USD.standard} a month everywhere else. A yearly subscription costs the monthly price times ${12 - YEARLY_FREE_MONTHS}.`,
            `The first ${FOUNDING_PLACES} brokers who subscribe pay a founding price of ₹${PLAN_PRICES.INR.founding} or US$${PLAN_PRICES.USD.founding} a month. They keep that price for as long as their subscription stays active.`,
            `Every new account gets the whole product free for its first ${TRIAL_DAYS} days, with no card needed. When those days end, everything you added stays and you can still read it; you need a subscription to add or change anything.`,
            "If we change a plan or its price, we will tell you before the change applies to you.",
        ],
    },
    {
        title: "Estimates are not advice",
        body: [
            `${APP_NAME} shows estimates, such as your commission, based on the numbers you enter. They are a guide, not financial, legal or tax advice. Please check important figures yourself.`,
            `${APP_NAME} is a tool for your own work. We are not a party to any deal between you, your clients and property owners, and we do not check listings, people or payments.`,
        ],
    },
    {
        title: "Availability and changes",
        body: [
            "We work to keep the service running and your information safe, but we cannot promise it will always be available or free of errors. We may add, change or remove features as the product grows.",
        ],
    },
    {
        title: "Closing an account",
        body: [
            `You can stop using ${APP_NAME} at any time. To close your account and delete your information, write to ${SUPPORT_EMAIL}.`,
            "We may suspend or close an account that breaks these terms or puts other people or the service at risk. Where we reasonably can, we will tell you first.",
        ],
    },
    {
        title: "Our responsibility",
        body: [
            "The service is provided as it is. As far as the law allows, we are not responsible for lost deals, lost income or other indirect losses that come from using it, or from not being able to use it.",
            "Nothing in these terms takes away rights that the law where you live says cannot be taken away.",
        ],
    },
    {
        title: "Changes to these terms",
        body: [
            "We may update these terms from time to time. When we make an important change, we will tell you in the app or by email before it takes effect. If you keep using the service after that, you accept the new terms.",
        ],
    },
];

export function TermsPage() {
    return (
        <LegalPage
            title="Terms of use"
            intro={`The rules for using ${APP_NAME}, written in plain words.`}
            updated="24 December 2026"
            sections={SECTIONS}
        />
    );
}
