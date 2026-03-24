// ═══════════════════════════════════════════════════
//  SQLite 本地数据库（离线支持）
//  开发模式：内存数据库垫片
//  生产模式：expo-sqlite
// ═══════════════════════════════════════════════════

const DB_NAME = 'tcm_local.db';
const DB_VERSION = 1;

// 内存数据存储
const memoryStore: Record<string, any[]> = {
  herbs_cache: [],
  formulas_cache: [],
  local_sessions: [],
  local_bookmarks: [],
  study_records: [],
  sync_meta: []
};

class MemoryDB {
  async execAsync(sql: string): Promise<void> {
    // No-op for development
  }

  async withTransactionAsync(fn: () => Promise<void>): Promise<void> {
    await fn();
  }

  async runAsync(sql: string, params: any[] = []): Promise<void> {
    // Simple INSERT/DELETE parsing
    if (sql.includes('INSERT')) {
      const tableMatch = sql.match(/INSERT\s+(?:OR\s+\w+\s+)?INTO\s+(\w+)/i);
      if (tableMatch) {
        const table = tableMatch[1];
        if (!memoryStore[table]) memoryStore[table] = [];
        const rowId = `row_${Date.now()}_${Math.random()}`;
        memoryStore[table].push({ id: rowId, ...params });
      }
    } else if (sql.includes('DELETE')) {
      const tableMatch = sql.match(/DELETE\s+FROM\s+(\w+)/i);
      if (tableMatch) {
        const table = tableMatch[1];
        if (memoryStore[table]) {
          memoryStore[table] = memoryStore[table].filter((row: any) => 
            row.target_type !== params[0] || row.target_id !== params[1]
          );
        }
      }
    }
  }

  async getAllAsync<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    const tableMatch = sql.match(/FROM\s+(\w+)/i);
    if (tableMatch) {
      const table = tableMatch[1];
      return (memoryStore[table] || []) as T[];
    }
    return [];
  }

  async getFirstAsync<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    const results = await this.getAllAsync<T>(sql, params);
    return results[0] || null;
  }
}

let db: MemoryDB | any = null;

export async function getDb() {
  if (db) return db;
  
  // Try to use real SQLite in production
  try {
    const SQLite = await import('expo-sqlite');
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await initSchema(db);
  } catch (error) {
    // Fallback to memory DB
    console.info('Using memory database for development');
    db = new MemoryDB();
    await initSchema(db);
  }
  
  return db;
}

