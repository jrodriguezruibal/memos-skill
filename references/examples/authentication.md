# Authentication Examples

Examples for authenticating with the Memos API.

## Authentication Methods

| Method | Use Case | Token Lifetime |
|--------|----------|----------------|
| Username/Password | Initial login | Short-lived access token |
| Personal Access Token | API access, automation | Configurable or never expires |
| SSO | Enterprise login | Depends on provider |

## Sign In with Username/Password

```bash
curl -X POST "${MEMOS_URL}/api/v1/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{
    "passwordCredentials": {
      "username": "myuser",
      "password": "mypassword"
    }
  }'
```

**Response:**
```json
{
  "user": {
    "name": "users/1",
    "username": "myuser",
    "email": "myuser@example.com",
    "displayName": "My User"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "accessTokenExpiresAt": "2024-01-15T12:00:00Z"
}
```

## Sign Out

```bash
curl -X POST "${MEMOS_URL}/api/v1/auth/signout" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Refresh Token

Refresh tokens are handled automatically via HTTP-only cookies. To refresh:

```bash
curl -X POST "${MEMOS_URL}/api/v1/auth/refresh" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Get Current User

```bash
curl -X GET "${MEMOS_URL}/api/v1/auth/user" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Using Personal Access Tokens

Personal Access Tokens are the recommended method for API access:

```bash
# Create a token (from settings UI or API)
# Then use it in all requests

export MEMOS_URL="http://localhost:5230"
export MEMOS_TOKEN="your-personal-access-token"

curl -X GET "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## JavaScript Authentication Helper

```javascript
class MemosAuth {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.accessToken = null;
  }

  async signIn(username, password) {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        passwordCredentials: { username, password }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const data = await response.json();
    this.accessToken = data.accessToken;
    return data;
  }

  async signOut() {
    await fetch(`${this.baseUrl}/api/v1/auth/signout`, {
      method: 'POST',
      headers: this.headers()
    });
    this.accessToken = null;
  }

  async getCurrentUser() {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/user`, {
      headers: this.headers()
    });
    return response.json();
  }

  headers() {
    return {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    };
  }
}

// Usage
const auth = new MemosAuth('http://localhost:5230');

// Sign in
const session = await auth.signIn('username', 'password');
console.log(`Logged in as ${session.user.displayName}`);

// Get current user
const user = await auth.getCurrentUser();

// Sign out
await auth.signOut();
```

## Token Best Practices

1. **Use Personal Access Tokens for automation** - They don't expire (or have long expiration)
2. **Store tokens securely** - Use environment variables, not code
3. **Use minimal permissions** - Create tokens with limited scope when possible
4. **Rotate tokens regularly** - Delete old tokens and create new ones
5. **Never commit tokens** - Add `.env` to `.gitignore`

## Environment Variable Setup

### Bash (.bashrc or .zshrc)

```bash
export MEMOS_URL="http://localhost:5230"
export MEMOS_TOKEN="your-token-here"
```

### JavaScript (.env)

```
MEMOS_URL=http://localhost:5230
MEMOS_TOKEN=your-token-here
```

### Docker Compose

```yaml
services:
  app:
    environment:
      - MEMOS_URL=http://memos:5230
      - MEMOS_TOKEN=${MEMOS_TOKEN}
```

### Kubernetes Secret

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: memos-credentials
stringData:
  url: http://memos:5230
  token: your-token-here
```