// backend/supabaseClient.ts
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://sybljztfhdndldszqdsj.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN5YmxqenRmaGRuZGxkc3pxZHNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNjY2MDEsImV4cCI6MjA3Nzk0MjYwMX0.hzZ2qpBvCX0wf9ozgEZ9Iiz88s2ucz-Puj3oAjaf2D4'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
