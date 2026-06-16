"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "注册失败");
        return;
      }

      const result = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (result?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("注册失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="lg:hidden text-center mb-8">
        <div className="font-hand text-4xl text-film-brown/80 mb-2">
          Family Travel
        </div>
        <h1 className="font-serif text-xl font-bold text-ink">家庭旅行日记</h1>
      </div>

      <div className="relative">
        <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1deg] rounded-[28px] border border-border/50 bg-[#edf1e7] shadow-sm" />
        <div className="absolute -top-3 left-10 z-20 h-7 w-24 rotate-[-4deg] rounded-sm bg-[#e8dcc8]/80 shadow-sm" />

        <div className="relative overflow-hidden rounded-[28px] border border-[#e5dccd] bg-[#fffdf8] shadow-[0_22px_70px_rgba(86,70,47,0.10)]">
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
              <p className="font-hand text-lg text-[#6F7F5F]/70">
                New album
              </p>
              <div className="mt-1 flex items-end justify-between gap-6">
                <div>
                  <h2 className="font-serif text-[28px] font-bold leading-tight text-ink">
                    创建家庭相册
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-light">
                    给以后的每一次出发，留一个安静的地方。
                  </p>
                </div>
                <div className="hidden h-16 w-16 shrink-0 rotate-[4deg] rounded-xl border border-[#d7ddcf] bg-[#f1f5eb] p-1 shadow-sm sm:block">
                  <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[#6F7F5F]/25 text-[#6F7F5F]/60">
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
                        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-[13px] font-medium tracking-wide text-ink-light"
                >
                  昵称
                </label>
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="w-full rounded-2xl border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-3 text-ink outline-none transition-all placeholder:text-ink-light/35 focus:border-[#6F7F5F]/70 focus:bg-white focus:ring-4 focus:ring-[#6F7F5F]/10"
                  placeholder="你的名字"
                  required
                />
              </div>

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
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full rounded-2xl border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-3 text-ink outline-none transition-all placeholder:text-ink-light/35 focus:border-[#6F7F5F]/70 focus:bg-white focus:ring-4 focus:ring-[#6F7F5F]/10"
                  placeholder="hello@example.com"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    className="w-full rounded-2xl border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-3 text-ink outline-none transition-all placeholder:text-ink-light/35 focus:border-[#6F7F5F]/70 focus:bg-white focus:ring-4 focus:ring-[#6F7F5F]/10"
                    placeholder="至少6位"
                    required
                    minLength={6}
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-[13px] font-medium tracking-wide text-ink-light"
                  >
                    确认密码
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      updateField("confirmPassword", e.target.value)
                    }
                    className="w-full rounded-2xl border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-3 text-ink outline-none transition-all placeholder:text-ink-light/35 focus:border-[#6F7F5F]/70 focus:bg-white focus:ring-4 focus:ring-[#6F7F5F]/10"
                    placeholder="再输入一次"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-red-100 bg-red-50/80 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center rounded-2xl bg-[#6F7F5F] px-5 py-3.5 text-sm font-medium tracking-wide text-white shadow-[0_12px_28px_rgba(111,127,95,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#627153] hover:shadow-[0_16px_34px_rgba(111,127,95,0.20)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "正在整理相册..." : "开始记录"}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-border/70" />
              <span className="font-hand text-base text-ink-light/35">
                first page
              </span>
              <div className="h-px flex-1 bg-border/70" />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e5dccd] bg-[#fbf7ef] px-4 py-3">
              <div>
                <p className="text-xs text-ink-light">已经有账号？</p>
                <p className="mt-0.5 text-sm text-ink">回到你的家庭旅行日记。</p>
              </div>
              <Link
                href="/login"
                className="shrink-0 rounded-full border border-film-brown/25 px-4 py-2 text-sm font-medium text-film-brown transition-colors hover:bg-white"
              >
                登录
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center mt-8">
        <p className="font-hand text-base text-ink-light/35">
          small trips, warm stories
        </p>
      </div>
    </div>
  );
}
