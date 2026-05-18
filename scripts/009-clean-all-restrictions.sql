-- Clean all user asset restrictions
-- WARNING: This will delete ALL restrictions and audit logs

-- Delete all audit logs
DELETE FROM user_asset_restrictions_audit;

-- Delete all user restrictions
DELETE FROM user_asset_restrictions;

-- Verify deletion
SELECT 'Restrictions table cleaned' as status, COUNT(*) as remaining_restrictions FROM user_asset_restrictions;
SELECT 'Audit logs cleaned' as status, COUNT(*) as remaining_audit_logs FROM user_asset_restrictions_audit;
