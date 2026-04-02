import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategory } from "../services/api";
import { SoftwareCard } from "../components/SoftwareCard";
import { Star, Download, ChevronRight } from "lucide-react";

interface Software {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  icon: string;
  downloads_count: number;
  ratings: { average: string };
  size: { value: string; unit: string };
  badge?: string;
  categories: { subCategory: { name: string } };
}

export default function Home() {
  const [windowsSoftware, setWindowsSoftware] = useState<Software[]>([]);
  const [macSoftware, setMacSoftware] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const winData = await fetchCategory("ms-windows", "ms-windows");
        const macData = await fetchCategory("macos", "macos");
        setWindowsSoftware(winData.posts.slice(0, 8));
        setMacSoftware(macData.posts.slice(0, 8));
      } catch (e) {
        console.error("Failed to load home data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <div className="h-64 w-full animate-pulse rounded-[26px] bg-white/5" />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={`skeleton-${i}`} className="h-24 w-full animate-pulse rounded-[18px] bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#0b1323] px-6 py-12 sm:px-10">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-white/80">
            <span className="h-2 w-2 rounded-full bg-[#16c784]" />
            PREMIUM SOFTWARE HUB
          </span>
          <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em] text-white sm:text-[56px]">
            The Ultimate <span className="italic text-[#16c784]">Multi-Platform</span> Toolbox.
          </h1>
          <p className="mt-5 text-[15px] leading-6 text-white/60">
            Discover Windows, Mac, Android Apps, Android Games, and PC Games in one place. Verified, secure, and always up-to-date.
          </p>
          <button className="mt-8 rounded-[14px] bg-[#16c784] px-8 py-4 text-[12px] font-bold tracking-[0.14em] text-[#06110c] shadow-[0_14px_40px_rgba(22,199,132,0.35)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_55px_rgba(22,199,132,0.42)]">
            EXPLORE LIBRARY
          </button>
        </div>
        <div className="absolute -right-20 -top-20 h-[520px] w-[520px] rounded-full bg-[#00ffa8]/10 blur-3xl" />
      </section>

      {/* Windows Section */}
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[12px] font-extrabold tracking-[0.18em] text-white/85">WINDOWS SOFTWARE</h2>
          <Link to="/windows" className="text-[12px] font-semibold text-[#60cdff] hover:underline">View All</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {windowsSoftware.map((item) => (
            <div key={item.slug}>
              <SoftwareCard item={item} platform="windows" />
            </div>
          ))}
        </div>
      </section>

      {/* Mac Section */}
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[12px] font-extrabold tracking-[0.18em] text-white/85">MAC SOFTWARE</h2>
          <Link to="/mac" className="text-[12px] font-semibold text-[#60cdff] hover:underline">View All</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {macSoftware.map((item) => (
            <div key={item.slug}>
              <SoftwareCard item={item} platform="mac" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
