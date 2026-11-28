import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

export const alt = "isa23 — where spirituality, science, and story collide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The midday sky: the kit's cloud photo under the midday tint (tokens.css, --sky-top … --sky-bottom).
const MIDDAY_TINT =
  "linear-gradient(180deg, rgba(150,186,255,0.40) 0%, rgba(214,226,255,0.16) 42%, rgba(235,241,255,0.13) 76%, rgba(255,255,255,0.10) 100%)";

export default async function OgImage() {
  const [sky, quiapo, geist] = await Promise.all([
    readFile(join(process.cwd(), "public/img/cosmic-background.jpg"), "base64"),
    readFile(join(process.cwd(), "app/fonts/QuiapoFree.ttf")),
    // next/og's own default font. Passing any font replaces the default, so it's loaded by hand.
    readFile(join(process.cwd(), "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        {/* satori draws a plain <img>, not next/image */}
        <img
          src={`data:image/jpeg;base64,${sky}`}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%" }}
        />
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", backgroundImage: MIDDAY_TINT }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ fontFamily: "Quiapo", fontSize: 180, lineHeight: 1, letterSpacing: 5, color: "#0e0642" }}>ISA23</div>
          <div style={{ fontFamily: "Geist", fontSize: 40, marginTop: 28, color: "#352b60" }}>{site.heroTagline}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geist, style: "normal", weight: 400 },
        { name: "Quiapo", data: quiapo, style: "normal", weight: 400 },
      ],
    },
  );
}
