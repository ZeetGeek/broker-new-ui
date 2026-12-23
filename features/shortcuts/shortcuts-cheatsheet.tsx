"use client";

import { type ComponentType, type ReactNode, useState } from "react";

import {
    getShortcuts,
    type ShortcutDef,
    type ShortcutId,
    type ShortcutPortal,
} from "@/lib/shortcuts";
import { cn } from "@/lib/utils";

import { AppModal } from "@/components/shared/app-modal";
import {
    Activity,
    Bell,
    Bookmark,
    Building2,
    CalendarClock,
    CalendarPlus,
    CheckCircle2,
    Command,
    Contact,
    Gift,
    type IconProps,
    Keyboard,
    KeyRound,
    LayoutDashboard,
    LifeBuoy,
    Plus,
    Send,
    Settings,
    UserPlus,
    UserRound,
    UserRoundPlus,
    Users,
    Wallet,
} from "@/components/shared/icons";
import { ListSearchField } from "@/components/shared/list-toolbar";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

import { useShortcutDisplayKeys } from "@/features/shortcuts/use-shortcut-display-keys";

export type ShortcutsCheatsheetProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    portal?: ShortcutPortal;
    /** Shortcuts whose destination is turned off for this portal. */
    hiddenIds?: readonly ShortcutId[];
    /** Non-global shortcuts that are active on the current page. */
    contextIds?: readonly ShortcutId[];
};

const SHORTCUT_ICONS: Partial<Record<ShortcutId, ComponentType<IconProps>>> = {
    shortcuts_cheatsheet: Keyboard,
    dashboard: LayoutDashboard,
    owner_listings: Building2,
    my_deals: Send,
    your_listings: KeyRound,
    pipeline: Users,
    contacts: Contact,
    visits: CalendarClock,
    tasks: CheckCircle2,
    earnings: Wallet,
    referrals: Gift,
    notifications: Bell,
    recent_updates: Activity,
    saved_properties: Bookmark,
    profile: UserRound,
    support: LifeBuoy,
    settings: Settings,
    add_property: Plus,
    add_contact: UserPlus,
    add_owner: UserRoundPlus,
    schedule_visit: CalendarPlus,
    add_task: CheckCircle2,
    form_primary: Command,
    form_submit_another: Plus,
};

/**
 * A physical keycap: flat face, darker bottom lip. `lead` is the group's first
 * key, drawn larger; `brand` marks keys that open a form.
 */
function Keycap({
    children,
    size = "sm",
    tone = "neutral",
    className,
}: {
    children: ReactNode;
    size?: "sm" | "lead";
    tone?: "neutral" | "brand";
    className?: string;
}) {
    return (
        <Kbd
            variant="surface"
            className={cn(
                `
                  justify-center rounded-md border border-be-2 font-semibold tracking-normal
                  [box-shadow:none]
                  hover:[box-shadow:none]
                `,
                size === "lead"
                    ? "rounded-lg px-2 text-sm block-8 min-inline-8"
                    : "px-1.5 text-xs block-6 min-inline-6",
                tone === "brand"
                    ? "border-brand/25 border-be-brand/45 bg-brand-soft text-brand-deep"
                    : "border-border-warm border-be-ink-subtle/35 bg-surface text-ink",
                className,
            )}
        >
            {children}
        </Kbd>
    );
}

type ShortcutGroup = {
    name: string;
    shortcuts: ShortcutDef[];
    /** Shared first key of every sequence in the group ("G" for Go to). */
    prefix: string | null;
    /** Every row opens a form, so the group reads as an action group. */
    isAction: boolean;
};

/** tinykeys separates sequence steps with a space ("g d"); chords use "+". */
function isSequence(shortcut: ShortcutDef): boolean {
    return shortcut.keys.trim().includes(" ");
}

/** Actions open a form; navigation stays neutral. */
function isActionShortcut(shortcut: ShortcutDef): boolean {
    return Boolean(shortcut.workflowHref) || shortcut.scope !== "global";
}

