CREATE TABLE IF NOT EXISTS request_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS request_limits_created ON request_limits(created_at);
CREATE TABLE IF NOT EXISTS approved_terms (
  source_term TEXT NOT NULL,
  source_language TEXT NOT NULL,
  module TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL,
  short_label TEXT NOT NULL,
  medium_label TEXT NOT NULL,
  long_label TEXT NOT NULL,
  header_label TEXT NOT NULL,
  PRIMARY KEY (source_term, source_language, module, context, language)
);
