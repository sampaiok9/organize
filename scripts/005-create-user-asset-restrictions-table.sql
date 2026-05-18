-- Create new table for user asset restrictions (independent from waitlist)
CREATE TABLE IF NOT EXISTS user_asset_restrictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  otc_enabled BOOLEAN DEFAULT true,
  forex_enabled BOOLEAN DEFAULT false,
  crypto_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create audit table for tracking changes
CREATE TABLE IF NOT EXISTS user_asset_restrictions_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL,
  old_restrictions JSONB,
  new_restrictions JSONB,
  changed_by VARCHAR(255) DEFAULT 'system',
  change_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster lookups (only if they don't exist)
CREATE INDEX IF NOT EXISTS idx_user_asset_restrictions_email ON user_asset_restrictions(email);
CREATE INDEX IF NOT EXISTS idx_audit_restrictions_email ON user_asset_restrictions_audit(email);
CREATE INDEX IF NOT EXISTS idx_audit_restrictions_created_at ON user_asset_restrictions_audit(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE user_asset_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_asset_restrictions_audit ENABLE ROW LEVEL SECURITY;
