#!/usr/bin/env node
/**
 * Integration tests for Jenky platform
 * Tests real image and video generation
 */

const http = require('http');

const API_BASE = 'http://localhost:8000';
let testsPassed = 0;
let testsFailed = 0;

// Helper to make HTTP requests
function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

// Test functions
async function testHealthEndpoint() {
  console.log('\n[TEST] Health endpoint...');
  try {
    const res = await makeRequest('GET', '/health');
    if (res.status === 200 && res.data.status === 'healthy') {
      console.log('✓ Health endpoint OK');
      testsPassed++;
      return true;
    } else {
      console.log('✗ Health endpoint failed:', res.status);
      testsFailed++;
      return false;
    }
  } catch (err) {
    console.log('✗ Health endpoint error:', err.message);
    testsFailed++;
    return false;
  }
}

async function testImageGeneration() {
  console.log('\n[TEST] Image generation...');
  try {
    const request = {
      prompt: 'a simple test image',
      steps: 10,
      width: 256,
      height: 256,
      model: 'sd15',
      seed: 42
    };

    console.log('  Generating image (this may take 30-60 seconds)...');
    const res = await makeRequest('POST', '/generate/single', request);

    if (res.status === 200 && res.data.success && res.data.filepath) {
      console.log('✓ Image generated successfully');
      console.log('  Filepath:', res.data.filepath);
      console.log('  Seed:', res.data.seed);
      console.log('  Model:', res.data.model);
      testsPassed++;
      return true;
    } else {
      console.log('✗ Image generation failed:', res.status, res.data);
      testsFailed++;
      return false;
    }
  } catch (err) {
    console.log('✗ Image generation error:', err.message);
    testsFailed++;
    return false;
  }
}

async function testVideoGeneration() {
  console.log('\n[TEST] Video generation...');
  try {
    const request = {
      prompt: 'a simple test video',
      num_frames: 8,
      fps: 4,
      num_inference_steps: 10,
      width: 256,
      height: 256,
      model: 'svd',
      seed: 42
    };

    console.log('  Generating video (placeholder)...');
    const res = await makeRequest('POST', '/video/generate/single', request);

    if (res.status === 200 && res.data.success && res.data.filepath) {
      console.log('✓ Video generated successfully');
      console.log('  Filepath:', res.data.filepath);
      console.log('  Frames:', res.data.num_frames);
      console.log('  Duration:', res.data.duration_seconds + 's');
      testsPassed++;
      return true;
    } else {
      console.log('✗ Video generation failed:', res.status, res.data);
      testsFailed++;
      return false;
    }
  } catch (err) {
    console.log('✗ Video generation error:', err.message);
    testsFailed++;
    return false;
  }
}

async function testSocialEndpoints() {
  console.log('\n[TEST] Social media endpoints...');
  try {
    const res = await makeRequest('GET', '/social/connections');
    if (res.status === 200 && res.data.connections) {
      console.log('✓ Social connections endpoint OK');
      console.log('  Platforms:', res.data.connections.length);
      testsPassed++;
      return true;
    } else {
      console.log('✗ Social connections failed:', res.status);
      testsFailed++;
      return false;
    }
  } catch (err) {
    console.log('✗ Social connections error:', err.message);
    testsFailed++;
    return false;
  }
}

// Main test runner
async function runTests() {
  console.log('=================================');
  console.log('Jenky Integration Tests');
  console.log('=================================');
  console.log('API Base:', API_BASE);
  console.log('Time:', new Date().toISOString());

  // Check if backend is running
  console.log('\n[CHECK] Backend availability...');
  try {
    await makeRequest('GET', '/health');
    console.log('✓ Backend is running');
  } catch (err) {
    console.log('✗ Backend is not running!');
    console.log('  Please start backend: cd backend && py -m uvicorn main:app --reload');
    process.exit(1);
  }

  // Run tests
  await testHealthEndpoint();
  await testImageGeneration();
  await testVideoGeneration();
  await testSocialEndpoints();

  // Summary
  console.log('\n=================================');
  console.log('Test Results');
  console.log('=================================');
  console.log('Passed:', testsPassed);
  console.log('Failed:', testsFailed);
  console.log('Total:', testsPassed + testsFailed);

  if (testsFailed === 0) {
    console.log('\n✓ All tests passed!');
    process.exit(0);
  } else {
    console.log('\n✗ Some tests failed');
    process.exit(1);
  }
}

// Run tests
runTests().catch(err => {
  console.error('Test runner error:', err);
  process.exit(1);
});
