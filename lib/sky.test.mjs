// Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {
  LEGACY_KEY,
  PHASES,
  SKY_KEY,
  phaseFor,
  readChoice,
  saveChoice,
  skyClock,
  skyInitScript,
} from "./sky";

const MIN = 60_000;
const near = (actual, expected) =>
  assert.ok(
    actual !== null && Math.abs(actual - expected) <= 10 * MIN,
    `${actual === null ? "null" : new Date(actual).toISOString()} is not within 10 min of ${new Date(expected).toISOString()}`,
  );

/** A Storage stand-in backed by a Map. */
function memoryStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
  };
}

test("New York, June solstice", () => {
  const c = skyClock(Date.parse("2026-06-21T16:00:00Z"), "America/New_York");
  near(c.sunrise, Date.parse("2026-06-21T09:25:00Z"));
  near(c.sunset, Date.parse("2026-06-22T00:31:00Z"));
});

test("New York, December solstice", () => {
  const c = skyClock(Date.parse("2026-12-21T17:00:00Z"), "America/New_York");
  near(c.sunrise, Date.parse("2026-12-21T12:17:00Z"));
  near(c.sunset, Date.parse("2026-12-21T21:32:00Z"));
});

test("Sydney, December (southern summer)", () => {
  const c = skyClock(Date.parse("2026-12-21T02:00:00Z"), "Australia/Sydney");
  near(c.sunrise, Date.parse("2026-12-20T18:41:00Z"));
  near(c.sunset, Date.parse("2026-12-21T09:05:00Z"));
});

test("phases through a New York winter day", () => {
  const at = (iso) => skyClock(Date.parse(iso), "America/New_York").phase;
  assert.equal(at("2026-12-21T08:00:00Z"), "night"); // 03:00 EST
  assert.equal(at("2026-12-21T11:30:00Z"), "sunrise"); // 06:30
  assert.equal(at("2026-12-21T17:00:00Z"), "midday"); // 12:00
  assert.equal(at("2026-12-21T21:00:00Z"), "sunset"); // 16:00
  assert.equal(at("2026-12-21T23:00:00Z"), "night"); // 18:00
});

test("polar day and polar night", () => {
  assert.deepEqual(skyClock(Date.parse("2026-06-21T12:00:00Z"), "Arctic/Longyearbyen"), {
    phase: "midday",
    sunrise: null,
    sunset: null,
  });
  assert.equal(skyClock(Date.parse("2026-12-21T12:00:00Z"), "Arctic/Longyearbyen").phase, "night");
});

test("odd or invalid zones still return a phase", () => {
  for (const tz of ["UTC", "Etc/GMT+5", "", "Not/AZone", "America/Argentina/Salta"]) {
    const { phase } = skyClock(Date.parse("2026-12-21T17:00:00Z"), tz);
    assert.ok(PHASES.includes(phase), `${tz || "(empty)"} gave ${phase}`);
  }
});

test("a southern zone missing from the table still gets southern daylight", () => {
  // Salta, Argentina in December: long days. 20:00 local (UTC-3) is still light.
  const c = skyClock(Date.parse("2026-12-21T23:00:00Z"), "America/Argentina/Salta");
  assert.notEqual(c.phase, "night");
});

test("skyClock survives serialization", () => {
  const revived = new Function(`return (${skyClock.toString()})`)();
  const now = Date.parse("2026-12-21T11:30:00Z");
  assert.deepEqual(revived(now, "America/New_York"), skyClock(now, "America/New_York"));
});

test("readChoice returns a saved choice", () => {
  assert.equal(readChoice(memoryStorage({ [SKY_KEY]: "dusk" })), "dusk");
  assert.equal(readChoice(memoryStorage({ [SKY_KEY]: "dawn" })), "dawn");
  assert.equal(readChoice(memoryStorage({ [SKY_KEY]: "auto" })), "auto");
});

