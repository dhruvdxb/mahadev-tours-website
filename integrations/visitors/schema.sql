-- Apply to the admin D1 database before enabling the public relay.
-- Only session activity days contain pseudonymous identifiers.
CREATE TABLE IF NOT EXISTS mt_activity (
  day TEXT NOT NULL,
  browser TEXT NOT NULL,
  session TEXT NOT NULL,
  source TEXT NOT NULL,
  PRIMARY KEY(day, session)
);
CREATE INDEX IF NOT EXISTS mt_activity_browser ON mt_activity(day, browser);
CREATE TABLE IF NOT EXISTS mt_counts (
  day TEXT NOT NULL,
  metric TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day,metric)
);
CREATE TABLE IF NOT EXISTS mt_limits (
  bucket INTEGER NOT NULL,
  browser TEXT NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY(bucket,browser)
);
