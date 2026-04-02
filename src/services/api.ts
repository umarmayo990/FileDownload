const API_BASE = "/api-filecr";

let cachedBuildId: string | null = typeof window !== "undefined" ? localStorage.getItem("filecr_build_id") : null;

export async function fetchBuildId(force = false) {
  if (cachedBuildId && !force) return cachedBuildId;
  
  try {
    // Try multiple paths to find the build ID
    const paths = ["/", "/windows", "/mac", "/android", "/search", "/en", "/us-en"];
    for (const path of paths) {
      try {
        const response = await fetch(`${API_BASE}${path}`, {
          headers: { 
            "Accept": "text/html",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Cache-Control": "no-cache"
          },
        });
        if (response.ok) {
          const text = await response.text();
          const match = text.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
          if (match && match[1]) {
            const buildId = JSON.parse(match[1]).buildId;
            if (buildId) {
              console.log(`Fetched buildId from ${path}:`, buildId);
              cachedBuildId = buildId;
              if (typeof window !== "undefined") {
                localStorage.setItem("filecr_build_id", buildId);
              }
              return buildId;
            }
          }
        }
      } catch (e) {
        console.warn(`Failed to fetch buildId from ${path}:`, e);
      }
    }
  } catch (e) {
    console.error("Failed to fetch build ID:", e);
  }
  
  console.warn("Using fallback buildId");
  return cachedBuildId || "QkRiZbewEueAeqP6Pf534";
}

async function fetchWithRetry(url: string, options: RequestInit = {}, retries = 2): Promise<Response> {
  const response = await fetch(url, options);
  if ((response.status === 404 || response.status === 403) && retries > 0) {
    console.log(`${response.status} detected, refreshing buildId and retrying...`);
    const oldBuildId = cachedBuildId;
    const newBuildId = await fetchBuildId(true);
    
    // If buildId didn't change, don't retry with the same one indefinitely
    if (oldBuildId === newBuildId && retries === 1) {
      return response;
    }

    // Re-construct URL with new buildId if it's a next-data URL
    if (url.includes("/_next/data/")) {
      const newUrl = url.replace(/\/_next\/data\/[^/]+\//, `/_next/data/${newBuildId}/`);
      return fetchWithRetry(newUrl, options, retries - 1);
    }
  }
  return response;
}

async function fetchCategoryFromHtml(path: string, categorySlug: string): Promise<any> {
  try {
    const url = `${API_BASE}/${path}?categorySlug=${categorySlug}`;
    console.log(`Attempting to fetch category from HTML: ${url}`);
    
    const response = await fetch(url, {
      headers: { Accept: "text/html" },
    });
    
    if (response.ok) {
      const text = await response.text();
      const match = text.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (match && match[1]) {
        const json = JSON.parse(match[1]);
        if (json.props?.pageProps) {
          console.log(`Successfully extracted category data from HTML for: ${categorySlug}`);
          return json.props.pageProps;
        }
      }
    }
  } catch (e) {
    console.warn(`Failed to fetch category from HTML for ${categorySlug}:`, e);
  }
  return null;
}

function normalizeUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("/")) return `https://filecr.com${url}`;
  return url;
}

function normalizePost(post: any): any {
  if (!post) return post;
  if (post.icon) post.icon = normalizeUrl(post.icon);
  if (post.media_files) {
    if (post.media_files.icon) post.media_files.icon = normalizeUrl(post.media_files.icon);
    if (post.media_files.header) post.media_files.header = normalizeUrl(post.media_files.header);
    if (post.media_files.screenshots) {
      post.media_files.screenshots = post.media_files.screenshots.map(normalizeUrl);
    }
  }
  return post;
}

