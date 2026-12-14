"use client";

import { useState } from "react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";

const ZODIAC_LIST = [
  { name: "鼠", yearNote: "思路清晰，宜稳健布局学习与技能提升。", monthNote: "本月人际顺畅，适合合作洽谈。", dayNote: "今日宜整理桌面、理清待办清单。" },
  { name: "牛", yearNote: "踏实耕耘见成效，注重作息平衡。", monthNote: "财务稳中有进，避免冲动消费。", dayNote: "今日宜与家人共进晚餐。" },
  { name: "虎", yearNote: "行动力充沛，适合拓展新项目与新圈层。", monthNote: "注意沟通语气，柔和处事更顺心。", dayNote: "今日宜户外散步放松。" },
  { name: "兔", yearNote: "贵人运佳，适合开展美学与文化类活动。", monthNote: "情绪温和，适合深化长期关系。", dayNote: "今日宜品茶阅读。" },
  { name: "龙", yearNote: "视野开阔，把握阶段性成长契机。", monthNote: "团队协作顺畅，宜多倾听伙伴建议。", dayNote: "今日宜做季度复盘。" },
  { name: "蛇", yearNote: "洞察力敏锐，宜专注深耕核心优势。", monthNote: "静心沉淀，灵感自然浮现。", dayNote: "今日宜早睡养神。" },
  { name: "马", yearNote: "活力十足，适合主动拜访与交流合作。", monthNote: "节奏明快，注意劳逸结合。", dayNote: "今日宜联络老朋友。" },
  { name: "羊", yearNote: "人缘柔和，家宅氛围温馨。", monthNote: "适合美化居住空间与学习新课。", dayNote: "今日宜点一炷清雅檀香。" },
  { name: "猴", yearNote: "创意频出，适合内容分享与社群经营。", monthNote: "效率提升，抓大放小更轻松。", dayNote: "今日宜记录灵感笔记。" },
  { name: "鸡", yearNote: "条理分明，细致执行带来好口碑。", monthNote: "适合梳理财务预算与储蓄计划。", dayNote: "今日宜断舍离旧物。" },
  { name: "狗", yearNote: "诚信稳重，赢得长辈与客户信赖。", monthNote: "稳步推进既有安排即可。", dayNote: "今日宜静心冥想 10 分钟。" },
  { name: "猪", yearNote: "心态豁达，生活幸福感持续提升。", monthNote: "适合参与线下雅集结识同频伙伴。", dayNote: "今日宜感恩记录三件小事。" }
];

export default function ZodiacPage() {
  const [selected, setSelected] = useState(ZODIAC_LIST[6]); // 马

  return (
    <MemberShell>
      <SubPageHeader title="十二生肖运程" backHref="/home" />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="fujing-card grid grid-cols-4 gap-2 p-3 sm:grid-cols-6">
          {ZODIAC_LIST.map((z) => (
            <button
              key={z.name}
              type="button"
              onClick={() => setSelected(z)}
              className={`rounded-xl py-2.5 font-serif text-sm font-semibold transition ${
                selected.name === z.name
                  ? "fujing-btn-gradient text-white shadow-sm"
                  : "bg-fujing-surfaceSecondary text-fujing-text"
              }`}
            >
              属{z.name}
            </button>
          ))}
        </div>

        <div className="fujing-card space-y-4 p-5">
          <h1 className="font-serif text-xl font-bold text-fujing-text">生肖{selected.name} · 传统文化参考</h1>
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl bg-fujing-surfaceSecondary p-3.5">
              <div className="text-xs font-semibold text-fujing-btn">年度运程</div>
              <p className="mt-1 text-fujing-textSecondary">{selected.yearNote}</p>
            </div>
            <div className="rounded-2xl bg-fujing-surfaceSecondary p-3.5">
              <div className="text-xs font-semibold text-fujing-btn">月度运程</div>
              <p className="mt-1 text-fujing-textSecondary">{selected.monthNote}</p>
            </div>
            <div className="rounded-2xl bg-fujing-surfaceSecondary p-3.5">
              <div className="text-xs font-semibold text-fujing-btn">每日提醒</div>
              <p className="mt-1 text-fujing-textSecondary">{selected.dayNote}</p>
            </div>
          </div>
          <p className="text-[11px] text-fujing-textMuted">
            免责声明：生肖运程内容定位为东方传统文化与休闲娱乐参考。
          </p>
        </div>
      </div>
    </MemberShell>
  );
}
