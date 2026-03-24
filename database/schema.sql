-- ═══════════════════════════════════════════════════════════════
--  中医 App — PostgreSQL 数据库 Schema
--  版本: 1.0.0
-- ═══════════════════════════════════════════════════════════════

-- 启用扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- 全文模糊搜索

-- ──────────────────────────────────────────────────
--  ENUM 类型
-- ──────────────────────────────────────────────────
CREATE TYPE herb_nature AS ENUM ('寒','微寒','凉','平','温','微温','热');
CREATE TYPE herb_flavor AS ENUM ('辛','甘','酸','苦','咸','淡','涩');
CREATE TYPE meridian AS ENUM ('肺','心','肝','脾','肾','胃','大肠','小肠','膀胱','胆','三焦','心包');
CREATE TYPE herb_role AS ENUM ('君','臣','佐','使');
CREATE TYPE user_role AS ENUM ('student','practitioner','enthusiast');
CREATE TYPE session_status AS ENUM ('active','completed','archived');
CREATE TYPE message_role AS ENUM ('user','assistant','system');

-- ──────────────────────────────────────────────────
--  药材表
-- ──────────────────────────────────────────────────
CREATE TABLE herbs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            VARCHAR(50)  NOT NULL UNIQUE,     -- 中文名
  latin_name      VARCHAR(100),                      -- 拉丁名
  pinyin          VARCHAR(100) NOT NULL,             -- 拼音
  alias           TEXT[]       DEFAULT '{}',         -- 别名数组
  category        VARCHAR(50)  NOT NULL,             -- 药材分类
  nature          herb_nature  NOT NULL,             -- 四气
  flavors         herb_flavor[] NOT NULL DEFAULT '{}', -- 五味（数组）
  meridians       meridian[]   NOT NULL DEFAULT '{}',  -- 归经
  functions       TEXT[]       NOT NULL DEFAULT '{}',  -- 功效
  indications     TEXT[]       DEFAULT '{}',         -- 主治
  dosage          VARCHAR(50),                       -- 用量（如 3-9g）
  contraindications TEXT[]     DEFAULT '{}',         -- 禁忌
  processing_methods TEXT[]    DEFAULT '{}',         -- 炮制方法
  image_url       VARCHAR(500),
  tags            TEXT[]       DEFAULT '{}',
  search_vector   TSVECTOR,                          -- 全文搜索向量
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 搜索索引
CREATE INDEX idx_herbs_name     ON herbs USING GIN (name gin_trgm_ops);
CREATE INDEX idx_herbs_pinyin   ON herbs USING GIN (pinyin gin_trgm_ops);
CREATE INDEX idx_herbs_category ON herbs (category);
CREATE INDEX idx_herbs_nature   ON herbs (nature);
CREATE INDEX idx_herbs_search   ON herbs USING GIN (search_vector);
CREATE INDEX idx_herbs_tags     ON herbs USING GIN (tags);