export async function fetchCategory(path: string, categorySlug: string, cursor: string | null = null) {
  const buildId = await fetchBuildId();
  const url = new URL(`${API_BASE}/_next/data/${buildId}/${path}.json`, window.location.origin);
  url.searchParams.set("categorySlug", categorySlug);
  if (cursor) url.searchParams.set("c", cursor);

  try {
    const response = await fetchWithRetry(url.toString(), {
      headers: { "x-nextjs-data": "1" },
    });
    
    const text = await response.text();
    if (response.ok && text) {
      const json = JSON.parse(text);
      if (!json.notFound && json.pageProps) {
        if (json.pageProps.posts) {
          json.pageProps.posts = json.pageProps.posts.map(normalizePost);
        }
        return json.pageProps;
      }
    }
  } catch (e) {
    console.warn(`JSON fetch failed for category ${categorySlug}, trying HTML fallback...`, e);
  }

  // Fallback to HTML scraping
  const htmlData = await fetchCategoryFromHtml(path, categorySlug);
  if (htmlData) {
    if (htmlData.posts) {
      htmlData.posts = htmlData.posts.map(normalizePost);
    }
    return htmlData;
  }
  
  throw new Error("Category not found");
}

async function fetchPostFromHtml(slug: string, platform: string): Promise<any> {
  try {
    // Try to fetch the HTML page directly
    const path = platform === "mac" ? "mac" : platform;
    const url = `${API_BASE}/${path}/${slug}`;
    console.log(`Attempting to fetch post from HTML: ${url}`);
    
    const response = await fetch(url, {
      headers: { Accept: "text/html" },
    });
    
    if (response.ok) {
      const text = await response.text();
      const match = text.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (match && match[1]) {
        const json = JSON.parse(match[1]);
        if (json.props?.pageProps?.post) {
          console.log(`Successfully extracted post data from HTML for: ${slug}`);
          return normalizePost(json.props.pageProps.post);
        }
      }
    }
  } catch (e) {
    console.warn(`Failed to fetch post from HTML for ${slug}:`, e);
  }
  return null;
}

export async function fetchPost(slug: string, originalCategorySlug: string, platform: string): Promise<any> {
  const buildId = await fetchBuildId();
  
  // Map platform paths to their corresponding category slugs
  const pathMap: Record<string, string> = {
    "windows": "ms-windows",
    "mac": "macos",
    "macos": "macos",
    "android": "android",
    "android-apps": "android",
    "pc-games": "pc-games",
    "android-games": "android-games",
    "linux": "linux",
    "scripts": "scripts"
  };

  const primaryPath = platform === "mac" ? "mac" : platform;
  const pathsToTry = [
    primaryPath, 
    "windows", 
    "mac", 
    "android", 
    "pc-games", 
    "android-games",
    "android-apps",
    "macos",
    "linux",
    "scripts"
  ];
  
  // Remove duplicates and keep order
  const uniquePaths = Array.from(new Set(pathsToTry));

  // Try JSON first
  for (const path of uniquePaths) {
    try {
      const currentCategorySlug = pathMap[path] || originalCategorySlug;
      const url = new URL(`${API_BASE}/_next/data/${buildId}/${path}/${slug}.json`, window.location.origin);
      url.searchParams.set("categorySlug", currentCategorySlug);
      url.searchParams.set("postSlug", slug);

      console.log(`Attempting to fetch post JSON from path: ${path} with categorySlug: ${currentCategorySlug}`);

      const response = await fetchWithRetry(url.toString(), {
        headers: { "x-nextjs-data": "1" },
      });
      
      const text = await response.text();
      if (response.ok && text) {
        const json = JSON.parse(text);
        if (!json.notFound && json.pageProps?.post) {
          console.log(`Successfully fetched post JSON from path: ${path}`);
          return normalizePost(json.pageProps.post);
        }
      }
    } catch (e) {
      console.warn(`Error fetching post JSON from path ${path}:`, e);
    }
  }

  // Fallback to HTML scraping if JSON fails
  console.log("JSON fetching failed, falling back to HTML scraping...");
  for (const path of uniquePaths) {
    const post = await fetchPostFromHtml(slug, path);
    if (post) return post;
  }

  // Final fallback: Search for the slug and try to get the first matching result
  console.log(`All direct attempts failed for ${slug}, trying search fallback...`);
  try {
    const searchQuery = slug.replace(/-/g, " ");
    const searchData = await fetchSearch(searchQuery);
    const results = searchData.posts?.data || [];
    
    if (results.length > 0) {
      // Find the best match
      const bestMatch = results.find((r: any) => r.slug === slug) || results[0];
      
      console.log(`Found potential match via search: ${bestMatch.slug} on platform: ${bestMatch.platform}`);
      
      // Try to fetch this specific result using its own platform
      const platformPath = bestMatch.platform === "mac" ? "mac" : bestMatch.platform;
      
      // Try HTML first for the search result as it's more reliable
      const postFromHtml = await fetchPostFromHtml(bestMatch.slug, platformPath);
      if (postFromHtml) return postFromHtml;
      
      // Try JSON for the searched result
      const searchedUrl = new URL(`${API_BASE}/_next/data/${buildId}/${platformPath}/${bestMatch.slug}.json`, window.location.origin);
      const currentCategorySlug = pathMap[platformPath] || bestMatch.categories?.primary?.slug;
      searchedUrl.searchParams.set("categorySlug", currentCategorySlug);
      searchedUrl.searchParams.set("postSlug", bestMatch.slug);
      
      const response = await fetchWithRetry(searchedUrl.toString(), {
        headers: { "x-nextjs-data": "1" },
      });
      if (response.ok) {
        const json = await response.json();
        if (json.pageProps?.post) return normalizePost(json.pageProps.post);
      }
    }
  } catch (e) {
    console.warn("Search fallback failed:", e);
  }
  
  throw new Error("Product not found on any platform. Please check the slug or try searching manually.");
}

