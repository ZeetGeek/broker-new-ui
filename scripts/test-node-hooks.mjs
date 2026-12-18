// Loaded with `--import` by `npm test`. Unit tests render components under
// plain Node, which differs from the Next.js bundler in two ways handled here:
//
// 1. Stylesheets. Some UI packages (e.g. ldrs) import their own .css, and CSS
//    modules need a class-name map. Each stylesheet loads as a module whose
//    default export returns every class name as itself.
// 2. CommonJS default exports. For these packages Node hands
//    `import X from "pkg"` the CommonJS wrapper ({ default: X }) where the
//    bundler gives the component itself; they are unwrapped the same way.
import { createRequire, registerHooks } from "node:module";

const UNWRAP_DEFAULT = new Set(["next/link", "next/image", "avvvatars-react"]);
const SHIM_PREFIX = "test-unwrap-default:";
// Requires made from this file load the real package, never the shim.
const realRequire = createRequire(import.meta.url);

function unwrappedModuleSource(specifier) {
    const loaded = realRequire(specifier);
    const named = Object.keys(loaded)
        .filter((key) => key !== "default" && /^[A-Za-z_$][\w$]*$/.test(key))
        .map((key) => `export const ${key} = loaded[${JSON.stringify(key)}];`);
    return [
        'import { createRequire } from "node:module";',
        `const loaded = createRequire(${JSON.stringify(import.meta.url)})(${JSON.stringify(specifier)});`,
        "export default loaded.default ?? loaded;",
        ...named,
    ].join("\n");
}

registerHooks({
    resolve(specifier, context, nextResolve) {
        if (UNWRAP_DEFAULT.has(specifier) && context.parentURL !== import.meta.url) {
            return { url: `${SHIM_PREFIX}${specifier}`, shortCircuit: true };
        }
        return nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
        if (url.startsWith(SHIM_PREFIX)) {
            const source = unwrappedModuleSource(url.slice(SHIM_PREFIX.length));
            return { format: "module", source, shortCircuit: true };
        }
        if (!url.startsWith("node:") && new URL(url).pathname.endsWith(".css")) {
            return {
                format: "module",
                source: "export default new Proxy({}, { get: (_, name) => (typeof name === 'string' ? name : undefined) });",
                shortCircuit: true,
            };
        }
        return nextLoad(url, context);
    },
});
