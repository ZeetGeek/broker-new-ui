// Prettier's globber always excludes **/node_modules/**, so a lint-staged
// invocation that receives only files under a nested node_modules (e.g. a
// tool-installed Playwright under .impeccable/) fails with
// "[error] No matching files" and blocks the commit. Filter those paths out
// before invoking Prettier; .gitignore already keeps them out of normal adds.
function prettier(files) {
    const kept = files.filter((file) => !file.split(/[\\/]+/).includes("node_modules"));
    if (kept.length === 0) {
        return null;
    }
    return `prettier --write --end-of-line auto ${kept.map((file) => `"${file}"`).join(" ")}`;
}

export default {
    "*.{js,jsx,ts,tsx}": prettier,
    "*.{json,css,scss,md}": prettier,
};
