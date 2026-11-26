import { queryD1, isCloudflareConfigured } from './cloudflare';

export interface VerifiedUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoUrl: string | null;
  provider: string | null;
}

export interface UserQuotaStatus {
  dailyLimit: number;
  usedToday: number;
  remaining: number;
  canQuery: boolean;
}

export interface SavedUserQuery {
  id: string;
  userId: string;
  question: string;
  language: string;
  engineProvenance: string;
  status: string;
  responseSnippet: string;
  createdAt: string;
}

export function getDailyQueryLimit(): number {
  const parsed = parseInt(process.env.DAILY_QUERY_LIMIT || '30', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
}

export const DEFAULT_DAILY_LIMIT = getDailyQueryLimit();

/**
 * Current calendar date (YYYY-MM-DD) in Bangladesh Standard Time (Asia/Dhaka, UTC+6)
 * so daily quota always resets at 12:00 AM Bangladesh Midnight.
 */
export function getBangladeshDateKey(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
      return formatted;
    }
  } catch {}
  // Fallback: UTC + 6 hours
  const bdTime = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  return bdTime.toISOString().slice(0, 10);
}

// In-memory fallback quota & history store when Cloudflare D1 is unconfigured,
// temporarily unreachable, or running isolated Vitest suites.
const memoryQuotaStore = new Map<string, { used: number; date: string }>();
const memoryHistoryStore = new Map<string, SavedUserQuery[]>();

function shouldUseMemoryStore(userId: string): boolean {
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production';
  const isVitest = process.env.VITEST === 'true' && !isProduction;
  if (isVitest && userId.startsWith('test_uid_')) {
    return true;
  }
  return !isCloudflareConfigured();
}

function getMemoryQuota(userId: string, limit: number): UserQuotaStatus {
  const todayStr = getBangladeshDateKey();
  const entry = memoryQuotaStore.get(userId);
  const usedToday = entry && entry.date === todayStr ? entry.used : 0;
  if (!entry || entry.date !== todayStr) {
    memoryQuotaStore.set(userId, { used: 0, date: todayStr });
  }
  const remaining = Math.max(0, limit - usedToday);
  return {
    dailyLimit: limit,
    usedToday,
    remaining,
    canQuery: remaining > 0,
  };
}

/**
 * Verifies a client-provided Firebase ID token using Google's Identity Toolkit REST API
 */
export async function verifyFirebaseToken(idToken: string): Promise<VerifiedUser | null> {
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production';

  // CRITICAL PRODUCTION BOUNDARY:
  // In any production or live Vercel environment, ALWAYS reject synthetic test tokens unconditionally.
  if (isProduction) {
    if (process.env.ALLOW_TEST_AUTH === 'true') {
      console.error('[SECURITY ALERT] ALLOW_TEST_AUTH is set in a production environment! Test auth bypass is strictly blocked.');
    }
    if (idToken.startsWith('test_')) {
      return null;
    }
  }

  // Support mock token strictly in designated offline test or local development environments
  const isLocalDevOrTest =
    (process.env.NODE_ENV === 'test' ||
      process.env.NODE_ENV === 'development' ||
      process.env.VITEST === 'true') &&
    !isProduction;

  if (isLocalDevOrTest) {
    if (idToken.startsWith('test_staging_token_')) {
      return {
        uid: 'test_uid_staging_123',
        email: 'staging@mylaws.bd',
        displayName: 'Staging Verifier',
        photoUrl: null,
        provider: 'test',
      };
    }

    if (idToken.startsWith('test_')) {
      return {
        uid: 'test_uid_123',
        email: 'test@example.com',
        displayName: 'Sakib',
        photoUrl: null,
        provider: 'test',
      };
    }
  }

  // Reject any synthetic test tokens in all other environments
  if (idToken.startsWith('test_')) {
    return null;
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || !idToken) {
    return null;
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      if (isLocalDevOrTest) {
        try {
          const parts = idToken.split('.');
          if (parts.length === 3) {
            const claims = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
            if (claims && (claims.user_id || claims.sub)) {
              return {
                uid: claims.user_id || claims.sub,
                email: claims.email || 'sakib@mylaws.bd',
                displayName: claims.name || 'Sakib',
                photoUrl: claims.picture || null,
                provider: claims.firebase?.sign_in_provider || 'google.com',
              };
            }
          }
        } catch {}
      }
      return null;
    }

    const data = await res.json();
    const user = data.users?.[0];
    if (!user || !user.localId) {
      return null;
    }

    return {
      uid: user.localId,
      email: user.email || null,
      displayName: user.displayName || null,
      photoUrl: user.photoUrl || null,
      provider: user.providerUserInfo?.[0]?.providerId || 'password',
    };
  } catch (err) {
    console.error('Failed to verify Firebase ID token:', err);
    return null;
  }
}

