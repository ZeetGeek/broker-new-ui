import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";

import { LegalPage, type LegalSection } from "./legal-page";

// Starting text written for launch. It has not been reviewed by a lawyer yet; have it
// checked against how the backend really stores and shares data before relying on it.
const SECTIONS: LegalSection[] = [
    {
        title: "The short version",
        body: [
            `${APP_NAME} keeps the information you add so the service can work for you. We do not sell it, and we do not use your clients' or owners' details to contact them ourselves.`,
        ],
    },
    {
        title: "Information we collect",
        body: ["We collect three kinds of information:"],
        points: [
            "Account details you give us, such as your name, email address, phone number and country. If you sign in with Google, we receive your name and email address from Google.",
            "What you add to your workspace: listings and photos, client and owner contact details, viewings, deals, tasks and notes.",
            "Basic technical information needed to run the service, such as your device and browser type, the country you connect from, and a record of when you sign in.",
        ],
    },
    {
        title: "How we use it",
        body: ["We use this information to:"],
        points: [
            "Run your account and show you your own listings, clients, viewings, deals and tasks",
            "Show a listing to the people you send its link to",
            "Send you messages about your account, such as email verification and password resets",
            "Set sensible defaults, such as your country and currency",
            "Keep the service secure, fix problems and improve it",
        ],
    },
    {
        title: "Your clients' and owners' details",
        body: [
            `When you save a client's or owner's details in ${APP_NAME}, you decide what is stored and why. We keep that information for you and only use it to provide the service to you.`,
            "You are responsible for having the right to store and use those details under the law where you work, and for answering your clients' and owners' questions about them. We will help you if you need to correct or delete something.",
        ],
    },
    {
        title: "Who can see your information",
        body: ["Your workspace is private to your account. Information leaves it only when:"],
        points: [
            "You share a listing link. The person who opens it sees the photos, details and asking price. The exact address, the owner's lowest price, your commission and your clients' details are not shown.",
            "We use trusted companies to run the service, such as hosting, email delivery and Google sign-in. They may handle information only to provide that service to us.",
            "The law requires us to share it, or it is needed to protect people or the service from harm.",
        ],
    },
    {
        title: "Cookies and storage on your device",
        body: [
            `${APP_NAME} stores a small amount of information on your device to keep you signed in and remember your settings. We do not use it for advertising.`,
        ],
    },
    {
        title: "How long we keep it",
        body: [
            `We keep your information for as long as your account is open. If you ask us to close your account, we delete your information, except anything the law requires us to keep.`,
        ],
    },
    {
        title: "Where it is stored",
        body: [
            `${APP_NAME} is used by brokers in many countries, so your information may be stored and handled in a country other than your own. Wherever it is, we protect it in line with this policy.`,
        ],
    },
    {
        title: "Keeping it safe",
        body: [
            "We use sensible technical and organisational measures to protect your information, such as encrypted connections and limited access. No online service can promise perfect security, so please use a strong password and keep it private.",
        ],
    },
    {
        title: "Your choices",
        body: [
            `Depending on where you live, you may have the right to see, correct, download or delete the information we hold about you, or to object to how we use it. To do any of these, write to ${SUPPORT_EMAIL}.`,
        ],
    },
    {
        title: "Children",
        body: [
            `${APP_NAME} is for working agents and brokers. It is not meant for anyone under 18, and we do not knowingly collect their information.`,
        ],
    },
    {
        title: "Changes to this policy",
        body: [
            "We may update this policy from time to time. When we make an important change, we will tell you in the app or by email before it takes effect.",
        ],
    },
];

export function PrivacyPage() {
    return (
        <LegalPage
            title="Privacy policy"
            intro={`What ${APP_NAME} collects, why, and the choices you have.`}
            updated="24 December 2026"
            sections={SECTIONS}
        />
    );
}
