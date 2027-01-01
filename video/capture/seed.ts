/**
 * Seed the supporting story data into a language's account through the real UI.
 *
 *   node capture/seed.ts --lang en --only owners
 *   node capture/seed.ts --lang en --only listings --from 2
 *
 * Steps: owners, listings, clients, deals. Each run is additive; use --only/--from to resume.
 */
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { Actor } from "./lib/actor.ts";
import { closeSession, openSession } from "./lib/browser.ts";
import { type Lang, ROOT } from "./lib/config.ts";

const { values } = parseArgs({
    options: {
        lang: { type: "string", default: "en" },
        only: { type: "string" },
        from: { type: "string", default: "1" },
        to: { type: "string" },
    },
});
const lang = values.lang as Lang;
const data = await import(`./data/${lang}.ts`);
const from = Number(values.from) - 1;
const to = values.to ? Number(values.to) : undefined;
const errDir = resolve(ROOT, "capture", "dev", "out");
mkdirSync(errDir, { recursive: true });

const session = await openSession(lang);
const a = new Actor(session.page);

async function each<T extends { name?: string; title?: string; client?: string }>(
    label: string,
    items: T[],
    run: (item: T) => Promise<void>,
) {
    const slice = items.slice(from, to);
    for (const [i, item] of slice.entries()) {
        const name = item.name ?? item.title ?? `${item.client}`;
        try {
            await run(item);
            console.log(`ok    ${label} ${from + i + 1}: ${name}`);
        } catch (error) {
            const shot = resolve(errDir, `seed-${label}-${from + i + 1}.png`);
            await session.page.screenshot({ path: shot }).catch(() => {});
            console.error(
                `FAIL  ${label} ${from + i + 1}: ${name}\n      ${(error as Error).message.split("\n")[0]}\n      ${shot}`,
            );
            throw error;
        }
    }
}

try {
    const only = values.only;
    if (!only || only === "owners") {
        const { addOwner } = await import("./flows/owner.ts");
        await each("owner", data.OWNERS, (o) => addOwner(a, session.baseUrl, o));
    }
    if (!only || only === "listings") {
        const { addListing } = await import("./flows/listing.ts");
        await each("listing", data.LISTINGS, (l) => addListing(a, session.baseUrl, l));
    }
    if (!only || only === "clients") {
        const { addClient } = await import("./flows/client.ts");
        await each("client", data.CLIENTS, (c) => addClient(a, session.baseUrl, c));
    }
    if (!only || only === "deals") {
        const { seedDeal } = await import("./flows/deal.ts");
        await each("deal", data.DEALS, (d) => seedDeal(a, session.baseUrl, d));
    }
} finally {
    await closeSession(session);
}