function sharedPrefix(shortcuts: readonly ShortcutDef[]): string | null {
    if (shortcuts.length < 2 || !shortcuts.every(isSequence)) return null;
    const first = shortcuts[0]?.displayKeys[0];
    if (!first || first.startsWith("$")) return null;
    return shortcuts.every((shortcut) => shortcut.displayKeys[0] === first) ? first : null;
}

function groupShortcuts(
    portal: ShortcutPortal,
    hiddenIds: readonly ShortcutId[],
    contextIds: readonly ShortcutId[],
): ShortcutGroup[] {
    const groups = new Map<string, ShortcutDef[]>();
    for (const shortcut of getShortcuts(portal)) {
        if (hiddenIds.includes(shortcut.id)) continue;
        if (shortcut.scope !== "global" && !contextIds.includes(shortcut.id)) continue;
        const list = groups.get(shortcut.group) ?? [];
        list.push(shortcut);
        groups.set(shortcut.group, list);
    }
    return Array.from(groups, ([name, shortcuts]) => ({
        name,
        shortcuts,
        prefix: sharedPrefix(shortcuts),
        isAction: shortcuts.every(isActionShortcut),
    }));
}

const compact = (value: string) => value.toLowerCase().replace(/[\s+]/g, "");

/**
 * Matches the group name, the label, or the keys themselves, so "gd" or
 * "a l" finds the shortcut a broker half-remembers.
 */
function filterGroups(groups: readonly ShortcutGroup[], query: string): ShortcutGroup[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return [...groups];
    const keyNeedle = compact(needle);
    return groups.flatMap((group) => {
        if (group.name.toLowerCase().includes(needle)) return [group];
        const shortcuts = group.shortcuts.filter(
            (shortcut) =>
                shortcut.label.toLowerCase().includes(needle) ||
                (keyNeedle.length > 1 &&
                    keyNeedle.length <= 4 &&
                    compact(shortcut.displayKeys.join("")).startsWith(keyNeedle)),
        );
        return shortcuts.length > 0 ? [{ ...group, shortcuts }] : [];
    });
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
    const needle = query.trim().toLowerCase();
    const at = needle ? text.toLowerCase().indexOf(needle) : -1;
    if (at < 0) return <>{text}</>;
    return (
        <>
            {text.slice(0, at)}
            <mark className="rounded-xs bg-brand-soft px-px text-brand-deep">
                {text.slice(at, at + needle.length)}
            </mark>
            {text.slice(at + needle.length)}
        </>
    );
}

function ShortcutRow({
    shortcut,
    prefix,
    query,
}: {
    shortcut: ShortcutDef;
    prefix: string | null;
    query: string;
}) {
    const Icon = SHORTCUT_ICONS[shortcut.id] ?? Keyboard;
    const displayKeys = useShortcutDisplayKeys(shortcut);
    const sequence = isSequence(shortcut);
    const action = isActionShortcut(shortcut);
    // The section header already shows the shared first key, so rows show the rest.
    const visibleKeys = prefix ? displayKeys.slice(1) : displayKeys;
    const spoken = displayKeys.join(sequence ? " then " : " + ");

    return (
        <li
            className="
              group/row -mx-2 flex items-center gap-3 rounded-inner px-2 transition-colors
              duration-160 block-10
              hover:bg-surface-muted/70
            "
        >
            <Icon
                aria-hidden
                strokeWidth={1.75}
                className={cn(
                    "shrink-0 transition-colors duration-160 block-4 inline-4",
                    action ? "text-brand" : "text-ink-subtle group-hover/row:text-ink-muted",
                )}
            />
            <span className="body-sm flex-1 truncate font-medium text-ink min-inline-0">
                <HighlightMatch text={shortcut.label} query={query} />
            </span>
            <span className="sr-only">{`Shortcut: ${spoken}`}</span>
            <KbdGroup aria-hidden className="shrink-0 gap-1">
                {visibleKeys.map((key, index) => (
                    <span key={`${key}-${index}`} className="contents">
                        {index > 0 ? (
                            <span className="body-xs px-0.5 text-ink-subtle">
                                {sequence ? "then" : "+"}
                            </span>
                        ) : null}
                        <Keycap tone={action ? "brand" : "neutral"}>{key}</Keycap>
                    </span>
                ))}
            </KbdGroup>
        </li>
    );
}

