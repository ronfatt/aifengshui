"use client";

import type { ReactNode } from "react";
import { Download, X } from "lucide-react";
import { getMingliCalendar } from "@/lib/mingli-calendar";
import type { MemberProfile } from "@/lib/member-profile";
import { EmptyStateCard, getAutoLunarDate, getChineseHourBranch, preferProfileDate, preferProfileTime } from "@/components/dashboard/shared";
import {
  type BaziReportInput,
  type IntegratedReportInput,
  type MeihuaReportInput,
  type NumerologyReportInput,
  type SavedReport,
  type ZiweiReportInput,
  baziDisclaimer,
  baziStemElements,
  downloadReportJpg,
  downloadReportSvg,
  formatStructuredReportContent,
  reduceNumerologyNumber,
  reportTemplateType,
  focusLabels,
  getAnnualLuckRows,
  getBaziElementRows,
  getBaziPillars,
  getBaziScoreRows,
  getBirthDigits,
  getMeihuaHexagramLines,
  getMeihuaScoreRows,
  getNumerologyAnnualRows,
  getNumerologyCore,
  getNumerologyCycleRows,
  getNumerologyEnergyRows,
  getNumerologyMeaning,
  getNumerologyScoreRows,
  getTenYearLuckRows,
  getZiweiAnnualRows,
  getZiweiLuckRows,
  getZiweiPalaceRows,
  getZiweiScoreRows,
  integratedFocusLabels,
  meihuaCategoryLabels,
  meihuaDisclaimer,
  normalizedReportContent,
  numerologyDisclaimer,
  numerologyFocusLabels,
  reportDecisionChecklist,
  reportExecutiveSummary,
  reportKeyConclusionCards,
  reportPeopleGuide,
  reportProfessionalMetrics,
  reportRiskRadar,
  reportSevenDayPlan,
  reportSolutionStack,
  reportSubjectName,
  reportTableOfContents,
  reportTimingBoard,
  reportWealthRadar,
  visibleReportSections,
  ziweiDisclaimer,
  ziweiFocusLabels
} from "@/components/dashboard/report-helpers";

export function HexagramLines({ lines }: { lines: number[] }) {
  return (
    <div className="grid justify-center gap-3 py-4">
      {lines.map((solid, index) => (
        <div key={`${solid}-${index}`} className="flex justify-center gap-3">
          {solid ? (
            <span className="h-2 w-36 rounded bg-[#102F38] text-[#0F172A] font-bold" />
          ) : (
            <>
              <span className="h-2 w-16 rounded bg-[#102F38] text-[#0F172A] font-bold" />
              <span className="h-2 w-16 rounded bg-[#102F38] text-[#0F172A] font-bold" />
            </>
          )}
        </div>
      ))}
    </div>
  );
}