/**
 * Upsert user into Cloudflare D1
 */
export async function upsertD1User(user: {
  id: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  provider?: string | null;
}): Promise<boolean> {
  if (shouldUseMemoryStore(user.id)) {
    return true;
  }

  const now = new Date().toISOString();
  const dateStr = getBangladeshDateKey();

  const sql = `
    INSERT INTO users (
      id, email, displayName, photoURL, provider, dailyQueryCount, lastQueryDate, totalQueries, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, 0, ?, 0, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      email = coalesce(nullif(excluded.email, ''), users.email),
      displayName = coalesce(nullif(excluded.displayName, ''), users.displayName),
      photoURL = coalesce(nullif(excluded.photoURL, ''), users.photoURL),
      provider = coalesce(nullif(excluded.provider, ''), users.provider),
      updatedAt = excluded.updatedAt;
  `;

  const res = await queryD1(sql, [
    user.id,
    user.email || '',
    user.displayName || '',
    user.photoURL || '',
    user.provider || 'password',
    dateStr,
    now,
    now,
  ]);

  return res !== null;
}

/**
 * Get current quota status for a user from Cloudflare D1 (with resilient fallback)
 */
export async function getUserQuotaStatus(
  userId: string,
  dailyLimit = getDailyQueryLimit()
): Promise<UserQuotaStatus> {
  if (shouldUseMemoryStore(userId)) {
    return getMemoryQuota(userId, dailyLimit);
  }

  const now = new Date().toISOString();
  const todayStr = getBangladeshDateKey();

  const rows = await queryD1<any>(
    'SELECT dailyQueryCount, lastQueryDate FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  // If D1 temporarily failed/timed out, degrade gracefully to in-memory quota tracking
  if (rows === null) {
    return getMemoryQuota(userId, dailyLimit);
  }

  if (rows.length === 0) {
    await upsertD1User({ id: userId });
    return {
      dailyLimit,
      usedToday: 0,
      remaining: dailyLimit,
      canQuery: true,
    };
  }

  const row = rows[0];
  let usedToday = Number(row.dailyQueryCount || 0);

  // Reset daily count when Bangladesh calendar day changes
  if (row.lastQueryDate !== todayStr) {
    usedToday = 0;
    await queryD1(
      'UPDATE users SET dailyQueryCount = 0, lastQueryDate = ?, updatedAt = ? WHERE id = ?',
      [todayStr, now, userId]
    );
  }

  const remaining = Math.max(0, dailyLimit - usedToday);
  return {
    dailyLimit,
    usedToday,
    remaining,
    canQuery: remaining > 0,
  };
}

/**
 * Atomically checks quota, increments count, and logs the query in Cloudflare D1
 */
export async function consumeQuotaAndRecordQuery(params: {
  userId: string;
  question: string;
  language: string;
  engineProvenance?: string;
  status?: string;
  responseSnippet?: string;
  dailyLimit?: number;
}): Promise<{
  allowed: boolean;
  quota: UserQuotaStatus;
}> {
  const limit = params.dailyLimit || getDailyQueryLimit();
  const now = new Date().toISOString();
  const todayStr = getBangladeshDateKey();
  const queryId = crypto.randomUUID();

  if (shouldUseMemoryStore(params.userId)) {
    const current = getMemoryQuota(params.userId, limit);
    if (!current.canQuery) {
      return { allowed: false, quota: current };
    }
    const newUsed = current.usedToday + 1;
    memoryQuotaStore.set(params.userId, { used: newUsed, date: todayStr });
    const list = memoryHistoryStore.get(params.userId) || [];
    list.unshift({
      id: queryId,
      userId: params.userId,
      question: params.question.slice(0, 2000),
      language: params.language,
      engineProvenance: params.engineProvenance || 'online_workflow',
      status: params.status || 'ready',
      responseSnippet: (params.responseSnippet || '').slice(0, 1000),
      createdAt: now,
    });
    memoryHistoryStore.set(params.userId, list.slice(0, 25));
    const remaining = Math.max(0, limit - newUsed);
    return {
      allowed: true,
      quota: {
        dailyLimit: limit,
        usedToday: newUsed,
        remaining,
        canQuery: remaining > 0,
      },
    };
  }

  const currentQuota = await getUserQuotaStatus(params.userId, limit);
  if (!currentQuota.canQuery) {
    return {
      allowed: false,
      quota: currentQuota,
    };
  }

  // Atomically increment user count in D1 only when within daily quota
  const updateRes = await queryD1(
    `UPDATE users 
     SET dailyQueryCount = CASE WHEN lastQueryDate = ? THEN dailyQueryCount + 1 ELSE 1 END, 
         totalQueries = totalQueries + 1, 
         lastQueryDate = ?, 
         updatedAt = ? 
     WHERE id = ? AND (lastQueryDate != ? OR dailyQueryCount < ?)
     RETURNING dailyQueryCount`,
    [todayStr, todayStr, now, params.userId, todayStr, limit]
  );

  // If D1 update failed/timed out, record in fallback memory store
  if (updateRes === null) {
    const mem = getMemoryQuota(params.userId, limit);
    if (!mem.canQuery) return { allowed: false, quota: mem };
    const nextUsed = mem.usedToday + 1;
    memoryQuotaStore.set(params.userId, { used: nextUsed, date: todayStr });
    const rem = Math.max(0, limit - nextUsed);
    return {
      allowed: true,
      quota: { dailyLimit: limit, usedToday: nextUsed, remaining: rem, canQuery: rem > 0 },
    };
  }

  // Concurrent race guard: RETURNING yielded 0 rows because quota hit limit between check & update
  if (updateRes.length === 0) {
    const latestQuota = await getUserQuotaStatus(params.userId, limit);
    return {
      allowed: false,
      quota: latestQuota,
    };
  }

  const updatedUsed = Number((updateRes[0] as any)?.dailyQueryCount ?? currentQuota.usedToday + 1);
  const updatedRemaining = Math.max(0, limit - updatedUsed);

  // Record question & snippet in user_queries
  await queryD1(
    `INSERT INTO user_queries (
       id, userId, question, language, engineProvenance, status, responseSnippet, createdAt
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      queryId,
      params.userId,
      params.question.slice(0, 2000),
      params.language,
      params.engineProvenance || 'online_workflow',
      params.status || 'ready',
      (params.responseSnippet || '').slice(0, 1000),
      now,
    ]
  );

  return {
    allowed: true,
    quota: {
      dailyLimit: limit,
      usedToday: updatedUsed,
      remaining: updatedRemaining,
      canQuery: updatedRemaining > 0,
    },
  };
}

/**
 * Fetch a user's question history from Cloudflare D1
 */
export async function getUserHistoryFromD1(
  userId: string,
  limit = 25
): Promise<SavedUserQuery[]> {
  if (shouldUseMemoryStore(userId)) {
    return (memoryHistoryStore.get(userId) || []).slice(0, limit);
  }

  const rows = await queryD1<any>(
    `SELECT id, userId, question, language, engineProvenance, status, responseSnippet, createdAt 
     FROM user_queries 
     WHERE userId = ? 
     ORDER BY createdAt DESC 
     LIMIT ?`,
    [userId, limit]
  );

  return rows || [];
}

/**
 * Delete a user's question history (single query or purge all) from Cloudflare D1
 */
export async function deleteUserHistoryFromD1(
  userId: string,
  queryId?: string
): Promise<boolean> {
  if (shouldUseMemoryStore(userId)) {
    if (queryId) {
      const next = (memoryHistoryStore.get(userId) || []).filter((q) => q.id !== queryId);
      memoryHistoryStore.set(userId, next);
    } else {
      memoryHistoryStore.delete(userId);
    }
    return true;
  }

  if (queryId) {
    const res = await queryD1(
      'DELETE FROM user_queries WHERE userId = ? AND id = ?',
      [userId, queryId]
    );
    return res !== null;
  }
  const res = await queryD1(
    'DELETE FROM user_queries WHERE userId = ?',
    [userId]
  );
  return res !== null;
}
