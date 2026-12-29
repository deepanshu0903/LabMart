-- Additive migration: preserves all v2 accounts and catalog data.
CREATE TABLE IF NOT EXISTS partner_applications (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 branch_id TEXT NOT NULL REFERENCES branches(id), contact TEXT NOT NULL, evidence TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, reviewed_at TEXT,
 UNIQUE(user_id,branch_id)
);
CREATE INDEX IF NOT EXISTS partners_scope ON partner_applications(user_id,branch_id,status);
CREATE TABLE IF NOT EXISTS branch_offers (
 branch_id TEXT NOT NULL REFERENCES branches(id), test_id TEXT NOT NULL REFERENCES tests(id),
 available INTEGER NOT NULL CHECK(available IN (0,1)), price REAL CHECK(price>=0), report_hours INTEGER CHECK(report_hours>0),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(branch_id,test_id)
);
CREATE TABLE IF NOT EXISTS appointment_requests (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), branch_id TEXT NOT NULL REFERENCES branches(id),
 test_ids TEXT NOT NULL, test_names TEXT NOT NULL, requested_date TEXT NOT NULL, requested_time TEXT NOT NULL,
 contact_phone TEXT NOT NULL, estimate REAL CHECK(estimate>=0), estimate_scope TEXT NOT NULL DEFAULT 'unknown',
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','declined','cancelled','completed')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(user_id,id)
);
CREATE INDEX IF NOT EXISTS appointment_patient ON appointment_requests(user_id,created_at);
CREATE INDEX IF NOT EXISTS appointment_branch ON appointment_requests(branch_id,status,requested_date);
CREATE INDEX IF NOT EXISTS appointment_slot ON appointment_requests(branch_id,requested_date,requested_time);