export function BaziReportPanel({ report, memberProfile }: { report: SavedReport; memberProfile: MemberProfile }) {
  const baziInput = report.metadata?.baziInput;
  const analysis = report.metadata?.baziAnalysis;
  const pillars = getBaziPillars(baziInput);
  const elements = analysis?.elementScores?.length
    ? analysis.elementScores.map((item) => ({
        element: item.element,
        value: item.percentage,
        tone: `${item.level} · ${item.meaning}`
      }))
    : getBaziElementRows(pillars);
  const luckRows = analysis?.luckPillars?.length
    ? analysis.luckPillars.map((row) => [row.ageRange, row.yearRange, row.ganZhi[0] || "-", row.ganZhi[1] || "-", row.tenGod, `${row.theme}：${row.advice}`])
    : getTenYearLuckRows();
  const annualRows = analysis?.annualLuck?.length
    ? analysis.annualLuck.map((row) => ({ ...row, stemBranch: row.ganZhi }))
    : getAnnualLuckRows();
  const scoreRows = getBaziScoreRows();
  const displayName = baziInput?.fullName || memberProfile.name;
  const displayBirthDate = baziInput?.birthDate || memberProfile.birthDate;
  const displayBirthTime = baziInput?.birthTime || memberProfile.birthTimeLabel;
  const displayBirthLocation = baziInput?.birthLocation || memberProfile.region;
  const dayMaster = analysis ? `${analysis.dayMaster}${analysis.dayMasterElement} · ${analysis.dayMasterStrength}` : `${pillars[2]?.stem || "待"}${baziStemElements[pillars[2]?.stem] || ""}`;
  const usefulGods = analysis?.usefulGods?.join("、") || "木、水";
  const avoidGods = analysis?.avoidGods?.join("、") || "火、土";
  const tenGodFocus = analysis?.tenGodDistribution?.slice(0, 4) || [];
  const interactionFocus = analysis?.interactions?.slice(0, 4) || [];
  const structureNotes = analysis?.structureNotes?.slice(0, 4) || [];
  const conicStops = elements.reduce(
    (state, item, index) => {
      const colors = ["#C79A54", "#1495A0", "#9ED8DF", "#B91C1C", "#E8D4A8"];
      const next = state.current + item.value;
      state.parts.push(`${colors[index]} ${state.current}% ${next}%`);
      state.current = next;
      return state;
    },
    { current: 0, parts: [] as string[] }
  );
  const pieStyle = {
    background: `conic-gradient(${conicStops.parts.join(", ")})`
  };

  return (
    <div className="grid gap-4">
      <section className="overflow-hidden rounded-[1.75rem] border border-[#C79A54]/28 bg-[#0B1020] p-4 text-white shadow-[0_28px_80px_rgba(6,63,74,0.24)] sm:p-6">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#C79A54]">Bazi Destiny Console</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-wide text-[#F7E7A6] sm:text-4xl text-[#0F172A] font-bold">八字论命系统</h3>
          <p className="mt-2 text-xs tracking-[0.28em] text-white/70 font-medium">天干地支 · 五行能量 · 大运流程 · AI 命盘推演</p>
        </div>

        <div className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
          <aside className="grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#F7E7A6] to-[#C79A54] text-sm font-bold text-[#0B1020]">壹</span>
                <div>
                  <p className="font-semibold text-white">命盘输入</p>
                  <p className="text-xs text-white/70 font-medium">自动排盘 · 节气校准 · 出生资料</p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 text-sm">
                {[
                  ["姓名", displayName],
                  ["出生", `${displayBirthDate} ${displayBirthTime || "未填时辰"}`],
                  ["地点", displayBirthLocation || "未填写"],
                  ["日主", dayMaster]
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-[#080D1A] px-3 py-3">
                    <p className="text-xs text-white/38">{label}</p>
                    <p className="mt-1 font-semibold text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#F7E7A6] to-[#C79A54] text-sm font-bold text-[#0B1020]">肆</span>
                <div>
                  <p className="font-semibold text-white">分析主题</p>
                  <p className="text-xs text-white/70 font-medium">当前重点 · 喜忌 · 风险边界</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[focusLabels[baziInput?.focus || "career"], `喜用：${usefulGods}`, `忌神：${avoidGods}`, "十神", "大运", "流年"].map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-[#080D1A] px-3 py-2 text-xs font-semibold text-white/72">{tag}</span>
                ))}
              </div>
            </div>
          </aside>

          <main className="rounded-2xl border border-white/10 bg-white/[0.045] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#F7E7A6] to-[#C79A54] text-sm font-bold text-[#0B1020]">命</span>
                <div>
                  <p className="text-xl font-semibold text-white">命盘详情</p>
                  <p className="text-xs text-white/70 font-medium">四柱 · 藏干 · 十神 · 纳音</p>
                </div>
              </div>
              <p className="text-xs text-white/70 font-medium">{displayBirthDate} · {baziInput?.gender || "未填"} · {dayMaster}</p>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-4">
              {pillars.map((pillar) => (
                <div key={`console-${pillar.label}`} className="rounded-xl border border-white/10 bg-[#070B16] p-4 text-center shadow-[inset_0_0_0_1px_rgba(199,154,84,0.08)]">
                  <p className="text-sm font-semibold text-[#C79A54]">{pillar.label}</p>
                  <div className="mt-3 rounded-lg border border-white/8 bg-black/20 px-3 py-4">
                    <p className="text-xs text-white/70 font-medium">{pillar.tenGods.split(" ")[0] || "十神"}</p>
                    <p className="mt-1 text-5xl font-semibold text-[#F7E7A6] text-[#0F172A] font-bold">{pillar.stem}</p>
                    <p className="mt-1 text-5xl font-semibold text-[#9ED8DF] text-[#0F172A] font-bold">{pillar.branch}</p>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-white/70 font-medium">{pillar.hiddenStems} · {pillar.naYin}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-5 xl:grid-cols-[0.82fr_1.18fr]">
              <div className="rounded-xl border border-white/10 bg-[#070B16] p-4">
                <p className="text-sm font-semibold text-[#F7E7A6]">五行能量分布</p>
                <div className="mt-4 grid gap-3">
                  {elements.map((item, index) => {
                    const palette = ["#87D68D", "#F36B5F", "#D6B239", "#F7D56F", "#82B7E6"];
                    return (
                      <div key={`console-${item.element}`} className="grid grid-cols-[32px_1fr_38px] items-center gap-3 text-xs">
                        <span className="font-semibold text-white/72">{item.element}</span>
                        <span className="h-3 rounded-full bg-black/40 text-[#0F172A] font-bold">
                          <span className="block h-full rounded-full text-[#0F172A] font-bold" style={{ width: `${Math.max(item.value, 5)}%`, backgroundColor: palette[index % palette.length] }} />
                        </span>
                        <span className="text-right text-white/70 font-medium">{item.value}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#070B16] p-4">
                <p className="text-sm font-semibold text-[#F7E7A6]">大运流程</p>
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-soft lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
                  {luckRows.slice(0, 6).map((row, index) => (
                    <div key={`console-luck-${row.join("-")}`} className={`min-w-[118px] rounded-lg border px-3 py-3 text-center lg:min-w-0 ${index === 4 ? "border-[#C79A54] bg-[#C79A54]/12" : "border-white/10 bg-black/20"}`}>
                      <p className="text-[11px] text-white/70 font-medium">{row[0]}</p>
                      <p className="mt-2 text-lg font-semibold text-white">{row[2]}{row[3]}</p>
                      <p className="mt-1 text-[10px] text-[#C79A54] text-[#0F172A] font-bold">{row[1]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </main>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">一、八字排盘</h4>
            <span className="text-sm font-semibold text-[#063F4A]">日主：{dayMaster}</span>
          </div>
          <div className="mt-4 grid gap-3 text-center sm:grid-cols-2 xl:grid-cols-4">
            {pillars.map((pillar) => (
              <div key={pillar.label} className="overflow-hidden rounded border border-[#C79A54]/35 bg-white">
                <p className="bg-[#F5FAFA] py-2 text-sm font-semibold">{pillar.label}</p>
                <p className="py-3 text-5xl font-semibold text-[#C79A54] text-[#0F172A] font-bold">{pillar.stem}</p>
                <p className="py-3 text-5xl font-semibold text-[#7A1F16] text-[#0F172A] font-bold">{pillar.branch}</p>
                <div className="border-t border-[#C79A54]/25 px-2 py-3 text-xs leading-5 text-[#1E293B] font-semibold">
                  <p>藏干：{pillar.hiddenStems}</p>
                  <p>十神：{pillar.tenGods}</p>
                  <p>纳音：{pillar.naYin}</p>
                  <p>空亡：{pillar.emptyBranch}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-sm leading-6 text-[#334155] font-medium">
            分析对象：{displayName} · 公历 {displayBirthDate} {displayBirthTime} · 出生地：{displayBirthLocation}
          </p>
          <p className="mt-2 rounded bg-[#fff4d6] p-3 text-xs leading-5 text-[#334155] font-medium">
            当前四柱由系统按公历日期、节气切换与出生时辰自动推算。{analysis?.verification?.note || "若出生地涉及真太阳时或节气交界日，建议以专业万年历复核。"}
          </p>
        </section>

        <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">二、五行强弱分析</h4>
          <div className="mt-4 grid gap-4 md:grid-cols-[180px_1fr]">
            <div className="grid place-items-center">
              <div className="grid size-40 place-items-center rounded-full shadow-inner" style={pieStyle}>
                <div className="grid size-24 place-items-center rounded-full bg-[#fffaf0] text-center">
                  <p className="text-3xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">82</p>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#64748B] font-medium text-[#0F172A] font-bold">Score</p>
                </div>
              </div>
            </div>
            <div className="grid gap-2">
              {elements.map((item) => (
                <div key={item.element} className="grid grid-cols-[36px_1fr_42px] items-center gap-3 text-sm">
                  <span className="font-semibold text-[#0F172A] font-bold">{item.element}</span>
                  <span className="h-3 rounded-full bg-[#DDEFF2] text-[#0F172A] font-bold">
                    <span className="block h-full rounded-full bg-[#C79A54] text-[#0F172A] font-bold" style={{ width: `${Math.max(item.value, 4)}%` }} />
                  </span>
                  <span className="text-right text-[#334155] font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded border border-[#C79A54]/25 bg-[#F5FAFA] p-3">
              <p className="text-sm font-semibold text-[#063F4A]">喜用神</p>
              <p className="mt-1 text-sm leading-6 text-[#1E293B] font-semibold">{usefulGods} 为主要调候方向，用来补节奏、开资源、化压力。</p>
            </div>
            <div className="rounded border border-[#C79A54]/25 bg-[#F5FAFA] p-3">
              <p className="text-sm font-semibold text-[#063F4A]">忌神提醒</p>
              <p className="mt-1 text-sm leading-6 text-[#1E293B] font-semibold">{avoidGods} 过旺时容易消耗承载力，重大决定需先做风险复盘。</p>
            </div>
          </div>
        </section>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["三、命局重点", structureNotes.join(" ") || "日主重承诺、守信用、能承载压力；情绪紧绷时要避免过度控制。"],
          ["四、十神分布", tenGodFocus.length ? tenGodFocus.map((item) => `${item.tenGod}×${item.count}：${item.tone}`).join(" ") : "十神分布较平均，适合长期规划、复盘机制与标准化流程。"],
          ["五、合冲刑害", interactionFocus.length ? interactionFocus.map((item) => `${item.type}${item.pair}：${item.meaning}`).join(" ") : "未见特别集中的合冲刑害，判断重点回到五行强弱、喜忌和流年节奏。"],
          ["六、落地提醒", "适合把命理结果转为行动清单：现金流表、合约边界、复盘制度、健康节律。命理只作文化参考，不构成专业建议。"]
        ].map(([title, content]) => (
          <article key={title} className="rounded border border-[#C79A54]/35 bg-white/85 p-4">
            <h4 className="font-semibold text-[#7A1F16] text-[#0F172A] font-bold">{title}</h4>
            <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
          </article>
        ))}
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">七、十年大运表</h4>
        <div className="mt-4 overflow-x-auto rounded border border-[#C79A54]/25">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-[#F5FAFA] text-[#063F4A]">
              <tr>{["年龄", "年份", "天干", "地支", "十神", "运势简评"].map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#C79A54]/15">
              {luckRows.map((row) => (
                <tr key={row.join("-")}>{row.map((cell, index) => <td key={`${cell}-${index}`} className="px-3 py-2 text-[#1E293B] font-semibold">{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">八、未来十年流年运势</h4>
        <div className="mt-4 overflow-x-auto rounded border border-[#C79A54]/25">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-[#F5FAFA] text-[#063F4A]">
              <tr>{["年份", "干支", "主题", "事业", "财运", "感情", "提醒"].map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#C79A54]/15">
              {annualRows.map((row) => (
                <tr key={row.year}>
                  <td className="px-3 py-2 font-semibold">{row.year}</td>
                  <td className="px-3 py-2 text-[#7A1F16]">{row.stemBranch}</td>
                  <td className="px-3 py-2">{row.theme}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.career}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.wealth}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.relationship}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.reminder}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.75fr_1.25fr]">
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">九、综合评分</h4>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {scoreRows.map(([label, score]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 text-center">
                <p className="text-3xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">{score}</p>
                <p className="mt-1 text-xs text-[#334155] font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">十、开运建议与重要提醒</h4>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              ["幸运颜色", "绿色、蓝色、金色；用于穿搭、办公小物与品牌细节。"],
              ["适合方位", "东方、北方、西北方；适合学习、谈判与复盘。"],
              ["适合行业", "顾问咨询、教育培训、地产空间、系统服务、管理与品牌运营。"],
              ["提升建议", "建立现金流表、合作边界、复盘制度；先稳住结构，再扩大规模。"]
            ].map(([label, content]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                <p className="mt-1 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded bg-[#fff4d6] p-3 text-xs leading-5 text-[#1E293B] font-semibold">{baziDisclaimer}</p>
        </div>
      </section>
    </div>
  );
}

export function NumerologyReportPanel({ report }: { report: SavedReport }) {
  const input = report.metadata?.numerologyInput;
  const core = getNumerologyCore(input);
  const energyRows = getNumerologyEnergyRows(input);
  const cycleRows = getNumerologyCycleRows(input);
  const annualRows = getNumerologyAnnualRows(input);
  const scoreRows = getNumerologyScoreRows(input);
  const coreNumbers = [
    ["生命路径数", core.lifePath, "人生主线"],
    ["命运数", core.destiny, "外在使命"],
    ["灵魂渴望数", core.soulUrge, "内在驱动力"],
    ["人格数", core.personality, "外界感知"],
    ["生日数", core.birthday, "天赋入口"],
    ["成熟数", core.maturity, "后天整合"],
    ["个人年数", core.personalYear, "今年主题"]
  ] as const;
  const missingNumbers = energyRows.filter((row) => row.count === 0).map((row) => row.number).join("、") || "无明显缺失";
  const repeatedNumbers = energyRows.filter((row) => row.count >= 3).map((row) => row.number).join("、") || "能量较平均";

  return (
    <div className="grid gap-4">
      <section className="overflow-hidden rounded border border-[#C79A54]/40 bg-[#102F38] text-white">
        <div className="grid gap-5 p-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h4 className="rounded bg-[#C79A54] px-4 py-2 font-semibold text-[#102F38] text-[#0F172A] font-bold">一、核心数字计算</h4>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {coreNumbers.map(([label, value, hint]) => (
                <div key={label} className="rounded border border-white/15 bg-white/8 p-3">
                  <p className="text-xs text-white/85 font-medium">{label}</p>
                  <p className="mt-1 text-4xl font-semibold text-[#E8D4A8] text-[#0F172A] font-bold">{value}</p>
                  <p className="mt-1 text-xs text-white/60">{hint}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded border border-white/15 bg-white/8 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">Life Path Matrix</p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {energyRows.map((row) => (
                <div key={row.number} className="grid aspect-square place-items-center rounded border border-white/15 bg-[#0A0A0A]/25 text-center">
                  <span className="text-3xl font-semibold text-[#C79A54] text-[#0F172A] font-bold">{row.number}</span>
                  <span className="text-xs text-white/85 font-medium">{row.count} 次</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-white/70">
              缺失数字：{missingNumbers}。重复数字：{repeatedNumbers}。数字能量用于观察习惯、天赋与需要训练的课题。
            </p>
          </div>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">二、核心数字含义</h4>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {coreNumbers.slice(0, 6).map(([label, value]) => {
            const meaning = getNumerologyMeaning(value);
            return (
              <article key={label} className="rounded border border-[#C79A54]/25 bg-[#F5FAFA] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[#102F38] text-[#0F172A] font-bold">{label}</p>
                  <span className="grid size-10 place-items-center rounded-full bg-[#C79A54] font-semibold text-white">{value}</span>
                </div>
                <p className="mt-3 font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{meaning.title}</p>
                <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">优势：{meaning.strength}。挑战：{meaning.weakness}。课题：{meaning.lesson}。</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#102F38] px-4 py-2 font-semibold text-white">三、1-9 数字能量分布</h4>
        <div className="mt-4 grid gap-3">
          {energyRows.map((row) => (
            <div key={row.number} className="grid gap-3 rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 md:grid-cols-[60px_1fr_90px] md:items-center">
              <p className="text-2xl font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{row.number}</p>
              <div>
                <div className="h-3 overflow-hidden rounded-full bg-white">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#3B1B66] via-[#1495A0] to-[#C79A54]" style={{ width: `${row.strength}%` }} />
                </div>
                <p className="mt-1 text-xs text-[#334155] font-medium">{getNumerologyMeaning(row.number).title}</p>
              </div>
              <p className="text-sm font-semibold text-[#102F38]">{row.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["四、生命路径分析", core.lifePath, "你的人生主线适合用稳定行动把天赋变成长期成果。先建立清楚节奏，再放大影响力。"],
          ["五、命运数分析", core.destiny, "外在使命强调可被看见的专业价值。适合把经验整理成产品、内容或服务流程。"],
          ["六、灵魂渴望分析", core.soulUrge, "内在动力来自真实感与意义感。越能把选择和价值观对齐，行动越稳定。"]
        ].map(([title, value, content]) => (
          <article key={title} className="rounded border border-[#C79A54]/35 bg-white/85 p-4">
            <h4 className="font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{title}</h4>
            <p className="mt-3 text-5xl font-semibold text-[#C79A54] text-[#0F172A] font-bold">{value}</p>
            <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["事业", "适合以专业、沟通、系统化服务与持续输出建立个人品牌。"],
          ["财富", "宜走长期现金流、可复制产品与稳健合作，避免只凭情绪追机会。"],
          ["关系", "关系质量来自清楚表达和稳定边界，别让照顾别人变成过度消耗。"],
          ["健康 / 生活", "注意睡眠、压力节奏与固定运动。本项为生活提醒，不是医疗建议。"]
        ].map(([title, content]) => (
          <article key={title} className="rounded border border-[#C79A54]/35 bg-white/85 p-4">
            <h4 className="font-semibold text-[#102F38] text-[#0F172A] font-bold">{title}</h4>
            <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
          </article>
        ))}
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">七、人生周期表</h4>
        <div className="mt-4 overflow-x-auto rounded border border-[#C79A54]/25">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-[#F5FAFA] text-[#3B1B66]">
              <tr>{["年龄", "年份", "周期数", "主题", "运势分", "建议"].map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#C79A54]/15">
              {cycleRows.map((row) => (
                <tr key={row.age}>
                  <td className="px-3 py-2 font-semibold">{row.age}</td>
                  <td className="px-3 py-2">{row.yearRange}</td>
                  <td className="px-3 py-2 text-[#3B1B66]">{row.number}</td>
                  <td className="px-3 py-2">{row.theme}</td>
                  <td className="px-3 py-2 text-[#C79A54]">{row.score}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.advice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#102F38] px-4 py-2 font-semibold text-white">八、未来十年数字流年</h4>
        <div className="mt-4 overflow-x-auto rounded border border-[#C79A54]/25">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-[#F5FAFA] text-[#102F38]">
              <tr>{["年份", "个人年数", "年度主题", "事业建议", "财富建议", "关系建议", "行动提醒"].map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#C79A54]/15">
              {annualRows.map((row) => (
                <tr key={row.year}>
                  <td className="px-3 py-2 font-semibold">{row.year}</td>
                  <td className="px-3 py-2 text-[#3B1B66]">{row.number}</td>
                  <td className="px-3 py-2">{row.theme}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.career}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.wealth}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.relationship}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.reminder}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">九、评分摘要</h4>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {scoreRows.map(([label, score]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 text-center">
                <p className="text-3xl font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{score}</p>
                <p className="mt-1 text-xs text-[#334155] font-medium">{label}</p>
                <p className="mt-1 text-xs tracking-widest text-[#C79A54]">★★★★★</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#102F38] px-4 py-2 font-semibold text-white">十、幸运指南与最终建议</h4>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              ["幸运数字", `${core.lifePath}、${core.destiny}、${core.maturity}`],
              ["幸运颜色", "深蓝、金色、紫色、米白"],
              ["幸运方向", "北方、西北、东南"],
              ["幸运日期", `每月 ${core.lifePath} / ${core.destiny} / ${core.personalYear} 日前后`],
              ["适合行业", "顾问、教育、内容、管理、科技服务、品牌运营"],
              ["合作对象", `生命路径 ${core.destiny}、${core.maturity} 或 ${reduceNumerologyNumber(core.lifePath + 2)} 的伙伴`]
            ].map(([label, content]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                <p className="font-semibold text-[#102F38] text-[#0F172A] font-bold">{label}</p>
                <p className="mt-1 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded bg-[#fff4d6] p-3 text-sm leading-6 text-[#1E293B] font-semibold">
            最终建议：先把天赋数字变成可重复的日常节奏。你越能把目标、边界、资源和时间表讲清楚，越容易让机会真正落地。
          </p>
          <p className="mt-3 rounded bg-[#F5FAFA] p-3 text-xs leading-5 text-[#334155] font-medium">{numerologyDisclaimer}</p>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">十一、AI 综合解析</h4>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {normalizedReportContent(report).sections.map((section) => (
            <div key={section.title} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-4">
              <p className="font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{section.title}</p>
              <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{section.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function IntegratedReportPanel({ report }: { report: SavedReport }) {
  const input = report.metadata?.integratedInput;
  const meihuaInput = report.metadata?.meihuaInput;
  const baziInput = report.metadata?.baziInput;
  const ziweiInput = report.metadata?.ziweiInput;
  const numerologyInput = report.metadata?.numerologyInput;
  const scoreRows = [
    ["长期格局", report.metadata?.integratedScores?.overall ?? 86],
    ["事业机会", report.metadata?.integratedScores?.career ?? 88],
    ["财务节奏", report.metadata?.integratedScores?.wealth ?? 82],
    ["行动时机", report.metadata?.integratedScores?.timing ?? 79],
    ["人和资源", report.metadata?.integratedScores?.relationship ?? 84],
    ["风险控制", report.metadata?.integratedScores?.risk ?? 81]
  ] as const;
  const wealthRadar = reportWealthRadar(report);
  const timingBoard = reportTimingBoard(report);
  const peopleGuide = reportPeopleGuide(report);
  const actionGroups = [
    ["现在先做", report.metadata?.integratedActions?.now],
    ["需要避免", report.metadata?.integratedActions?.avoid],
    ["仪式建议", report.metadata?.integratedActions?.ritual],
    ["产品建议", report.metadata?.integratedActions?.products]
  ].filter(([, items]) => Array.isArray(items) && items.length > 0) as [string, string[]][];
  const systemMatrix = [
    ["命盘底盘", `${baziInput?.birthDate || input?.birthDate || "未填生日"} · ${baziInput?.birthHourBranch || input?.birthHourBranch || "时辰待定"}`, "判断先天性格、五行承载、资源结构与长期运势底色。"],
    ["宫位阶段", ziweiInput?.focus ? ziweiFocusLabels[ziweiInput.focus] : "人生阶段", "观察事业、财富、人际、家庭与当前阶段的触发重点。"],
    ["当下问事", meihuaInput?.specificQuestion || input?.specificQuestion || "当前关键问题", "看现状、阻力、转折与短期行动窗口。"],
    ["行为节奏", numerologyInput?.focus ? numerologyFocusLabels[numerologyInput.focus] : "个人节奏", "校准执行方式、沟通习惯、年度主题与成长课题。"]
  ] as const;
  const destinyChecklist = [
    ["先天格局", "看性格底盘、优势、弱点与承载能力。"],
    ["当前运势", "看近期是否适合推进、等待、修复或调整。"],
    ["现实决策", "把命理信号转成可执行的工作、财务、关系建议。"],
    ["通关方法", "用空间、颜色、行为、仪式和复盘降低阻力。"]
  ] as const;
  const integratedScore = Math.round(scoreRows.reduce((total, [, score]) => total + score, 0) / scoreRows.length);
  const routePlan = [
    ["30 天", "校准", "整理命盘资料、现金流、关系边界与当前问题，不急着扩大承诺。"],
    ["60 天", "验证", "小范围测试合作、课程、产品或转型方向，用数据验证可行性。"],
    ["90 天", "放大", "只放大已经跑通的路径，建立 SOP、收款规则与复盘节奏。"]
  ] as const;

  return (
    <div className="grid gap-4">
      <section className="overflow-hidden rounded-[1.75rem] border border-[#C79A54]/35 bg-[#0B1020] text-white shadow-2xl">
        <div className="grid gap-6 p-5 md:p-7 xl:grid-cols-[0.95fr_1.25fr]">
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C79A54]">Four Method Command Center</p>
            <h4 className="mt-4 text-3xl font-semibold leading-tight text-[#F7E7A6] text-[#0F172A] font-bold">综合命理合参决策盘</h4>
            <p className="mt-3 text-sm leading-7 text-white/66">
              以命格底盘、宫位阶段、当下问事与个人节奏交叉判断，把复杂命理浓缩成风险、机会和行动路线。
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {systemMatrix.map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/10 bg-[#060A16] p-3">
                  <p className="text-xs text-white/70 font-medium">{label}</p>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-[0.82fr_1.18fr]">
              <div className="rounded-2xl border border-[#C79A54]/35 bg-[#060A16] p-5 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C79A54]">Integrated Score</p>
                <div className="mx-auto mt-5 grid size-40 place-items-center rounded-full border-[10px] border-[#C79A54] bg-[#111827] shadow-[0_0_40px_rgba(199,154,84,.28)]">
                  <div>
                    <p className="text-5xl font-semibold text-[#F7E7A6] text-[#0F172A] font-bold">{integratedScore}</p>
                    <p className="mt-1 text-xs tracking-[0.22em] text-white/70 font-medium">TOTAL</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/85 font-medium">综合判断不是单看吉凶，而是看承载力、时机、资源与风险是否同步。</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C79A54]">Risk / Opportunity Radar</p>
                <div className="mt-4 grid gap-3">
                  {scoreRows.map(([label, score]) => (
                    <div key={label} className="grid grid-cols-[76px_1fr_42px] items-center gap-3">
                      <p className="text-xs text-white/62">{label}</p>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-[#C79A54]" style={{ width: `${score}%` }} />
                      </div>
                      <p className="text-right text-sm font-semibold text-[#F7E7A6]">{score}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#C79A54]/25 bg-[#060A16] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C79A54]">30 / 60 / 90 Action Route</p>
                <span className="rounded-full bg-[#C79A54] px-3 py-1 text-xs font-semibold text-[#0B1020]">下一步路线</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {routePlan.map(([period, title, content]) => (
                  <div key={period} className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
                    <p className="text-2xl font-semibold text-[#F7E7A6] text-[#0F172A] font-bold">{period}</p>
                    <p className="mt-2 font-semibold text-white">{title}</p>
                    <p className="mt-2 text-xs leading-5 text-white/85 font-medium">{content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-[#102F38] p-5 text-white">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C79A54]">Integrated Metaphysics Engine</p>
            <h4 className="mt-3 text-3xl font-semibold text-[#0F172A] font-bold">个人命理综合分析</h4>
            <p className="mt-3 text-sm leading-6 text-white/70">
              本报告把多套命理推演融成一份可执行的个人分析，重点拆解性格底层、当前阶段、关键问题、风险处理、通关方法与行动建议。
            </p>
          </div>
          <div className="grid gap-3">
            {[
              ["分析对象", `${input?.fullName || "用户"}｜${input?.gender || "未填"}｜${input?.birthDate || "未填生日"} ${input?.birthTime || ""}`],
              ["当前问题", meihuaInput?.specificQuestion || input?.specificQuestion || "当前关键决策"],
              ["分析重点", input ? integratedFocusLabels[input.focus] : "综合人生方向"]
            ].map(([title, desc]) => (
              <div key={title} className="rounded border border-white/15 bg-white/8 p-4">
                <p className="text-sm font-semibold text-[#E8D4A8]">{title}</p>
                <p className="mt-2 text-sm leading-6 text-white/72">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">一、四术合参矩阵</h4>
          <div className="mt-4 grid gap-3">
            {systemMatrix.map(([label, value, desc]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                  <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-[#C79A54]">{value}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#063F4A] px-4 py-2 font-semibold text-white">二、专业判断流程</h4>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {destinyChecklist.map(([label, desc], index) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C79A54]">Step {index + 1}</p>
                <p className="mt-2 font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded bg-[#fff4d6] p-3 text-sm leading-6 text-[#1E293B] font-semibold">
            本报告不是单一术数的碎片解读，而是先看底层命格，再看阶段触发，最后落到现实行动。重点是帮助你知道“现在该做什么、不该做什么、何时再推进”。
          </p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="rounded bg-[#063F4A] px-4 py-2 font-semibold text-white">财富六维体检</h4>
            <span className="rounded bg-[#DDEFF2] px-3 py-1 text-xs font-semibold text-[#063F4A]">Radar Preview</span>
          </div>
          <div className="mt-4 grid gap-3">
            {wealthRadar.map(([label, value, desc]) => (
              <div key={label} className="grid gap-2 rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 sm:grid-cols-[96px_1fr_42px] sm:items-center">
                <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                <div>
                  <div className="h-2 overflow-hidden rounded-full bg-white">
                    <div className="h-full rounded-full bg-[#C79A54]" style={{ width: `${value}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-[#334155] font-medium">{desc}</p>
                </div>
                <p className="text-right text-lg font-semibold text-[#063F4A]">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
            <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">财运红黑榜</h4>
            <div className="mt-4 grid gap-3">
              {timingBoard.map(([label, window, desc]) => (
                <div key={label} className="rounded border border-[#C79A54]/20 bg-[#fffaf0] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                    <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-[#C79A54]">{window}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
            <h4 className="rounded bg-[#063F4A] px-4 py-2 font-semibold text-white">贵人与防小人指南</h4>
            <div className="mt-4 grid gap-3">
              {peopleGuide.map(([label, desc]) => (
                <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                  <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                  <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          ["三、命格总论", "读取个人底层性格、优势、弱点与人生主线，判断适合用什么方式累积成果。"],
          ["四、阶段判断", "判断当前处于扩张、整理、等待、转向或修复状态，避免误用力。"],
          ["五、关键问题", `围绕「${meihuaInput?.specificQuestion || input?.specificQuestion || "当前关键决策"}」拆解现状、阻力与下一步。`],
          ["六、通关方法", "提供颜色、方位、空间整理、日常行为与心法建议，把分析转成行动。"],
          ["七、危机处理", "给出遇到冲突、破财、误判、情绪波动时的处理步骤。"],
          ["八、产品仪式", "结合九运香、水晶、五行饰品、办公室布局或课程咨询，给出克制建议。"]
        ].map(([title, content]) => (
          <article key={title} className="rounded border border-[#C79A54]/35 bg-white/85 p-4">
            <h4 className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{title}</h4>
            <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="grid gap-4">
          <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">九、综合评分</h4>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {scoreRows.map(([label, score]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 text-center">
                <p className="text-3xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">{score}</p>
                <p className="mt-1 text-xs text-[#334155] font-medium">{label}</p>
              </div>
            ))}
          </div>
          </div>
          {actionGroups.length > 0 ? (
            <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
              <h4 className="rounded bg-[#C79A54] px-4 py-2 font-semibold text-[#102F38] text-[#0F172A] font-bold">十、行动清单</h4>
              <div className="mt-4 grid gap-3">
                {actionGroups.map(([label, items]) => (
                  <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                    <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                    <ul className="mt-2 grid gap-1 text-sm leading-6 text-[#1E293B] font-semibold">
                      {items.slice(0, 4).map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#063F4A] px-4 py-2 font-semibold text-white">十一、完整个人分析与建议</h4>
          <div className="mt-4 grid gap-4">
            {normalizedReportContent(report).sections.map((section) => (
              <div key={section.title} className="rounded border-l-4 border-[#C79A54] bg-[#F5FAFA] p-4">
                <p className="text-lg font-semibold text-[#063F4A]">{section.title}</p>
                <div className="mt-3 grid gap-2">
                  {formatStructuredReportContent(section.content).map((line, index) => {
                    const match = line.match(/^(【[^】]+】)(.*)$/);

                    return (
                      <p key={`${section.title}-${index}`} className="text-sm leading-7 text-[#1E293B] font-semibold">
                        {match ? (
                          <>
                            <span className="font-semibold text-[#7A1F16] text-[#0F172A] font-bold">{match[1]}</span>
                            {match[2]}
                          </>
                        ) : (
                          line
                        )}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded bg-[#fff4d6] p-3 text-xs leading-5 text-[#1E293B] font-semibold">
            本综合报告为传统命理、易学与数字命理的文化参考和自我规划工具，不构成金融、法律、医疗或其他专业建议。
          </p>
        </div>
      </section>
    </div>
  );
}

export function ZiweiReportPanel({ report }: { report: SavedReport }) {
  const input = report.metadata?.ziweiInput;
  const reportContent = normalizedReportContent(report);
  const calendar = getMingliCalendar(input?.birthDate, input?.birthTime, input?.calendarType || "Gregorian");
  const chart = report.metadata?.ziweiChart;
  const palaceRows = chart?.palaces?.length ? chart.palaces : getZiweiPalaceRows(input);
  const luckRows = chart?.palaces?.length
    ? chart.palaces
        .slice()
        .sort((a, b) => {
          const first = Number(String(a.age).split("-")[0]);
          const next = Number(String(b.age).split("-")[0]);
          return (Number.isFinite(first) ? first : 999) - (Number.isFinite(next) ? next : 999);
        })
        .map((palace) => [palace.age, palace.palaceName, palace.stars, palace.summary])
    : getZiweiLuckRows(input);
  const annualRows = getZiweiAnnualRows(input).map((row, index) => {
    const palace = chart?.currentHoroscope?.[index]?.palaceName?.replace(/^大/, "");
    return palace ? { ...row, palace } : row;
  });
  const scoreRows = getZiweiScoreRows();
  const palaceByBranch = (branch: string) => palaceRows.find((row) => row.branch === branch) || palaceRows[0];
  const chartPalaceRows = ["巳", "午", "未", "申", "辰", "酉", "卯", "戌", "寅", "丑", "子", "亥"].map(palaceByBranch);
  const findPalace = (keyword: string) => palaceRows.find((row) => row.palaceName.includes(keyword));
  const keyPalaceCards = [
    { title: "命宫核心", badge: "人格底盘", palace: findPalace("命宫"), note: "看自我定位、判断方式、格局强弱与长期人生主轴。" },
    { title: "官禄宫", badge: "事业路径", palace: findPalace("官禄"), note: "看职业定位、工作方式、领导潜力与适合经营的赛道。" },
    { title: "财帛宫", badge: "财富模式", palace: findPalace("财帛"), note: "看收入结构、现金流、守财能力和资源变现方式。" },
    { title: "夫妻宫", badge: "关系合作", palace: findPalace("夫妻"), note: "看亲密关系、长期合作、沟通节奏与承诺模式。" },
    { title: "疾厄宫", badge: "身心节律", palace: findPalace("疾厄"), note: "看压力来源、作息提醒和生活习惯风险，不作医疗判断。" },
    { title: "福德宫", badge: "内在能量", palace: findPalace("福德"), note: "看精神状态、抗压能力、内在满足与福气来源。" }
  ];
  const structuredSections = reportContent.sections.length ? reportContent.sections : [];
  const renderReportParagraphs = (content: string) =>
    content
      .split(/(?=【(?:盘面依据|白话判断|优势|潜在卡点|警示|行动|红榜|黑榜|节奏|风水调理|色彩建议|仪式建议)】)/)
      .filter(Boolean)
      .map((paragraph) => {
        const isAction = paragraph.startsWith("【行动】") || paragraph.startsWith("【风水调理】") || paragraph.startsWith("【仪式建议】");
        const isWarning = paragraph.startsWith("【警示】") || paragraph.startsWith("【黑榜】");
        const isBasis = paragraph.startsWith("【盘面依据】");
        const toneClass = isAction
          ? "border-[#C79A54]/25 bg-[#FBF7EE] text-[#1E293B] font-semibold"
          : isWarning
            ? "border-[#7A1F16]/20 bg-[#FFF7F4] text-[#7A1F16]"
            : isBasis
              ? "border-[#3B1B66]/15 bg-[#F7F4FF] text-[#3B1B66]"
              : "border-transparent bg-transparent text-[#1E293B] font-semibold";

        return (
          <p key={paragraph} className={`rounded border px-3 py-2 text-sm leading-7 ${toneClass}`}>
            {paragraph}
          </p>
        );
      });
  const renderPalaceCell = (row: (typeof palaceRows)[number], index: number) => (
    <div key={`${row.palace}-${index}`} className="min-h-44 border border-[#C79A54]/25 bg-white p-3 text-sm shadow-[inset_0_0_0_1px_rgba(199,154,84,0.08)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-base font-semibold text-[#3B1B66]">{row.palace}</p>
          <p className="mt-1 text-xs font-semibold text-[#C79A54]">{row.age}</p>
        </div>
        <span className="rounded bg-[#3B1B66]/8 px-2 py-1 text-[11px] font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{row.transform}</span>
      </div>
      <p className="mt-3 text-lg font-semibold leading-6 text-[#7A1F16]">{row.stars}</p>
      <p className="mt-2 text-xs leading-5 text-[#334155] font-medium">辅曜：{row.minor}</p>
      {row.flying?.length ? <p className="mt-2 text-[11px] leading-5 text-[#3B1B66]/70 text-[#0F172A] font-bold">飞化：{row.flying.slice(0, 4).join(" · ")}</p> : null}
      <p className="mt-2 text-xs leading-5 text-[#1E293B] font-semibold">{row.summary}</p>
    </div>
  );

  return (
    <div className="grid gap-4">
      <section className="overflow-hidden rounded-[1.75rem] border border-[#C79A54]/28 bg-[#0B1020] p-4 text-white shadow-[0_28px_80px_rgba(59,27,102,0.24)] sm:p-6">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#C79A54]">Zi Wei Destiny Console</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-wide text-[#F7E7A6] sm:text-4xl text-[#0F172A] font-bold">紫微斗数命盘系统</h3>
          <p className="mt-2 text-xs tracking-[0.28em] text-white/70 font-medium">十二宫位 · 大限流年 · 四化飞星 · AI 命盘推演</p>
        </div>

        <div className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
          <aside className="grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#F7E7A6] to-[#C79A54] text-sm font-bold text-[#0B1020]">参</span>
                <div>
                  <p className="font-semibold text-white">基本资料</p>
                  <p className="text-xs text-white/70 font-medium">命宫 · 身宫 · 五行局 · 四柱</p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 text-sm">
                {[
                  ["姓名", input?.fullName || reportSubjectName(report)],
                  ["出生", `${input?.birthDate || "未填"} ${input?.birthTime || "未填时辰"}`],
                  ["命宫", chart?.mainPalaceBranch ? `${chart.mainPalaceBranch}宫` : calendar?.mingGong || "待排盘"],
                  ["身宫", chart?.bodyPalaceBranch ? `${chart.bodyPalaceBranch}宫` : calendar?.shenGong || "待排盘"],
                  ["五行局", chart?.fiveElementName || calendar?.mingGongNaYin || "待校准"],
                  ["四柱", calendar?.fourPillarsText || "待排盘"]
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-[#080D1A] px-3 py-3">
                    <p className="text-xs text-white/38">{label}</p>
                    <p className="mt-1 font-semibold text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#F7E7A6] to-[#C79A54] text-sm font-bold text-[#0B1020]">肆</span>
                <div>
                  <p className="font-semibold text-white">分析主题</p>
                  <p className="text-xs text-white/70 font-medium">可复选方向 · 当前报告重点</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  input ? ziweiFocusLabels[input.focus] : "综合命盘",
                  "事业路径",
                  "财帛资源",
                  "关系合作",
                  "大限节奏",
                  "流年策略"
                ].map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-[#080D1A] px-3 py-2 text-xs font-semibold text-white/72">{tag}</span>
                ))}
              </div>
            </div>
          </aside>

          <main className="rounded-2xl border border-white/10 bg-white/[0.045] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#F7E7A6] to-[#C79A54] text-sm font-bold text-[#0B1020]">命</span>
                <div>
                  <p className="text-xl font-semibold text-white">十二宫命盘总览</p>
                  <p className="text-xs text-white/70 font-medium">命宫主轴 · 官禄财帛 · 夫妻福德 · 大限排序</p>
                </div>
              </div>
              <p className="text-xs text-white/70 font-medium">{calendar?.zodiac || "生肖待排"} · {calendar?.dayMaster || "日主待排"} · {chart?.engine ? "真实排盘" : "基础预览"}</p>
            </div>

            <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-soft md:grid md:grid-cols-4 md:overflow-visible md:pb-0">
              {chartPalaceRows.slice(0, 12).map((palace, index) => {
                const isCore = palace?.palaceName?.includes("命宫") || palace?.palaceName?.includes("官禄") || palace?.palaceName?.includes("财帛");
                return (
                  <div
                    key={`console-ziwei-${palace?.palaceName}-${index}`}
                    className={`min-h-28 min-w-[176px] rounded-xl border p-3 md:min-w-0 ${isCore ? "border-[#C79A54] bg-[#C79A54]/10" : "border-white/10 bg-[#070B16]"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#F7E7A6]">{palace?.palaceName || "宫位"}</p>
                        <p className="mt-1 text-[11px] text-white/38">{palace?.age || "年龄段待排"}</p>
                      </div>
                      <span className="rounded bg-white/8 px-2 py-1 text-[10px] text-white/85 font-medium">{palace?.branch || "-"}</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold leading-5 text-white">{palace?.stars || "星曜待排"}</p>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-white/70 font-medium">{palace?.summary || "等待命盘资料写入。"}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#070B16] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#F7E7A6]">大限流程</p>
                <span className="rounded-full bg-[#C79A54]/15 px-3 py-1 text-xs text-[#F7E7A6]">当前阶段高亮</span>
              </div>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-soft lg:grid lg:grid-cols-8 lg:overflow-visible lg:pb-0">
                {luckRows.slice(0, 8).map((row, index) => (
                  <div key={`ziwei-console-luck-${row.join("-")}`} className={`min-w-[122px] rounded-lg border px-3 py-3 text-center lg:min-w-0 ${index === 2 ? "border-[#C79A54] bg-[#C79A54]/12" : "border-white/10 bg-black/20"}`}>
                    <p className="text-[11px] text-white/70 font-medium">{row[0]}</p>
                    <p className="mt-2 text-sm font-semibold text-white">{row[1]}</p>
                    <p className="mt-1 line-clamp-1 text-[10px] text-[#C79A54] text-[#0F172A] font-bold">{row[2]}</p>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">一、命盘基础资料</h4>
            <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
              {[
                ["命宫", chart?.mainPalaceBranch ? `${chart.mainPalaceBranch}宫` : calendar?.mingGong || "待排盘"],
                ["身宫", chart?.bodyPalaceBranch ? `${chart.bodyPalaceBranch}宫` : calendar?.shenGong || "待排盘"],
                ["五行局", chart?.fiveElementName || calendar?.mingGongNaYin || "待校准"],
                ["阴阳性别", input?.gender === "女" ? "阴女" : "阳男"],
                ["四柱", calendar?.fourPillarsText || "待排盘"],
                ["日主", calendar?.dayMaster || "待排盘"],
                ["紫微落宫", chart?.ziweiBranch ? `${chart.ziweiBranch}宫` : "待校准"],
                ["重点", input ? ziweiFocusLabels[input.focus] : "综合命盘"]
              ].map(([label, value]) => (
                <p key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 text-[#0F172A] font-bold">
                  <span className="text-[#334155] font-medium text-[#0F172A] font-bold">{label}</span>
                  <span className="ml-2 font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{value}</span>
                </p>
              ))}
            </div>
          </div>
          <div className="grid place-items-center rounded border border-[#C79A54]/25 bg-[#F5FAFA] p-5 text-center">
            <p className="text-7xl text-[#3B1B66] text-[#0F172A] font-bold">✦</p>
            <p className="mt-3 text-2xl font-semibold text-[#3B1B66] text-[#0F172A] font-bold">紫微星曜 · 洞悉天命</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#1E293B] font-semibold">以十二宫为人生数据桶，读取命宫、身宫、官禄、财帛、夫妻与流年触发，转化为可执行的人生规划。</p>
          </div>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">二、十二宫命盘</h4>
        <div className="mt-4 rounded border border-[#C79A54]/35 bg-[#FBF7EE] p-3">
          <div className="mb-3 grid gap-2 text-xs font-semibold text-[#3B1B66] sm:grid-cols-4">
            {["正南方", "南偏西", "正西方", "北偏西"].map((direction) => (
              <span key={direction} className="rounded bg-white px-3 py-2 text-center">{direction}</span>
            ))}
          </div>
          <div className="grid overflow-hidden rounded border border-[#C79A54]/45 md:grid-cols-4">
            {chartPalaceRows.slice(0, 4).map(renderPalaceCell)}
            {renderPalaceCell(chartPalaceRows[4], 4)}
            <div className="grid min-h-72 place-items-center border border-[#C79A54]/25 bg-gradient-to-br from-white via-[#FBF7EE] to-[#EFE6FF] p-5 text-center md:col-span-2 md:row-span-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C79A54]">Zi Wei Core</p>
                <h5 className="mt-3 text-2xl font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{input?.fullName || reportSubjectName(report)}</h5>
                <div className="mx-auto mt-4 grid max-w-md gap-2 text-sm text-[#1E293B] font-semibold sm:grid-cols-2">
                  <span className="rounded border border-[#C79A54]/20 bg-white p-2 text-[#0F172A] font-bold">命宫：{chart?.mainPalaceBranch ? `${chart.mainPalaceBranch}宫` : calendar?.mingGong || "待排盘"}</span>
                  <span className="rounded border border-[#C79A54]/20 bg-white p-2 text-[#0F172A] font-bold">身宫：{chart?.bodyPalaceBranch ? `${chart.bodyPalaceBranch}宫` : calendar?.shenGong || "待排盘"}</span>
                  <span className="rounded border border-[#C79A54]/20 bg-white p-2 text-[#0F172A] font-bold">日主：{calendar?.dayMaster || "待排盘"}</span>
                  <span className="rounded border border-[#C79A54]/20 bg-white p-2 text-[#0F172A] font-bold">生肖：{calendar?.zodiac || "待排盘"}</span>
                  <span className="rounded border border-[#C79A54]/20 bg-white p-2 text-[#0F172A] font-bold">五行局：{chart?.fiveElementName || "待校准"}</span>
                  <span className="rounded border border-[#C79A54]/20 bg-white p-2 text-[#0F172A] font-bold">重点：{input ? ziweiFocusLabels[input.focus] : "综合命盘"}</span>
                </div>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#1E293B] font-semibold">
                  十二宫以命宫为主轴，交叉读取官禄、财帛、夫妻、疾厄与福德宫。中心信息用于校准个人格局，外围宫位用于判断人生领域的强弱与流年触发点。
                </p>
              </div>
            </div>
            {renderPalaceCell(chartPalaceRows[5], 5)}
            {renderPalaceCell(chartPalaceRows[6], 6)}
            {renderPalaceCell(chartPalaceRows[7], 7)}
            {chartPalaceRows.slice(8, 12).map(renderPalaceCell)}
          </div>
          <p className="mt-3 rounded bg-white p-3 text-xs leading-5 text-[#334155] font-medium">
            注：{chart?.chartNotes || "当前已接入真实万年历与八字基础引擎，命宫/身宫依据出生资料换算。主星、辅星与四化层已模块化。"} 报告用于文化参考与自我规划，不构成专业建议。
          </p>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">三、关键宫位专业拆解</h4>
            <p className="mt-3 text-sm leading-6 text-[#334155] font-medium">以下内容直接读取本盘十二宫星曜与四化，不使用固定示例文案。</p>
          </div>
          <span className="rounded bg-[#EFE6FF] px-3 py-2 text-xs font-semibold text-[#3B1B66]">{chart?.engine ? "真实排盘" : "基础预览"}</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {keyPalaceCards.map(({ title, badge, palace, note }) => (
            <article key={title} className="rounded border border-[#C79A54]/25 bg-[#F5FAFA] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C79A54]">{badge}</p>
                  <h5 className="mt-2 text-lg font-semibold text-[#3B1B66]">{title}</h5>
                </div>
                <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-[#3B1B66]">{palace?.branch || "待"}</span>
              </div>
              <div className="mt-4 rounded border border-white bg-white/85 p-3">
                <p className="text-sm font-semibold text-[#7A1F16]">{palace?.stars || "星曜待排盘"}</p>
                <p className="mt-1 text-xs leading-5 text-[#334155] font-medium">辅曜：{palace?.minor || "待会照"} · 四化：{palace?.transform || "平"}</p>
                {palace?.flying?.length ? <p className="mt-1 text-xs leading-5 text-[#3B1B66]/70">飞化：{palace.flying.slice(0, 4).join(" · ")}</p> : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{palace?.summary || note}</p>
              <p className="mt-3 rounded bg-white px-3 py-2 text-xs leading-5 text-[#334155] font-medium">{note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <div className="overflow-hidden rounded border border-[#C79A54]/40 bg-[#FFFDF7]">
          <div className="grid gap-5 bg-[#3B1B66] p-5 text-white lg:grid-cols-[1fr_0.8fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C79A54]">Zi Wei Strategy Report</p>
              <h4 className="mt-3 text-3xl font-semibold text-[#0F172A] font-bold">四、AI 逐宫策略解读</h4>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/72">
                以下 10 节根据本盘十二宫、星曜、四化与大限节奏整理，采用“盘面依据 → 白话判断 → 风险警示 → 行动清单”的正式报告结构。
              </p>
            </div>
            <div className="rounded border border-white/15 bg-white/8 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C79A54]">Report Index</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {structuredSections.slice(0, 10).map((section, index) => (
                  <span key={`${section.title}-index`} className="rounded bg-white/10 px-3 py-2 text-white/78">
                    {String(index + 1).padStart(2, "0")} · {section.title.replace(/^[一二三四五六七八九十]+、/, "")}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {structuredSections[0] ? (
            <article className="border-b border-[#C79A54]/25 bg-[#FBF7EE] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C79A54]">Core Reading</p>
                  <h5 className="mt-2 text-2xl font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{structuredSections[0].title}</h5>
                </div>
                <span className="rounded-full border border-[#C79A54]/40 bg-white px-4 py-2 text-xs font-semibold text-[#3B1B66]">命盘主轴</span>
              </div>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">{renderReportParagraphs(structuredSections[0].content)}</div>
            </article>
          ) : null}

          <div className="grid gap-0 lg:grid-cols-2">
            {structuredSections.slice(1).map((section, index) => {
              const sectionNo = index + 2;
              const isWide = sectionNo === 8 || sectionNo === 9 || sectionNo === 10;

              return (
                <article
                  key={`${section.title}-${index}`}
                  className={`border-b border-[#C79A54]/20 p-5 ${isWide ? "lg:col-span-2" : index % 2 === 0 ? "lg:border-r lg:border-[#C79A54]/20" : ""}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded bg-[#3B1B66] text-sm font-semibold text-white shadow-sm">
                      {String(sectionNo).padStart(2, "0")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C79A54]">Palace Analysis</p>
                      <h5 className="mt-1 text-xl font-semibold text-[#3B1B66]">{section.title}</h5>
                    </div>
                  </div>
                  <div className={`mt-4 grid gap-2 ${isWide ? "lg:grid-cols-2" : ""}`}>{renderReportParagraphs(section.content)}</div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["专业依据", `${chart?.chartNotes || "真实万年历与紫微排盘资料会写入报告 metadata，供报告中心复查。"} 报告不再依赖固定假星曜。`],
          ["阅读顺序", "先看命宫定人格，再看官禄与财帛定事业财务，最后看夫妻、疾厄、福德与大限节奏。"],
          ["使用提醒", "紫微报告适合做长期规划和自我觉察；重大投资、医疗、法律事项仍应咨询对应专业人士。"]
        ].map(([title, content]) => (
          <article key={title} className="rounded border border-[#C79A54]/35 bg-white/85 p-4">
            <h4 className="font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{title}</h4>
            <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
          </article>
        ))}
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">五、大限运势表</h4>
        <div className="mt-4 overflow-x-auto rounded border border-[#C79A54]/25">
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead className="bg-[#F5FAFA] text-[#3B1B66]">
              <tr>{["年龄", "宫位", "主星", "运势简评"].map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#C79A54]/15">
              {luckRows.map((row) => (
                <tr key={row.join("-")}>{row.map((cell) => <td key={cell} className="px-3 py-2 text-[#1E293B] font-semibold">{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">六、未来十年流年</h4>
        <div className="mt-4 overflow-x-auto rounded border border-[#C79A54]/25">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-[#F5FAFA] text-[#3B1B66]">
              <tr>{["年份", "触发宫位", "主题", "事业", "财运", "感情", "提醒"].map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#C79A54]/15">
              {annualRows.map((row) => (
                <tr key={row.year}>
                  <td className="px-3 py-2 font-semibold">{row.year}</td>
                  <td className="px-3 py-2 text-[#3B1B66]">{row.palace}</td>
                  <td className="px-3 py-2">{row.theme}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.career}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.wealth}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.relationship}</td>
                  <td className="px-3 py-2 text-[#1E293B] font-semibold">{row.reminder}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">七、评分摘要</h4>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {scoreRows.map(([label, score]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 text-center">
                <p className="text-3xl font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{score}</p>
                <p className="mt-1 text-xs text-[#334155] font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#3B1B66] px-4 py-2 font-semibold text-white">八、重点星曜与建议</h4>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              ["紫微", "格局、领导、责任，适合做长期品牌。"],
              ["天府", "资源库、稳定、财库，利资产与管理。"],
              ["武曲", "执行与财务纪律，适合正财累积。"],
              ["贪狼", "人缘与创意，需防过度应酬。"],
              ["幸运色", "紫色、金色、米白。"],
              ["幸运方向", "西北、东南、北方。"],
              ["幸运数字", "5、6、8。"],
              ["风水建议", "办公桌后方宜稳，文件区分明，财务资料不可杂乱。"]
            ].map(([label, content]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                <p className="font-semibold text-[#3B1B66] text-[#0F172A] font-bold">{label}</p>
                <p className="mt-1 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded bg-[#fff4d6] p-3 text-xs leading-5 text-[#1E293B] font-semibold">{ziweiDisclaimer}</p>
        </div>
      </section>
    </div>
  );
}

export function MeihuaReportPanel({ report }: { report: SavedReport }) {
  const input = report.metadata?.meihuaInput;
  const scoreRows = getMeihuaScoreRows();
  const question = input?.specificQuestion || "当前问题";
  const modeLabel = input?.mode === "random" ? "随机数字起卦" : "时间起卦";

  return (
    <div className="grid gap-4">
      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr_0.8fr]">
          <div>
            <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">一、起卦说明</h4>
            <div className="mt-3 space-y-2 text-sm leading-6 text-[#1E293B] font-semibold">
              <p>起卦方式：{modeLabel}</p>
              <p>数字：{input?.manualNumbers || "系统按时间取数"}</p>
              <p>起卦时间：{input?.divinationDateTime || "当前时间"}</p>
              <p>问题类别：{input ? meihuaCategoryLabels[input.questionCategory] : "综合"}</p>
            </div>
          </div>
          <div className="rounded border border-[#C79A54]/25 bg-[#F5FAFA] p-4 text-center">
            <p className="text-6xl text-[#063F4A] text-[#0F172A] font-bold">☯</p>
            <p className="mt-3 text-lg font-semibold text-[#7A1F16]">本卦：天地否 · 变卦：地山谦</p>
            <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">上卦乾，下卦坤，动爻上六。先闭塞后转谦，宜以柔化刚，等待时机。</p>
          </div>
          <div className="rounded border border-[#C79A54]/25 bg-white p-4">
            <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">占问事项</p>
            <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{question}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">二、本卦 · 当前局势</h4>
          <HexagramLines lines={getMeihuaHexagramLines("main")} />
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <p className="rounded bg-[#F5FAFA] p-3 text-[#0F172A] font-bold">上卦：乾（金）</p>
            <p className="rounded bg-[#F5FAFA] p-3 text-[#0F172A] font-bold">下卦：坤（土）</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">天地否象，主上下不交、沟通未通。当前宜先守住节奏，厘清事实和资源，不宜急于硬推。</p>
        </article>
        <article className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">三、变卦 · 未来趋势</h4>
          <HexagramLines lines={getMeihuaHexagramLines("change")} />
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <p className="rounded bg-[#F5FAFA] p-3 text-[#0F172A] font-bold">上卦：坤（土）</p>
            <p className="rounded bg-[#F5FAFA] p-3 text-[#0F172A] font-bold">下卦：艮（土）</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">地山谦象，未来靠降低姿态、稳住承诺、逐步推进而得转机。越急越堵，越稳越通。</p>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["四、动爻解读", "动爻在上六，代表事情已经到达一个必须调整表达方式的位置。转折不在硬冲，而在改变姿态与沟通角度。"],
          ["五、五行生克", "本卦金土重，变卦土气更稳。土生金，利规则、凭证、流程；忌火气过盛导致急躁。喜用木水疏通。"],
          ["六、体用分析", "体卦为坤土，用卦为乾金。用生体，外部资源可用，但需你先承接、整理、定边界。"],
          ["七、时机预测", "短线宜先整理，3-7 天内适合沟通确认，15-30 天内可进入下一步执行窗口。"]
        ].map(([title, content]) => (
          <article key={title} className="rounded border border-[#C79A54]/35 bg-white/85 p-4">
            <h4 className="font-semibold text-[#7A1F16] text-[#0F172A] font-bold">{title}</h4>
            <p className="mt-3 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
          </article>
        ))}
      </section>

      <section className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
        <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">八、综合解读</h4>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {normalizedReportContent(report).sections.map((section) => (
            <div key={section.title} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-4">
              <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{section.title}</p>
              <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{section.content}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">九、评分摘要</h4>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {scoreRows.map(([label, score]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3 text-center">
                <p className="text-3xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">{score}</p>
                <p className="mt-1 text-xs text-[#334155] font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded border border-[#C79A54]/40 bg-white/85 p-4">
          <h4 className="rounded bg-[#7A1F16] px-4 py-2 font-semibold text-white">十、方位颜色与行动建议</h4>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              ["吉方", "东南、北方；利沟通、学习、复盘。"],
              ["忌方", "正南；火气旺时容易急躁。"],
              ["幸运色", "青色、蓝色、金色。"],
              ["避免色", "过多红色、强烈橙色。"],
              ["现在要做", "整理证据、确认目标、约定下一步时间。"],
              ["暂时避免", "冲动签约、夜间决策、口头承诺过多。"]
            ].map(([label, content]) => (
              <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                <p className="mt-1 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded bg-[#fff4d6] p-3 text-xs leading-5 text-[#1E293B] font-semibold">{meihuaDisclaimer}</p>
        </div>
      </section>
    </div>
  );
}

export function FullReportView({ report, memberProfile, onClose }: { report: SavedReport; memberProfile: MemberProfile; onClose: () => void }) {
  const template = reportTemplateType(report);
  const baziInput = report.metadata?.baziInput;
  const meihuaInput = report.metadata?.meihuaInput;
  const ziweiInput = report.metadata?.ziweiInput;
  const numerologyInput = report.metadata?.numerologyInput;
  const integratedInput = report.metadata?.integratedInput;
  const displayName = baziInput?.fullName && baziInput.fullName !== "未填写" ? baziInput.fullName : memberProfile.name;
  const displayGender = baziInput?.gender && baziInput.gender !== "未填写" ? baziInput.gender : memberProfile.gender;
  const displayBirthDate = preferProfileDate(baziInput?.birthDate || "", memberProfile.birthDate);
  const displayBirthTime = preferProfileTime(baziInput?.birthTime || "", memberProfile.birthTime || memberProfile.birthTimeLabel);
  const displayBirthLocation = baziInput?.birthLocation || memberProfile.region;
  const headerName = meihuaInput?.fullName || displayName;
  const headerGender = meihuaInput?.gender || displayGender;
  const headerBirthDate = preferProfileDate(meihuaInput?.birthDate || displayBirthDate, memberProfile.birthDate);
  const headerBirthTime = preferProfileTime(meihuaInput?.birthTime || displayBirthTime, memberProfile.birthTime || memberProfile.birthTimeLabel);
  const headerBirthLocation = meihuaInput?.birthLocation || displayBirthLocation;
  const finalName = numerologyInput?.fullName || ziweiInput?.fullName || headerName;
  const finalGender = numerologyInput?.gender || ziweiInput?.gender || headerGender;
  const finalBirthDate = preferProfileDate(numerologyInput?.birthDate || ziweiInput?.birthDate || integratedInput?.birthDate || headerBirthDate, memberProfile.birthDate);
  const finalBirthTime = preferProfileTime(numerologyInput?.birthTime || ziweiInput?.birthTime || integratedInput?.birthTime || headerBirthTime, memberProfile.birthTime || memberProfile.birthTimeLabel);
  const finalBirthLocation = ziweiInput?.birthLocation || headerBirthLocation;
  const finalCalendarType = baziInput?.calendarType || ziweiInput?.calendarType || integratedInput?.calendarType || "Gregorian";
  const finalLunarDate =
    integratedInput?.lunarDate ||
    baziInput?.lunarDate ||
    ziweiInput?.lunarDate ||
    meihuaInput?.lunarDate ||
    numerologyInput?.lunarDate ||
    getAutoLunarDate(finalBirthDate, finalBirthTime, finalCalendarType);
  const finalHourBranch =
    integratedInput?.birthHourBranch ||
    baziInput?.birthHourBranch ||
    ziweiInput?.birthHourBranch ||
    meihuaInput?.birthHourBranch ||
    numerologyInput?.birthHourBranch ||
    getChineseHourBranch(finalBirthTime);
  const reportHeading = report.title.includes("完整报告") ? report.title : `${report.title} 完整报告`;
  const executiveSummary = reportExecutiveSummary(report);
  const professionalMetrics = reportProfessionalMetrics(report);
  const tableOfContents = reportTableOfContents(report);
  const keyConclusionCards = reportKeyConclusionCards(report);
  const sevenDayPlan = reportSevenDayPlan(report);
  const riskRadar = reportRiskRadar(report);
  const decisionChecklist = reportDecisionChecklist(report);
  const solutionStack = reportSolutionStack(report);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0A0A0A]/70 p-3 pb-28 backdrop-blur-sm md:p-6">
      <div className="mx-auto max-w-7xl">
        <div className="no-print sticky top-3 z-10 mb-3 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-[#063F4A] p-3 text-white shadow-soft">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Paid Report Preview</p>
            <h3 className="mt-1 text-xl font-semibold">{report.title} · {template}</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded bg-white/10 px-3 py-2 text-sm font-semibold">Desktop / Mobile Preview</span>
            <button type="button" onClick={() => window.print()} className="rounded bg-white/10 px-3 py-2 text-sm font-semibold">导出 PDF</button>
            <button type="button" onClick={() => downloadReportJpg(report, memberProfile)} className="rounded bg-white/10 px-3 py-2 text-sm font-semibold">下载 JPG</button>
            <button type="button" onClick={() => downloadReportSvg(report, memberProfile)} className="rounded bg-[#C79A54] px-3 py-2 text-sm font-semibold text-[#063F4A]">下载 SVG</button>
            <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded bg-white/10" aria-label="关闭报告">
              <X className="size-5" />
            </button>
          </div>
        </div>

        <article
          className="report-print-area rounded border-4 border-[#C79A54] bg-[#fffaf0] p-5 text-[#102F38] shadow-2xl md:p-8"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 8%, rgba(199,154,84,.12), transparent 26%), radial-gradient(circle at 88% 12%, rgba(6,63,74,.08), transparent 25%), linear-gradient(135deg, rgba(255,255,255,.72), rgba(255,250,240,.92))"
          }}
        >
          <header className="grid gap-5 border-b-2 border-[#C79A54]/45 pb-5 md:grid-cols-[0.72fr_1.15fr_0.78fr] md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#C79A54]">AI Feng Shui Master</p>
              <h1 className="mt-3 text-5xl font-semibold leading-tight text-[#063F4A] text-[#0F172A] font-bold">{finalName}</h1>
              <p className="mt-3 text-sm leading-6 text-[#334155] font-medium">专业命理合参 · 趋势判断 · 行动建议</p>
            </div>
            <div className="text-sm leading-7">
              <h2 className="text-center text-4xl font-semibold tracking-[0.12em] text-[#063F4A]">{reportHeading}</h2>
              <div className="mt-4 grid gap-1 rounded border border-[#C79A54]/25 bg-white/70 p-4">
                <p>公历：{finalBirthDate || "未填写"}　{finalBirthTime || "未填写"}　{finalHourBranch}</p>
                <p>农历：{finalLunarDate}</p>
                <p>性别：{finalGender}　地区：{finalBirthLocation}</p>
                {meihuaInput ? <p>起卦：{meihuaInput.divinationDateTime}　问题：{meihuaInput.specificQuestion}</p> : null}
                <p>Email：{memberProfile.email}</p>
                <p>生成时间：{report.createdAt}　消耗：{report.points} 点</p>
              </div>
            </div>
            <div className="rounded border border-[#C79A54]/25 bg-white/70 p-4 text-sm leading-6">
              <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">命理格言</p>
              <p className="mt-2 text-[#1E293B] font-semibold text-[#0F172A] font-bold">命由天定，运由己造。知命而乐，修身而行，趋吉避凶，福慧双修。</p>
            </div>
          </header>

          <section className="mt-5 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded border border-[#C79A54]/35 bg-white/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-[#063F4A]">报告核心摘要</h3>
                <span className="rounded bg-[#C79A54]/18 px-3 py-1 text-xs font-semibold text-[#063F4A]">Professional Reading</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {executiveSummary.map(([label, content]) => (
                  <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C79A54]">{label}</p>
                    <p className="mt-2 line-clamp-5 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded border border-[#C79A54]/35 bg-[#063F4A] p-4 text-white">
              <h3 className="text-xl font-semibold">命理指标</h3>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {professionalMetrics.map(([label, score]) => (
                  <div key={label} className="rounded border border-white/10 bg-white/8 p-3">
                    <p className="text-xs text-white/85 font-medium">{label}</p>
                    <p className="mt-1 text-2xl font-semibold text-[#E8D4A8] text-[#0F172A] font-bold">{score}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-5 grid gap-4 xl:grid-cols-[0.82fr_1.18fr]">
            <div className="rounded border border-[#C79A54]/35 bg-white/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-[#063F4A]">报告目录</h3>
                <span className="rounded bg-[#F5FAFA] px-3 py-1 text-xs font-semibold text-[#334155] font-medium">阅读路径</span>
              </div>
              <div className="mt-4 grid gap-2">
                {tableOfContents.map((item, index) => (
                  <div key={`${item}-${index}`} className="flex items-center gap-3 rounded border border-[#C79A54]/18 bg-[#F5FAFA] px-3 py-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#063F4A] text-xs font-semibold text-white">{index + 1}</span>
                    <span className="text-sm font-semibold text-[#063F4A]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded border border-[#C79A54]/35 bg-white/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-[#063F4A]">重点结论页</h3>
                <span className="rounded bg-[#C79A54]/18 px-3 py-1 text-xs font-semibold text-[#063F4A]">先看结论，再看细节</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {keyConclusionCards.map(([label, content]) => (
                  <div key={label} className="rounded border-l-4 border-[#C79A54] bg-[#F5FAFA] p-4">
                    <p className="text-sm font-semibold text-[#7A1F16]">{label}</p>
                    <p className="mt-2 line-clamp-4 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-5 rounded border border-[#C79A54]/35 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-semibold text-[#063F4A]">7 日通关计划</h3>
              <span className="rounded bg-[#fff4d6] px-3 py-1 text-xs font-semibold text-[#7A1F16]">把建议变成每天可做的动作</span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-7">
              {sevenDayPlan.map(([day, title, content]) => (
                <div key={day} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C79A54]">{day}</p>
                  <p className="mt-2 font-semibold text-[#063F4A] text-[#0F172A] font-bold">{title}</p>
                  <p className="mt-2 text-xs leading-5 text-[#1E293B] font-semibold">{content}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-5 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded border border-[#C79A54]/35 bg-white/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-[#063F4A]">风险雷达</h3>
                <span className="rounded bg-[#7A1F16] px-3 py-1 text-xs font-semibold text-white">先避凶，再取势</span>
              </div>
              <div className="mt-4 grid gap-3">
                {riskRadar.map(([label, level, content]) => (
                  <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{label}</p>
                      <span className="rounded bg-[#fff4d6] px-2 py-1 text-xs font-semibold text-[#7A1F16]">风险 {level}</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#1E293B] font-semibold">{content}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded border border-[#C79A54]/35 bg-[#063F4A] p-4 text-white">
              <h3 className="text-xl font-semibold">行动优先级</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {decisionChecklist.map(([label, content]) => (
                  <div key={label} className="rounded border border-white/10 bg-white/8 p-4">
                    <p className="text-sm font-semibold text-[#E8D4A8]">{label}</p>
                    <p className="mt-2 text-sm leading-6 text-white/70">{content}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-5 rounded border border-[#C79A54]/35 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-semibold text-[#063F4A]">开运解决方案</h3>
              <span className="rounded bg-[#C79A54]/18 px-3 py-1 text-xs font-semibold text-[#063F4A]">空间 · 颜色 · 仪式 · 产品 · 咨询</span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-5">
              {solutionStack.map(([label, content]) => (
                <div key={label} className="rounded border border-[#C79A54]/20 bg-[#F5FAFA] p-3">
                  <p className="font-semibold text-[#7A1F16] text-[#0F172A] font-bold">{label}</p>
                  <p className="mt-2 text-xs leading-5 text-[#1E293B] font-semibold">{content}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-5">
            {template === "八字命理" ? <BaziReportPanel report={report} memberProfile={memberProfile} /> : null}
            {template === "综合命理" ? <IntegratedReportPanel report={report} /> : null}
            {template === "数字命理" ? <NumerologyReportPanel report={report} /> : null}
            {template === "紫微斗数" ? <ZiweiReportPanel report={report} /> : null}
            {template === "梅花易数" ? <MeihuaReportPanel report={report} /> : null}
          </div>

          <section className="no-print mt-6 overflow-hidden rounded-2xl border border-[#C79A54]/40 bg-[#102F38] text-white">
            <div className="grid gap-5 p-5 md:grid-cols-[0.85fr_1.15fr] md:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C79A54]">Next Step</p>
                <h3 className="mt-3 text-2xl font-semibold text-[#0F172A] font-bold">报告不是终点，而是下一步成交入口</h3>
                <p className="mt-3 text-sm leading-6 text-white/66">
                  根据这份报告的风险、机会和行动路线，可继续生成更具体的开运方案、预约大师判断，或选择适合的产品与课程。
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["生成开运方案", "把颜色、方位、行为与 7 日计划变成执行清单", "bg-[#C79A54] text-[#063F4A]"],
                  ["预约易玺大师", "针对事业、财富、关系或企业布局做真人判断", "bg-white/10 text-white"],
                  ["推荐相关产品", "按报告主题推荐九运香、水晶、办公室布局用品", "bg-white/10 text-white"],
                  ["下载 JPG / PDF", "保存报告并分享给家人、客户或团队", "bg-white/10 text-white"]
                ].map(([title, desc, tone]) => (
                  <button
                    key={title}
                    type="button"
                    onClick={title.includes("下载") ? () => downloadReportJpg(report, memberProfile) : undefined}
                    className={`rounded-xl border border-white/10 p-4 text-left shadow-sm transition hover:-translate-y-0.5 ${tone}`}
                  >
                    <p className="font-semibold text-[#0F172A] font-bold">{title}</p>
                    <p className="mt-2 text-xs leading-5 opacity-75">{desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <footer className="mt-5 border-t border-[#C79A54]/35 pt-4 text-center text-xs leading-5 text-[#334155] font-medium">
            注：本报告基于传统命理学理与 AI 辅助分析，仅供文化参考、自我觉察与个人规划，不构成金融、法律、医疗或其他专业建议。
          </footer>
        </article>
        <div className="no-print fixed inset-x-3 bottom-3 z-20 grid grid-cols-4 gap-2 rounded-2xl border border-[#C79A54]/35 bg-[#063F4A]/95 p-2 text-white shadow-2xl backdrop-blur md:hidden">
          <button type="button" onClick={() => window.print()} className="rounded-xl bg-white/10 px-2 py-3 text-xs font-semibold">PDF</button>
          <button type="button" onClick={() => downloadReportJpg(report, memberProfile)} className="rounded-xl bg-[#C79A54] px-2 py-3 text-xs font-semibold text-[#063F4A]">JPG</button>
          <button type="button" onClick={() => downloadReportSvg(report, memberProfile)} className="rounded-xl bg-white/10 px-2 py-3 text-xs font-semibold">SVG</button>
          <button type="button" onClick={onClose} className="rounded-xl bg-white/10 px-2 py-3 text-xs font-semibold">关闭</button>
        </div>
      </div>
    </div>
  );
}

export function CreditPreview({ points, cost, message }: { points: number; cost: number; message: string }) {
  const enough = points >= cost;

  return (
    <div className="mt-3 grid gap-2 rounded border border-[#C79A54]/25 bg-white px-3 py-3 text-xs leading-5 md:grid-cols-3">
      <span className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">当前：{points.toLocaleString("en-US")} 点</span>
      <span className="font-semibold text-[#7A1F16] text-[#0F172A] font-bold">本次扣点：{cost.toLocaleString("en-US")} 点</span>
      <span className={enough ? "font-semibold text-[#063F4A]" : "font-semibold text-[#7A1F16]"}>
        生成后：{Math.max(points - cost, 0).toLocaleString("en-US")} 点
      </span>
      <span className={`md:col-span-3 ${enough ? "text-[#334155] font-medium" : "font-semibold text-[#7A1F16]"}`}>{message}</span>
    </div>
  );
}

