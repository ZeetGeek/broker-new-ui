import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export type Lang = "en" | "hi";

export type ScriptScene = {
    /** 1-based scene number from the "## N. Title" heading. */
    number: number;
    /** File-safe id, e.g. "scene-01". */
    id: string;
    title: string;
    /** Text sent to ElevenLabs (Eleven v3 audio tags included). */
    voiceLine: string;
    /** Plain narration, tags removed: what a listener should hear. */
    spokenText: string;
};

const SCENE_HEADING = /^## (\d+)\. (.+?)(?: \(.*\))?\s*$/;
const VOICE_LINE_LABEL = "**Voice line (v3)**";

/** Remove `[tag]` audio cues and tidy spacing. */
export function stripTags(text: string): string {
    return text
        .replace(/\[[^\]]*\]\s*/g, "")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/** Read `script/<lang>.md` and return every scene that has a voice line. */
export function readScript(lang: Lang, root: string): ScriptScene[] {
    const markdown = readFileSync(resolve(root, "script", `${lang}.md`), "utf8").replace(
        /\r\n/g,
        "\n",
    );
    const lines = markdown.split("\n");
    const scenes: ScriptScene[] = [];

    for (let i = 0; i < lines.length; i++) {
        const heading = SCENE_HEADING.exec(lines[i]);
        if (!heading) continue;

        const number = Number(heading[1]);
        const title = heading[2].trim();
        let j = i + 1;
        while (
            j < lines.length &&
            !SCENE_HEADING.test(lines[j]) &&
            lines[j].trim() !== VOICE_LINE_LABEL
        )
            j++;
        if (j >= lines.length || lines[j].trim() !== VOICE_LINE_LABEL) continue;

        // Opening fence after the label.
        j++;
        while (j < lines.length && !lines[j].startsWith("```")) j++;
        const body: string[] = [];
        for (j++; j < lines.length && !lines[j].startsWith("```"); j++) body.push(lines[j]);

        const voiceLine = body.join("\n").trim();
        if (!voiceLine) continue;
        scenes.push({
            number,
            id: `scene-${String(number).padStart(2, "0")}`,
            title,
            voiceLine,
            spokenText: stripTags(voiceLine),
        });
    }

    if (scenes.length === 0) throw new Error(`No voice lines found in script/${lang}.md`);
    return scenes;
}
