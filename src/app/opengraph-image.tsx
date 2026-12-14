import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630
};
export const contentType = "image/png";

function getMascotDataUrl() {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "assets",
      "mascots",
      "fortune-god-3d.jpg"
    );
    const buffer = fs.readFileSync(filePath);
    return `data:image/jpeg;base64,${buffer.toString("base64")}`;
  } catch {
    return "";
  }
}

export default async function OpenGraphImage() {
  const mascotSrc = getMascotDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background:
            "linear-gradient(135deg, #EBFDFE 0%, #B8F2FA 50%, #6AD7EA 100%)",
          padding: "56px 72px",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: "sans-serif",
          overflow: "hidden"
        }}
      >
        {/* Soft Misty Light Cyan Mountain Layers */}
        <div
          style={{
            position: "absolute",
            bottom: -110,
            left: -60,
            width: 720,
            height: 290,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.55)"
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -140,
            right: -80,
            width: 780,
            height: 340,
            borderRadius: "50%",
            background: "rgba(0, 155, 178, 0.16)"
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 430,
            width: 130,
            height: 130,
            borderRadius: "50%",
            background: "rgba(255, 250, 235, 0.72)"
          }}
        />

        {/* Left Copy Column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: "660px",
            zIndex: 10
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: "rgba(255, 255, 255, 0.88)",
              borderRadius: "999px",
              padding: "10px 24px",
              fontSize: 22,
              fontWeight: 700,
              color: "#006D82",
              alignSelf: "flex-start",
              border: "2px solid rgba(214, 172, 97, 0.45)"
            }}
          >
            AI EASTERN WISDOM DECISION SYSTEM
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: 60,
              fontWeight: 800,
              color: "#07384C",
              lineHeight: 1.15
            }}
          >
            AI 东方智慧决策系统
          </div>

          <div
            style={{
              marginTop: 14,
              fontSize: 30,
              fontWeight: 700,
              color: "#006D82"
            }}
          >
            AI Eastern Wisdom Decision System
          </div>

          <div
            style={{
              marginTop: 18,
              fontSize: 24,
              color: "#496B79",
              lineHeight: 1.5
            }}
          >
            探索东方智慧 · 每日运势 · 精选好物 · 专业课程 · 团队体验
          </div>

          <div
            style={{
              marginTop: 32,
              display: "flex",
              gap: "14px"
            }}
          >
            {["普通会员", "VIP会员", "推广会员", "团队领导"].map((tag) => (
              <div
                key={tag}
                style={{
                  background: "rgba(255,255,255,0.88)",
                  color: "#07384C",
                  padding: "8px 20px",
                  borderRadius: "999px",
                  fontSize: 20,
                  fontWeight: 600,
                  border: "1px solid rgba(0, 155, 178, 0.25)"
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>

        {/* Right 3D Fortune God Mascot */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10
          }}
        >
          <div
            style={{
              width: 360,
              height: 360,
              borderRadius: "50%",
              overflow: "hidden",
              border: "10px solid rgba(255, 255, 255, 0.92)",
              boxShadow: "0 20px 50px rgba(0, 109, 130, 0.22)",
              display: "flex",
              background: "#DDF9FC"
            }}
          >
            {mascotSrc ? (
              <img
                src={mascotSrc}
                alt="3D Fortune God"
                width={360}
                height={360}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : null}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
