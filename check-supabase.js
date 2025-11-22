// Simple Supabase connection checker
// Run with: node check-supabase.js

import { readFileSync } from 'fs'

try {
  const envContent = readFileSync('.env', 'utf-8')
  const lines = envContent.split('\n')
  
  let url = null
  let key = null
  
  lines.forEach(line => {
    if (line.startsWith('VITE_SUPABASE_URL=')) {
      url = line.split('=')[1]?.trim()
    }
    if (line.startsWith('VITE_SUPABASE_ANON_KEY=')) {
      key = line.split('=')[1]?.trim()
    }
  })
  
  console.log('\n📋 Supabase Configuration Check\n')
  console.log('=' .repeat(50))
  
  if (!url || url === 'your_supabase_project_url') {
    console.log('❌ VITE_SUPABASE_URL: Not configured (still has placeholder)')
  } else if (url.startsWith('https://') && url.includes('.supabase.co')) {
    console.log('✅ VITE_SUPABASE_URL: Configured correctly')
    console.log(`   ${url.substring(0, 40)}...`)
  } else {
    console.log('⚠️  VITE_SUPABASE_URL: May be incorrect format')
    console.log(`   ${url.substring(0, 40)}...`)
  }
  
  if (!key || key === 'your_supabase_anon_key') {
    console.log('❌ VITE_SUPABASE_ANON_KEY: Not configured (still has placeholder)')
  } else if (key.length > 50) {
    console.log('✅ VITE_SUPABASE_ANON_KEY: Configured')
    console.log(`   ${key.substring(0, 30)}...`)
  } else {
    console.log('⚠️  VITE_SUPABASE_ANON_KEY: May be incorrect (too short)')
  }
  
  console.log('=' .repeat(50))
  
  if ((!url || url === 'your_supabase_project_url') || (!key || key === 'your_supabase_anon_key')) {
    console.log('\n⚠️  Action Required:')
    console.log('   1. Open your .env file')
    console.log('   2. Replace placeholder values with your actual Supabase credentials')
    console.log('   3. Get credentials from: https://app.supabase.com/project/_/settings/api\n')
    process.exit(1)
  } else {
    console.log('\n✅ Configuration looks good!')
    console.log('   Your app should be able to connect to Supabase.\n')
  }
  
} catch (error) {
  console.error('❌ Error reading .env file:', error.message)
  console.log('\n💡 Make sure .env file exists in the project root\n')
  process.exit(1)
}

