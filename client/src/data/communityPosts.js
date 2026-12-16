const CACHE_KEY = "pooptime.community.posts.v1";
const CACHE_MAX_AGE = 60 * 1000;

let memoryCache = null;
let pendingRequest = null;

const readPersistentCache = () => {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (!cached || !Array.isArray(cached.posts)) return null;
    return cached;
  } catch {
    return null;
  }
};

const writeCache = (posts) => {
  memoryCache = { posts, savedAt: Date.now() };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache));
  } catch {
    // 저장 공간이 부족해도 메모리 캐시는 계속 사용합니다.
  }
  return posts;
};

export const getCachedCommunityPosts = () => {
  memoryCache ||= readPersistentCache();
  return memoryCache?.posts || null;
};

export const fetchCommunityPosts = () => {
  if (pendingRequest) return pendingRequest;

  pendingRequest = fetch("/api/community/post")
    .then((response) => {
      if (!response.ok) throw new Error("load failed");
      return response.json();
    })
    .then((posts) => writeCache(Array.isArray(posts) ? posts : []))
    .finally(() => {
      pendingRequest = null;
    });

  return pendingRequest;
};

export const prefetchCommunityPosts = () => {
  memoryCache ||= readPersistentCache();
  const isFresh = memoryCache && Date.now() - memoryCache.savedAt < CACHE_MAX_AGE;
  return isFresh ? Promise.resolve(memoryCache.posts) : fetchCommunityPosts();
};

export const invalidateCommunityPosts = () => {
  memoryCache = null;
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // 브라우저 저장소를 사용할 수 없어도 다음 요청에서 다시 조회합니다.
  }
};
