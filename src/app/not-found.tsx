import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <div className="fujing-card w-full max-w-sm p-7 text-center">
        <div className="font-inter text-5xl font-extrabold text-brand-dark/35">404</div>
        <h1 className="mt-2 font-serif text-xl font-bold text-fujing-text">页面未找到</h1>
        <p className="mt-2 text-xs leading-relaxed text-fujing-textSecondary">
          您访问的页面可能已下架或链接有误，请返回福境首页继续浏览。
        </p>
        <Link
          href="/home"
          className="fujing-btn-gradient mt-6 inline-flex min-h-[46px] w-full items-center justify-center rounded-2xl text-sm font-semibold text-white"
        >
          返回福境首页
        </Link>
      </div>
    </div>
  );
}
