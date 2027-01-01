import { createContext, useContext } from "react";

import type { Lang } from "./data";

/** One piece of notebook text; `struck` draws a pen line through it. */
export type Ink = { text: string; struck?: boolean };

/**
 * Everything the story scenes show or time against, per language. Cue phrases are the first words of
 * a line in that language's narration (script/<lang>.md): the visuals start when the voice says them.
 */
export type Copy = {
    cold: {
        sender: string;
        first: string;
        second: string;
        /** Lock-screen clock at the start, minutes after midnight (9:41 PM = 21*60+41). */
        clockStart: number;
        dateNight: string;
        dateMorning: string;
        cues: {
            buzz: string;
            sender: string;
            freeze: string;
            question2: string;
            question3: string;
            texts: string;
            email: string;
            notebook: string;
            pieced: string;
            morning: string;
            lost: string;
        };
    };
    fragments: {
        bubbles: { text: string; mine?: boolean }[];
        inbox: [string, string, string][];
        notebook: Ink[][];
    };
    turn: {
        cues: { good: string; slipped: string; ten: string; one: string; logo: string };
        emphasis: { good: string[]; ten: string[]; one: string[] };
        places: string[];
    };
    overlay: { cue: string; sender: string; body: string };
    next: {
        clock: string;
        date: string;
        sender: string;
        message: string;
        replySender: string;
        reply: string;
        desktopStill: string;
        mobileStill: string;
        headline: string;
        chip: string;
        cues: { opening: string; answer: string; everything: string; phone: string; tryIt: string };
    };
};

