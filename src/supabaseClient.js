import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://syvznkxuubphxmjiclus.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_Y7d16tf3lYRcxjW77XRNsg_MQ758QwX'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)