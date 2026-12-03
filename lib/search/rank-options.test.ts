import assert from "node:assert/strict";
import test from "node:test";

import { rankOptionsByQuery } from "@/lib/search/rank-options";

test("an exact name comes before names that only contain the search", () => {
    const cities = ["Mahuva (Surat)", "Mandvi (Surat)", "Surat", "Navsari"];
    assert.deepEqual(
        rankOptionsByQuery(cities, (city) => city, "surat"),
        ["Surat", "Mahuva (Surat)", "Mandvi (Surat)", "Navsari"],
    );
});

test("names that start with the search come next, shortest first; no search keeps the order", () => {
    const cities = ["Navi Mumbai", "Mumbai Suburban", "Mumbai"];
    assert.deepEqual(
        rankOptionsByQuery(cities, (city) => city, " Mum"),
        ["Mumbai", "Mumbai Suburban", "Navi Mumbai"],
    );
    assert.deepEqual(
        rankOptionsByQuery(cities, (city) => city, ""),
        cities,
    );
});
