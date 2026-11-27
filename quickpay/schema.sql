CREATE TABLE IF NOT EXISTS transactions (
  reference TEXT PRIMARY KEY,
  phone TEXT NOT NULL,
  network TEXT NOT NULL CHECK(network IN ('mtn','vod','atl')),
  amount INTEGER NOT NULL CHECK(amount > 0),
  status TEXT NOT NULL CHECK(status IN ('pending','success','failed')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_transactions_phone ON transactions(phone);
