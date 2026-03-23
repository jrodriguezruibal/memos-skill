# Memo Operations Examples

Detailed examples for common memo operations.

## Creating Memos

### Basic Memo

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "A simple note",
    "visibility": "PRIVATE"
  }'
```

### Memo with Custom ID

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos?memoId=my-custom-id" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Memo with custom ID",
    "visibility": "PRIVATE"
  }'
```

### Pinned Public Memo

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "# Important Announcement\n\nThis is pinned to the top.",
    "visibility": "PUBLIC",
    "pinned": true
  }'
```

### Memo with Markdown

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "# Meeting Notes\n\n## Attendees\n- Alice\n- Bob\n\n## Action Items\n- [ ] Review PR\n- [x] Send report\n\n```python\nprint(\"Hello World\")\n```",
    "visibility": "PROTECTED"
  }'
```

## Listing Memos

### Basic List

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Paginated List

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos?pageSize=20" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Filtered List

```bash
# Public memos only
curl -X GET "${MEMOS_URL}/api/v1/memos?filter=visibility%20%3D%3D%20%22PUBLIC%22" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"

# Pinned memos
curl -X GET "${MEMOS_URL}/api/v1/memos?filter=pinned%20%3D%3D%20true" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Sorted List

```bash
# Oldest first
curl -X GET "${MEMOS_URL}/api/v1/memos?orderBy=display_time%20asc" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"

# Pinned first, then by display time
curl -X GET "${MEMOS_URL}/api/v1/memos?orderBy=pinned%20desc%2Cdisplay_time%20desc" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Archived Memos

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos?state=ARCHIVED" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Getting Memos

### By ID

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos/abc123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### By Share Token (No Auth)

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos:byShare/shareToken123"
```

## Updating Memos

### Update Content Only

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/memos/abc123?updateMask=content" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Updated content here"
  }'
```

### Update Multiple Fields

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/memos/abc123?updateMask=content,visibility,pinned" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Updated content",
    "visibility": "PUBLIC",
    "pinned": true
  }'
```

### Archive a Memo

```bash
curl -X PATCH "${MEMOS_URL}/api/v1/memos/abc123?updateMask=state" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "ARCHIVED"
  }'
```

## Deleting Memos

### Soft Delete

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/memos/abc123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### Force Delete

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/memos/abc123?force=true" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Working with Tags

Tags are automatically extracted from memo content using `#tag` syntax.

### Find Memos by Tag

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos?filter=%22important%22%20in%20tags" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Comments

### Add Comment

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos/abc123/comments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Great note!"
  }'
```

### List Comments

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos/abc123/comments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Reactions

### Add Reaction

```bash
curl -X POST "${MEMOS_URL}/api/v1/memos/abc123/reactions" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "reactionType": "👍"
  }'
```

### Delete Reaction

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/memos/abc123/reactions/reaction123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## JavaScript Examples

### Create Memo

```javascript
async function createMemo(content, visibility = 'PRIVATE') {
  const response = await fetch(`${process.env.MEMOS_URL}/api/v1/memos`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.MEMOS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ content, visibility })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message);
  }
  
  return response.json();
}

// Usage
const memo = await createMemo('My note content', 'PUBLIC');
console.log(`Created memo: ${memo.name}`);
```

### List Memos with Pagination

```javascript
async function listAllMemos(filter = '') {
  const memos = [];
  let pageToken = '';
  
  do {
    const params = new URLSearchParams({ pageSize: '100' });
    if (filter) params.set('filter', filter);
    if (pageToken) params.set('pageToken', pageToken);
    
    const response = await fetch(
      `${process.env.MEMOS_URL}/api/v1/memos?${params}`,
      {
        headers: { 'Authorization': `Bearer ${process.env.MEMOS_TOKEN}` }
      }
    );
    
    const data = await response.json();
    memos.push(...data.memos);
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  
  return memos;
}
```

### Update Memo

```javascript
async function updateMemo(memoId, updates) {
  const updateMask = Object.keys(updates).join(',');
  const params = new URLSearchParams({ updateMask });
  
  const response = await fetch(
    `${process.env.MEMOS_URL}/api/v1/memos/${memoId}?${params}`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${process.env.MEMOS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    }
  );
  
  return response.json();
}
```