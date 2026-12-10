-- One row per farm, holding its latest weekly list.
CREATE TABLE farms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  town TEXT NOT NULL,
  tz TEXT NOT NULL DEFAULT 'America/New_York', -- the farm's time zone: "till Saturday" means the farm's Saturday
  pay TEXT NOT NULL DEFAULT '[]',   -- JSON: [{ "method": "venmo" | "cashapp" | "zelle" | "cash", "handle": "..." }]
  code_hash TEXT NOT NULL,          -- SHA-256 (hex) of the code the farmer posts with
  sample TEXT,                      -- demo farms only: the list shown when nobody posted in the last day
  text TEXT,                        -- the last list as the farmer wrote it
  posted_at TEXT,                   -- when it was posted (ISO)
  items TEXT NOT NULL DEFAULT '[]'  -- JSON: the last list, read into items
);

-- Made-up farms for the demo. Their code is "demo". No payment handles, so no money goes to real accounts.
INSERT INTO farms (id, name, town, pay, code_hash, sample) VALUES
  ('green-hollow', 'Green Hollow Farm', 'Gastonia', '[{"method":"venmo"},{"method":"cash"}]',
   '2a97516c354b68848cdbd8f54a226a0a55b21ed138e207ad6c5cbb9c00aa5aea',
   'Eggs 20 dozen $6/dozen good 2 weeks
Collard greens 15 bunches $4 fresh 5 days
Pumpkins $5 each till Saturday'),
  ('two-pines', 'Two Pines Farm', 'Dallas', '[{"method":"cashapp"},{"method":"zelle"},{"method":"cash"}]',
   '2a97516c354b68848cdbd8f54a226a0a55b21ed138e207ad6c5cbb9c00aa5aea',
   'Sweet potatoes 40 lb $2/lb good 3 weeks
Lettuce 20 heads $3 today
Honey $12 each good 8 weeks'),
  ('little-branch', 'Little Branch Farm', 'Belmont', '[{"method":"cash"}]',
   '2a97516c354b68848cdbd8f54a226a0a55b21ed138e207ad6c5cbb9c00aa5aea',
   'Apples 25 lb $2/lb fresh 10 days
Peppers 10 lb $3/lb till Friday');
