import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { fetchPost, fetchDownloadInfo } from "../services/api";
import { Download, ShieldCheck, Lock, Info } from "lucide-react";

export default function DownloadPage({ platform }: { platform: string }) {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const linkId = searchParams.get("linkId");
  const [post, setPost] = useState<any>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(5);
  const [status, setStatus] = useState<"idle" | "countdown" | "done">("idle");

  useEffect(() => {
    async function loadData() {
      if (!slug) return;
      try {
        const categorySlug = platform === "mac" ? "macos" : platform === "android-games" ? "android-games" : platform === "pc-games" ? "pc-games" : platform === "android" ? "android" : "ms-windows";
        console.log(`Loading post data for slug: ${slug}, platform: ${platform}, category: ${categorySlug}`);
        const data = await fetchPost(slug, categorySlug, platform);
        console.log("Post data loaded successfully:", data.title);
        setPost(data);

        let id = linkId;
        if (!id) {
          const firstDownload = data.downloads?.[0];
          console.log("First download group:", firstDownload?.title);
          id = firstDownload?.links?.find((l: any) => l.type === "Internal")?.id || firstDownload?.links?.[0]?.id;
        }

        console.log(`Using link ID: ${id}`);

        if (id) {
          const info = await fetchDownloadInfo(id);
          console.log("Download info received:", info);
          if (info.success && info.url) {
            setDownloadUrl(info.url);
          } else {
            console.warn("Download info was not successful or missing URL:", info);
          }
        } else {
          console.warn("No link ID found for download");
        }
      } catch (e) {
        console.error("Failed to load download info:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug, platform, linkId]);

  useEffect(() => {
    if (status !== "countdown") return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStatus("done");
          if (downloadUrl) window.location.assign(downloadUrl);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status, downloadUrl]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[640px] px-4 py-20 text-center">
        <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-white/5" />
        <div className="mt-4 h-6 w-40 mx-auto animate-pulse rounded bg-white/5" />
      </div>
    );
  }

  const platformPath = platform === "windows" ? "/windows" : platform === "mac" ? "/mac" : platform === "android-games" ? "/android-games" : platform === "pc-games" ? "/pc-games" : "/android";

  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 pb-16">
      <nav className="mb-6 text-sm text-white/60">
        <Link to="/" className="text-[#60cdff] no-underline hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link to={platformPath} className="text-[#60cdff] no-underline hover:underline capitalize">{platform}</Link>
        <span className="mx-2">/</span>
        <Link to={`${platformPath}/${slug}`} className="text-[#60cdff] no-underline hover:underline">{post?.title || slug}</Link>
        <span className="mx-2">/</span>
        <span className="text-white">Download</span>
      </nav>

      <div className="mx-auto max-w-[640px] rounded-[22px] border border-white/10 bg-white/5 p-8 text-center backdrop-blur">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-[26px] border border-white/10 bg-white/5 text-white/80">
          <Download size={40} />
        </div>
        <h1 className="text-[22px] font-extrabold text-white sm:text-[26px]">Thanks for Downloading</h1>
        <p className="mt-1 text-[14px] text-white/70">
          <Link to={`${platformPath}/${slug}`} className="font-semibold text-[#60cdff] hover:underline no-underline">
            {post?.title || slug}
          </Link>
        </p>

        {post && (
          <div className="mt-6 flex items-center justify-center gap-6 text-[13px] font-bold text-white/80">
            <div className="flex flex-col items-center gap-1">
              <span className="text-white/40 uppercase tracking-wider text-[10px]">File Size</span>
              <span className="text-[#16c784]">{post.size?.value} {post.size?.unit}</span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col items-center gap-1">
              <span className="text-white/40 uppercase tracking-wider text-[10px]">File Type</span>
              <span className="text-[#60cdff]">
                {platform === "windows" || platform === "pc-games" ? ".zip / .exe" : 
                 platform === "mac" ? ".dmg / .pkg" : 
                 platform === "android" || platform === "android-games" ? ".apk" : "Archive"}
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col items-center gap-1">
              <span className="text-white/40 uppercase tracking-wider text-[10px]">Platform</span>
              <span className="text-[#ffd166] uppercase">{platform}</span>
            </div>
          </div>
        )}

        <div className="mt-8">
          <button
            onClick={() => downloadUrl && setStatus("countdown")}
            disabled={!downloadUrl || status === "countdown"}
            className={`relative mx-auto flex h-14 w-full max-w-xs items-center justify-center overflow-hidden rounded-full border border-[#16c784]/70 bg-[#16c784] text-[14px] font-extrabold text-black shadow-[0_12px_40px_rgba(0,0,0,0.5)] transition-all ${
              !downloadUrl || status === "countdown" ? "opacity-60 cursor-not-allowed" : "hover:brightness-110"
            }`}
          >
            {status === "idle" && "Click to Download"}
            {status === "countdown" && `Generating Link (${countdown}s)`}
            {status === "done" && "Successful"}
          </button>

          <div className="mt-8 rounded-[18px] border border-[#16c784]/35 bg-white/[0.03] p-4 text-left">
            <div className="mb-2 text-[14px] font-bold text-white/80">Password for Zip file:</div>
            <div className="rounded-[14px] border border-white/10 bg-black/35 px-4 py-3 text-center text-[42px] font-black leading-none text-[#ffd166]">
              123
            </div>
          </div>

          <ul className="mt-6 space-y-3 text-left text-[12px] text-white/65 list-none p-0">
            <li className="flex items-center gap-2">
              <Lock size={14} className="text-[#16c784]" />
              <span>Use the password shown above while extracting.</span>
            </li>
            <li className="flex items-center gap-2">
              <Info size={14} className="text-[#60cdff]" />
              <span>For more help please visit <Link to="/faqs" className="text-[#60cdff] hover:underline no-underline">Faqs</Link></span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
