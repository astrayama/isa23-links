// The Live Sky clock: which sky to paint, from the visitor's own sunrise and sunset.
//
// `skyClock` and `readChoice` are serialized into the pre-paint <head> script
// (see `skyInitScript`), so each must be self-contained: no imports, no module
// constants, no helpers outside its own body.

export type Phase = "night" | "sunrise" | "midday" | "sunset";
export const PHASES: readonly Phase[] = ["night", "sunrise", "midday", "sunset"];

export type SkyChoice = "auto" | "dawn" | "dusk";
export const SKY_KEY = "isa-sky";
export const LEGACY_KEY = "isa-mood";

/** Epoch ms. `null` when the sun doesn't rise or set that day (polar night or day). */
export type SkyClock = { phase: Phase; sunrise: number | null; sunset: number | null };

export type StorageLike = {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
};

/**
 * The sky phase at `now` for someone in `timeZone`.
 * Sunrise runs from 60 min before to 90 min after the sun comes up, sunset from
 * 90 min before to 60 min after it goes down, midday sits between, night is the rest.
 */
export function skyClock(now: number, timeZone: string): SkyClock {
  // A representative city per zone: [latitude, longitude].
  const ZONES: Record<string, number[]> = {
    "America/New_York": [40.71, -74.01],
    "America/Detroit": [42.33, -83.05],
    "America/Chicago": [41.88, -87.63],
    "America/Denver": [39.74, -104.99],
    "America/Edmonton": [53.55, -113.49],
    "America/Phoenix": [33.45, -112.07],
    "America/Los_Angeles": [34.05, -118.24],
    "America/Anchorage": [61.22, -149.9],
    "America/Halifax": [44.65, -63.57],
    "America/Toronto": [43.65, -79.38],
    "America/Vancouver": [49.28, -123.12],
    "America/Mexico_City": [19.43, -99.13],
    "America/Puerto_Rico": [18.47, -66.11],
    "America/Bogota": [4.71, -74.07],
    "America/Caracas": [10.48, -66.9],
    "America/Lima": [-12.05, -77.04],
    "America/Santiago": [-33.45, -70.67],
    "America/Sao_Paulo": [-23.55, -46.63],
    "America/Argentina/Buenos_Aires": [-34.6, -58.38],
    "America/Buenos_Aires": [-34.6, -58.38],
    "Pacific/Honolulu": [21.31, -157.86],
    "Pacific/Auckland": [-36.85, 174.76],
    "Europe/London": [51.51, -0.13],
    "Europe/Dublin": [53.35, -6.26],
    "Europe/Lisbon": [38.72, -9.14],
    "Europe/Madrid": [40.42, -3.7],
    "Europe/Paris": [48.86, 2.35],
    "Europe/Brussels": [50.85, 4.35],
    "Europe/Amsterdam": [52.37, 4.9],
    "Europe/Berlin": [52.52, 13.4],
    "Europe/Zurich": [47.38, 8.54],
    "Europe/Rome": [41.9, 12.5],
    "Europe/Vienna": [48.21, 16.37],
    "Europe/Prague": [50.08, 14.44],
    "Europe/Warsaw": [52.23, 21.01],
    "Europe/Copenhagen": [55.68, 12.57],
    "Europe/Stockholm": [59.33, 18.07],
    "Europe/Oslo": [59.91, 10.75],
    "Europe/Helsinki": [60.17, 24.94],
    "Europe/Athens": [37.98, 23.73],
    "Europe/Kyiv": [50.45, 30.52],
    "Europe/Kiev": [50.45, 30.52],
    "Europe/Istanbul": [41.01, 28.98],
    "Europe/Moscow": [55.76, 37.62],
    "Africa/Cairo": [30.04, 31.24],
    "Africa/Lagos": [6.52, 3.38],
    "Africa/Nairobi": [-1.29, 36.82],
    "Africa/Johannesburg": [-26.2, 28.05],
    "Asia/Jerusalem": [31.77, 35.21],
    "Asia/Riyadh": [24.71, 46.68],
    "Asia/Dubai": [25.2, 55.27],
    "Asia/Karachi": [24.86, 67.01],
    "Asia/Kolkata": [22.57, 88.36],
    "Asia/Calcutta": [22.57, 88.36],
    "Asia/Bangkok": [13.76, 100.5],
    "Asia/Ho_Chi_Minh": [10.82, 106.63],
    "Asia/Saigon": [10.82, 106.63],
    "Asia/Jakarta": [-6.21, 106.85],
    "Asia/Singapore": [1.35, 103.82],
    "Asia/Manila": [14.6, 120.98],
    "Asia/Shanghai": [31.23, 121.47],
    "Asia/Hong_Kong": [22.32, 114.17],
    "Asia/Taipei": [25.03, 121.57],
    "Asia/Seoul": [37.57, 126.98],
    "Asia/Tokyo": [35.68, 139.69],
    "Australia/Sydney": [-33.87, 151.21],
    "Australia/Melbourne": [-37.81, 144.96],
    "Australia/Perth": [-31.95, 115.86],
    "Arctic/Longyearbyen": [78.22, 15.65],
  };
  const SOUTH = [
    "America/Santiago",
    "America/Sao_Paulo",
    "America/Montevideo",
    "America/Asuncion",
    "Africa/Johannesburg",
    "Africa/Maputo",
    "Pacific/Auckland",
    "Pacific/Fiji",
  ];
  const MIN = 60000;

  // The zone's local date and UTC offset at `now`. An invalid zone reads as UTC.
  let zone = timeZone || "UTC";
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      timeZoneName: "longOffset",
    }).formatToParts(now);
  } catch {
    zone = "UTC";
    const d0 = new Date(now);
    parts = [
      { type: "year", value: String(d0.getUTCFullYear()) },
      { type: "month", value: String(d0.getUTCMonth() + 1) },
      { type: "day", value: String(d0.getUTCDate()) },
      { type: "timeZoneName", value: "GMT" },
    ];
  }
  let year = 1970;
  let month = 1;
  let day = 1;
  let offsetMin = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.type === "year") year = parseInt(p.value, 10);
    else if (p.type === "month") month = parseInt(p.value, 10);
    else if (p.type === "day") day = parseInt(p.value, 10);
    else if (p.type === "timeZoneName") {
      const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?/.exec(p.value);
      if (m) offsetMin = (m[1] === "-" ? -1 : 1) * (parseInt(m[2], 10) * 60 + (m[3] ? parseInt(m[3], 10) : 0));
    }
  }

  // Where to put the sun: the zone's city, or a guess from its offset.
  let lat;
  let lon;
  const known = ZONES[zone];
  if (known) {
    lat = known[0];
    lon = known[1];
  } else {
    const southern =
      zone.indexOf("Australia/") === 0 ||
      zone.indexOf("Antarctica/") === 0 ||
      zone.indexOf("America/Argentina/") === 0 ||
      SOUTH.indexOf(zone) !== -1;
    lat = southern ? -35 : 40;
    lon = (offsetMin / 60) * 15;
  }

  // NOAA general solar position, evaluated at local noon of the local date.
  const dayStart = Date.UTC(year, month - 1, day);
  const doy = Math.round((dayStart - Date.UTC(year, 0, 1)) / 86400000) + 1;
  const rad = Math.PI / 180;
  const g = ((2 * Math.PI) / 365) * (doy - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const cosHa =
    Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl);

  if (cosHa > 1) return { phase: "night", sunrise: null, sunset: null };
  if (cosHa < -1) return { phase: "midday", sunrise: null, sunset: null };

  const haDeg = Math.acos(cosHa) / rad;
  const sunrise = dayStart + (720 - 4 * (lon + haDeg) - eqTime) * MIN;
  const sunset = dayStart + (720 - 4 * (lon - haDeg) - eqTime) * MIN;

  let phase: Phase = "night";
  if (now >= sunrise - 60 * MIN && now <= sunrise + 90 * MIN) phase = "sunrise";
  else if (now >= sunset - 90 * MIN && now <= sunset + 60 * MIN) phase = "sunset";
  else if (now > sunrise && now < sunset) phase = "midday";
  return { phase: phase, sunrise: sunrise, sunset: sunset };
}

