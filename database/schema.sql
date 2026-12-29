CREATE TABLE IF NOT EXISTS centers (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT, website TEXT, service_source TEXT, master_center INTEGER NOT NULL DEFAULT 1, rating REAL, review_count INTEGER, verified INTEGER NOT NULL DEFAULT 0, home_collection INTEGER NOT NULL DEFAULT 0, nabl_accredited INTEGER NOT NULL DEFAULT 0, phone TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS localities (id TEXT PRIMARY KEY, name TEXT NOT NULL, pincode TEXT, latitude REAL NOT NULL, longitude REAL NOT NULL, source TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS branches (id TEXT PRIMARY KEY, center_id TEXT NOT NULL REFERENCES centers(id), name TEXT NOT NULL, locality TEXT NOT NULL, locality_id TEXT REFERENCES localities(id), address TEXT, pincode TEXT, latitude REAL, longitude REAL, location_quality TEXT NOT NULL CHECK(location_quality IN ('provider','locality','unknown')), location_source TEXT, address_source TEXT, service_source TEXT, service_groups TEXT, service_scope TEXT NOT NULL DEFAULT 'unknown', phone TEXT, opening_hours TEXT, rating REAL, review_count INTEGER, city TEXT NOT NULL DEFAULT 'Hyderabad', state TEXT NOT NULL DEFAULT 'Telangana', created_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(center_id,name));
CREATE INDEX IF NOT EXISTS branches_area ON branches(locality_id,pincode);
CREATE INDEX IF NOT EXISTS branches_center ON branches(center_id);
CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, icon TEXT, description TEXT, test_count INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tests (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, category_id TEXT NOT NULL REFERENCES categories(id), subcategory TEXT, description TEXT, fasting_required INTEGER, report_time_hours INTEGER, parameters_count INTEGER, modality TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS tests_category ON tests(category_id);
CREATE TABLE IF NOT EXISTS packages (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, description TEXT);
CREATE TABLE IF NOT EXISTS package_tests (id TEXT PRIMARY KEY, package_id TEXT NOT NULL REFERENCES packages(id), test_id TEXT NOT NULL REFERENCES tests(id));
CREATE TABLE IF NOT EXISTS prices (id TEXT PRIMARY KEY, test_id TEXT NOT NULL REFERENCES tests(id), center_id TEXT NOT NULL REFERENCES centers(id), branch_id TEXT REFERENCES branches(id), price REAL CHECK(price>=0), discounted_price REAL CHECK(discounted_price>=0), price_confirmed INTEGER NOT NULL DEFAULT 0, available INTEGER NOT NULL DEFAULT 1, source TEXT, availability TEXT NOT NULL DEFAULT 'unconfirmed', checked_on TEXT, note TEXT);
CREATE INDEX IF NOT EXISTS prices_test ON prices(test_id,center_id);
CREATE TABLE IF NOT EXISTS package_prices (id TEXT PRIMARY KEY, package_id TEXT NOT NULL REFERENCES packages(id), center_id TEXT NOT NULL REFERENCES centers(id), price REAL, discounted_price REAL, available INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, full_name TEXT NOT NULL, phone TEXT, postal_code TEXT, role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')), created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS auth_attempts (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL);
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
