"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("邮箱或密码错误，请重试");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("登录失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      {/* 移动端标题 */}
      <div className="lg:hidden text-center mb-8">
        <div className="font-hand text-4xl text-film-brown/80 mb-2">
          Family Travel
        </div>
        <h1 className="font-serif text-xl font-bold text-ink">家庭旅行日记</h1>
      </div>

      <div className="relative">
        {/* 背后压着的一张旧相纸 */}
        <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.2deg] rounded-[28px] border border-border/50 bg-[#f3eddf] shadow-sm" />
        <div className="absolute -top-3 left-10 z-20 h-7 w-24 rotate-[-4deg] rounded-sm bg-[#e8dcc8]/80 shadow-sm" />

        <div className="relative overflow-hidden rounded-[28px] border border-[#e5dccd] bg-[#fffdf8] shadow-[0_22px_70px_rgba(86,70,47,0.10)]">
          {/* 胶片齿孔，用很淡的方式呼应左侧 */}
          <div className="flex justify-between border-b border-border/50 bg-[#f7f1e7] px-4 py-2">
            {Array.from({ length: 13 }).map((_, i) => (
              <div
                key={i}
                className="h-2.5 w-3 rounded-[3px] border border-[#dfd4c2] bg-[#fffdf8]"
              />
            ))}
          </div>

          <div className="px-8 py-8 sm:px-9 sm:py-9">
            <div className="mb-7">
              <p className="font-hand text-lg text-film-warm/70">
                Welcome home
              </p>
              <div className="mt-1 flex items-end justify-between gap-6">
                <div>
                  <h2 className="font-serif text-[28px] font-bold leading-tight text-ink">
                    欢迎回来
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-light">
                    把上一次没写完的旅途，继续慢慢补上。
                  </p>
                </div>
                <div className="hidden h-16 w-16 shrink-0 rotate-[-5deg] rounded-xl border border-[#ded2bd] bg-[#f7f1e7] p-1 shadow-sm sm:block">
                  <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-film-brown/25 text-film-brown/50">
                    <svg
                      className="h-7 w-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.4}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 20.25h12m-7.5-3.75v3.75m3-3.75v3.75M4.5 4.5l15 6-15 6 3-6-3-6z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[13px] font-medium tracking-wide text-ink-light"
                >
                  邮箱
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-3 text-ink outline-none transition-all placeholder:text-ink-light/35 focus:border-film-brown/70 focus:bg-white focus:ring-4 focus:ring-film-brown/10"
                  placeholder="demo@family.travel"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[13px] font-medium tracking-wide text-ink-light"
                >
                  密码
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-3 text-ink outline-none transition-all placeholder:text-ink-light/35 focus:border-film-brown/70 focus:bg-white focus:ring-4 focus:ring-film-brown/10"
                  placeholder="至少6位"
                  required
                  minLength={6}
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-100 bg-red-50/80 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center rounded-2xl bg-[#8B7355] px-5 py-3.5 text-sm font-medium tracking-wide text-white shadow-[0_12px_28px_rgba(139,115,85,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7d684f] hover:shadow-[0_16px_34px_rgba(139,115,85,0.22)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    正在翻开相册...
                  </span>
                ) : (
                  "继续记录"
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-border/70" />
              <span className="font-hand text-base text-ink-light/35">
                family memories
              </span>
              <div className="h-px flex-1 bg-border/70" />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e5dccd] bg-[#fbf7ef] px-4 py-3">
              <div>
                <p className="text-xs text-ink-light">还没有账号？</p>
                <p className="mt-0.5 text-sm text-ink">从第一次旅行开始记录。</p>
              </div>
              <Link
                href="/register"
                className="shrink-0 rounded-full border border-film-brown/25 px-4 py-2 text-sm font-medium text-film-brown transition-colors hover:bg-white"
              >
                注册
              </Link>
            </div>
          </div>

          <div className="border-t border-[#e5dccd] bg-[#f5ead9]/70 px-8 py-5 sm:px-9">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-hand text-base text-film-brown/70">
                  Demo note
                </p>
                <p className="mt-1 text-xs text-ink-light">
                  可直接登录查看京都和大理的旅行示例
                </p>
              </div>
              <div className="text-right font-mono text-[11px] leading-relaxed text-film-brown/75">
                <div>demo@family.travel</div>
                <div>password123</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center mt-8">
        <p className="font-hand text-base text-ink-light/35">
          every ordinary day is worth remembering
        </p>
      </div>
    </div>
  );
}
