import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";
import { SubPageHeader } from "@/components/shared/SubPageHeader";

export default function LegalCompliancePage() {
  return (
    <div className="min-h-screen bg-fujing-bg pb-16">
      <SubPageHeader title="隐私政策与退换货条款" backHref="/settings" />

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5 text-xs leading-relaxed text-fujing-textSecondary">
        <section className="fujing-card space-y-2.5 p-5">
          <h1 className="font-serif text-lg font-bold text-fujing-text">
            1. 马来西亚个人资料保护政策（PDPA 2010）
          </h1>
          <p>
            {BRAND_CONFIG.company.legalName}（以下简称「{BRAND_CONFIG.fullName}」）严格遵守马来西亚《2010 年个人资料保护法》（Personal Data Protection Act 2010）。
          </p>
          <p>
            我们仅在订单配送、课程报名通知、会员权益核验及法定财务对账范围内收集您的姓名、手机号、邮箱与收货地址。您的银行提现资料全程加密且默认遮罩显示，绝不向无关第三方出售或披露。
          </p>
          <p>
            您可随时通过客服邮箱 <strong>{BRAND_CONFIG.company.supportEmail}</strong> 申请查阅、更正或注销个人资料。
          </p>
        </section>

        <section className="fujing-card space-y-2.5 p-5">
          <h2 className="font-serif text-lg font-bold text-fujing-text">
            2. 退换货与退款政策（Refund & Return Policy）
          </h2>
          <ul className="list-disc space-y-1.5 pl-4">
            <li>
              <strong>实体产品：</strong>签收后 7 个工作日内，商品保持未拆封、未损坏且包装完整，可申请退换货或原路退款；运输破损凭开箱照片 48 小时内免费补发。
            </li>
            <li>
              <strong>线下实体课程：</strong>开课前 7 天可免费改期或全额退款；开课前 7 天内支持名额转赠一次。
            </li>
            <li>
              <strong>线上录播课程：</strong>购买后 7 天内且学习进度未超过 2 讲可申请全额退款。
            </li>
            <li>
              <strong>退款到账时效：</strong>审核通过后 5–10 个工作日原路退回至原支付方式（FPX / DuitNow / Card）。
            </li>
          </ul>
        </section>

        <section className="fujing-card space-y-2.5 p-5">
          <h2 className="font-serif text-lg font-bold text-fujing-text">
            3. 东方文化内容免责声明与联系信息
          </h2>
          <p>
            平台内提供的每日运势、生肖参考、八字文化分析与祈愿互动均定位为东方传统文化美学与生活休闲参考，不构成医疗、法律或投资决策建议。
          </p>
          <div className="rounded-xl bg-fujing-surfaceSecondary p-3 text-[11px] text-fujing-text">
            <div>公司名称：{BRAND_CONFIG.company.legalName}</div>
            <div>客服邮箱：{BRAND_CONFIG.company.supportEmail}</div>
            <div>客服电话：{BRAND_CONFIG.company.supportPhone}</div>
            <div>办公地址：{BRAND_CONFIG.company.address}</div>
          </div>
          <Link
            href="/home"
            className="fujing-btn-gradient mt-2 inline-block rounded-2xl px-5 py-2.5 font-semibold text-white"
          >
            返回福境首页
          </Link>
        </section>
      </main>
    </div>
  );
}
