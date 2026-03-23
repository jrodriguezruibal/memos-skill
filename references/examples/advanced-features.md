# Advanced Features Examples

Examples for shortcuts, shares, webhooks, and instance settings.

## Shortcuts

Shortcuts are saved filter queries for quick access to memos.

### Create Shortcut

```bash
curl -X POST "${MEMOS_URL}/api/v1/users/1/shortcuts" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Important Notes",
    "filter": "pinned == true && visibility == \"PUBLIC\""
  }'
```

### List Shortcuts

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1/shortcuts" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Get Shortcut

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1/shortcuts/shortcut123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Update Shortcut

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/users/1/shortcuts/shortcut123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "filter": "pinned == true"
  }'
```

### Delete Shortcut

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/users/1/shortcuts/shortcut123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Memo Shares

Share links allow public access to specific memos.

### Create Share Link

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos/abc123/shares" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

**Response:**
```json
{
  "name": "memos/abc123/shares/share123",
  "memo": "memos/abc123",
  "token": "share123"
}
```

### Access Shared Memo (No Auth Required)

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos:byShare/share123"
```

### List Share Links

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos/abc123/shares" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Revoke Share Link

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/memos/abc123/shares/share123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Webhooks

### Create Webhook

```bash
curl -X POST "${MEMOS_URL}/api/v1/users/1/webhooks" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/webhook",
    "events": ["memo.created", "memo.updated"]
  }'
```

### List Webhooks

```bash
curl -X GET "${MEMOS_URL}/api/v1/users/1/webhooks" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Delete Webhook

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/users/1/webhooks/webhook123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Instance Settings

### Get Instance Profile

```bash
curl -X GET "${MEMOS_URL}/api/v1/instance/profile"
```

**Response:**
```json
{
  "version": "0.22.0",
  "demo": false,
  "instanceUrl": "https://memos.example.com",
  "admin": {
    "name": "users/1",
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

### Get Instance Setting

```bash
curl -X GET "${MEMOS_URL}/api/v1/instance/settings/general" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Update Instance Setting

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/instance/settings/general" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "My Memos Instance"
  }'
```

## JavaScript Examples

### Share Management

```javascript
class MemosShare {
  constructor(baseUrl, token) {
    this.baseUrl = baseUrl;
    this.token = token;
  }

  headers() {
    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    };
  }

  async createShare(memoId) {
    const response = await fetch(
      `${this.baseUrl}/api/v1/memos/${memoId}/shares`,
      { method: 'POST', headers: this.headers() }
    );
    return response.json();
  }

  async getSharedMemo(shareToken) {
    const response = await fetch(
      `${this.baseUrl}/api/v1/memos:byShare/${shareToken}`
    );
    return response.json();
  }

  async listShares(memoId) {
    const response = await fetch(
      `${this.baseUrl}/api/v1/memos/${memoId}/shares`,
      { headers: this.headers() }
    );
    return response.json();
  }

  async revokeShare(memoId, shareId) {
    await fetch(
      `${this.baseUrl}/api/v1/memos/${memoId}/shares/${shareId}`,
      { method: 'DELETE', headers: this.headers() }
    );
  }
}

// Usage
const share = new MemosShare(process.env.MEMOS_URL, process.env.MEMOS_TOKEN);

// Create share link
const shareLink = await share.createShare('abc123');
console.log(`Share URL: ${process.env.MEMOS_URL}/m/${shareLink.token}`);

// Access shared memo (no auth needed)
const memo = await share.getSharedMemo(shareLink.token);
```

### Shortcut Management

```javascript
async function createShortcut(userId, title, filter) {
  const response = await fetch(
    `${process.env.MEMOS_URL}/api/v1/users/${userId}/shortcuts`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.MEMOS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, filter })
    }
  );
  return response.json();
}

// Create useful shortcuts
await createShortcut(1, 'Public Pinned', 'visibility == "PUBLIC" && pinned == true');
await createShortcut(1, 'Recent Archives', 'state == "ARCHIVED"');
await createShortcut(1, 'With Links', 'has_link == true');
```

## Common Filter Patterns

### By Visibility

```javascript
const filters = {
  private: 'visibility == "PRIVATE"',
  protected: 'visibility == "PROTECTED"',
  public: 'visibility == "PUBLIC"'
};
```

### By Creator

```javascript
const filter = `creator == "users/1"`;
```

### By State

```javascript
const filters = {
  normal: 'state == "NORMAL"',
  archived: 'state == "ARCHIVED"'
};
```

### By Properties

```javascript
const filters = {
  hasLinks: 'has_link == true',
  hasCode: 'has_code == true',
  hasIncompleteTasks: 'has_incomplete_tasks == true',
  isPinned: 'pinned == true'
};
```

### By Tags

```javascript
const filter = '"important" in tags';
```

### Combined Filters

```javascript
// Public memos with code blocks
const filter = 'visibility == "PUBLIC" && has_code == true';

// My pinned private memos
const filter = 'visibility == "PRIVATE" && pinned == true && creator == "users/1"';

// Archived public memos
const filter = 'visibility == "PUBLIC" && state == "ARCHIVED"';
```