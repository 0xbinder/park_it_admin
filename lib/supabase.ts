import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://jsveehvbmqbrjdjeazxc.supabase.co"
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpzdmVlaHZibXFicmpkamVhenhjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM4ODE1NTQsImV4cCI6MjA2OTQ1NzU1NH0.oxeqcZOx9vgS0IqbX8XHg7H2oyEPTGC3dHJSnzqBUeo"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