function ShortcutSection({ group, query }: { group: ShortcutGroup; query: string }) {
    const headingId = `shortcut-group-${group.name.toLowerCase().replace(/\s+/g, "-")}`;
    return (
        <section aria-labelledby={headingId} className="flex flex-col gap-1.5">
            {group.prefix ? (
                <div className="flex items-center gap-3 pbe-1.5">
                    <Keycap size="lead" tone={group.isAction ? "brand" : "neutral"}>
                        {group.prefix}
                    </Keycap>
                    <div className="flex flex-col min-inline-0">
                        <h3 id={headingId} className="body-sm font-semibold text-ink">
                            {group.name}
                        </h3>
                        <p className="body-xs text-ink-subtle">
                            <span className="sr-only">{`Press ${group.prefix}, `}</span>
                            then press a key
                        </p>
                    </div>
                </div>
            ) : (
                <h3 id={headingId} className="eyebrow flex items-center pbe-1 block-7">
                    {group.name}
                </h3>
            )}
            <ul className="flex flex-col">
                {group.shortcuts.map((shortcut) => (
                    <ShortcutRow
                        key={shortcut.id}
                        shortcut={shortcut}
                        prefix={group.prefix}
                        query={query}
                    />
                ))}
            </ul>
        </section>
    );
}

export function ShortcutsCheatsheet({
    open,
    onOpenChange,
    portal = "broker",
    hiddenIds = [],
    contextIds = [],
}: ShortcutsCheatsheetProps) {
    const [query, setQuery] = useState("");
    const groups = filterGroups(groupShortcuts(portal, hiddenIds, contextIds), query);

    // The longest group (Go to) owns the left column on wider screens. The
    // rest stack on the right: prefixed groups first, single keys last. On a
    // phone everything is one list in that same order.
    const lead = groups.reduce<ShortcutGroup | null>(
        (longest, group) =>
            !longest || group.shortcuts.length > longest.shortcuts.length ? group : longest,
        null,
    );
    const rest = groups
        .filter((group) => group !== lead)
        .sort((a, b) => Number(Boolean(b.prefix)) - Number(Boolean(a.prefix)));

    return (
        <AppModal
            open={open}
            onOpenChange={(next) => {
                onOpenChange(next);
                if (!next) setQuery("");
            }}
            title="Keyboard shortcuts"
            description={
                <>
                    Two keys take you anywhere. Press <Keycap className="align-middle">?</Keycap>{" "}
                    anytime to open this list.
                </>
            }
            size="lg"
            padding="md"
            header={
                <ListSearchField
                    value={query}
                    onChange={setQuery}
                    debounceMs={0}
                    fullWidth
                    placeholder="Search by name or keys, like G D"
                    aria-label="Search shortcuts by name or keys"
                />
            }
            bodyClassName="px-4 py-5 sm:px-6"
            footerClassName="py-3"
            footer={
                <p className="body-xs flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-ink-subtle">
                    <span>Shortcuts pause while you type or while a menu is open.</span>
                    <span className="flex items-center gap-1.5 max-sm:hidden">
                        <Keycap>Esc</Keycap>
                        to close
                    </span>
                </p>
            }
        >
            {groups.length === 0 ? (
                <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                    <Keyboard
                        aria-hidden
                        className="text-ink-subtle block-10 inline-10"
                        strokeWidth={1.5}
                    />
                    <p className="body-sm text-ink">{`No shortcuts match “${query.trim()}”`}</p>
                    <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                        Clear search
                    </Button>
                </div>
            ) : (
                <div
                    className={cn(
                        "flex flex-col gap-7",
                        rest.length > 0 && "sm:grid sm:grid-cols-2 sm:items-start sm:gap-x-10",
                    )}
                >
                    {lead ? <ShortcutSection group={lead} query={query} /> : null}
                    {rest.length > 0 ? (
                        <div className="flex flex-col gap-7 min-inline-0">
                            {rest.map((group) => (
                                <ShortcutSection key={group.name} group={group} query={query} />
                            ))}
                        </div>
                    ) : null}
                </div>
            )}
        </AppModal>
    );
}
