# User Management Examples

Examples for managing users and personal access tokens.

## Creating Users

### Create New User

```bash
curl -X POST "${MEMOS_URL}/api/v1/users" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "email": "newuser@example.com",
    "displayName": "New User",
    "password": "securepassword123"
  }'
```

### Create User with Role

```bash
curl -X POST "${MEMOS_URL}/api/v1/users" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "displayName": "Administrator",
    "password": "securepassword123",
    "role": "HOST"
  }'
```

## Listing Users

```bash
curl -X GET "${MEMOS_URL}/api/v1/users" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Getting User Information

### By ID

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### By Username

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/john" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Updating Users

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/users/2?updateMask=displayName,email" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "displayName": "John Doe Updated",
    "email": "john.updated@example.com"
  }'
```

## Deleting Users

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/users/2" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Personal Access Tokens

### Create Token

```bash
# Token that never expires
curl -X POST "${MEMOS_URL}/api/v1/users/1/personalAccessTokens" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "CI/CD Token"
  }'

# Token that expires in 30 days
curl -X POST "${MEMOS_URL}/api/v1/users/1/personalAccessTokens" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Temporary Access",
    "expiresInDays": 30
  }'
```

**Response:**
```json
{
  "personalAccessToken": {
    "name": "users/1/personalAccessTokens/abc123",
    "description": "CI/CD Token",
    "createdAt": "2024-01-15T10:30:00Z",
    "expiresAt": null,
    "lastUsedAt": null
  },
  "token": "secret-token-value-shown-only-once"
}
```

### List Tokens

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1/personalAccessTokens" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Revoke Token

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/users/1/personalAccessTokens/abc123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## User Settings

### Get Settings

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1/settings" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Update Settings

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/users/1/settings" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "locale": "es",
    "appearance": "dark"
  }'
```

## User Statistics

### Get Single User Stats

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1/stats" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Get All Users Stats

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/-/stats" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## JavaScript Examples

### Get Current User

```javascript
async function getCurrentUser() {
  const response = await fetch(`${process.env.MEMOS_URL}/api/v1/auth/user`, {
    headers: { 'Authorization': `Bearer ${process.env.MEMOS_TOKEN}` }
  });
  return response.json();
}
```

### Create Personal Access Token

```javascript
async function createAccessToken(userId, description, expiresInDays = 0) {
  const response = await fetch(
    `${process.env.MEMOS_URL}/api/v1/users/${userId}/personalAccessTokens`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.MEMOS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ description, expiresInDays })
    }
  );
  
  const data = await response.json();
  
  // Save the token - it's only shown once!
  console.log('Access Token:', data.token);
  return data;
}
```