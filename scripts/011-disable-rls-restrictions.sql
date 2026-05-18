-- Disable RLS on restriction tables since they're admin-only
ALTER TABLE user_asset_restrictions DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_asset_restrictions_audit DISABLE ROW LEVEL SECURITY;
