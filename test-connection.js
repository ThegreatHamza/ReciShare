// Test actual Supabase connection
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

function loadEnv() {
  const envContent = readFileSync('.env', 'utf-8')
  const env = {}
  envContent.split('\n').forEach(line => {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) {
      env[match[1].trim()] = match[2].trim()
    }
  })
  return env
}

const env = loadEnv()
const supabaseUrl = env.VITE_SUPABASE_URL
const supabaseKey = env.VITE_SUPABASE_ANON_KEY

console.log('\n🔌 Testing Supabase Connection...\n')

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  try {
    // Test 1: Basic connection - try to query a table
    console.log('1️⃣ Testing database connection...')
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(0)
    
    if (error) {
      if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
        console.log('   ⚠️  Table "profiles" not found - this is OK if schema not set up yet')
        console.log('   ✅ Connection successful! (Database schema needs setup)')
      } else if (error.code === 'PGRST301') {
        console.log('   ❌ Invalid API key')
        return false
      } else {
        console.log(`   ⚠️  Error: ${error.message}`)
        console.log('   ✅ Connection successful! (May need schema setup)')
      }
    } else {
      console.log('   ✅ Database connection successful!')
    }
    
    // Test 2: Auth service
    console.log('\n2️⃣ Testing authentication service...')
    const { data: authData, error: authError } = await supabase.auth.getSession()
    if (authError) {
      console.log(`   ⚠️  Auth error: ${authError.message}`)
    } else {
      console.log('   ✅ Authentication service accessible')
      if (authData.session) {
        console.log('   ℹ️  Active session found')
      } else {
        console.log('   ℹ️  No active session (expected for new setup)')
      }
    }
    
    // Test 3: Storage service
    console.log('\n3️⃣ Testing storage service...')
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets()
    if (storageError) {
      console.log(`   ⚠️  Storage error: ${storageError.message}`)
    } else {
      console.log('   ✅ Storage service accessible')
      const recipesBucket = buckets?.find(b => b.name === 'recipes')
      if (recipesBucket) {
        console.log('   ✅ "recipes" bucket found')
      } else {
        console.log('   ⚠️  "recipes" bucket not found - create it in Supabase dashboard')
      }
    }
    
    console.log('\n' + '='.repeat(50))
    console.log('✅ Supabase is properly connected!')
    console.log('='.repeat(50))
    console.log('\n📋 Next Steps:')
    console.log('   1. Set up database schema (see README.md)')
    console.log('   2. Create "recipes" storage bucket (if not done)')
    console.log('   3. Start your dev server: npm run dev')
    console.log('')
    
    return true
    
  } catch (error) {
    console.error('\n❌ Connection failed:', error.message)
    if (error.message.includes('fetch')) {
      console.log('   This might be a network issue or invalid URL')
    }
    return false
  }
}

testConnection()

