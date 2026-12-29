import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";
import { LEGAL } from "@/config/legal";

import { LegalPage, type LegalSection } from "./legal-page";

// Values in square brackets come from config/legal.ts and are still to be decided.
// Have a lawyer review this text before relying on it.
const SECTIONS: LegalSection[] = [
    {
        title: "Who we are",
        blocks: [
            {
                kind: "p",
                text: `${LEGAL.companyName} (“${APP_NAME}”, “we”, “us”) runs the ${APP_NAME} website and app, a CRM for real estate brokers. This policy covers people who visit our website, brokers who have an account, and people whose details a broker saves in ${APP_NAME}.`,
            },
            { kind: "p", text: "The short version:" },
            {
                kind: "list",
                items: [
                    `We collect only what we need to run ${APP_NAME}.`,
                    "The records a broker adds belong to that broker. Other brokers cannot see them.",
                    "We do not sell personal information or use it for advertising.",
                    "You can ask to see, correct or delete your information at any time.",
                ],
            },
            {
                kind: "p",
                text: "We have two roles. For your account and our website, we decide how information is used, so we are the controller (called a “data fiduciary” in India). For the clients and owners a broker saves, the broker decides, and we are the broker’s processor.",
            },
        ],
    },
    {
        title: "Information we collect",
        blocks: [
            {
                kind: "table",
                caption: "Information we collect",
                head: ["Type", "What it includes", "Where it comes from"],
                rows: [
                    ["Account", "Email address, password, country where you work", "You"],
                    [
                        "Google sign-up",
                        "Name, email address, profile photo",
                        "Google, if you choose this option",
                    ],
                    ["Listings", "Photos, price, address, property details, commission", "You"],
                    [
                        "Clients and owners",
                        "Names, phone numbers, other contact details, areas, budgets, notes",
                        "The broker who adds them",
                    ],
                    ["Your work", "Site visits, tasks, deals, earnings estimates", "You"],
                    [
                        "Payments",
                        "Plan, amount, date, payment status, billing details",
                        "You and our payment provider",
                    ],
                    ["Support", "Your messages and our replies", "You"],
                    [
                        "Technical",
                        "IP address, browser, device type, pages opened, times, error reports",
                        "Your device",
                    ],
                ],
            },
            {
                kind: "p",
                text: `We need your email address and country to create an account. Without them, you cannot use ${APP_NAME}. You choose what else to add.`,
            },
            {
                kind: "p",
                text: `Please do not save identity numbers, bank details, health information or other sensitive details in ${APP_NAME}.`,
            },
        ],
    },
    {
        title: "How we use information",
        blocks: [
            {
                kind: "table",
                caption: "How we use information",
                head: ["Why we use it", "Information used", "Legal basis"],
                rows: [
                    [
                        "Create and run your account",
                        "Account, Google sign-up",
                        "Our contract with you",
                    ],
                    [
                        "Store and show your records, and send visit reminders",
                        "Listings, clients and owners, your work",
                        "Our contract with you. For clients’ and owners’ details, the broker’s instructions",
                    ],
                    [
                        "Take payments and keep tax records",
                        "Payments",
                        "Our contract with you, and our legal duties",
                    ],
                    [
                        "Answer your questions",
                        "Support, account",
                        "Our legitimate interest in helping users",
                    ],
                    [
                        `Keep ${APP_NAME} safe and fix faults`,
                        "Technical",
                        "Our legitimate interest in a safe, working service",
                    ],
                    [
                        "Tell you about your account, trial or changes to our terms",
                        "Account",
                        "Our contract with you",
                    ],
                    [
                        "Send product news",
                        "Email address",
                        "Your consent, where the law requires it",
                    ],
                ],
            },
            {
                kind: "p",
                text: "You can stop product news at any time with the unsubscribe link or by emailing us. Where Indian law applies, we rely on your consent or on another use that the law allows.",
            },
            {
                kind: "p",
                text: "We use information from Google only to sign you in and set up your account. We do not make decisions with legal or similar serious effects about anyone by automated means alone.",
            },
        ],
    },
    {
        title: "If a broker saved your details",
        blocks: [
            {
                kind: "p",
                text: `A broker may save your details in ${APP_NAME} because you are a client or a property owner. You do not have an ${APP_NAME} account, and the broker decides what to save and why.`,
            },
            {
                kind: "p",
                text: `To see, correct or delete those details, please ask the broker first. If you cannot reach the broker, email ${SUPPORT_EMAIL} with the broker’s name. We will pass on your request and help the broker answer it.`,
            },
            {
                kind: "p",
                text: "We do not contact you for marketing or give your details to other brokers.",
            },
            {
                kind: "p",
                lead: "Opening a shared listing.",
                text: "You do not need an account to open a listing that a broker sends you. We receive only the technical information described in section 2. The exact address, the owner’s lowest price and the broker’s commission are hidden from the page.",
            },
        ],
    },
    {
        title: "Who we share information with",
        blocks: [
            {
                kind: "p",
                text: `We share information only with companies that help us run ${APP_NAME}, and only what each one needs:`,
            },
            {
                kind: "table",
                caption: "Companies that help us run the service",
                head: ["Company", "What it does for us"],
                rows: [
                    [LEGAL.hostingProvider, "Stores the app, records and photos"],
                    [LEGAL.emailProvider, "Sends account emails and reminders"],
                    [LEGAL.paymentProvider, "Takes payments for paid plans"],
                    ["Google", "Signs you in, if you choose Google sign-up"],
                    [
                        "Iconify",
                        "Supplies icons on our website, and receives your IP address when they load",
                    ],
                ],
            },
            { kind: "p", text: "We may also share information:" },
            {
                kind: "list",
                items: [
                    "with anyone who opens a listing link that you share",
                    "with our lawyers, accountants and auditors, who must keep it confidential",
                    "with courts, police or other authorities, when the law requires it",
                    `with a company that buys or takes over ${APP_NAME}, after we tell you`,
                ],
            },
            {
                kind: "p",
                lead: "Calls and WhatsApp.",
                text: "When you tap Call or WhatsApp, your phone opens its dialer or your own WhatsApp with the number filled in. You send the message yourself, and WhatsApp’s own privacy policy applies to it.",
            },
            {
                kind: "p",
                text: "We do not sell personal information, and we do not share it for advertising across other websites.",
            },
        ],
    },
    {
        title: "Where information is stored",
        blocks: [
            {
                kind: "p",
                text: `We store ${APP_NAME} records in ${LEGAL.dataCountry}. We and the companies in section 5 may also handle information in other countries, where privacy laws may be different from yours.`,
            },
            {
                kind: "p",
                text: "When we move personal information out of the European Economic Area or the United Kingdom, we use a legal safeguard that those laws accept, such as standard contractual clauses. Email us if you want a copy of the safeguard.",
            },
        ],
    },
    {
        title: "How long we keep information",
        blocks: [
            {
                kind: "table",
                caption: "How long we keep information",
                head: ["Information", "How long we keep it"],
                rows: [
                    [
                        "Account and records",
                        `While your account is open, and for ${LEGAL.closedAccountGraceDays} after it closes so you can ask for a copy`,
                    ],
                    ["Backup copies", `Up to ${LEGAL.backupDays} after we delete the original`],
                    [
                        "Payment and tax records",
                        `As long as tax and company law requires, up to ${LEGAL.taxRecordYears}`,
                    ],
                    ["Support messages", `${LEGAL.supportMessageYears} after your last message`],
                    ["Security and access logs", LEGAL.securityLogMonths],
                ],
            },
            {
                kind: "p",
                text: "We keep information for longer only when the law requires it, or when we need it for a legal claim. After that, we delete it or remove everything that identifies you.",
            },
        ],
    },
    {
        title: "How we protect information",
        blocks: [
            {
                kind: "p",
                text: "We use an encrypted connection (HTTPS), store passwords in hashed form so that nobody can read them, and limit which of our staff can access records. Each broker’s workspace is kept separate.",
            },
            {
                kind: "p",
                text: "No online service is completely safe. You can help by using a strong password that you do not use anywhere else, and by never sharing your login.",
            },
            {
                kind: "p",
                text: "If a data breach affects your information, we will tell you and the authorities without undue delay, as the law requires. If it affects details that a broker saved, we will tell the broker.",
            },
        ],
    },
    {
        title: "Your rights",
        blocks: [
            { kind: "p", text: "Your rights depend on where you live. You can ask us to:" },
            {
                kind: "list",
                items: [
                    "show you the information we hold about you, and how we use it",
                    "correct information that is wrong or incomplete",
                    "delete your information",
                    "give you a copy in a common file format, or send it to another service",
                    "limit how we use your information",
                    "stop using information that you gave us permission to use",
                    "record a person who can use these rights for you if you die or cannot act, where Indian law applies",
                ],
            },
            { kind: "h3", text: "Your right to object" },
            {
                kind: "p",
                text: "You can object at any time when we use your information because of our legitimate interest. You can also object to product news at any time, and we will always stop.",
            },
            { kind: "h3", text: "How to ask" },
            {
                kind: "p",
                text: `Email ${SUPPORT_EMAIL} from the email address on your account. We may ask for something to confirm who you are. It is free, and we will answer within 30 days. If your request needs more time, we will tell you why and when to expect an answer.`,
            },
            { kind: "h3", text: "How to complain" },
            {
                kind: "p",
                text: "Please contact us first so we can try to fix the problem. You can also complain to your data protection authority. In India, this is the Data Protection Board of India. In the UK, it is the Information Commissioner’s Office. In the European Union, it is the authority in your country.",
            },
        ],
    },
    {
        title: "Cookies and browser storage",
        blocks: [
            {
                kind: "p",
                text: `We use only the cookies and browser storage that ${APP_NAME} needs to work. They keep you signed in, protect your account and remember your settings. If you block them, you may not be able to sign in.`,
            },
            {
                kind: "p",
                text: "We do not use advertising or analytics cookies. If this changes, we will update this policy first and ask for your permission where the law requires it.",
            },
        ],
    },
    {
        title: "Children, changes and contact",
        blocks: [
            {
                kind: "p",
                lead: "Children.",
                text: `${APP_NAME} is for working brokers aged 18 or over. We do not knowingly create accounts for children. If you think a child has an account, email us and we will delete it.`,
            },
            {
                kind: "p",
                lead: "Changes.",
                text: `We may update this policy. We will change the date at the top of this page. If a change is important, we will also tell you by email or in ${APP_NAME} before it starts.`,
            },
            {
                kind: "p",
                lead: "Contact.",
                text: "For privacy questions, requests or complaints, contact:",
            },
            {
                kind: "address",
                lines: [
                    {
                        text: `${LEGAL.privacyContactName}, Privacy and Grievance Contact`,
                        strong: true,
                    },
                    { text: LEGAL.companyName, strong: true },
                    { text: LEGAL.registeredAddress },
                    { text: `Email: ${SUPPORT_EMAIL}` },
                ],
            },
        ],
    },
];

export function PrivacyPage() {
    return (
        <LegalPage
            current="/privacy"
            title="Privacy Policy"
            intro={`What ${APP_NAME} collects, why, who sees it, and the choices you have.`}
            updated="28 December 2026"
            sections={SECTIONS}
        />
    );
}
