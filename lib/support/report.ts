/**
 * Builds the support email a broker sends from the Help & support page.
 *
 * Support runs over plain email for now, so the "form" only prepares a
 * subject and body and hands them to the phone's mail app through `mailto:`.
 * Kept pure so the wording and length limits stay testable.
 */

export const SUPPORT_TOPICS = [
    { id: "bug", label: "Something is broken", subjectTag: "Bug" },
    { id: "question", label: "I have a question", subjectTag: "Question" },
    { id: "account", label: "Account & login", subjectTag: "Account" },
    { id: "idea", label: "Suggest an idea", subjectTag: "Idea" },
] as const;

export type SupportTopicId = (typeof SUPPORT_TOPICS)[number]["id"];

export const SUPPORT_AREAS = [
    "Dashboard",
    "Contacts",
    "My listings",
    "Pipeline",
    "Visits",
    "Tasks",
    "Earnings",
    "My profile",
    "Notifications",
    "Login or sign up",
    "Somewhere else",
] as const;

export type SupportArea = (typeof SUPPORT_AREAS)[number];

export const SUPPORT_SUBJECT_MAX = 80;
export const SUPPORT_DETAILS_MAX = 1200;
export const SUPPORT_STEPS_MAX = 600;

/**
 * Many Android mail apps and browsers drop `mailto:` links past roughly 2,000
 * characters. Past this budget the body is trimmed and the page offers copy.
 */
export const MAILTO_MAX_LENGTH = 1900;

export type SupportDiagnostics = {
    appName: string;
    accountName?: string | null;
    accountEmail?: string | null;
    browser?: string | null;
    screen?: string | null;
    page?: string | null;
    reportedAt: Date;
};

export type SupportReportInput = {
    topic: SupportTopicId;
    area: SupportArea | "";
    subject: string;
    details: string;
    steps: string;
    diagnostics?: SupportDiagnostics | null;
};

export function supportTopic(id: SupportTopicId) {
    return SUPPORT_TOPICS.find((topic) => topic.id === id) ?? SUPPORT_TOPICS[0];
}

export function buildSupportSubject(input: Pick<SupportReportInput, "topic" | "area" | "subject">) {
    const tag = supportTopic(input.topic).subjectTag;
    const subject = input.subject.trim().replace(/\s+/g, " ");
    const area = input.area && input.area !== "Somewhere else" ? ` · ${input.area}` : "";
    return `[${tag}${area}] ${subject || "Help request"}`;
}

export function buildSupportBody(input: SupportReportInput): string {
    const topic = supportTopic(input.topic);
    const lines: string[] = ["Hi support team,", ""];

    lines.push(`Topic: ${topic.label}`);
    if (input.area) lines.push(`Where: ${input.area}`);
    lines.push("");

    lines.push(input.topic === "bug" ? "What happened:" : "Details:");
    lines.push(input.details.trim() || "(not filled in)");

    const steps = input.steps.trim();
    if (input.topic === "bug" && steps) {
        lines.push("", "Steps to repeat it:", steps);
    }

    if (input.topic === "bug") {
        lines.push("", "(I can attach screenshots to this email.)");
    }

    const diagnostics = input.diagnostics;
    if (diagnostics) {
        lines.push("", "— Device details (added automatically) —");
        lines.push(`App: ${diagnostics.appName}`);
        if (diagnostics.accountName) lines.push(`Account: ${diagnostics.accountName}`);
        if (diagnostics.accountEmail) lines.push(`Account email: ${diagnostics.accountEmail}`);
        if (diagnostics.page) lines.push(`Page: ${diagnostics.page}`);
        if (diagnostics.screen) lines.push(`Screen: ${diagnostics.screen}`);
        if (diagnostics.browser) lines.push(`Browser: ${diagnostics.browser}`);
        lines.push(`Sent: ${diagnostics.reportedAt.toISOString()}`);
    }

    return lines.join("\n");
}

export function buildMailtoHref(email: string, subject: string, body: string): string {
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Returns a mailto link that stays under the safe length. When the full body
 * does not fit, it is cut at a line break and the caller learns it was
 * trimmed so it can steer the user to "Copy report" instead.
 */
export function buildSupportMailto(
    email: string,
    subject: string,
    body: string,
    maxLength = MAILTO_MAX_LENGTH,
): { href: string; trimmed: boolean } {
    const full = buildMailtoHref(email, subject, body);
    if (full.length <= maxLength) return { href: full, trimmed: false };

    const note = "\n\n[Message shortened — I will paste the rest below.]";
    let cut = body;
    while (cut.length > 0) {
        const lastBreak = cut.lastIndexOf("\n", cut.length - 2);
        cut = lastBreak > 0 ? cut.slice(0, lastBreak) : cut.slice(0, Math.floor(cut.length * 0.8));
        const href = buildMailtoHref(email, subject, cut + note);
        if (href.length <= maxLength) return { href, trimmed: true };
    }
    return { href: buildMailtoHref(email, subject, ""), trimmed: true };
}

/** A short readable browser label, e.g. "Chrome 131 on Android 14". */
export function describeUserAgent(userAgent: string): string {
    const os =
        /Android\s([\d.]+)/.exec(userAgent)?.[0] ??
        (/iPhone|iPad/.test(userAgent)
            ? `iOS ${(/OS\s([\d_]+)/.exec(userAgent)?.[1] ?? "").replace(/_/g, ".")}`.trim()
            : /Windows/.test(userAgent)
              ? "Windows"
              : /Mac OS X/.test(userAgent)
                ? "macOS"
                : /Linux/.test(userAgent)
                  ? "Linux"
                  : null);
    const browser =
        /(Edg|SamsungBrowser|OPR|Firefox|CriOS|Chrome|Version)\/(\d+)/.exec(userAgent) ?? null;
    const names: Record<string, string> = {
        Edg: "Edge",
        SamsungBrowser: "Samsung Internet",
        OPR: "Opera",
        Firefox: "Firefox",
        CriOS: "Chrome",
        Chrome: "Chrome",
        Version: "Safari",
    };
    const name = browser ? `${names[browser[1]] ?? browser[1]} ${browser[2]}` : "Unknown browser";
    return os ? `${name} on ${os}` : name;
}

/**
 * Web compose links for when no mail app is set up (common on Windows and
 * office PCs, where `mailto:` silently does nothing). These URLs accept far
 * longer bodies than `mailto:`, so the full report goes through untrimmed.
 */
export function buildGmailComposeHref(email: string, subject: string, body: string): string {
    return `https://mail.google.com/mail/?${encodeQuery({ view: "cm", fs: "1", to: email, su: subject, body })}`;
}

export function buildOutlookComposeHref(email: string, subject: string, body: string): string {
    return `https://outlook.live.com/mail/0/deeplink/compose?${encodeQuery({ to: email, subject, body })}`;
}

/** %20 for spaces, not "+": Outlook shows a literal "+" from form encoding. */
function encodeQuery(params: Record<string, string>): string {
    return Object.entries(params)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join("&");
}

/** Microsoft 365 work and school accounts live on a different host from Outlook.com. */
export function buildOutlookWorkComposeHref(email: string, subject: string, body: string): string {
    return `https://outlook.office.com/mail/deeplink/compose?${encodeQuery({ to: email, subject, body })}`;
}

export function buildYahooComposeHref(email: string, subject: string, body: string): string {
    return `https://compose.mail.yahoo.com/?${encodeQuery({ to: email, subject, body })}`;
}