/** The visitor's saved sky, migrating the old Prism mood once. Anything odd reads as "auto". */
export function readChoice(storage: StorageLike | null): SkyChoice {
  try {
    if (!storage) return "auto";
    const saved = storage.getItem("isa-sky");
    if (saved === "auto" || saved === "dawn" || saved === "dusk") return saved;
    const legacy = storage.getItem("isa-mood");
    if (legacy === null) return "auto";
    storage.removeItem("isa-mood");
    const migrated: SkyChoice | null =
      legacy === "dawn" ? "dawn" : legacy === "dusk" || legacy === "twilight" || legacy === "cosmos" ? "dusk" : null;
    if (!migrated) return "auto";
    storage.setItem("isa-sky", migrated);
    return migrated;
  } catch {
    return "auto";
  }
}

export function saveChoice(storage: StorageLike | null, choice: SkyChoice): void {
  try {
    storage?.setItem(SKY_KEY, choice);
  } catch {
    // Private mode or a full quota: the choice just won't persist.
  }
}

/** Dawn pins midday, Dusk pins night, Auto follows the sun. */
export function phaseFor(choice: SkyChoice, now: number, timeZone: string): Phase {
  if (choice === "dawn") return "midday";
  if (choice === "dusk") return "night";
  return skyClock(now, timeZone).phase;
}

/**
 * The inline <head> script: paints the right sky before first paint and marks
 * <html> with `js`. On any failure the server-rendered `midday` stays.
 */
export function skyInitScript(): string {
  return (
    "(function(){var d=document.documentElement;try{" +
    `var readChoice=${readChoice.toString()};` +
    `var skyClock=${skyClock.toString()};` +
    "var s=null;try{s=window.localStorage}catch(e){}" +
    "var c=readChoice(s);" +
    'var tz="UTC";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(e){}' +
    'var p=c==="dawn"?"midday":c==="dusk"?"night":skyClock(Date.now(),tz).phase;' +
    'd.setAttribute("data-theme",p)' +
    '}catch(e){}d.classList.add("js")})()'
  );
}
