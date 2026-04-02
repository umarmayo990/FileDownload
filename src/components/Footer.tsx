import { Link } from "react-router-dom";
import { 
  Facebook, 
  Twitter, 
  Youtube, 
  Pin as Pinterest, 
  CircleDot, 
  Monitor, 
  Apple, 
  Globe, 
  Box, 
  Mail, 
  MapPin 
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#11131a] text-white py-12 px-6 font-sans border-t border-white/10 mt-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand Section */}
        <div className="space-y-6">
          <Link to="/" className="flex flex-col no-underline group">
             <div className="flex items-center gap-1">
               <div className="relative flex items-center">
                 <span className="text-4xl font-black italic text-[#16c784] leading-none">Z</span>
                 <div className="absolute -bottom-1 left-0 w-full h-1 bg-[#16c784] rounded-full transform -skew-x-12"></div>
               </div>
               <span className="text-4xl font-black text-[#16c784] tracking-tight ml-1">AMPC</span>
             </div>
             <span className="text-[10px] font-bold text-[#16c784] tracking-[0.2em] mt-1 ml-1 group-hover:opacity-80 transition-opacity">FAST AND SIMPLE WAY</span>
          </Link>
          
          <p className="text-[15px] font-medium text-white/70 leading-relaxed">
            ZamPC : Your Ultimate Free Software Downloading Site
          </p>
          
          <div className="flex gap-2">
            {[
              { icon: <Facebook size={20} fill="currentColor" />, color: "text-[#3b5998]", href: "https://facebook.com" },
              { icon: <Twitter size={20} fill="currentColor" />, color: "text-[#00acee]", href: "https://twitter.com" },
              { icon: <Youtube size={20} fill="currentColor" />, color: "text-[#ff0000]", href: "https://youtube.com" },
              { icon: <Pinterest size={20} fill="currentColor" />, color: "text-[#bd081c]", href: "https://pinterest.com" },
            ].map((social, i) => (
              <a
                key={i}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className={`p-2 border border-white/10 rounded-lg hover:bg-white/5 transition-colors ${social.color}`}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Popular Categories */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white">Popular Categories</h3>
          <ul className="space-y-4 list-none p-0 m-0">
            {[
              { label: "Adobe", to: "/search?q=adobe" },
              { label: "Autodesk", to: "/search?q=autodesk" },
              { label: "Reallusion", to: "/search?q=reallusion" },
              { label: "WordPress Plugins", to: "/search?q=wordpress+plugins" }
            ].map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="flex items-center gap-3 text-white/70 hover:text-[#16c784] no-underline transition-colors group">
                  <CircleDot size={18} className="text-white/30 group-hover:text-[#16c784]" />
                  <span className="font-semibold text-[15px]">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Links */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white">Quick Links</h3>
          <ul className="space-y-4 list-none p-0 m-0">
            {[
              { label: "Windows", icon: <Monitor size={18} />, to: "/windows" },
              { label: "MacOS", icon: <Apple size={18} />, to: "/mac" },
              { label: "WordPress", icon: <Globe size={18} />, to: "/search?q=wordpress" },
              { label: "3D Models", icon: <Box size={18} />, to: "/search?q=3d+models" },
            ].map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="flex items-center gap-3 text-white/70 hover:text-[#16c784] no-underline transition-colors group">
                  <span className="text-white/40 group-hover:text-[#16c784]">{item.icon}</span>
                  <span className="font-semibold text-[15px]">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Get in Touch */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white">Get in Touch</h3>
          <ul className="space-y-5 list-none p-0 m-0">
            <li>
              <a href="mailto:Info@ZamPC.Com" className="flex items-start gap-3 text-white/70 hover:text-[#16c784] no-underline transition-colors group">
                <Mail size={20} className="mt-0.5 text-white/40 group-hover:text-[#16c784] shrink-0" />
                <div className="flex flex-col">
                  <span className="font-semibold text-[15px]">Info@ZamPC.Com</span>
                </div>
              </a>
            </li>
            <li className="flex items-start gap-3 text-white/70">
              <MapPin size={20} className="mt-0.5 text-white/40 shrink-0" />
              <div className="flex flex-col">
                <span className="font-semibold text-[15px] leading-relaxed">
                  Location: Punjab Cooperative Housing Society Lahore
                </span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
