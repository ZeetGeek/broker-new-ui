"use client";

import { type ComponentType, useState } from "react";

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

const KBD_CLASS = `
  justify-center border-border-warm px-1.5 text-xs font-semibold tracking-normal text-ink
  shadow-xs block-6 min-inline-6
`;

type ShortcutGroup = {
    name: string;
    /** Registry position, so the phone layout keeps the registry order. */
    order: number;
    shortcuts: ShortcutDef[];
    /** Shared first key of every sequence in the group ("G" for Go to). */
    prefix: string | null;
};

/** tinykeys separates sequence steps with a space ("g d"); chords use "+". */
function isSequence(shortcut: ShortcutDef): boolean {
    return shortcut.keys.trim().includes(" ");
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
    return Array.from(groups, ([name, shortcuts], order) => ({
        name,
        order,
        shortcuts,
        prefix: sharedPrefix(shortcuts),
    }));
}

function filterGroups(groups: readonly ShortcutGroup[], query: string): ShortcutGroup[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return [...groups];
    return groups.flatMap((group) => {
        if (group.name.toLowerCase().includes(needle)) return [group];
        const shortcuts = group.shortcuts.filter((shortcut) =>
            shortcut.label.toLowerCase().includes(needle),
        );
        return shortcuts.length > 0 ? [{ ...group, shortcuts }] : [];
    });
}

function ShortcutRow({ shortcut, prefix }: { shortcut: ShortcutDef; prefix: string | null }) {
    const Icon = SHORTCUT_ICONS[shortcut.id] ?? Keyboard;
    const displayKeys = useShortcutDisplayKeys(shortcut);
    const sequence = isSequence(shortcut);
    // Green marks actions that open a form; navigation stays neutral.
    const isPageAction = Boolean(shortcut.workflowHref) || shortcut.scope !== "global";
    // The group header already shows a shared first key, so rows show the rest.
    const visibleKeys = prefix ? displayKeys.slice(1) : displayKeys;
    const spoken = displayKeys.join(sequence ? " then " : " + ");

    return (
        <li
            className="
              flex items-center gap-3 px-3 transition-colors duration-160 block-12
              hover:bg-surface-muted/60
              sm:block-10
            "
        >
            <span
                className={cn(
                    "flex shrink-0 items-center justify-center rounded-md block-7 inline-7",
                    isPageAction ? "bg-brand-soft text-brand" : "bg-surface-muted text-ink-muted",
                )}
            >
                <Icon aria-hidden className="block-4 inline-4" strokeWidth={1.75} />
            </span>
            <span className="body-sm flex-1 truncate font-medium text-ink min-inline-0">
                {shortcut.label}
            </span>
            <span className="sr-only">{`Shortcut: ${spoken}`}</span>
            <KbdGroup aria-hidden className="shrink-0 gap-1">
                {visibleKeys.map((key, index) => (
                    <span key={`${key}-${index}`} className="contents">
                        {sequence && !prefix && index > 0 ? (
                            <span className="body-xs px-0.5 text-ink-subtle">then</span>
                        ) : null}
                        <Kbd variant="surface" className={KBD_CLASS}>
                            {key}
                        </Kbd>
                    </span>
                ))}
            </KbdGroup>
        </li>
    );
}

function ShortcutSection({ group }: { group: ShortcutGroup }) {
    const headingId = `shortcut-group-${group.name.toLowerCase().replace(/\s+/g, "-")}`;
    return (
        <section
            aria-labelledby={headingId}
            className="flex flex-col gap-2"
            style={{ order: group.order }}
        >
            <div className="flex items-center justify-between gap-3 px-1 block-7">
                <h3 id={headingId} className="eyebrow">
                    {group.name}
                </h3>
                {group.prefix ? (
                    <p
                        className="
                          body-xs flex items-center gap-1.5 rounded-full bg-surface-muted py-0.5
                          ps-1 pe-2.5 text-ink-muted
                        "
                    >
                        <span className="sr-only">Press</span>
                        <Kbd variant="surface" className={KBD_CLASS}>
                            {group.prefix}
                        </Kbd>
                        then a key
                    </p>
                ) : null}
            </div>
            <ul
                className="
                  flex flex-col divide-y divide-border-warm overflow-hidden rounded-inner border
                  border-border-warm bg-surface
                "
            >
                {group.shortcuts.map((shortcut) => (
                    <ShortcutRow key={shortcut.id} shortcut={shortcut} prefix={group.prefix} />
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

    // The longest group (Go to) owns the left column on wider screens; the
    // rest stack on the right. On a phone both columns dissolve into one list
    // in registry order.
    const lead = groups.reduce<ShortcutGroup | null>(
        (longest, group) =>
            !longest || group.shortcuts.length > longest.shortcuts.length ? group : longest,
        null,
    );
    const rest = groups.filter((group) => group !== lead);
    const columnClass = "flex flex-col gap-6 max-sm:contents min-inline-0";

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
                    Move around without the mouse. Press{" "}
                    <Kbd variant="surface" className={cn(KBD_CLASS, "align-middle")}>
                        ?
                    </Kbd>{" "}
                    anytime to see this list.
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
                    placeholder="Find a shortcut"
                    aria-label="Find a shortcut"
                />
            }
            bodyClassName="px-4 py-5 sm:px-6"
            footerClassName="py-3"
            footer={
                <p className="body-xs flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-ink-subtle">
                    <span>Shortcuts pause while you type or while a menu is open.</span>
                    <span className="flex items-center gap-1.5 max-sm:hidden">
                        <Kbd variant="surface" className={KBD_CLASS}>
                            Esc
                        </Kbd>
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
                        "flex flex-col gap-6",
                        rest.length > 0 && "sm:grid sm:grid-cols-2 sm:items-start sm:gap-x-5",
                    )}
                >
                    {lead ? (
                        <div className={columnClass}>
                            <ShortcutSection group={lead} />
                        </div>
                    ) : null}
                    {rest.length > 0 ? (
                        <div className={columnClass}>
                            {rest.map((group) => (
                                <ShortcutSection key={group.name} group={group} />
                            ))}
                        </div>
                    ) : null}
                </div>
            )}
        </AppModal>
    );
}
