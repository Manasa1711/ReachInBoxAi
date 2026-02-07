const { spawn } = require('child_process');
const axios = require('axios');

async function testSystem() {
  console.log('🚀 Starting ReachInbox Email Scheduler Test...\n');

  // Test 1: Check if backend starts
  console.log('1. Testing backend startup...');
  try {
    const backend = spawn('npm', ['run', 'dev'], { 
      stdio: 'pipe',
      cwd: process.cwd()
    });
    
    // Wait a bit for server to start
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    try {
      const response = await axios.get('http://localhost:3001/health');
      console.log('✅ Backend is running:', response.data);
      backend.kill();
    } catch (error) {
      console.log('❌ Backend health check failed:', error.message);
      backend.kill();
      return;
    }
  } catch (error) {
    console.log('❌ Failed to start backend:', error.message);
    return;
  }

  // Test 2: Check if Docker services are running
  console.log('\n2. Checking Docker services...');
  try {
    const { execSync } = require('child_process');
    const dockerPs = execSync('docker-compose ps', { encoding: 'utf8' });
    console.log('✅ Docker services status:');
    console.log(dockerPs);
  } catch (error) {
    console.log('❌ Docker services check failed:', error.message);
  }

  console.log('\n🎉 Basic system test completed!');
  console.log('\nNext steps:');
  console.log('1. Start Docker: docker-compose up -d');
  console.log('2. Start backend: npm run dev');
  console.log('3. Start worker: npm run worker');
  console.log('4. Start frontend: cd frontend && npm run dev');
  console.log('5. Visit: http://localhost:3000');
}

testSystem().catch(console.error);
