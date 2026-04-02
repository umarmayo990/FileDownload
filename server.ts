import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Proxy for FileCR API - MOVE TO TOP to avoid body-parser issues
  app.all("/api-filecr/*", async (req, res) => {
    const pathPart = req.params[0];
    const queryPart = req.url.includes("?") ? req.url.substring(req.url.indexOf("?")) : "";
    const targetUrl = `https://filecr.com/${pathPart}${queryPart}`;

    console.log(`[Proxy] ${req.method} ${req.url} -> ${targetUrl}`);

    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          "Accept": req.headers.accept || "*/*",
          "Referer": "https://filecr.com/",
          "x-nextjs-data": req.headers["x-nextjs-data"] as string || "",
          "X-Requested-With": "XMLHttpRequest",
          "Accept-Language": "en-US,en;q=0.9",
        },
        // Only pass body for non-GET requests
        body: ["POST", "PUT", "PATCH"].includes(req.method) ? JSON.stringify(req.body) : undefined,
      });

      console.log(`[Proxy] Response: ${response.status} ${response.statusText} for ${targetUrl}`);

      const contentType = response.headers.get("content-type");
      if (contentType) {
        res.setHeader("Content-Type", contentType);
      }

      const data = await response.arrayBuffer();
      console.log(`[Proxy] Body length: ${data.byteLength} bytes`);
      
      if (data.byteLength === 0 && response.status === 200) {
        console.warn(`[Proxy] Warning: Received empty body with 200 OK from ${targetUrl}`);
      }

      res.send(Buffer.from(data));
    } catch (error) {
      console.error("[Proxy] Error:", error);
      res.status(500).json({ error: "Failed to fetch from FileCR" });
    }
  });

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // AI Description endpoint (Mocked for now, can be integrated with Gemini)
  app.get("/api-filecr/ai-description", async (req, res) => {
    const { title, platform, category, excerpt } = req.query;
    
    // In a real scenario, we'd call Gemini here. 
    // For now, let's return a structured response that the frontend expects.
    res.json({
      intro: `${title} is a powerful ${category} software for ${platform}.`,
      overview: `This software provides comprehensive tools for ${category.toString().toLowerCase()} tasks. ${excerpt}`,
      features: [
        "User-friendly interface",
        "High performance and stability",
        "Regular updates and support",
        "Advanced features for professional use"
      ],
      requirements: [
        "OS: Windows 10/11 or macOS 10.15+",
        "Processor: Intel i3 or better",
        "RAM: 4GB minimum",
        "Disk Space: 500MB free"
      ],
      conclusion: `${title} is highly recommended for anyone looking for a reliable ${category} solution.`
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
