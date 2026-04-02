import { Link } from "react-router-dom";
import { Star, Download } from "lucide-react";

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

export const SoftwareCard = ({ item, platform }: { item: Software; platform: string }) => (
  <Link
    to={`/${platform}/${item.slug}`}
    className="group relative flex items-center gap-4 rounded-[18px] border border-white/10 bg-white/5 p-4 backdrop-blur transition-all hover:-translate-y-1 hover:border-[#16c784]/50 hover:bg-white/10 hover:shadow-[0_14px_44px_rgba(0,0,0,0.55)] no-underline"
  >
    <img
      src={item.icon}
      alt={item.title}
      className="h-14 w-14 rounded-[14px] bg-white/5 object-contain p-1"
      onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/56?text=App")}
    />
    <div className="min-w-0 flex-1">
      <h3 className="truncate text-[15px] font-extrabold text-white group-hover:text-[#16c784]">
        {item.title}
      </h3>
      <p className="mt-1 line-clamp-1 text-[12px] text-white/55">{item.excerpt}</p>
      <div className="mt-1 flex items-center gap-2 text-[12px] font-semibold text-[#60cdff]">
        <span>{item.categories?.subCategory?.name || "Software"}</span>
        <span className="text-white/20">•</span>
        <span className="flex items-center gap-1">
          <Star size={12} className="fill-[#f9ab00] text-[#f9ab00]" />
          {parseFloat(item.ratings?.average || "0").toFixed(1)}
        </span>
        {item.size && (
          <>
            <span className="text-white/20">•</span>
            <span className="text-white/60">
              {item.size.value} {item.size.unit}
            </span>
          </>
        )}
      </div>
    </div>
    <div className="hidden text-right sm:block">
      <div className="text-[14px] font-extrabold text-white/90">
        {item.size?.value} <span className="text-[12px] font-semibold text-white/55">{item.size?.unit}</span>
      </div>
      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] font-bold text-white/35">
        <Download size={10} />
        {item.downloads_count >= 1000000
          ? (item.downloads_count / 1000000).toFixed(1) + "M"
          : (item.downloads_count / 1000).toFixed(0) + "K"}
      </div>
    </div>
  </Link>
);
