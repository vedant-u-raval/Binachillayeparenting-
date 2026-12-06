import { ImageResponse } from "next/og";
import { formatPrice, mainProduct } from "@/data/products";
import { site } from "@/lib/site";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1b3a",
          color: "#fff8ec",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#bcc6dc" }}>{site.name}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>
            Homework ki ladai band.
          </div>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.02, color: "#f28c28", letterSpacing: -2 }}>
            Bina chillaye.
          </div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 28, color: "#bcc6dc" }}>
            Calm parenting, exact words. Hinglish + English PDF guide.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              background: "#f28c28",
              color: "#0b1b3a",
              fontSize: 32,
              fontWeight: 700,
              padding: "14px 30px",
              borderRadius: 999,
            }}
          >
            {`${mainProduct.name.split(":")[0]} · ${formatPrice(mainProduct.price)}`}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#bcc6dc" }}>{site.instagramHandle}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
