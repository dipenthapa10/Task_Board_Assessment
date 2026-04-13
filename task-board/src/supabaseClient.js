import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://htbhaoslqnzgefndvrkz.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0Ymhhb3NscW56Z2VmbmR2cmt6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0MzYzNDUsImV4cCI6MjA5MTAxMjM0NX0.qyH7aTQdOoEgjpswj1Tmjglg5w0-AJbk6K6fHn7ZBqU";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);