/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Category from "./pages/Category";
import ProductDetail from "./pages/ProductDetail";
import DownloadPage from "./pages/Download";
import SearchPage from "./pages/Search";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#11131a] text-white selection:bg-[#16c784]/30 selection:text-[#16c784]">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            
            {/* Windows Routes */}
            <Route path="/windows" element={<Category title="Windows Software" platform="windows" apiPath="ms-windows" categorySlug="ms-windows" />} />
            <Route path="/windows/:slug" element={<ProductDetail platform="windows" />} />
            <Route path="/windows/:slug/download" element={<DownloadPage platform="windows" />} />
            
            {/* Mac Routes */}
            <Route path="/mac" element={<Category title="Mac Software" platform="mac" apiPath="macos" categorySlug="macos" />} />
            <Route path="/mac/:slug" element={<ProductDetail platform="mac" />} />
            <Route path="/mac/:slug/download" element={<DownloadPage platform="mac" />} />
            
            {/* Android Routes */}
            <Route path="/android" element={<Category title="Android Apps" platform="android" apiPath="android" categorySlug="android" />} />
            <Route path="/android/:slug" element={<ProductDetail platform="android" />} />
            <Route path="/android/:slug/download" element={<DownloadPage platform="android" />} />
            
            {/* Android Games Routes */}
            <Route path="/android-games" element={<Category title="Android Games" platform="android-games" apiPath="android-games" categorySlug="android-games" />} />
            <Route path="/android-games/:slug" element={<ProductDetail platform="android-games" />} />
            <Route path="/android-games/:slug/download" element={<DownloadPage platform="android-games" />} />
            
            {/* PC Games Routes */}
            <Route path="/pc-games" element={<Category title="PC Games" platform="pc-games" apiPath="pc-games" categorySlug="pc-games" />} />
            <Route path="/pc-games/:slug" element={<ProductDetail platform="pc-games" />} />
            <Route path="/pc-games/:slug/download" element={<DownloadPage platform="pc-games" />} />
            
            {/* Search Route */}
            <Route path="/search" element={<SearchPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

