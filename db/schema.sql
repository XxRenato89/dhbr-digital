CREATE TABLE IF NOT EXISTS dhbr_commissions (
  kit TEXT PRIMARY KEY,
  amount INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dhbr_leads (
  id TEXT PRIMARY KEY,
  kit TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  ref TEXT NOT NULL DEFAULT 'DIRECTO',
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'aprobada', 'descartada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dhbr_leads_created_at ON dhbr_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dhbr_leads_ref_status ON dhbr_leads (ref, status);