test("readChoice migrates the old Prism mood once", () => {
  const storage = memoryStorage({ [LEGACY_KEY]: "cosmos" });
  assert.equal(readChoice(storage), "dusk");
  assert.equal(storage.map.get(SKY_KEY), "dusk");
  assert.equal(storage.map.has(LEGACY_KEY), false);
  assert.equal(readChoice(memoryStorage({ [LEGACY_KEY]: "dawn" })), "dawn");
  assert.equal(readChoice(memoryStorage({ [LEGACY_KEY]: "twilight" })), "dusk");
});

test("readChoice falls back to auto", () => {
  assert.equal(readChoice(memoryStorage({ [SKY_KEY]: "bogus" })), "auto");
  assert.equal(readChoice(memoryStorage()), "auto");
  assert.equal(readChoice(null), "auto");
  const throwing = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {},
    removeItem() {},
  };
  assert.equal(readChoice(throwing), "auto");
});

test("readChoice survives serialization", () => {
  const revived = new Function(`return (${readChoice.toString()})`)();
  assert.equal(revived(memoryStorage({ [LEGACY_KEY]: "dusk" })), "dusk");
});

test("saveChoice writes the key and swallows storage errors", () => {
  const storage = memoryStorage();
  saveChoice(storage, "dawn");
  assert.equal(storage.map.get(SKY_KEY), "dawn");
  saveChoice(null, "dusk");
  saveChoice(
    {
      getItem: () => null,
      setItem() {
        throw new Error("QuotaExceeded");
      },
      removeItem() {},
    },
    "dusk",
  );
});

test("phaseFor applies the Dawn and Dusk overrides", () => {
  assert.equal(phaseFor("dawn", Date.parse("2026-12-21T08:00:00Z"), "America/New_York"), "midday");
  assert.equal(phaseFor("dusk", Date.parse("2026-12-21T17:00:00Z"), "America/New_York"), "night");
  assert.equal(phaseFor("auto", Date.parse("2026-12-21T11:30:00Z"), "America/New_York"), "sunrise");
});

/** Runs the pre-paint script in a sandbox and returns what it did to <html>. */
function runInit({ storage, storageThrows = false, timeZone = "America/New_York", now }) {
  const attrs = {};
  const classes = new Set();
  const RealDate = Date;
  class FixedDate extends RealDate {
    static now() {
      return now;
    }
  }
  const window = {};
  Object.defineProperty(window, "localStorage", {
    get() {
      if (storageThrows) throw new Error("SecurityError");
      return storage;
    },
  });
  const context = {
    window,
    document: {
      documentElement: {
        setAttribute: (k, v) => (attrs[k] = v),
        classList: { add: (c) => classes.add(c) },
      },
    },
    Intl: {
      // A plain function so the script can call it with or without `new`.
      DateTimeFormat: function (...args) {
        return args.length === 0
          ? { resolvedOptions: () => ({ timeZone }) }
          : new Intl.DateTimeFormat(...args);
      },
    },
    Date: FixedDate,
    Math,
  };
  vm.runInNewContext(skyInitScript(), context);
  return { theme: attrs["data-theme"], classes };
}

test("init script applies a saved Dusk before paint", () => {
  const out = runInit({ storage: memoryStorage({ [SKY_KEY]: "dusk" }), now: Date.parse("2026-12-21T17:00:00Z") });
  assert.equal(out.theme, "night");
  assert.ok(out.classes.has("js"));
});

test("init script follows the clock on Auto", () => {
  const out = runInit({ storage: memoryStorage(), now: Date.parse("2026-12-21T17:00:00Z") });
  assert.equal(out.theme, "midday");
  const dawn = runInit({ storage: memoryStorage(), now: Date.parse("2026-12-21T11:30:00Z") });
  assert.equal(dawn.theme, "sunrise");
});

test("init script copes with blocked storage", () => {
  const out = runInit({ storageThrows: true, now: Date.parse("2026-12-21T23:00:00Z") });
  assert.equal(out.theme, "night");
  assert.ok(out.classes.has("js"));
});