-- 自动更新 search_vector
CREATE OR REPLACE FUNCTION herbs_search_update() RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('simple', coalesce(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(NEW.pinyin, '')), 'B') ||
    setweight(to_tsvector('simple', array_to_string(NEW.alias, ' ')), 'C') ||
    setweight(to_tsvector('simple', array_to_string(NEW.functions, ' ')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER herbs_search_update_trigger
BEFORE INSERT OR UPDATE ON herbs
FOR EACH ROW EXECUTE FUNCTION herbs_search_update();

-- ──────────────────────────────────────────────────
--  方剂表
-- ──────────────────────────────────────────────────
CREATE TABLE formulas (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            VARCHAR(100) NOT NULL UNIQUE,
  pinyin          VARCHAR(200),
  source          VARCHAR(200),                      -- 出处
  category        VARCHAR(50)  NOT NULL,
  functions       TEXT[]       NOT NULL DEFAULT '{}',
  indications     TEXT[]       DEFAULT '{}',
  method          TEXT,                              -- 用法用量
  notes           TEXT,
  tags            TEXT[]       DEFAULT '{}',
  search_vector   TSVECTOR,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_formulas_name     ON formulas USING GIN (name gin_trgm_ops);
CREATE INDEX idx_formulas_category ON formulas (category);
CREATE INDEX idx_formulas_search   ON formulas USING GIN (search_vector);

-- 方剂组成（关联表）
CREATE TABLE formula_ingredients (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  formula_id      UUID NOT NULL REFERENCES formulas(id) ON DELETE CASCADE,
  herb_id         UUID NOT NULL REFERENCES herbs(id),
  herb_name       VARCHAR(50) NOT NULL,              -- 冗余存储，提升查询性能
  role            herb_role NOT NULL,                -- 君臣佐使
  dosage          VARCHAR(50),
  processing      VARCHAR(100),                      -- 特殊炮制
  sort_order      INT DEFAULT 0,
  UNIQUE(formula_id, herb_id)
);

CREATE INDEX idx_formula_ingredients_formula ON formula_ingredients(formula_id);
CREATE INDEX idx_formula_ingredients_herb    ON formula_ingredients(herb_id);

-- ──────────────────────────────────────────────────
--  穴位表
-- ──────────────────────────────────────────────────
CREATE TABLE acupoints (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code            VARCHAR(10)  NOT NULL UNIQUE,      -- ST36, LI4...
  name            VARCHAR(50)  NOT NULL,
  pinyin          VARCHAR(100),
  meridian        meridian     NOT NULL,
  location_desc   TEXT         NOT NULL,             -- 定位描述
  coord_x         DECIMAL(8,4),                      -- 3D 坐标
  coord_y         DECIMAL(8,4),
  coord_z         DECIMAL(8,4),
  functions       TEXT[]       DEFAULT '{}',
  indications     TEXT[]       DEFAULT '{}',
  needling_method TEXT,
  moxibustion     BOOLEAN      DEFAULT false,
  cautions        TEXT[]       DEFAULT '{}',
  image_url       VARCHAR(500),
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_acupoints_meridian ON acupoints(meridian);
CREATE INDEX idx_acupoints_name     ON acupoints USING GIN (name gin_trgm_ops);

-- ──────────────────────────────────────────────────
--  用户表
-- ──────────────────────────────────────────────────
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email           VARCHAR(255) NOT NULL UNIQUE,
  name            VARCHAR(100) NOT NULL,
  avatar_url      VARCHAR(500),
  role            user_role    NOT NULL DEFAULT 'enthusiast',
  streak_days     INT          DEFAULT 0,
  last_active     DATE,
  settings        JSONB        DEFAULT '{}',         -- 用户设置
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 收藏表（多态关联）
CREATE TABLE bookmarks (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type     VARCHAR(20) NOT NULL CHECK (target_type IN ('herb','formula','acupoint','case')),
  target_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, target_type, target_id)
);

CREATE INDEX idx_bookmarks_user   ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_target ON bookmarks(target_type, target_id);

-- 学习进度
CREATE TABLE study_progress (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type     VARCHAR(20) NOT NULL,
  target_id       UUID NOT NULL,
  mastery         SMALLINT DEFAULT 0 CHECK (mastery BETWEEN 0 AND 5), -- 掌握程度 0-5
  review_at       TIMESTAMPTZ,                       -- 下次复习时间（间隔复习）
  review_count    INT DEFAULT 0,
  UNIQUE(user_id, target_type, target_id)
);

-- ──────────────────────────────────────────────────
--  AI 问诊记录
-- ──────────────────────────────────────────────────
CREATE TABLE diagnosis_sessions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  device_id       VARCHAR(100),                      -- 未登录用户的设备ID
  status          session_status NOT NULL DEFAULT 'active',
  symptoms        TEXT[]         DEFAULT '{}',
  diagnosis_result JSONB,                            -- 证型、治法等结构化结果
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_user ON diagnosis_sessions(user_id);
CREATE INDEX idx_sessions_created ON diagnosis_sessions(created_at DESC);

CREATE TABLE diagnosis_messages (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id      UUID NOT NULL REFERENCES diagnosis_sessions(id) ON DELETE CASCADE,
  role            message_role NOT NULL,
  content         TEXT         NOT NULL,
  tokens_used     INT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_session ON diagnosis_messages(session_id, created_at);

-- ──────────────────────────────────────────────────
--  医案表
-- ──────────────────────────────────────────────────
CREATE TABLE medical_cases (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           VARCHAR(200) NOT NULL,
  patient_age     SMALLINT,
  patient_gender  CHAR(1) CHECK (patient_gender IN ('男','女')),
  chief_complaint TEXT         NOT NULL,
  history         TEXT,
  inspection      TEXT,                              -- 望诊
  auscultation    TEXT,                              -- 闻诊
  inquiry         TEXT,                              -- 问诊
  palpation       TEXT,                              -- 切诊
  tongue          VARCHAR(200),                      -- 舌象
  pulse           VARCHAR(200),                      -- 脉象
  diagnosis       VARCHAR(200),                      -- 诊断
  treatment       TEXT,                              -- 治法
  prescription    JSONB,                             -- 处方（HerbIngredient[] JSON）
  outcome         TEXT,
  source          VARCHAR(200),
  tags            TEXT[]       DEFAULT '{}',
  search_vector   TSVECTOR,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cases_tags   ON medical_cases USING GIN (tags);
CREATE INDEX idx_cases_search ON medical_cases USING GIN (search_vector);

-- ──────────────────────────────────────────────────
--  缓存 / 统计（Redis 也可承担）
-- ──────────────────────────────────────────────────
CREATE TABLE search_analytics (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query       VARCHAR(200) NOT NULL,
  result_type VARCHAR(20),
  result_count INT DEFAULT 0,
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analytics_query   ON search_analytics USING GIN (query gin_trgm_ops);
CREATE INDEX idx_analytics_created ON search_analytics(created_at DESC);

-- ──────────────────────────────────────────────────
--  触发器：updated_at 自动更新
-- ──────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$ BEGIN
  NEW.updated_at = NOW(); RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_herbs_updated    BEFORE UPDATE ON herbs    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_formulas_updated BEFORE UPDATE ON formulas FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_users_updated    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_sessions_updated BEFORE UPDATE ON diagnosis_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
