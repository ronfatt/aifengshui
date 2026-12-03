"use client";

import { useEffect, useMemo, useState } from "react";
import { UserRound, X } from "lucide-react";
import { StatusPill } from "@/components/shell";
import { profileRowToMemberProfile } from "@/lib/profile-adapter";
import { getMingliCalendar } from "@/lib/mingli-calendar";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MemberProfile } from "@/lib/member-profile";
import {
  getChineseHourBranch,
  isProfileReady,
  normalizeDateForInput,
  placeholderBirthDates,
  placeholderBirthTimes
} from "@/components/dashboard/shared";

const destinyKeywords = ["稳中扩张", "合作机会", "现金流优先", "先整理后放大"];

const fiveElementProfile = [
  ["木", 76, "成长力强，适合学习与规划"],
  ["火", 64, "表达力可提升，避免急躁"],
  ["土", 82, "执行稳定，适合做长期项目"],
  ["金", 58, "规则意识需加强，先定标准"],
  ["水", 71, "洞察不错，适合复盘与研究"]
] as const;

const palaceExplanations = [
  {
    name: "命宫",
    meaning: "代表一个人的核心性格、人生主轴、行动方式和整体气质。",
    good: "好状态：方向感清楚，做事有主见，遇事能稳住自己。",
    caution: "需注意：容易固执或自我消耗，重大选择前要先确认长期目标。"
  },
  {
    name: "兄弟宫",
    meaning: "代表手足、同辈、伙伴关系，也看资源互助与竞争关系。",
    good: "好状态：容易获得同辈支持，合作中有人补位。",
    caution: "需注意：界线不清会带来人情压力，钱与责任要说清楚。"
  },
  {
    name: "夫妻宫",
    meaning: "代表伴侣关系、亲密互动、婚姻观与长期相处模式。",
    good: "好状态：沟通顺、愿意互相成就，适合谈未来规划。",
    caution: "需注意：情绪化判断会放大误会，先听清楚再回应。"
  },
  {
    name: "子女宫",
    meaning: "代表子女、作品、创意成果，也看表达与传承能力。",
    good: "好状态：创意活跃，适合推出内容、课程或作品。",
    caution: "需注意：想法太多会分散执行，先完成一个再扩张。"
  },
  {
    name: "财帛宫",
    meaning: "代表赚钱模式、现金流、理财习惯与财富承载力。",
    good: "好状态：收入稳定，适合整理现金流、定价和预算。",
    caution: "需注意：偏财诱惑或冲动投资，先看风险再看回报。"
  },
  {
    name: "疾厄宫",
    meaning: "代表身体状态、压力来源、情绪消耗和作息节奏。",
    good: "好状态：精力恢复快，适合建立规律运动和休息。",
    caution: "需注意：长期熬夜、焦虑和过劳会影响判断力。"
  },
  {
    name: "迁移宫",
    meaning: "代表外出发展、异地机会、市场曝光和对外表现。",
    good: "好状态：适合出差、见客户、开拓新圈层。",
    caution: "需注意：外部机会多但变数也多，合约细节要确认。"
  },
  {
    name: "交友宫",
    meaning: "代表朋友、客户、粉丝、团队与人脉质量。",
    good: "好状态：贵人、人脉和客户机会较明显。",
    caution: "需注意：小人、口舌或团队拖延，合作前先看价值观。"
  },
  {
    name: "官禄宫",
    meaning: "代表事业方向、职位发展、专业能力和社会成就。",
    good: "好状态：适合提案、升职、创业规划和商业布局。",
    caution: "需注意：目标太散会影响成果，先定一个主战场。"
  },
  {
    name: "田宅宫",
    meaning: "代表家宅、办公室、不动产、空间气场和安全感。",
    good: "好状态：适合整理空间、布局办公位或规划资产。",
    caution: "需注意：杂乱、暗角和动线不顺会影响专注与财气。"
  },
  {
    name: "福德宫",
    meaning: "代表内在福气、精神状态、享受能力和长期幸福感。",
    good: "好状态：心态稳定，能用更高视角看问题。",
    caution: "需注意：想太多或长期紧绷，需主动留白与休息。"
  },
  {
    name: "父母宫",
    meaning: "代表长辈、贵人、制度资源、证照文件与保护力。",
    good: "好状态：容易获得长辈、上司或制度层面的支持。",
    caution: "需注意：文件、合约、流程不可马虎，避免口头承诺。"
  }
] as const;


