-- Create audit table for tracking asset restriction changes
CREATE TABLE IF NOT EXISTS asset_restriction_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  user_id UUID REFERENCES waitlist(id) ON DELETE CASCADE,
  old_restrictions JSONB,
  new_restrictions JSONB NOT NULL,
  changed_by TEXT NOT NULL DEFAULT 'admin',
  change_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_audit_email ON asset_restriction_audit(email);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON asset_restriction_audit(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_user_id ON asset_restriction_audit(user_id);

-- Enable Row Level Security
ALTER TABLE asset_restriction_audit ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for audit table
CREATE POLICY "Allow service role to read audit" ON asset_restriction_audit
  FOR SELECT USING (true);

CREATE POLICY "Allow service role to insert audit" ON asset_restriction_audit
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow service role to update audit" ON asset_restriction_audit
  FOR UPDATE USING (true) WITH CHECK (true);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_audit_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_updated_at ON asset_restriction_audit;
CREATE TRIGGER audit_updated_at
  BEFORE UPDATE ON asset_restriction_audit
  FOR EACH ROW
  EXECUTE FUNCTION update_audit_timestamp();
