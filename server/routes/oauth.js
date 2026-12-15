import crypto from "crypto";
import express from "express";
import * as bcrypt from "bcryptjs";
import pool from "../config/database.js";

const router = express.Router();

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3030";
const serverUrl = () => process.env.SERVER_URL || "http://localhost:8080";

const providers = {
  google: {
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    profileUrl: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
    requiresClientSecret: true,
  },
  naver: {
    clientId: () => process.env.NAVER_CLIENT_ID,
    clientSecret: () => process.env.NAVER_CLIENT_SECRET,
    authorizeUrl: "https://nid.naver.com/oauth2.0/authorize",
    tokenUrl: "https://nid.naver.com/oauth2.0/token",
    profileUrl: "https://openapi.naver.com/v1/nid/me",
    requiresClientSecret: true,
  },
  kakao: {
    clientId: () => process.env.KAKAO_REST_API_KEY,
    clientSecret: () => process.env.KAKAO_CLIENT_SECRET,
    authorizeUrl: "https://kauth.kakao.com/oauth/authorize",
    tokenUrl: "https://kauth.kakao.com/oauth/token",
    profileUrl: "https://kapi.kakao.com/v2/user/me",
    requiresClientSecret: false,
  },
};

function callbackUrl(provider) {
  return `${serverUrl()}/oauth/${provider}/callback`;
}

function redirectError(res, message) {
  const params = new URLSearchParams({ oauthError: message });
  return res.redirect(`${clientUrl()}/?${params.toString()}`);
}

function providerConfig(provider) {
  const config = providers[provider];
  if (!config?.clientId()) return null;
  if (config.requiresClientSecret && !config.clientSecret()) return null;
  return config;
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.error_description || data.error?.message || data.message || data.error;
    throw new Error(detail || `OAuth request failed (${response.status})`);
  }
  return data;
}

async function exchangeCode(provider, code, state) {
  const config = providerConfig(provider);
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: config.clientId(),
    redirect_uri: callbackUrl(provider),
    code,
  });
  if (config.clientSecret()) body.set("client_secret", config.clientSecret());
  if (provider === "naver") body.set("state", state);

  return requestJson(config.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
}

async function fetchProfile(provider, accessToken) {
  const config = providerConfig(provider);
  const data = await requestJson(config.profileUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (provider === "google") {
    return { providerId: data.sub, email: data.email, nickname: data.name };
  }
  if (provider === "naver") {
    if (data.resultcode && data.resultcode !== "00") throw new Error(data.message);
    return {
      providerId: data.response?.id,
      email: data.response?.email,
      nickname: data.response?.nickname || data.response?.name,
    };
  }

  return {
    providerId: String(data.id),
    email: data.kakao_account?.email,
    nickname: data.kakao_account?.profile?.nickname || data.properties?.nickname,
  };
}

function compactHash(value, length = 12) {
  return crypto.createHash("sha256").update(String(value)).digest("hex").slice(0, length);
}

async function uniqueNickname(db, nickname, suffix) {
  const base = String(nickname || "Pooptime 사용자").trim().slice(0, 38) || "Pooptime 사용자";
  const candidates = [base, `${base}_${suffix.slice(0, 6)}`, `${base}_${suffix}`];
  for (const candidate of candidates) {
    const exists = await db.query("SELECT 1 FROM users WHERE user_nick = $1", [candidate]);
    if (exists.rows.length === 0) return candidate.slice(0, 50);
  }
  return `${base.slice(0, 32)}_${crypto.randomBytes(6).toString("hex")}`;
}

async function findOrCreateUser(provider, profile) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const existing = await db.query(
      `SELECT u.id, u.user_id, u.user_nick, u.email, u.is_admin
       FROM oauth_accounts oa
       JOIN users u ON u.id = oa.user_id
       WHERE oa.provider = $1 AND oa.provider_user_id = $2`,
      [provider, profile.providerId]
    );

    if (existing.rows.length > 0) {
      await db.query("COMMIT");
      return existing.rows[0];
    }

    const hash = compactHash(`${provider}:${profile.providerId}`);
    const userId = `${provider}_${hash}`.slice(0, 50);
    const nickname = await uniqueNickname(db, profile.nickname, hash);
    let email = profile.email?.trim().toLowerCase();

    if (email) {
      const emailExists = await db.query("SELECT 1 FROM users WHERE email = $1", [email]);
      if (emailExists.rows.length > 0) email = null;
    }
    email ||= `${provider}_${hash}@oauth.pooptime.local`;

    const password = await bcrypt.hash(crypto.randomUUID(), 10);
    const inserted = await db.query(
      `INSERT INTO users (user_id, password, email, user_nick)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, user_nick, email, is_admin`,
      [userId, password, email, nickname]
    );

    await db.query(
      `INSERT INTO oauth_accounts (user_id, provider, provider_user_id)
       VALUES ($1, $2, $3)`,
      [inserted.rows[0].id, provider, profile.providerId]
    );
    await db.query("COMMIT");
    return inserted.rows[0];
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}

