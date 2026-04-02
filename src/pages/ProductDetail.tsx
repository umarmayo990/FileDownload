import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { fetchPost } from "../services/api";
import { Star, Download, ShieldCheck, Cpu, HardDrive, Monitor, Users, ExternalLink, Share2, Heart } from "lucide-react";

interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  icon: string;
  downloads_count: number;
  ratings: { average: string; ratings_cast: string };
  size: { value: string; unit: string };
  badge?: string;
  categories: { primary: { name: string; slug: string }; subCategory: { name: string } };
  media_files: { icon: string; header: string; screenshots: string[] };
  updated_at: string;
  created_by: { name: string };
  downloads: any[];
}

export default function ProductDetail({ platform }: { platform: string }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!slug) return;
      setLoading(true);
      try {
        const categorySlug = platform === "mac" ? "macos" : platform === "android-games" ? "android-games" : platform === "pc-games" ? "pc-games" : platform === "android" ? "android" : "ms-windows";
        const data = await fetchPost(slug, categorySlug, platform);
        setPost(data);
      } catch (e) {
        console.error("Failed to load post data:", e);
        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug, platform]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <div className="h-8 w-48 animate-pulse rounded bg-white/5" />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
          <div className="h-[400px] animate-pulse rounded-[22px] bg-white/5" />
          <div className="h-[300px] animate-pulse rounded-[22px] bg-white/5" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">{error || "Product not found"}</h1>
        <Link to="/" className="mt-4 inline-block text-[#60cdff] hover:underline">Back to Home</Link>
      </div>
    );
  }

  const downloadLink = `/${platform}/${post.slug}/download`;

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-4 pb-10 sm:px-4 sm:py-6 sm:pb-12">
      <nav className="mb-5 text-sm text-white/60">
        <Link to="/" className="text-white/70 hover:text-white no-underline">Home</Link>
        <span className="mx-2">/</span>
        <Link to={`/${platform}`} className="text-white/70 hover:text-white no-underline capitalize">{platform}</Link>
        <span className="mx-2">/</span>
        <span className="text-white/85">{post.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
        <main className="min-w-0">
          <div className="rounded-[22px] border border-white/10 bg-white/5 p-4 backdrop-blur sm:p-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="shrink-0">
                <div className="grid h-[92px] w-[92px] place-items-center overflow-hidden rounded-[14px] border border-white/10 bg-white/5 sm:h-[96px] sm:w-[96px]">
                  <img
                    src={post.icon || post.media_files?.icon}
                    alt={post.title}
                    className="max-h-full max-w-full object-contain p-1.5"
                    onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/160x160?text=App")}
                  />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {post.badge && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold text-white/70">
                      {post.badge}
                    </span>
                  )}
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold text-white/70 uppercase">
                    {platform}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold text-white/70">
                    {post.categories?.subCategory?.name}
                  </span>
                </div>
                <h1 className="text-[22px] font-extrabold leading-tight text-white sm:text-[30px]">
                  {post.title}
                </h1>
                <p className="mt-2 text-[13px] leading-relaxed text-white/70">{post.excerpt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-white/65">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[#fbbf24]">★★★★★</span>
                    <span className="font-extrabold text-white/85">{parseFloat(post.ratings?.average || "0").toFixed(1)}</span>
                    <span className="text-white/55">({post.ratings?.ratings_cast} reviews)</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Download size={12} className="text-white/45" />
                    <span>{post.downloads_count.toLocaleString()} downloads</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Screenshots */}
            {post.media_files?.screenshots?.length > 0 && (
              <div className="mt-8">
                <div className="flex gap-3 overflow-x-auto pb-4">
                  {post.media_files.screenshots.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Screenshot ${i + 1}`}
                      className="h-40 rounded-xl border border-white/10 bg-black/20 object-cover sm:h-48"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Safety Report */}
            <div className="mt-8 rounded-[18px] border border-white/10 bg-gradient-to-r from-[#0b3a34]/35 to-[#0b3a34]/10 p-4 backdrop-blur sm:p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#16c784]/15 text-[#16c784]">
                  <ShieldCheck size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-extrabold text-white/90">Safety Report</div>
                  <div className="text-[12px] text-white/60">100% Secure & Virus-Free</div>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[16px] border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-white/50">Status</div>
                  <div className="mt-1 text-[13px] font-extrabold text-[#16c784]">Verified</div>
                </div>
                <div className="rounded-[16px] border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-white/50">Malware</div>
                  <div className="mt-1 text-[13px] font-extrabold text-[#16c784]">None Found</div>
                </div>
                <div className="rounded-[16px] border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-white/50">Trust</div>
                  <div className="mt-1 text-[13px] font-extrabold text-[#16c784]">High Score</div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[22px] border border-white/10 bg-white/5 p-5 backdrop-blur sm:p-6">
            <div className="grid gap-3">
              <div className="pb-1 text-center text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-[28px]">
                {post.size?.value} {post.size?.unit}
              </div>
              <Link
                to={downloadLink}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#16c784] px-4 py-3.5 text-[14px] font-extrabold text-black transition hover:brightness-110 no-underline"
              >
                <Download size={18} /> Download Now
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <button className="inline-flex items-center justify-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-4 py-3 text-[12px] font-extrabold text-white hover:bg-white/10">
                  <Heart size={16} /> Favorite
                </button>
                <button className="inline-flex items-center justify-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-4 py-3 text-[12px] font-extrabold text-white hover:bg-white/10">
                  <Share2 size={16} /> Share
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[22px] border border-white/10 bg-white/5 p-5 shadow-[0_14px_36px_rgba(0,0,0,0.35)] backdrop-blur sm:p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <h3 className="text-[18px] font-extrabold text-white">Technical Info</h3>
            </div>
            <div className="space-y-0 text-[13px]">
              {[
                { label: "Version", value: post.downloads?.[0]?.version || "Latest" },
                { label: "Developer", value: post.created_by?.name || "Unknown" },
                { label: "Platform", value: platform.toUpperCase() },
                { label: "Category", value: post.categories?.subCategory?.name },
                { label: "Updated", value: new Date(post.updated_at).toLocaleDateString() },
              ].map((item, i) => (
                <div key={i} className="flex items-start justify-between gap-4 border-b border-white/10 py-3.5 last:border-0">
                  <span className="text-white/60">{item.label}</span>
                  <span className="text-right font-extrabold text-white">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-[14px] border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center gap-2 text-[16px] font-extrabold text-white">
                <Monitor size={18} className="text-white/80" />
                <span>System Requirements</span>
              </div>
              <div className="grid gap-2 text-[13px] text-white/70">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span>OS</span>
                  <span className="font-extrabold text-white">Windows 10/11</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 py-2">
                  <span>CPU</span>
                  <span className="font-extrabold text-white">Intel i3 or better</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 py-2">
                  <span>RAM</span>
                  <span className="font-extrabold text-white">4 GB</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
