// Quick test script to verify Supabase connection
// Run with: node test-supabase-connection.js

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Read .env file
function loadEnv() {
  try {
    const envContent = readFileSync(join(__dirname, '.env'), 'utf-8')
    const env = {}
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^#=]+)=(.*)$/)
      if (match) {
        env[match[1].trim()] = match[2].trim()
      }
    })
    return env
  } catch (error) {
    console.error('Error reading .env file:', error.message)
    return {}
  }
}

const env = loadEnv()
const supabaseUrl = env.VITE_SUPABASE_URL
const supabaseKey = env.VITE_SUPABASE_ANON_KEY

console.log('\n🔍 Testing Supabase Connection...\n')

// Check if env variables are set
if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url') {
  console.error('❌ VITE_SUPABASE_URL is not set or still has placeholder value')
  console.log('   Please update your .env file with your actual Supabase URL')
  process.exit(1)
}

if (!supabaseKey || supabaseKey === 'your_supabase_anon_key') {
  console.error('❌ VITE_SUPABASE_ANON_KEY is not set or still has placeholder value')
  console.log('   Please update your .env file with your actual Supabase anon key')
  process.exit(1)
}

console.log('✅ Environment variables found')
console.log(`   URL: ${supabaseUrl.substring(0, 30)}...`)
console.log(`   Key: ${supabaseKey.substring(0, 20)}...\n`)

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey)

// Test connection
async function testConnection() {
  try {
    console.log('🔄 Testing Supabase connection...\n')
    
    // Test 1: Check if we can reach Supabase
    const { data: healthCheck, error: healthError } = await supabase
      .from('profiles')
      .select('count')
      .limit(0)
    
    if (healthError) {
      // If it's a schema error, that's okay - it means we're connected
      if (healthError.code === 'PGRST116' || healthError.message.includes('relation') || healthError.message.includes('does not exist')) {
        console.log('✅ Connection successful! (Database schema may need setup)')
        console.log(`   Error details: ${healthError.message}\n`)
        console.log('💡 This is normal if you haven\'t set up your database schema yet.')
        console.log('   Check the README.md for SQL schema setup instructions.\n')
        return true
      } else if (healthError.code === 'PGRST301') {
        console.error('❌ Connection failed: Invalid API key')
        console.log('   Please check your VITE_SUPABASE_ANON_KEY in .env\n')
        return false
      } else {
        console.error('❌ Connection error:', healthError.message)
        console.log('   Error code:', healthError.code)
        return false
      }
    }
    
    console.log('✅ Connection successful!')
    console.log('✅ Database is accessible\n')
    return true
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message)
    if (error.message.includes('fetch')) {
      console.log('   This might be a network issue or invalid URL')
    }
    return false
  }
}

// Run test
testConnection().then(success => {
  if (success) {
    console.log('🎉 Supabase is properly configured!\n')
  } else {
    console.log('⚠️  Please check your Supabase configuration\n')
    process.exit(1)
  }
})

