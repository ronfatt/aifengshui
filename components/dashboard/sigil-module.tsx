"use client";

import { useEffect, useState } from "react";
import { Archive, Download, Eye, Sparkles } from "lucide-react";
import { CeremonialLoader } from "@/components/ceremonial-loader";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { StatusPill } from "@/components/shell";
import { EmptyStateCard } from "@/components/dashboard/shared";
import { useCreditConfirm } from "@/components/dashboard/credit-confirm-sheet";

const sigilStorageKey = "ai-fengshui-sigil-vault";
const recentModulesStorageKey = "ai-fengshui-recent-modules";
const sigilCost = 128;

type SigilArtifact = {
  id: string;
  title: string;
  hash: string;
  path: string;
  gridPath?: string;
  ornamentPath: string;
  dots: { x: number; y: number }[];
  createdAt: string;
  cost: number;
  refinedIntent?: string;
  symbolMeaning?: string;
  activationGuide?: string;
  actionAnchor?: string;
  reflectionPrompt?: string;
  avoidNote?: string;
  energyNotes?: string[];
  aiGenerated?: boolean;
};


function normalizeIntent(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, "")
    .toUpperCase();
}

function distillSigilIntent(input: string) {
  const normalized = normalizeIntent(input);
  const seen = new Set<string>();
  const vowels = new Set(["A", "E", "I", "O", "U"]);
  const chars = Array.from(normalized).filter((char) => {
    if (seen.has(char) || vowels.has(char)) {
      return false;
    }

    seen.add(char);
    return true;
  });

  return chars.slice(0, 18).join("") || "SIGIL";
}

function getIntentGuidance(input: string) {
  const trimmed = input.trim();
  const scarcityPatterns = ["我想要", "我希望", "我不要", "我不想", "缺", "没有", "摆脱", "害怕", "担心"];
  const matched = scarcityPatterns.find((pattern) => trimmed.includes(pattern));

  if (!trimmed) {
    return {
      ok: false,
      message: "请先写下一个明确、肯定、现在式的意图。",
      suggestion: "我稳定地吸引高质量合作机会"
    };
  }

  if (matched) {
    return {
      ok: false,
      message: `检测到“${matched}”这类匮乏或否定表达。Sigil 更适合使用已经发生的肯定句。`,
      suggestion: trimmed
        .replace(/我想要|我希望/g, "我正在")
        .replace(/我不要|我不想|摆脱/g, "我选择")
        .replace(/缺|没有/g, "拥有")
        .replace(/害怕|担心/g, "稳定面对")
    };
  }

  return {
    ok: true,
    message: "意图表达合格：明确、肯定、适合生成符印。",
    suggestion: trimmed
  };
}

