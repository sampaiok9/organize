-- Add asset restriction columns to waitlist table
-- This allows admins to restrict users to specific asset categories

ALTER TABLE public.waitlist ADD COLUMN IF NOT EXISTS asset_restrictions jsonb DEFAULT '{"otc_only": false, "forex_disabled": false, "crypto_disabled": false}'::jsonb;
ALTER TABLE public.waitlist ADD COLUMN IF NOT EXISTS restricted_assets TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_waitlist_asset_restrictions ON public.waitlist USING GIN (asset_restrictions);

-- Add comments for documentation
COMMENT ON COLUMN public.waitlist.asset_restrictions IS 'JSON object containing asset restriction settings for the user';
COMMENT ON COLUMN public.waitlist.restricted_assets IS 'Array of restricted asset symbols for quick filtering';