export async function fetchSearch(query: string, page: number = 1) {
  const buildId = await fetchBuildId();
  const url = new URL(`${API_BASE}/_next/data/${buildId}/search.json`, window.location.origin);
  url.searchParams.set("q", query);
  url.searchParams.set("page", String(page));

  const response = await fetchWithRetry(url.toString(), {
    headers: { "x-nextjs-data": "1" },
  });
  
  const text = await response.text();
  if (!response.ok) {
    console.error(`API error: ${response.status} - ${text.substring(0, 200)}`);
    throw new Error(`API error: ${response.status}`);
  }
  
  if (!text) throw new Error("Empty response from API");
  
  try {
    const json = JSON.parse(text);
    if (json.notFound) {
      throw new Error("Search results not found");
    }
    if (json.pageProps?.posts?.data) {
      json.pageProps.posts.data = json.pageProps.posts.data.map(normalizePost);
    }
    return json.pageProps;
  } catch (e) {
    if (e instanceof Error && e.message === "Search results not found") throw e;
    console.error("Failed to parse JSON in fetchSearch:", text.substring(0, 200));
    throw new Error("Invalid JSON response from API");
  }
}

export async function fetchDownloadInfo(id: string) {
  // Try the primary action endpoint first
  const endpoints = [
    `${API_BASE}/api/actions/downloadlink/?id=${id}`,
    `${API_BASE}/api/v1/download-info?id=${id}`,
    `${API_BASE}/download-info?id=${id}`
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`Trying download info endpoint: ${endpoint}`);
      const response = await fetch(endpoint, {
        headers: {
          "Accept": "application/json",
          "X-Requested-With": "XMLHttpRequest"
        },
      });

      const text = await response.text();
      if (response.ok && text && !text.trim().startsWith("<!DOCTYPE")) {
        try {
          const data = JSON.parse(text);
          console.log(`Successfully fetched download info from ${endpoint}`);
          return data;
        } catch (e) {
          console.warn(`Failed to parse JSON from ${endpoint}`);
        }
      } else {
        console.warn(`Endpoint ${endpoint} returned non-JSON or error: ${response.status}`);
      }
    } catch (e) {
      console.warn(`Error fetching from ${endpoint}:`, e);
    }
  }

  throw new Error("Could not fetch download info from any known endpoint");
}