async function initSchema(database: MemoryDB | any) {
  try {
    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      -- 本地缓存药材（从服务器同步）
      CREATE TABLE IF NOT EXISTS herbs_cache (
        id           TEXT PRIMARY KEY,
        name         TEXT NOT NULL,
        pinyin       TEXT,
        category     TEXT,
        nature       TEXT,
        data_json    TEXT NOT NULL,
        synced_at    INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_herbs_cache_name     ON herbs_cache(name);
      CREATE INDEX IF NOT EXISTS idx_herbs_cache_category ON herbs_cache(category);
      CREATE INDEX IF NOT EXISTS idx_herbs_cache_nature   ON herbs_cache(nature);

      -- 本地缓存方剂
      CREATE TABLE IF NOT EXISTS formulas_cache (
        id        TEXT PRIMARY KEY,
        name      TEXT NOT NULL,
        category  TEXT,
        data_json TEXT NOT NULL,
        synced_at INTEGER NOT NULL
      );

      -- 问诊记录（本地保存，等待同步）
      CREATE TABLE IF NOT EXISTS local_sessions (
        id         TEXT PRIMARY KEY,
        data_json  TEXT NOT NULL,
        is_synced  INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      -- 用户收藏（本地快速读写）
      CREATE TABLE IF NOT EXISTS local_bookmarks (
        id          TEXT PRIMARY KEY,
        target_type TEXT NOT NULL,
        target_id   TEXT NOT NULL,
        created_at  INTEGER NOT NULL,
        UNIQUE(target_type, target_id)
      );

      -- 学习记录
      CREATE TABLE IF NOT EXISTS study_records (
        id          TEXT PRIMARY KEY,
        target_type TEXT NOT NULL,
        target_id   TEXT NOT NULL,
        mastery     INTEGER DEFAULT 0,
        review_at   INTEGER,
        updated_at  INTEGER NOT NULL
      );

      -- 同步元数据
      CREATE TABLE IF NOT EXISTS sync_meta (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  } catch (error) {
    // Ignore schema errors in memory mode
  }
}

// ── 药材 CRUD ────────────────────────────────────
export async function cacheHerbs(herbs: any[]): Promise<void> {
  const database = await getDb();
  const now = Date.now();
  try {
    await database.withTransactionAsync(async () => {
      for (const herb of herbs) {
        await database.runAsync(
          `INSERT OR REPLACE INTO herbs_cache (id, name, pinyin, category, nature, data_json, synced_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [herb.id, herb.name, herb.pinyin, herb.category, herb.nature, JSON.stringify(herb), now]
        );
      }
    });
  } catch (error) {
    // Fallback for memory DB
    console.debug('Caching herbs locally:', herbs.length);
    memoryStore.herbs_cache = herbs.map(h => ({
      id: h.id,
      name: h.name,
      data_json: JSON.stringify(h),
      synced_at: now
    }));
  }
}

export async function searchHerbsLocal(query: string, category?: string): Promise<any[]> {
  const database = await getDb();
  try {
    let sql = `SELECT data_json FROM herbs_cache WHERE (name LIKE ? OR pinyin LIKE ?)`;
    const params: string[] = [`%${query}%`, `%${query}%`];
    if (category && category !== 'all') {
      sql += ` AND category = ?`;
      params.push(category);
    }
    sql += ` LIMIT 50`;
    const rows = await database.getAllAsync<{ data_json: string }>(sql, params);
    return rows.map(r => {
      try {
        return JSON.parse(r.data_json);
      } catch {
        return r;
      }
    });
  } catch (error) {
    // Fallback for memory DB
    return memoryStore.herbs_cache.filter((h: any) => 
      h.name?.includes(query) || h.id?.includes(query)
    ) as any[];
  }
}

// ── 收藏 CRUD ────────────────────────────────────
export async function toggleBookmarkLocal(targetType: string, targetId: string): Promise<boolean> {
  const database = await getDb();
  try {
    const existing = await database.getFirstAsync<{ id: string }>(
      `SELECT id FROM local_bookmarks WHERE target_type = ? AND target_id = ?`,
      [targetType, targetId]
    );
    if (existing) {
      await database.runAsync(`DELETE FROM local_bookmarks WHERE target_type = ? AND target_id = ?`, [targetType, targetId]);
      return false;
    } else {
      await database.runAsync(
        `INSERT INTO local_bookmarks (id, target_type, target_id, created_at) VALUES (?, ?, ?, ?)`,
        [`bm_${Date.now()}`, targetType, targetId, Date.now()]
      );
      return true;
    }
  } catch (error) {
    // Fallback for memory DB
    const bookmarks = memoryStore.local_bookmarks;
    const exists = bookmarks.some((b: any) => b.target_type === targetType && b.target_id === targetId);
    if (exists) {
      memoryStore.local_bookmarks = bookmarks.filter((b: any) => 
        !(b.target_type === targetType && b.target_id === targetId)
      );
      return false;
    } else {
      bookmarks.push({
        id: `bm_${Date.now()}`,
        target_type: targetType,
        target_id: targetId,
        created_at: Date.now()
      });
      return true;
    }
  }
}

export async function getBookmarksLocal(targetType: string): Promise<string[]> {
  const database = await getDb();
  try {
    const rows = await database.getAllAsync<{ target_id: string }>(
      `SELECT target_id FROM local_bookmarks WHERE target_type = ? ORDER BY created_at DESC`,
      [targetType]
    );
    return rows.map(r => r.target_id);
  } catch (error) {
    // Fallback for memory DB
    return memoryStore.local_bookmarks
      .filter((b: any) => b.target_type === targetType)
      .map((b: any) => b.target_id);
  }
}

// ── 同步管理 ─────────────────────────────────────
export async function getLastSyncTime(key: string): Promise<number> {
  const database = await getDb();
  try {
    const row = await database.getFirstAsync<{ value: string }>(`SELECT value FROM sync_meta WHERE key = ?`, [key]);
    return row ? parseInt(row.value, 10) : 0;
  } catch (error) {
    // Fallback for memory DB
    const syncMeta = memoryStore.sync_meta.find((m: any) => m.key === key);
    return syncMeta ? parseInt(syncMeta.value, 10) : 0;
  }
}

export async function setLastSyncTime(key: string, timestamp: number): Promise<void> {
  const database = await getDb();
  try {
    await database.runAsync(`INSERT OR REPLACE INTO sync_meta (key, value) VALUES (?, ?)`, [key, String(timestamp)]);
  } catch (error) {
    // Fallback for memory DB
    const syncMeta = memoryStore.sync_meta;
    const existing = syncMeta.find((m: any) => m.key === key);
    if (existing) {
      existing.value = String(timestamp);
    } else {
      syncMeta.push({ key, value: String(timestamp) });
    }
  }
}