router.get("/status/:provider", (req, res) => {
  const { provider } = req.params;
  if (!providers[provider]) {
    return res.status(404).json({ configured: false, message: "지원하지 않는 간편 로그인입니다." });
  }
  const configured = Boolean(providerConfig(provider));
  return res.status(configured ? 200 : 503).json({
    configured,
    message: configured ? "간편 로그인 사용 가능" : `${provider} 로그인 설정이 필요합니다.`,
  });
});

router.get("/:provider/callback", async (req, res) => {
  const { provider } = req.params;
  const { code, state, error, error_description: errorDescription } = req.query;
  const config = providerConfig(provider);

  if (!providers[provider]) return redirectError(res, "지원하지 않는 간편 로그인입니다.");
  if (!config) return redirectError(res, `${provider} 로그인 설정이 필요합니다.`);
  if (error) return redirectError(res, errorDescription || "로그인이 취소되었습니다.");
  if (!code || !state || req.session.oauthState?.provider !== provider || req.session.oauthState?.value !== state) {
    return redirectError(res, "로그인 요청이 만료되었거나 올바르지 않습니다. 다시 시도해 주세요.");
  }

  delete req.session.oauthState;
  try {
    const token = await exchangeCode(provider, code, state);
    if (!token.access_token) throw new Error("Access token was not returned");
    const profile = await fetchProfile(provider, token.access_token);
    if (!profile.providerId) throw new Error("Provider user id was not returned");
    const user = await findOrCreateUser(provider, profile);

    req.session.user = {
      id: user.id,
      user_id: user.user_id,
      user_nick: user.user_nick,
      user_email: user.email,
      is_admin: user.is_admin,
    };
    req.session.cookie.maxAge = 1000 * 60 * 60 * 24 * 3;
    await new Promise((resolve, reject) => req.session.save((err) => (err ? reject(err) : resolve())));
    return res.redirect(`${clientUrl()}/oauth/callback`);
  } catch (oauthError) {
    console.error(`${provider} OAuth login failed`, oauthError);
    return redirectError(res, "간편 로그인 처리 중 오류가 발생했습니다. 설정을 확인해 주세요.");
  }
});

router.get("/:provider", (req, res) => {
  const { provider } = req.params;
  const config = providerConfig(provider);
  if (!providers[provider]) return redirectError(res, "지원하지 않는 간편 로그인입니다.");
  if (!config) return redirectError(res, `${provider} 로그인 설정이 필요합니다.`);

  const state = crypto.randomBytes(24).toString("hex");
  req.session.oauthState = { provider, value: state };

  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId(),
    redirect_uri: callbackUrl(provider),
    state,
  });
  if (config.scope) params.set("scope", config.scope);
  return res.redirect(`${config.authorizeUrl}?${params.toString()}`);
});

export default router;
