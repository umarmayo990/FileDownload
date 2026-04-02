import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchSearch } from "../services/api";
import { SoftwareCard } from "../components/SoftwareCard";
import { Star, Download, ChevronLeft, ChevronRight } from "lucide-react";

interface Software {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  icon: string;
  downloads_count: number;
  ratings: { average: string };
  size: { value: string; unit: string };
  categories: { subCategory: { name: string }; primary: { name: string; slug: string } };
}

interface Meta {
  page: number;
  total: number;
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const [software, setSoftware] = useState<Software[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!query) return;
      setLoading(true);
      try {
        const data = await fetchSearch(query, page);
        setSoftware(data.posts);
        setMeta(data.meta);
      } catch (e) {
        console.error("Failed to load search data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [query, page]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">Search Results for "{query}"</h1>
        <p className="mt-1 text-sm text-white/55">{meta?.total || 0} results found</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={`skeleton-${i}`} className="h-24 w-full animate-pulse rounded-[18px] bg-white/5" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {software.map((item) => {
              const primarySlug = item.categories?.primary?.slug || "windows";
              const platform = primarySlug.includes("mac") ? "mac" : primarySlug.includes("android") ? "android" : "windows";
              return (
                <div key={item.slug}>
                  <SoftwareCard item={item} platform={platform} />
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              onClick={() => setSearchParams({ q: query, page: String(page - 1) })}
              disabled={page <= 1}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              onClick={() => setSearchParams({ q: query, page: String(page + 1) })}
              disabled={software.length < 10}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#16c784] px-5 py-2.5 text-sm font-semibold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