function hashIntent(input: string) {
  let hash = 2166136261;

  for (const char of Array.from(input)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
}

function svgCirclePath(cx: number, cy: number, radius: number) {
  return `M ${cx + radius} ${cy} A ${radius} ${radius} 0 1 1 ${cx - radius} ${cy} A ${radius} ${radius} 0 1 1 ${cx + radius} ${cy}`;
}

function polarPoint(cx: number, cy: number, radius: number, degree: number) {
  const radian = (degree * Math.PI) / 180;

  return {
    x: Number((cx + Math.cos(radian) * radius).toFixed(2)),
    y: Number((cy + Math.sin(radian) * radius).toFixed(2))
  };
}

function svgPolygonPath(points: { x: number; y: number }[], close = true) {
  return points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ") + (close ? " Z" : "");
}

function buildSigilPath(distilled: string, hash: string) {
  const chars = Array.from(distilled);
  const seed = parseInt(hash.slice(0, 8), 16) || 1;
  const centerX = 120;
  const centerY = 120;
  const sourceChars = chars.length >= 3 ? chars : Array.from(`${distilled}SACREDGEOMETRY`).slice(0, 10);
  const radii = [34, 56, 78];
  const sectors = [-90, -60, -30, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270];
  const leftDegrees = [150, 180, 210, 240];
  const start = polarPoint(centerX, centerY, 78, -90);
  const finish = polarPoint(centerX, centerY, 78, 90);
  const leftDots = sourceChars.slice(0, 3).map((char, index) => {
    const code = char.charCodeAt(0);
    return polarPoint(centerX, centerY, radii[(code + index + seed) % radii.length], leftDegrees[(code + seed + index) % leftDegrees.length]);
  });
  const rightDots = leftDots
    .map((dot) => ({
      x: Number((centerX + (centerX - dot.x)).toFixed(2)),
      y: dot.y
    }))
    .reverse();
  const centerGate = sourceChars[3]
    ? polarPoint(centerX, centerY, radii[(sourceChars[3].charCodeAt(0) + seed) % radii.length], sectors[(sourceChars[3].charCodeAt(0) + seed) % sectors.length])
    : { x: centerX, y: centerY };
  const lowerGate = sourceChars[4]
    ? polarPoint(centerX, centerY, 56, sectors[(sourceChars[4].charCodeAt(0) + seed + 5) % sectors.length])
    : { x: centerX, y: centerY + 56 };
  const dots = [start, ...leftDots, centerGate, ...rightDots, lowerGate, finish].reduce<{ x: number; y: number }[]>((items, dot) => {
    const exists = items.some((item) => Math.abs(item.x - dot.x) < 4 && Math.abs(item.y - dot.y) < 4);
    return exists ? items : [...items, dot];
  }, []);
  const linePath = dots.map((dot, index) => `${index === 0 ? "M" : "L"} ${dot.x} ${dot.y}`).join(" ");
  const end = dots[dots.length - 1];
  const endMark = `M ${end.x - 13} ${end.y} L ${end.x + 13} ${end.y}`;
  const outerStar = svgPolygonPath(Array.from({ length: 12 }, (_, index) => polarPoint(centerX, centerY, index % 2 === 0 ? 101 : 88, -90 + index * 30)));
  const hexagon = svgPolygonPath(Array.from({ length: 6 }, (_, index) => polarPoint(centerX, centerY, 78, -90 + index * 60)));
  const triangleUp = svgPolygonPath([polarPoint(centerX, centerY, 64, -90), polarPoint(centerX, centerY, 64, 30), polarPoint(centerX, centerY, 64, 150)]);
  const triangleDown = svgPolygonPath([polarPoint(centerX, centerY, 64, 90), polarPoint(centerX, centerY, 64, 210), polarPoint(centerX, centerY, 64, 330)]);
  const vesicaCircles = Array.from({ length: 6 }, (_, index) => {
    const point = polarPoint(centerX, centerY, 34, -90 + index * 60);
    return svgCirclePath(point.x, point.y, 34);
  }).join(" ");
  const radialLines = Array.from({ length: 12 }, (_, index) => {
    const inner = polarPoint(centerX, centerY, 22, -90 + index * 30);
    const outer = polarPoint(centerX, centerY, 96, -90 + index * 30);
    return `M ${inner.x} ${inner.y} L ${outer.x} ${outer.y}`;
  }).join(" ");
  const gridPath = [
    svgCirclePath(centerX, centerY, 34),
    svgCirclePath(centerX, centerY, 56),
    svgCirclePath(centerX, centerY, 78),
    svgCirclePath(centerX, centerY, 96),
    vesicaCircles,
    outerStar,
    hexagon,
    radialLines
  ].join(" ");
  const topCircle = svgCirclePath(dots[0].x, dots[0].y, 8.5);
  const centerCircle = svgCirclePath(centerX, centerY, 18);
  const lowerCircle = svgCirclePath(centerX, centerY + 56, 13);
  const sideCircles = [polarPoint(centerX, centerY, 66, 180), polarPoint(centerX, centerY, 66, 0)]
    .map((point) => svgCirclePath(point.x, point.y, 15))
    .join(" ");
  const verticalAxis = `M ${centerX} 42 L ${centerX} 198`;
  const horizontalAxis = `M ${centerX - 78} ${centerY} L ${centerX + 78} ${centerY}`;
  const goldenArc =
    seed % 2 === 0
      ? `M 74 155 A 72 72 0 0 1 166 85 M 74 85 A 72 72 0 0 0 166 155`
      : `M 88 62 A 62 62 0 0 1 152 62 M 88 178 A 62 62 0 0 0 152 178`;

  return {
    path: `${linePath} ${endMark}`,
    gridPath,
    ornamentPath: `${triangleUp} ${triangleDown} ${topCircle} ${centerCircle} ${lowerCircle} ${sideCircles} ${verticalAxis} ${horizontalAxis} ${goldenArc}`,
    dots
  };
}

function createSigilArtifact(intent: string): SigilArtifact {
  const distilled = distillSigilIntent(intent);
  const hash = hashIntent(`${intent}-${Date.now()}`);
  const { path, gridPath, ornamentPath, dots } = buildSigilPath(distilled, hash);

  return {
    id: `sigil-${Date.now()}`,
    title: `符印 ${hash.slice(0, 4)}`,
    hash,
    path,
    gridPath,
    ornamentPath,
    dots,
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    cost: sigilCost
  };
}

function downloadSigil(artifact: SigilArtifact) {
  const nodeDots = artifact.dots.filter((_, index) => index === 0 || index === artifact.dots.length - 1 || index % 2 === 0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.05" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="goldAura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E8D4A8" stop-opacity=".22"/><stop offset="70%" stop-color="#C79A54" stop-opacity=".06"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs><rect width="240" height="240" fill="#ffffff"/><rect width="240" height="240" fill="url(#goldAura)"/><path d="${artifact.gridPath || ""}" fill="none" stroke="#C79A54" stroke-opacity=".16" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/><circle cx="120" cy="120" r="96" fill="none" stroke="#C79A54" stroke-opacity=".74" stroke-width="2.4"/><circle cx="120" cy="120" r="78" fill="none" stroke="#C79A54" stroke-opacity=".32" stroke-width="1.2"/><path d="${artifact.ornamentPath || ""}" fill="none" stroke="#C79A54" stroke-opacity=".74" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="${artifact.path}" fill="none" stroke="#9B741C" stroke-opacity=".98" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#goldGlow)"/>${nodeDots
    .map((dot) => `<circle cx="${dot.x}" cy="${dot.y}" r="5.3" fill="#C79A54" stroke="#ffffff" stroke-width="1.8"/>`)
    .join("")}</svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${artifact.title}-${artifact.hash}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}


function SigilPreview({ artifact }: { artifact: SigilArtifact }) {
  const nodeDots = artifact.dots.filter((_, index) => index === 0 || index === artifact.dots.length - 1 || index % 2 === 0);

  return (
    <svg viewBox="0 0 240 240" className="size-full">
      <defs>
        <filter id={`gold-glow-${artifact.id}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.05" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={`gold-aura-${artifact.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C79A54" stopOpacity="0.13" />
          <stop offset="72%" stopColor="#C79A54" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="240" fill="#ffffff" />
      <rect width="240" height="240" fill={`url(#gold-aura-${artifact.id})`} />
      <path
        d={artifact.gridPath || ""}
        fill="none"
        stroke="#C79A54"
        strokeOpacity="0.16"
        strokeWidth="0.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="120" cy="120" r="96" fill="none" stroke="#C79A54" strokeOpacity="0.74" strokeWidth="2.4" />
      <circle cx="120" cy="120" r="78" fill="none" stroke="#C79A54" strokeOpacity="0.32" strokeWidth="1.2" />
      <path
        d={artifact.ornamentPath || ""}
        fill="none"
        stroke="#C79A54"
        strokeOpacity="0.74"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={artifact.path}
        fill="none"
        stroke="#9B741C"
        strokeOpacity="0.98"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#gold-glow-${artifact.id})`}
      />
      {nodeDots.map((dot, index) => (
        <circle
          key={`${artifact.id}-node-${index}`}
          cx={dot.x}
          cy={dot.y}
          r="5.3"
          fill="#C79A54"
          stroke="#ffffff"
          strokeWidth="1.8"
        />
      ))}
    </svg>
  );
}

export function SigilModule({
  points,
  onSpendPoints,
}: {
  points: number;
  onSpendPoints: (amount: number, source?: string, description?: string) => boolean;
}) {
  const { requestConfirm } = useCreditConfirm();
  const [mobileView, setMobileView] = useState<"create" | "preview">("create");
  const [intent, setIntent] = useState("I AM EARNING STEADY MONEY EVERY WEEK");
  const [artifacts, setArtifacts] = useState<SigilArtifact[]>([]);
  const [selectedArtifact, setSelectedArtifact] = useState<SigilArtifact | null>(null);
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const intentGuidance = getIntentGuidance(intent);

  useEffect(() => {
    const stored = window.localStorage.getItem(sigilStorageKey);

    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as SigilArtifact[];
      setArtifacts(parsed);
      setSelectedArtifact(parsed[0] || null);
    } catch {
      window.localStorage.removeItem(sigilStorageKey);
    }
  }, []);

  async function getSigilAccessToken() {
    const supabase = createBrowserSupabaseClient();

    if (!supabase) return "";

    const {
      data: { session }
    } = await supabase.auth.getSession();

    return session?.access_token || "";
  }

  async function handleGenerateSigil() {
    if (isGenerating) return;

    const cleanIntent = intent.trim();

    if (!intentGuidance.ok) {
      setError(intentGuidance.message);
      return;
    }

    if (points < sigilCost) {
      setError(`点数不足，生成符印需要 ${sigilCost} 点。`);
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const baseArtifact = createSigilArtifact(cleanIntent);
      const accessToken = await getSigilAccessToken();

      if (!accessToken) {
        setError("请先登录会员账号，再生成 AI 符印解读。");
        return;
      }

      const response = await fetch("/api/sigil", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          intent: cleanIntent,
          artifact: baseArtifact
        })
      });

      const data = (await response.json().catch(() => ({}))) as {
        artifact?: Partial<SigilArtifact>;
        error?: string;
      };

      if (!response.ok || !data.artifact) {
        setError(data.error || "AI 符印解读暂时无法生成，请稍后再试。本次未扣点。");
        return;
      }

      const generated: SigilArtifact = {
        ...baseArtifact,
        ...data.artifact,
        id: baseArtifact.id,
        title: baseArtifact.title,
        hash: baseArtifact.hash,
        path: baseArtifact.path,
        gridPath: baseArtifact.gridPath,
        ornamentPath: baseArtifact.ornamentPath,
        dots: baseArtifact.dots,
        createdAt: baseArtifact.createdAt,
        cost: baseArtifact.cost
      };

      const confirmed = await requestConfirm({
        cost: sigilCost,
        action: "AI 生成 Sigil 能量符印",
        points
      });
      if (!confirmed || !onSpendPoints(sigilCost, "sigil_generation", "AI 生成 Sigil 符印")) {
        setError("已取消生成符印，未扣点。");
        return;
      }

      const nextArtifacts = [generated, ...artifacts].slice(0, 9);
      setArtifacts(nextArtifacts);
      setSelectedArtifact(generated);
      setMobileView("preview");
      setIntent("");
      setError("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.localStorage.setItem(sigilStorageKey, JSON.stringify(nextArtifacts));
    } catch {
      setError("AI 符印解读载入失败，请检查网络或稍后再试。本次未扣点。");
    } finally {
      setIsGenerating(false);
    }
  }

  const sigilPresets = [
    { label: "💰 招财聚宝", text: "I AM EARNING STEADY MONEY EVERY WEEK" },
    { label: "🛡️ 平安护身", text: "I AM CALM FOCUSED AND PROTECTED" },
    { label: "❤️ 贵人桃花", text: "I ATTRACT LOYAL PARTNERS AND HARMONY" },
    { label: "🎯 专注破局", text: "I EXECUTE MY GOALS WITH CLARITY" }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0D1012]/90 p-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("create")}
          className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition ${
            mobileView === "create"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70"
          }`}
        >
          ✨ 生成符印
        </button>
        <button
          type="button"
          onClick={() => setMobileView("preview")}
          className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition ${
            mobileView === "preview"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70"
          }`}
        >
          🔮 查看符印 ({artifacts.length})
        </button>
      </div>

      <section className="grid gap-5 lg:grid-cols-[0.86fr_1.14fr]">
        <div className={`rounded-2xl border border-white/10 bg-[#0D1012]/90 p-4 shadow-sm sm:p-5 ${mobileView === "create" ? "block" : "hidden lg:block"}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Sigil Studio</p>
              <h2 className="mt-0.5 text-xl font-bold text-white sm:text-2xl">符印生成器</h2>
            </div>
            <StatusPill>{sigilCost} 点 / 次</StatusPill>
          </div>

          <div className="mt-4">
            <p className="text-xs font-bold text-white/80">1. 点击选择意图模板</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {sigilPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setIntent(preset.text);
                    setError("");
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition active:scale-95 ${
                    intent === preset.text
                      ? "border-[#C79A54] bg-[#C79A54]/15 text-[#FFF0D0]"
                      : "border-white/10 bg-[#13171A] text-white/80 hover:border-white/20"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="sigil-intent" className="text-xs font-bold text-white/80">
              2. 意图句（可直接使用模板）
            </label>
          <textarea
            id="sigil-intent"
            value={intent}
            onChange={(event) => setIntent(event.target.value)}
            className="mt-2 min-h-28 w-full rounded border border-white/15 bg-[#13171A] px-4 py-3 text-sm outline-none focus:border-[#063F4A] text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
            placeholder="例如：I AM EARNING STEADY MONEY EVERY WEEK"
          />
          <div
            className={`mt-3 rounded border p-3 text-sm ${
              intentGuidance.ok ? "border-[#063F4A]/20 bg-[#C79A54]/15 text-[#E8D4A8]" : "border-[#C79A54]/45 bg-[#C79A54]/10 text-white/90 font-semibold"
            }`}
          >
            <p className="font-semibold text-white font-bold">{intentGuidance.ok ? "意图检查通过" : "意图需要改写"}</p>
            <p className="mt-1 text-xs leading-5">{intentGuidance.message}</p>
            {!intentGuidance.ok ? (
              <button
                type="button"
                onClick={() => setIntent(intentGuidance.suggestion)}
                className="mt-2 rounded bg-[#0D1012]/90 px-3 py-1.5 text-xs font-semibold text-[#E8D4A8]"
              >
                使用建议句：{intentGuidance.suggestion}
              </button>
            ) : null}
          </div>
        </div>

        {error ? <p className="mt-3 rounded border border-rose-500/30 bg-rose-500/15 p-3 text-sm text-rose-200">{error}</p> : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleGenerateSigil}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded bg-[#1495A0] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F7F88] disabled:cursor-not-allowed disabled:bg-[#8CA3A7]"
          >
            {isGenerating ? "AI 正在解读符印..." : `消耗 ${sigilCost} 点生成 AI 符印`} <Sparkles className="size-4" />
          </button>
          <span className="text-sm text-white/75 font-medium">当前点数：{points.toLocaleString("en-US")} 点</span>
        </div>

        <div className="mt-6 rounded border border-white/10 bg-[#13171A] p-4">
          <div className="flex items-center gap-2">
            <Archive className="size-4 text-[#E8D4A8]" />
            <h3 className="font-semibold text-white font-bold">符印档案</h3>
          </div>
          <div className="mt-3 grid gap-2">
            {artifacts.length ? (
              artifacts.map((artifact) => (
                <button
                  key={artifact.id}
                  type="button"
                  onClick={() => {
                    setSelectedArtifact(artifact);
                    setMobileView("preview");
                  }}
                  className={`flex items-center justify-between gap-3 rounded border p-3 text-left ${
                    selectedArtifact?.id === artifact.id ? "border-[#C79A54] bg-[#0D1012]/90" : "border-white/10 bg-[#13171A]"
                  }`}
                >
                  <span>
                    <span className="block text-sm font-semibold">{artifact.title}</span>
                    <span className="block text-xs text-white/60 font-medium">{artifact.createdAt} · {artifact.cost} 点</span>
                  </span>
                  <Eye className="size-4 text-white/38" />
                </button>
              ))
            ) : (
              <EmptyStateCard
                icon={Sparkles}
                title="还没有符印"
                desc="输入一句正向、肯定、现在式的意图，即可生成第一枚专属金色符印。"
                action="套用示例意图"
                onAction={() => {
                  setIntent("I AM CALM FOCUSED AND PROTECTED");
                  setError("");
                }}
              />
            )}
          </div>
        </div>
      </div>

      <div className={`rounded-2xl border border-[#C79A54]/30 bg-[#0D1012]/90 p-4 text-white shadow-sm sm:p-5 ${mobileView === "preview" ? "block" : "hidden lg:block"}`}>
        {selectedArtifact ? (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-white/60 font-medium">Generated Sigil</p>
                <h3 className="mt-2 text-2xl font-semibold text-white font-bold">{selectedArtifact.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => downloadSigil(selectedArtifact)}
                className="inline-flex items-center gap-2 rounded bg-[#C79A54] px-4 py-2 text-sm font-semibold text-white shadow-sm"
              >
                <Download className="size-4" /> 下载 SVG
              </button>
            </div>

            <div className="mx-auto mt-6 aspect-square max-w-sm overflow-hidden rounded border border-[#C79A54]/30 bg-[#0D1012]/90 shadow-sm">
              <SigilPreview artifact={selectedArtifact} />
            </div>

            <div className="mt-5 rounded border border-[#C79A54]/30 bg-[#C79A54]/10 p-4">
              <p className="text-sm font-semibold text-[#C79A54]">激活建议</p>
              <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">
                {selectedArtifact.activationGuide ||
                  "进入专注或冥想状态后凝视符印 30-60 秒。完成后不要反复追问原始意图，让符号从显意识退场，把它当作行动提醒的视觉锚点。"}
              </p>
              <p className="mt-2 text-xs leading-5 text-white/60 font-medium">
                心理学视角：抽象图像降低理性怀疑干扰，让意图以视觉形式进入潜意识记忆。
              </p>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <div className="rounded border border-[#063F4A]/15 bg-[#13171A] p-4 md:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D4A8]">AI Symbol Reading</p>
                <h4 className="mt-2 font-semibold text-[#E8D4A8] text-white font-bold">AI 符印解读</h4>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">
                  {selectedArtifact.symbolMeaning ||
                    "生成后，系统会把符印解释为一个可执行的心理锚点，帮助用户把抽象意图落实到每天的行动。"}
                </p>
              </div>
              <div className="rounded border border-[#C79A54]/25 bg-[#13171A] p-4">
                <p className="text-xs font-semibold text-[#C79A54]">净化意图</p>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedArtifact.refinedIntent || "保持正向、现在式、无匮乏感的意图表达。"}</p>
              </div>
              <div className="rounded border border-[#C79A54]/25 bg-[#13171A] p-4">
                <p className="text-xs font-semibold text-[#C79A54]">行动锚点</p>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedArtifact.actionAnchor || "今天做一个能呼应此意图的小行动。"}</p>
              </div>
              <div className="rounded border border-white/10 bg-[#0D1012]/90 p-4 md:col-span-2">
                <p className="text-xs font-semibold text-[#E8D4A8]">觉察问题</p>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedArtifact.reflectionPrompt || "我今天可以用哪个具体动作，让这个意图更接近现实？"}</p>
                {selectedArtifact.energyNotes?.length ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {selectedArtifact.energyNotes.map((note) => (
                      <p key={note} className="rounded bg-[#13171A] px-3 py-2 text-xs leading-5 text-white/90 font-semibold">
                        {note}
                      </p>
                    ))}
                  </div>
                ) : null}
                <p className="mt-3 text-xs leading-5 text-white/60 font-medium">
                  {selectedArtifact.avoidNote || "提醒：符印是专注与行动工具，不替代现实规划、沟通和执行。"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <EmptyStateCard
            icon={Sparkles}
            title="等待生成符印"
            desc="生成后这里会显示神圣几何风格的金色符印，并提供 SVG 下载。"
          />
        )}
      </div>
      <CeremonialLoader
        isOpen={isGenerating}
        title="正在显化 Sigil 能量符印..."
        subtitle="结合您输入的意图文字，运用神圣几何与灵性粒子进行符印铸造"
      />
      </section>
    </div>
  );
}

