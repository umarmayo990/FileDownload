import { useState } from "react";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { Search, Menu, X, Globe } from "lucide-react";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2.5 text-sm no-underline transition-colors ${
    isActive
      ? "bg-white/25 text-white font-semibold"
      : "text-white/80 hover:bg-white/15 hover:text-[#16c784]"
  }`;

export default function Header() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSearch = (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = (formData.get("q") || "").toString().trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#11131a]/88 text-white backdrop-blur">
      <div className="mx-auto max-w-[1280px] px-3 sm:px-4">
        <div className="flex flex-col gap-1.5 py-2 md:flex-row md:flex-nowrap md:items-center md:gap-3 md:py-2.5">
          <div className="flex items-center justify-between gap-2 md:contents">
            <Link to="/" className="inline-flex shrink-0 items-center no-underline">
              <span className="text-2xl font-black tracking-tighter text-[#16c784]">ZAMPC</span>
            </Link>
            <button
              type="button"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          <nav className="hidden items-center gap-1 md:flex md:flex-nowrap lg:gap-2">
            <NavLink to="/windows" className={navLinkClass}>Windows</NavLink>
            <NavLink to="/mac" className={navLinkClass}>Mac</NavLink>
            <NavLink to="/android" className={navLinkClass}>Android Apps</NavLink>
            <NavLink to="/android-games" className={navLinkClass}>Android Games</NavLink>
            <NavLink to="/pc-games" className={navLinkClass}>PC Games</NavLink>
          </nav>

          <div className="flex w-full items-center gap-2 md:ml-auto md:w-auto md:flex-nowrap">
            <form
              className="flex min-w-0 flex-1 items-center gap-2 rounded-[12px] border border-white/10 bg-white/5 px-2.5 py-1.5 text-white/80 md:h-9 md:w-[240px] md:flex-none md:rounded-[14px] md:px-3 md:py-0"
              onSubmit={handleSearch}
            >
              <Search size={16} className="shrink-0 text-white/45" />
              <input
                type="text"
                name="q"
                className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-white placeholder:text-white/45 focus:outline-none"
                placeholder="Search software..."
                autoComplete="off"
                defaultValue={query}
              />
            </form>
            <button
              type="button"
              onClick={() => window.open("https://zampc.com/wordpress/", "_blank")}
              className="hidden h-9 items-center gap-1 rounded-[12px] border border-[#16c784]/60 bg-white/10 px-3 text-[11px] font-medium text-[#16c784] shadow-sm hover:bg-white/20 md:inline-flex"
            >
              <span className="grid h-4 w-4 place-items-center rounded-full bg-white text-[10px] font-bold text-[#111827]">W</span>
              <span>WordPress Plugin</span>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="mb-2 rounded-[14px] border border-white/10 bg-[#101010]/95 p-2.5 md:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              <NavLink onClick={() => setIsMenuOpen(false)} to="/windows" className={navLinkClass}>Windows</NavLink>
              <NavLink onClick={() => setIsMenuOpen(false)} to="/mac" className={navLinkClass}>Mac</NavLink>
              <NavLink onClick={() => setIsMenuOpen(false)} to="/android" className={navLinkClass}>Android Apps</NavLink>
              <NavLink onClick={() => setIsMenuOpen(false)} to="/android-games" className={navLinkClass}>Android Games</NavLink>
              <NavLink onClick={() => setIsMenuOpen(false)} to="/pc-games" className={navLinkClass}>PC Games</NavLink>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
