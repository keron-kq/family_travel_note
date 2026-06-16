export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* 左侧装饰区 — 胶片风格 */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-ink overflow-hidden">
        {/* 胶片齿孔 */}
        <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-between py-4 z-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-4 h-3 mx-2 rounded-sm bg-ink/80 border border-ink-light/30" />
          ))}
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-8 flex flex-col justify-between py-4 z-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-4 h-3 mx-2 rounded-sm bg-ink/80 border border-ink-light/30" />
          ))}
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-16 bg-gradient-to-br from-film-brown/90 via-ink/80 to-film-warm/70">
          <div className="text-center space-y-6">
            <div className="font-hand text-6xl text-white/90 leading-tight">
              Family Travel
            </div>
            <h1 className="font-serif text-3xl text-white font-bold">
              家庭旅行日记
            </h1>
            <p className="text-white/70 text-lg max-w-sm leading-relaxed">
              记录每一次出发，珍藏每一段旅途。
              <br />
              用镜头和文字，留住家人在一起的时光。
            </p>
            <div className="flex items-center gap-3 text-white/50 text-sm">
              <span className="w-12 h-px bg-white/30" />
              <span className="font-hand text-lg">since 2024</span>
              <span className="w-12 h-px bg-white/30" />
            </div>
          </div>
        </div>
      </div>

      {/* 右侧表单区 — 轻手账纸张感，左侧胶片区域保持不动 */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 relative overflow-hidden bg-[#fbf8f1]">
        {/* 温和纸张纹理 */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* 很淡的相册网格，避免后台模板感 */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#8B7355 1px, transparent 1px), linear-gradient(90deg, #8B7355 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        {/* 低调的相册贴纸与邮戳 */}
        <div className="absolute top-10 left-10 hidden sm:block opacity-[0.08] select-none pointer-events-none">
          <div className="w-28 h-20 rounded-sm border border-film-brown bg-white rotate-[-7deg] shadow-sm" />
          <div className="absolute -right-6 -bottom-5 w-20 h-20 rounded-full border-2 border-film-brown flex items-center justify-center rotate-[-18deg]">
            <span className="font-hand text-film-brown text-lg leading-none">
              travel
              <br />
              note
            </span>
          </div>
        </div>

        <div className="absolute bottom-10 right-10 hidden sm:block opacity-[0.06] select-none pointer-events-none">
          <svg width="96" height="96" viewBox="0 0 100 100" fill="none" stroke="#6F7F5F" strokeWidth="1.2">
            <circle cx="50" cy="50" r="45" />
            <circle cx="50" cy="50" r="38" />
            <line x1="50" y1="8" x2="50" y2="25" />
            <line x1="50" y1="75" x2="50" y2="92" />
            <line x1="8" y1="50" x2="25" y2="50" />
            <line x1="75" y1="50" x2="92" y2="50" />
            <polygon points="50,16 46,45 50,40 54,45" fill="#6F7F5F" />
            <text x="50" y="8" textAnchor="middle" fontSize="8" fill="#6F7F5F" stroke="none" fontWeight="bold">N</text>
            <text x="50" y="100" textAnchor="middle" fontSize="8" fill="#6F7F5F" stroke="none">S</text>
            <text x="97" y="53" textAnchor="middle" fontSize="8" fill="#6F7F5F" stroke="none">E</text>
            <text x="3" y="53" textAnchor="middle" fontSize="8" fill="#6F7F5F" stroke="none">W</text>
          </svg>
        </div>

        <div className="absolute top-[18%] right-8 hidden md:block font-hand text-3xl text-film-brown/[0.045] rotate-6 select-none pointer-events-none">
          slow days
        </div>
        <div className="w-full max-w-[440px] relative z-10">{children}</div>
      </div>
    </div>
  );
}
