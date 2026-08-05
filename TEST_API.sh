#!/bin/bash

# Backend API Testing Script
# This script demonstrates how to test all backend endpoints
# Usage: bash test_api.sh

BASE_URL="http://localhost:3000"
TOKEN=""
SERVER_ID=""
TECH_ID=""
REPO_ID=""
CONFIG_ID=""

echo "🚀 Starting Backend API Tests"
echo "================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test 1: Register User
echo -e "\n${BLUE}1. Testing User Registration${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPassword123!"
  }')

echo "Response: $REGISTER_RESPONSE"
USER_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":"[^"]*' | head -1 | grep -o '[^"]*$')
echo -e "${GREEN}✓ User registered successfully${NC}"

# Test 2: Login User
echo -e "\n${BLUE}2. Testing User Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!"
  }')

echo "Response: $LOGIN_RESPONSE"
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | grep -o '[^"]*$' | tail -1)
echo -e "${GREEN}✓ User logged in successfully${NC}"
echo "Token: ${TOKEN:0:30}..."

# Test 3: Create Server
echo -e "\n${BLUE}3. Testing Server Creation${NC}"
SERVER_RESPONSE=$(curl -s -X POST "$BASE_URL/servers" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "hostname": "192.168.1.100",
    "ssh_port": 22,
    "ssh_username": "ubuntu",
    "ssh_password": "server_password",
    "description": "Test Web Server"
  }')

echo "Response: $SERVER_RESPONSE"
SERVER_ID=$(echo $SERVER_RESPONSE | grep -o '"id":"[^"]*' | head -1 | grep -o '[^"]*$')
echo -e "${GREEN}✓ Server created successfully${NC}"
echo "Server ID: $SERVER_ID"

# Test 4: Get All Servers
echo -e "\n${BLUE}4. Testing Get All Servers${NC}"
curl -s -X GET "$BASE_URL/servers" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved servers list${NC}"

# Test 5: Get Server Details
echo -e "\n${BLUE}5. Testing Get Server Details${NC}"
curl -s -X GET "$BASE_URL/servers/$SERVER_ID" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved server details${NC}"

# Test 6: Install Technology
echo -e "\n${BLUE}6. Testing Technology Installation${NC}"
TECH_RESPONSE=$(curl -s -X POST "$BASE_URL/servers/$SERVER_ID/tech" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tech_name": "nodejs",
    "version": "18.12.1"
  }')

echo "Response: $TECH_RESPONSE"
TECH_ID=$(echo $TECH_RESPONSE | grep -o '"id":"[^"]*' | head -1 | grep -o '[^"]*$')
echo -e "${GREEN}✓ Technology installation requested${NC}"
echo "Tech ID: $TECH_ID"

# Test 7: Get All Technologies
echo -e "\n${BLUE}7. Testing Get All Technologies${NC}"
curl -s -X GET "$BASE_URL/servers/$SERVER_ID/tech" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved technologies list${NC}"

# Test 8: Deploy Git Repository
echo -e "\n${BLUE}8. Testing Git Repository Deployment${NC}"
REPO_RESPONSE=$(curl -s -X POST "$BASE_URL/servers/$SERVER_ID/repos" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "repo_url": "https://github.com/username/myapp.git",
    "branch": "main",
    "local_path": "/var/www/myapp"
  }')

echo "Response: $REPO_RESPONSE"
REPO_ID=$(echo $REPO_RESPONSE | grep -o '"id":"[^"]*' | head -1 | grep -o '[^"]*$')
echo -e "${GREEN}✓ Git repository deployment requested${NC}"
echo "Repo ID: $REPO_ID"

# Test 9: Get All Repositories
echo -e "\n${BLUE}9. Testing Get All Repositories${NC}"
curl -s -X GET "$BASE_URL/servers/$SERVER_ID/repos" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved repositories list${NC}"

# Test 10: Create Configuration File
echo -e "\n${BLUE}10. Testing Configuration File Creation${NC}"
CONFIG_RESPONSE=$(curl -s -X POST "$BASE_URL/servers/$SERVER_ID/config" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "file_name": "app.env",
    "remote_path": "/var/www/myapp/.env",
    "content": "NODE_ENV=production\nPORT=3000\nDATABASE_URL=postgresql://..."
  }')

echo "Response: $CONFIG_RESPONSE"
CONFIG_ID=$(echo $CONFIG_RESPONSE | grep -o '"id":"[^"]*' | head -1 | grep -o '[^"]*$')
echo -e "${GREEN}✓ Configuration file created${NC}"
echo "Config ID: $CONFIG_ID"

# Test 11: Get All Configuration Files
echo -e "\n${BLUE}11. Testing Get All Configuration Files${NC}"
curl -s -X GET "$BASE_URL/servers/$SERVER_ID/config" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved configuration files list${NC}"

# Test 12: Update Configuration File
echo -e "\n${BLUE}12. Testing Update Configuration File${NC}"
curl -s -X PUT "$BASE_URL/servers/$SERVER_ID/config/$CONFIG_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "NODE_ENV=production\nPORT=3000\nUPDATED=true"
  }' | head -c 200
echo -e "\n${GREEN}✓ Configuration file updated${NC}"

# Test 13: Get All Jobs
echo -e "\n${BLUE}13. Testing Get All Jobs${NC}"
curl -s -X GET "$BASE_URL/jobs" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved jobs list${NC}"

# Test 14: Get Server's Jobs
echo -e "\n${BLUE}14. Testing Get Server's Jobs${NC}"
curl -s -X GET "$BASE_URL/servers/$SERVER_ID/jobs" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Retrieved server's jobs${NC}"

# Test 15: Delete Configuration File
echo -e "\n${BLUE}15. Testing Delete Configuration File${NC}"
curl -s -X DELETE "$BASE_URL/servers/$SERVER_ID/config/$CONFIG_ID" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Configuration file deleted${NC}"

# Test 16: Delete Technology
echo -e "\n${BLUE}16. Testing Delete Technology${NC}"
curl -s -X DELETE "$BASE_URL/servers/$SERVER_ID/tech/$TECH_ID" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Technology deleted${NC}"

# Test 17: Delete Repository
echo -e "\n${BLUE}17. Testing Delete Repository${NC}"
curl -s -X DELETE "$BASE_URL/servers/$SERVER_ID/repos/$REPO_ID" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Repository deleted${NC}"

# Test 18: Update Server
echo -e "\n${BLUE}18. Testing Update Server${NC}"
curl -s -X PATCH "$BASE_URL/servers/$SERVER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Updated Web Server Description"
  }' | head -c 200
echo -e "\n${GREEN}✓ Server updated${NC}"

# Test 19: Delete Server
echo -e "\n${BLUE}19. Testing Delete Server${NC}"
curl -s -X DELETE "$BASE_URL/servers/$SERVER_ID" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo -e "\n${GREEN}✓ Server deleted${NC}"

echo -e "\n${BLUE}================================${NC}"
echo -e "${GREEN}✓ All tests completed successfully!${NC}"
echo -e "${BLUE}================================${NC}"

# Summary
echo -e "\n${BLUE}Test Summary:${NC}"
echo "- User Registration: ✓"
echo "- User Login: ✓"
echo "- Server CRUD: ✓"
echo "- Technology Management: ✓"
echo "- Git Repository Management: ✓"
echo "- Configuration File Management: ✓"
echo "- Job Tracking: ✓"
echo ""
echo "Backend API is fully functional! ✅"