export const COPY: Record<Lang, Copy> = {
    en: {
        cold: {
            sender: "Sarah Mitchell",
            first: "Hi! Is the house on Maple Street still available? Could I see it this weekend?",
            second: "Never mind, I booked a showing with another agent. Thanks anyway!",
            clockStart: 21 * 60 + 41,
            dateNight: "Friday, May 15",
            dateMorning: "Saturday, May 16",
            cues: {
                buzz: "Your phone",
                sender: "It's Sarah",
                freeze: "And you freeze",
                question2: "What did",
                question3: "Where's his",
                texts: "Your texts",
                email: "Your email",
                notebook: "That notebook",
                pieced: "By the time",
                morning: "it's morning",
                lost: "And Sarah",
            },
        },
        fragments: {
            bubbles: [
                { text: "Owner said maybe flexible on price?" },
                { text: "Which house is this again?", mine: true },
                { text: "The one on Maple. Call me back" },
                { text: "Sending the number later", mine: true },
                { text: "Is Saturday still ok??" },
                { text: "Let me check", mine: true },
            ],
            inbox: [
                ["David C.", "Re: Re: Maple St — price?", "Mar 2"],
                ["Listing alerts", "12 new homes match your search", "Mar 2"],
                ["Inspection Co.", "Fwd: report attached", "Feb 28"],
                ["David C.", "my new number", "Feb 26"],
                ["Title office", "Closing docs — action needed", "Feb 25"],
                ["Sarah M.", "Showing request", "Feb 24"],
                ["Newsletter", "Spring market update", "Feb 22"],
                ["(no subject)", "", "Feb 20"],
            ],
            notebook: [
                [{ text: "Maple St — 3 bd / 2 ba" }],
                [
                    { text: "$675K", struck: true },
                    { text: "  " },
                    { text: "$699K", struck: true },
                    { text: "  $689K??" },
                ],
                [{ text: "David — 512 555 " }, { text: "0148", struck: true }, { text: " 0184?" }],
                [{ text: "Sarah — Sat? Sun? call back" }],
                [{ text: "Keys under mat", struck: true }, { text: "  ask David" }],
            ],
        },
        turn: {
            cues: {
                good: "You're good",
                slipped: "It slipped",
                ten: "ten different",
                one: "So let's",
                logo: "This is",
            },
            emphasis: { good: ["good"], ten: ["ten", "different", "places"], one: ["one"] },
            places: [
                "Texts",
                "Email",
                "Notebook",
                "Sticky notes",
                "Spreadsheet",
                "Call log",
                "Calendar",
                "Photos",
                "Group chats",
                "Memory",
            ],
        },
        overlay: {
            cue: "And this time",
            sender: "Sarah Mitchell",
            body: "Yes! Saturday at 11. See you there.",
        },
        next: {
            clock: "9:41",
            date: "Friday, June 12",
            sender: "Jordan Reyes",
            message: "Hi! Is the house on Cedar Lane still available? Could I see it Saturday?",
            replySender: "You",
            reply: "Yes, it is! Saturday at 10 works. Sending you the details now.",
            desktopStill: "stills/en/dashboard-desktop.png",
            mobileStill: "stills/en/pipeline-mobile.png",
            headline: "Your whole business, in one place.",
            chip: "60 days free · No credit card needed",
            cues: {
                opening: "So the next",
                answer: "you'll have",
                everything: "Your listings",
                phone: "and on your phone",
                tryIt: "Try Ogently",
            },
        },
    },
    hi: {
        cold: {
            sender: "Neha Kapoor",
            first: "Hi! Powai wala 2BHK abhi available hai? Is weekend dekh sakti hoon?",
            second: "Rehne do, maine doosre broker ke saath visit book kar li. Thanks!",
            clockStart: 21 * 60 + 45,
            dateNight: "शुक्रवार, 15 मई",
            dateMorning: "शनिवार, 16 मई",
            cues: {
                buzz: "आपका फ़ोन",
                sender: "नेहा का",
                freeze: "और आप अटक",
                question2: "मालिक ने",
                question3: "उनका नंबर",
                texts: "व्हाट्सऐप में",
                email: "ईमेल में",
                notebook: "या गाड़ी",
                pieced: "जब तक",
                morning: "सुबह हो",
                lost: "और नेहा",
            },
        },
        fragments: {
            bubbles: [
                { text: "Owner bol rahe the price thoda flexible hai?" },
                { text: "Kaunsa flat? Powai wala?", mine: true },
                { text: "Haan wahi. Call back karo" },
                { text: "Number baad mein bhejta hoon", mine: true },
                { text: "Shanivaar chalega??" },
                { text: "Check karke batata hoon", mine: true },
            ],
            inbox: [
                ["Rajesh M.", "Re: Re: Powai 2BHK — price?", "2 Mar"],
                ["Property alerts", "12 new flats match your search", "2 Mar"],
                ["Society office", "NOC documents attached", "28 Feb"],
                ["Rajesh M.", "naya number", "26 Feb"],
                ["Bank", "Home loan sanction — action needed", "25 Feb"],
                ["Neha K.", "Site visit request", "24 Feb"],
                ["Newsletter", "Mumbai market update", "22 Feb"],
                ["(no subject)", "", "20 Feb"],
            ],
            notebook: [
                [{ text: "Powai 2BHK — lake view" }],
                [
                    { text: "₹1.80 Cr", struck: true },
                    { text: "  " },
                    { text: "₹1.90 Cr", struck: true },
                    { text: "  ₹1.85 Cr??" },
                ],
                [
                    { text: "Rajesh — number?? " },
                    { text: "diary mein", struck: true },
                    { text: " WhatsApp pe" },
                ],
                [{ text: "Neha — Sat? Sun? call back" }],
                [
                    { text: "Chaabi watchman ke paas", struck: true },
                    { text: "  Rajesh se poochho" },
                ],
            ],
        },
        turn: {
            cues: {
                good: "आप बहुत",
                slipped: "वो इसलिए गई",
                ten: "दस अलग-अलग",
                one: "तो चलिए",
                logo: "ये है",
            },
            emphasis: { good: ["बहुत", "अच्छे"], ten: ["दस", "अलग-अलग", "जगहों"], one: ["एक"] },
            places: [
                "WhatsApp",
                "Email",
                "Diary",
                "Sticky notes",
                "Excel sheet",
                "Call log",
                "Calendar",
                "Photos",
                "Broker groups",
                "याददाश्त",
            ],
        },
        overlay: {
            cue: "और इस बार",
            sender: "Neha Kapoor",
            body: "Haan! Shanivaar 11 baje. Milte hain!",
        },
        next: {
            clock: "9:45",
            date: "शुक्रवार, 12 जून",
            sender: "Arjun Malhotra",
            message: "Hi! Andheri wala flat available hai? Kal dekh sakte hain?",
            replySender: "You",
            reply: "Haan, available hai! Kal 10 baje chalega? Details bhej raha hoon.",
            desktopStill: "stills/hi/dashboard-desktop.png",
            mobileStill: "stills/hi/pipeline-mobile.png",
            headline: "आपका पूरा बिज़नेस, एक जगह।",
            chip: "60 दिन फ़्री · कोई क्रेडिट कार्ड नहीं",
            cues: {
                opening: "तो अगली",
                answer: "उनके फ़ोन",
                everything: "आपकी लिस्टिंग",
                phone: "और फ़ोन पर",
                tryIt: "ओजेंटली साठ",
            },
        },
    },
};

export const CopyContext = createContext<Copy>(COPY.en);
export const useCopy = () => useContext(CopyContext);