export function DestinyProfileModule({
  memberProfile,
  onProfileUpdated
}: {
  memberProfile: MemberProfile;
  onProfileUpdated: (profile: MemberProfile) => void;
}) {
  const [selectedPalace, setSelectedPalace] = useState<(typeof palaceExplanations)[number] | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [draftProfile, setDraftProfile] = useState({
    name: memberProfile.name,
    gender: memberProfile.gender,
    birthDate: memberProfile.birthDate,
    birthTime: memberProfile.birthTime,
    email: memberProfile.email,
    phone: memberProfile.phone,
    region: memberProfile.region
  });

  useEffect(() => {
    if (!isEditing) {
      setDraftProfile({
        name: memberProfile.name,
        gender: memberProfile.gender,
        birthDate: memberProfile.birthDate,
        birthTime: memberProfile.birthTime,
        email: memberProfile.email,
        phone: memberProfile.phone,
        region: memberProfile.region
      });
    }
  }, [isEditing, memberProfile]);

  async function getMemberAccessToken() {
    const supabase = createBrowserSupabaseClient();

    if (!supabase) {
      return "";
    }

    const {
      data: { session }
    } = await supabase.auth.getSession();

    return session?.access_token || "";
  }

  async function saveProfile() {
    setProfileMessage("");

    if (!draftProfile.name.trim() || !draftProfile.birthDate || !draftProfile.gender) {
      setProfileMessage("请填写姓名、出生日期与性别。");
      return;
    }

    setIsSaving(true);

    try {
      const accessToken = await getMemberAccessToken();

      if (!accessToken) {
        setProfileMessage("登录状态已过期，请重新登录后再保存。");
        return;
      }

      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(draftProfile)
      });
      const result = await response.json();

      if (!response.ok) {
        setProfileMessage(result.error || "资料保存失败，请稍后再试。");
        return;
      }

      onProfileUpdated(profileRowToMemberProfile(result.profile));
      setIsEditing(false);
      setProfileMessage("资料已更新，今日运势、AI 风水命理师和报告会读取新资料。");
    } catch {
      setProfileMessage("资料保存失败，请检查网络后再试。");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded border border-white/10 bg-[#063F4A] p-6 text-white shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-white/85 font-medium">Personal Destiny Profile</p>
            <h2 className="mt-2 text-3xl font-semibold text-white font-bold">{memberProfile.name} 的个人命盘</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              会员注册后必须填写基础资料。今日运势、AI 风水命理师和报告中心都会读取这份档案来做命理分析。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setProfileMessage("");
              setIsEditing((current) => !current);
            }}
            className="rounded bg-[#0D1012]/90 px-4 py-2 text-sm font-semibold text-[#E8D4A8] transition hover:bg-[#E8D4A8]"
          >
            {isEditing ? "取消编辑" : "编辑资料"}
          </button>
        </div>

        {isEditing ? (
          <div className="mt-6 grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-white/75">
                姓名
                <input
                  value={draftProfile.name}
                  onChange={(event) => setDraftProfile((current) => ({ ...current, name: event.target.value }))}
                  className="mt-2 w-full rounded border border-white/20 bg-[#0D1012]/90 px-3 py-3 text-[#102F38] outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
                />
              </label>
              <label className="text-sm font-semibold text-white/75">
                性别
                <select
                  value={draftProfile.gender}
                  onChange={(event) => setDraftProfile((current) => ({ ...current, gender: event.target.value }))}
                  className="mt-2 w-full rounded border border-white/20 bg-[#0D1012]/90 px-3 py-3 text-[#102F38] outline-none focus:border-[#C79A54]"
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                  <option value="未填写">未填写</option>
                </select>
              </label>
              <label className="text-sm font-semibold text-white/75">
                出生日期
                <input
                  type="date"
                  value={draftProfile.birthDate}
                  onChange={(event) => setDraftProfile((current) => ({ ...current, birthDate: event.target.value }))}
                  className="mt-2 w-full rounded border border-white/20 bg-[#0D1012]/90 px-3 py-3 text-[#102F38] outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
                />
              </label>
              <label className="text-sm font-semibold text-white/75">
                出生时辰
                <input
                  type="time"
                  value={draftProfile.birthTime}
                  onChange={(event) => setDraftProfile((current) => ({ ...current, birthTime: event.target.value }))}
                  className="mt-2 w-full rounded border border-white/20 bg-[#0D1012]/90 px-3 py-3 text-[#102F38] outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
                />
              </label>
              <label className="text-sm font-semibold text-white/75">
                Email
                <input
                  value={draftProfile.email}
                  disabled
                  className="mt-2 w-full rounded border border-white/20 bg-white/75 px-3 py-3 text-[#102F38] outline-none text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
                />
              </label>
              <label className="text-sm font-semibold text-white/75">
                手机号
                <input
                  value={draftProfile.phone}
                  onChange={(event) => setDraftProfile((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="选填"
                  className="mt-2 w-full rounded border border-white/20 bg-[#0D1012]/90 px-3 py-3 text-[#102F38] outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
                />
              </label>
            </div>
            <label className="text-sm font-semibold text-white/75">
              地区
              <input
                value={draftProfile.region}
                onChange={(event) => setDraftProfile((current) => ({ ...current, region: event.target.value }))}
                className="mt-2 w-full rounded border border-white/20 bg-[#0D1012]/90 px-3 py-3 text-[#102F38] outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={saveProfile}
                disabled={isSaving}
                className="rounded bg-[#C79A54] px-5 py-3 text-sm font-semibold text-[#050607] disabled:opacity-60"
              >
                {isSaving ? "保存中..." : "保存资料"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setProfileMessage("");
                }}
                className="rounded border border-white/20 px-5 py-3 text-sm font-semibold text-white"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              ["姓名", memberProfile.name],
              ["性别", memberProfile.gender],
              ["出生日期", memberProfile.birthDate || "未填写"],
              ["出生时辰", memberProfile.birthTimeLabel],
              ["Email", memberProfile.email],
              ["手机号", memberProfile.phone || "选填"],
              ["地区", memberProfile.region],
              ["年度关键词", "稳中扩张"]
            ].map(([label, value]) => (
              <div key={label} className="rounded border border-white/12 bg-white/8 p-3">
                <p className="text-xs text-white/70 font-medium">{label}</p>
                <p className="mt-1 font-semibold text-white font-bold">{value}</p>
              </div>
            ))}
          </div>
        )}

        {profileMessage ? (
          <div className="mt-4 rounded border border-[#C79A54]/35 bg-white/10 p-3 text-sm leading-6 text-white/78">
            {profileMessage}
          </div>
        ) : null}

        <div className="mt-6 rounded border border-[#C79A54]/35 bg-[#C79A54]/10 p-4">
          <p className="text-sm font-semibold text-[#C79A54]">专属建议</p>
          <p className="mt-2 text-sm leading-6 text-white/70">
            今年适合先建立稳定现金流和清晰合作边界，再逐步扩大项目规模。每次重大决策前，建议先做择时与风险复盘。
          </p>
        </div>
      </div>

      <div className="rounded border border-white/10 bg-[#0D1012]/90 p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-semibold text-white font-bold">五行强弱</h3>
            <p className="mt-2 text-sm leading-6 text-white/75 font-medium">用简单图形让用户快速理解自己的状态与建议。</p>
          </div>
          <StatusPill>Plus 专属</StatusPill>
        </div>

        <div className="mt-6 grid gap-4">
          {fiveElementProfile.map(([element, score, note]) => (
            <div key={element} className="rounded border border-white/10 bg-[#13171A] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-white font-bold">{element} · {score}/100</p>
                  <p className="mt-1 text-sm text-white/75 font-medium">{note}</p>
                </div>
                <span className="grid size-10 place-items-center rounded bg-[#C79A54]/15 font-semibold text-[#E8D4A8] text-white font-bold">
                  {element}
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#0D1012]/90">
                <div className="h-2 rounded-full bg-[#063F4A]" style={{ width: `${score}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {destinyKeywords.map((keyword) => (
            <div key={keyword} className="rounded border border-[#C79A54]/30 bg-[#C79A54]/10 p-3 text-sm font-semibold text-[#E8D4A8]">
              {keyword}
            </div>
          ))}
        </div>

        <div className="mt-5 rounded border border-white/10 bg-[#13171A] p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-semibold text-white font-bold">十二宫数据桶</h4>
            <span className="rounded bg-[#0D1012]/90 px-2 py-1 text-xs text-white/75 font-medium">点击看解释</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {palaceExplanations.map((palace) => (
              <button
                key={palace.name}
                type="button"
                onClick={() => setSelectedPalace(palace)}
                className="rounded bg-[#0D1012]/90 p-3 text-left text-sm font-semibold text-[#E8D4A8] transition hover:-translate-y-0.5 hover:border-[#C79A54]/45 hover:bg-[#C79A54]/10 hover:shadow-sm"
              >
                {palace.name}
                <span className="mt-1 block text-xs font-normal text-white/60 font-medium">点击查看</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-white/75 font-medium">
            后续接真实排盘库后，每个宫位会写入主星、辅星、煞曜、四化状态和权重分。
          </p>
        </div>
      </div>
      {selectedPalace ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#0A0A0A]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded border border-[#C79A54]/35 bg-[#0D1012]/90 p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Ziwei Palace</p>
                <h3 className="mt-2 text-3xl font-semibold text-[#E8D4A8] text-white font-bold">{selectedPalace.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPalace(null)}
                className="grid size-10 place-items-center rounded bg-[#13171A] text-white/75 font-medium"
                aria-label="关闭宫位解释"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-5 grid gap-3">
              <div className="rounded border border-white/10 bg-[#13171A] p-4">
                <p className="text-sm font-semibold text-[#E8D4A8]">代表什么</p>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedPalace.meaning}</p>
              </div>
              <div className="rounded border border-[#1495A0]/20 bg-[#C79A54]/15 p-4">
                <p className="text-sm font-semibold text-[#E8D4A8]">好状态</p>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedPalace.good}</p>
              </div>
              <div className="rounded border border-[#C79A54]/30 bg-[#C79A54]/10 p-4">
                <p className="text-sm font-semibold text-[#E8D4A8]">需要注意</p>
                <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedPalace.caution}</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-white/60 font-medium">
              简易解释用于帮助会员理解宫位含义。完整判断仍需结合主星、辅星、四化、流年与当前问题。
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

