import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";
import { LEGAL } from "@/config/legal";
import { TRIAL_DAYS } from "@/config/pricing";

import { LegalPage, type LegalSection } from "./legal-page";

// Values in square brackets come from config/legal.ts and are still to be decided.
// Have a lawyer review this text before relying on it.
const SECTIONS: LegalSection[] = [
    {
        title: "About these terms",
        blocks: [
            {
                kind: "p",
                text: `These terms are the agreement between you and ${LEGAL.companyName} (“${APP_NAME}”, “we”, “us”), which runs the ${APP_NAME} website and app. ${APP_NAME} is a CRM that helps real estate brokers manage listings, clients, owners, site visits, deals, tasks and earnings.`,
            },
            {
                kind: "p",
                text: `By creating an account or using ${APP_NAME}, you agree to these terms. If you do not agree, please do not use ${APP_NAME}. Our Privacy Policy explains how we handle personal information.`,
            },
            { kind: "p", text: `You may use ${APP_NAME} only if you:` },
            {
                kind: "list",
                items: [
                    "are at least 18 years old and can legally enter into a contract",
                    "use it for real estate work, not for personal or household purposes",
                    "hold any licence or registration your work requires, such as RERA registration in India",
                ],
            },
            {
                kind: "p",
                text: `If you use ${APP_NAME} for a company, you confirm that you are allowed to accept these terms for that company. “You” then means the company as well.`,
            },
        ],
    },
    {
        title: "Your account",
        blocks: [
            {
                kind: "p",
                text: "You can sign up with an email address and password, or with Google. Give correct details, including the country where you work, and keep them up to date.",
            },
            {
                kind: "p",
                text: "Each account is for one broker and has its own workspace. Do not share your login with anyone else.",
            },
            {
                kind: "p",
                text: `Keep your password private. You are responsible for what happens in your account, unless the problem was caused by our failure to protect it. If you think someone else has used your account, email us straight away at ${SUPPORT_EMAIL}.`,
            },
        ],
    },
    {
        title: "Your records and your clients’ details",
        blocks: [
            { kind: "h3", text: "You own your records" },
            {
                kind: "p",
                text: `The listings, photos, contacts, notes and other records you add stay yours. You allow us to store, copy and display them only to run, protect and support ${APP_NAME}.`,
            },
            {
                kind: "p",
                text: "We do not sell your records, show them to other brokers, or contact your clients and owners for our own marketing.",
            },
            { kind: "h3", text: "Your responsibilities" },
            { kind: "p", text: "You decide whose details you add and why. You must:" },
            {
                kind: "list",
                items: [
                    "have a lawful reason to save and use each person’s details",
                    "tell people how you use their details, where the law requires it",
                    "keep details correct, and delete them when you no longer need them",
                    "not save identity numbers, bank details, health information or other sensitive details",
                    "have the owner’s permission to market a property and to use its photos",
                ],
            },
            { kind: "h3", text: "When you share a listing" },
            {
                kind: "p",
                text: "Anyone who has the link can open a shared listing. They see the photos, details and asking price. The exact address, the owner’s lowest price and your commission stay hidden.",
            },
            {
                kind: "p",
                text: `${APP_NAME} cannot hide private information that you type into a description or that appears in a photo. Check each listing before you share it.`,
            },
            { kind: "h3", text: "How we handle your clients’ and owners’ details" },
            {
                kind: "p",
                text: "For these details, you are the controller (called a “data fiduciary” in India) and we are your processor. We process names, contact details, property needs, budgets, notes, visits and deals for as long as your account is open. We will:",
            },
            {
                kind: "list",
                items: [
                    `use the details only on your instructions, which means to provide ${APP_NAME}, unless the law requires something else`,
                    "keep them confidential and limit who can access them",
                    "protect them with reasonable technical and organisational measures",
                    "use only service providers that accept similar data protection duties, and stay responsible for their work",
                    "tell you before we add or replace a provider that handles these details, so you can object",
                    "help you answer requests from people about their details",
                    "tell you without undue delay if a data breach affects your records",
                    "return or delete the details when your account closes, as section 9 explains",
                    "give you the information you reasonably need to check that we follow these promises",
                ],
            },
            {
                kind: "p",
                text: `If your law or company needs a signed data processing agreement, email ${SUPPORT_EMAIL}.`,
            },
        ],
    },
    {
        title: "Acceptable use",
        blocks: [
            { kind: "p", text: `Use ${APP_NAME} honestly and within the law. You must not:` },
            {
                kind: "list",
                items: [
                    "add false or misleading listings, or list a property you have no permission to market",
                    "break real estate, housing, advertising, anti-discrimination or privacy laws",
                    `use contacts saved in ${APP_NAME} to send spam or to harass anyone`,
                    "upload anything unlawful, harmful or copied without permission, including viruses",
                    "try to enter another person’s account or workspace, or test our security without written permission",
                    `copy, scrape, resell or reverse-engineer ${APP_NAME}, except where the law allows it`,
                    `overload ${APP_NAME} or use automated tools that disrupt it`,
                ],
            },
            {
                kind: "p",
                text: "If we have good reason to believe that a listing or record breaks these rules, we may remove it or limit access to it. We will tell you why, unless the law prevents us.",
            },
        ],
    },
    {
        title: "Free trial, price and payment",
        blocks: [
            {
                kind: "p",
                lead: "Free trial.",
                text: `New accounts can use ${APP_NAME} free for the trial period shown on our pricing page, currently ${TRIAL_DAYS} days. You do not need a card to start. We charge you only if you choose a paid plan.`,
            },
            {
                kind: "p",
                lead: "After the trial.",
                text: "The records you added stay in your account, whether you subscribe or not. Some features may need a paid plan.",
            },
            {
                kind: "p",
                lead: "Price.",
                text: "Our pricing page shows the price for your country, by month or by year. Prices in India include GST. In other countries, we show any tax before you pay.",
            },
            {
                kind: "p",
                lead: "Founding price.",
                text: "If you join at the founding price, it stays the same for as long as you stay subscribed. If you cancel and come back later, the price at that time applies.",
            },
            {
                kind: "p",
                lead: "Payment and renewal.",
                text: `Payments are handled by ${LEGAL.paymentProvider}. We do not store your full card number, UPI PIN or bank login. Paid plans renew automatically each month or year until you cancel.`,
            },
            {
                kind: "p",
                lead: "Failed payments.",
                text: "If a payment fails, we will tell you and give you time to fix it. We may limit paid features until you pay, but we will not delete your records because of one failed payment.",
            },
            {
                kind: "p",
                lead: "Price changes.",
                text: "We will email you at least 30 days before a price increase. The new price starts at your next renewal. It does not apply to a founding price that is still active.",
            },
            {
                kind: "p",
                lead: "Cancelling.",
                text: "You can cancel at any time. Your plan stays active until the end of the period you have paid for.",
            },
            {
                kind: "p",
                lead: "Refunds.",
                text: "We do not refund a period that has already started, except when:",
            },
            {
                kind: "list",
                items: [
                    "you were charged twice or by mistake",
                    "we close your paid account and you did not break these terms, in which case we refund the unused part",
                    "the law gives you a right to a refund",
                ],
            },
            {
                kind: "p",
                text: `To ask for a refund, email ${SUPPORT_EMAIL} with the date and amount of the payment.`,
            },
        ],
    },
    {
        title: `What ${APP_NAME} does and does not do`,
        blocks: [
            {
                kind: "p",
                lead: "A tool for your work.",
                text: `${APP_NAME} helps you keep records and plan your day. We are not a broker or agent, and we are not a party to any deal. We do not check listings, owners or clients, and we do not give legal, tax or property advice.`,
            },
            {
                kind: "p",
                lead: "Earnings are estimates.",
                text: "Earnings figures come from the commission you enter on each listing. They are not accounts or tax records.",
            },
            {
                kind: "p",
                lead: "Reminders can fail.",
                text: "A reminder may arrive late or not at all, for example because of your phone settings or connection. You remain responsible for your appointments and deadlines.",
            },
            {
                kind: "p",
                lead: "Calls and WhatsApp.",
                text: "The Call and WhatsApp buttons open your phone’s dialer or your own WhatsApp with the number filled in. You type and send each message yourself. WhatsApp is a separate service with its own terms, and we are not connected with it.",
            },
            {
                kind: "p",
                lead: "Availability.",
                text: `We work to keep ${APP_NAME} running, but we cannot promise that it will always be available or free of errors. Maintenance, faults or outside services may interrupt it.`,
            },
            {
                kind: "p",
                lead: "Changes.",
                text: "We may add, change or remove features. If we remove a main feature from a paid plan, we will tell you at least 30 days before.",
            },
            {
                kind: "p",
                lead: "Copies and support.",
                text: `If you need a copy of your records or any other help, email ${SUPPORT_EMAIL}.`,
            },
        ],
    },
    {
        title: `Our ownership of ${APP_NAME}`,
        blocks: [
            {
                kind: "p",
                text: `We own ${APP_NAME}, including its software, design, name and logo. While your account is open, you may use ${APP_NAME} for your own work under these terms. This right is limited, is not exclusive, and cannot be sold or passed to anyone else.`,
            },
            {
                kind: "p",
                text: "If you send us an idea or suggestion, we may use it without paying you.",
            },
        ],
    },
    {
        title: "Limits on our responsibility",
        blocks: [
            {
                kind: "p",
                text: `As far as the law allows, we provide ${APP_NAME} “as is” and “as available”. We do not promise that it will bring you clients, deals or income.`,
            },
            { kind: "p", text: "As far as the law allows:" },
            {
                kind: "list",
                items: [
                    "neither you nor we are responsible to the other for indirect losses, or for lost deals, commission, profit or reputation",
                    `our total responsibility for all claims in any 12-month period is limited to the amount you paid us in that period, or ${LEGAL.liabilityFloor}, whichever is higher`,
                ],
            },
            {
                kind: "p",
                text: "Nothing in these terms limits responsibility for fraud, for death or injury caused by negligence, or for anything else that the law does not allow us to limit. These limits also do not reduce the fees you owe.",
            },
            {
                kind: "p",
                text: "If someone makes a claim against us because of records you added, a listing you shared or your breach of these terms, you agree to cover our reasonable losses and legal costs. We will tell you about the claim promptly. You do not have to cover any part that we caused.",
            },
        ],
    },
    {
        title: "Closing or suspending an account",
        blocks: [
            {
                kind: "p",
                lead: "By you.",
                text: `You can close your account at any time. Email ${SUPPORT_EMAIL} from the email address on your account.`,
            },
            {
                kind: "p",
                lead: "By us.",
                text: "We may suspend or close your account if you seriously or repeatedly break these terms, do not pay for a paid plan, put other people at risk, or if the law requires it. Where we can, we will first tell you and give you time to fix the problem.",
            },
            {
                kind: "p",
                lead: `If ${APP_NAME} ends.`,
                text: `If we decide to stop running ${APP_NAME}, we will tell you at least 30 days before.`,
            },
            {
                kind: "p",
                lead: "Your records after closing.",
                text: `You can ask for a copy of your records before your account closes or within ${LEGAL.closedAccountGraceDays} after. We then delete them as our Privacy Policy explains.`,
            },
            {
                kind: "p",
                text: "Sections 7, 8 and 10 continue to apply after your account closes.",
            },
        ],
    },
    {
        title: "Law, changes and contact",
        blocks: [
            {
                kind: "p",
                lead: "Solving problems.",
                text: "If you have a complaint, email us first. We will try to solve it with you within 30 days.",
            },
            {
                kind: "p",
                lead: "Law and courts.",
                text: `The laws of India apply to these terms, and the courts in ${LEGAL.courtsCity}, India, will decide any dispute. If the law where you live gives you rights that a contract cannot remove, you keep those rights.`,
            },
            {
                kind: "p",
                lead: "Changes to these terms.",
                text: `We may update these terms. If a change is important, we will tell you by email or in ${APP_NAME} at least 30 days before it starts. If you keep using ${APP_NAME} after that date, the new terms apply. If you do not agree, you can close your account.`,
            },
            {
                kind: "p",
                lead: "General.",
                text: `If a court finds that one part of these terms is not valid, the other parts still apply. You may not transfer your account without our permission. We may transfer these terms to a company that takes over ${APP_NAME}, and we will tell you if that happens. These terms and our Privacy Policy are the whole agreement between us.`,
            },
            { kind: "h3", text: "Contact" },
            {
                kind: "address",
                lines: [
                    { text: LEGAL.companyName, strong: true },
                    { text: LEGAL.registeredAddress },
                    { text: `Email: ${SUPPORT_EMAIL}` },
                ],
            },
        ],
    },
];

export function TermsPage() {
    return (
        <LegalPage
            current="/terms"
            title="Terms of Service"
            intro={`The agreement for using ${APP_NAME}, written in plain words.`}
            updated="28 December 2026"
            sections={SECTIONS}
        />
    );
}
