# Memos API Error Codes

Common error codes and resolution strategies.

## Error Response Format

All errors follow this format:

```json
{
  "code": 3,
  "message": "Invalid argument",
  "details": []
}
```

## Standard Error Codes

Memos uses standard gRPC error codes:

| Code | Name | Description |
|------|------|-------------|
| 1 | CANCELLED | The operation was cancelled |
| 2 | UNKNOWN | Unknown error |
| 3 | INVALID_ARGUMENT | Client specified an invalid argument |
| 4 | DEADLINE_EXCEEDED | Deadline expired before operation could complete |
| 5 | NOT_FOUND | Requested resource was not found |
| 6 | ALREADY_EXISTS | Resource already exists |
| 7 | PERMISSION_DENIED | Caller does not have permission |
| 8 | RESOURCE_EXHAUSTED | Resource has been exhausted |
| 9 | FAILED_PRECONDITION | Operation rejected because system not in required state |
| 10 | ABORTED | Operation aborted |
| 11 | OUT_OF_RANGE | Operation specified invalid range |
| 12 | UNIMPLEMENTED | Operation not implemented or supported |
| 13 | INTERNAL | Internal error |
| 14 | UNAVAILABLE | Service unavailable |
| 15 | DATA_LOSS | Unrecoverable data loss or corruption |
| 16 | UNAUTHENTICATED | Request does not have valid authentication |

## Common Errors and Solutions

### UNAUTHENTICATED (16)

**Message:** "Request does not have valid authentication credentials"

**Causes:**
- Missing or invalid access token
- Expired token
- Malformed Authorization header

**Solutions:**
```bash
# Verify token is set
echo $MEMOS_TOKEN

# Test authentication
curl -X GET "${MEMOS_URL}/api/v1/auth/user" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### PERMISSION_DENIED (7)

**Message:** "Caller does not have permission"

**Causes:**
- User lacks required permissions
- Trying to access another user's resources
- Admin-only operation

**Solutions:**
- Verify user has required role
- Check if operation requires admin privileges
- Ensure correct user context

### NOT_FOUND (5)

**Message:** "Requested resource was not found"

**Causes:**
- Invalid resource ID
- Resource was deleted
- Typo in endpoint URL

**Solutions:**
```bash
# Verify memo exists
curl -X GET "${MEMOS_URL}/api/v1/memos/{memoId}" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"

# List all memos to find correct ID
curl -X GET "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

### INVALID_ARGUMENT (3)

**Message:** "Invalid argument"

**Causes:**
- Missing required field
- Invalid field value
- Malformed JSON body

**Solutions:**
```bash
# Ensure all required fields are present
curl -X POST "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Required field",
    "visibility": "PRIVATE"
  }'

# Check valid values
# visibility: PRIVATE, PROTECTED, PUBLIC
# state: NORMAL, ARCHIVED
```

### ALREADY_EXISTS (6)

**Message:** "Resource already exists"

**Causes:**
- Duplicate username
- Duplicate memo ID
- Unique constraint violation

**Solutions:**
- Use different identifier
- Check if resource exists before creating

### RESOURCE_EXHAUSTED (8)

**Message:** "Resource has been exhausted"

**Causes:**
- Rate limit exceeded
- Storage quota exceeded
- Too many requests

**Solutions:**
```bash
# Wait before retrying
sleep 5

# Implement exponential backoff in code
```

### FAILED_PRECONDITION (9)

**Message:** "Operation was rejected because the system is not in a required state"

**Causes:**
- Operation requires different state
- Dependency not met

**Solutions:**
```bash
# Example: Cannot force delete memo with relations
# First delete relations, then force delete
curl -X DELETE "${MEMOS_URL}/api/v1/memos/{memoId}?force=true"
```

## HTTP Status Codes

The API also returns standard HTTP status codes:

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 400 | Bad Request (INVALID_ARGUMENT) |
| 401 | Unauthorized (UNAUTHENTICATED) |
| 403 | Forbidden (PERMISSION_DENIED) |
| 404 | Not Found |
| 409 | Conflict (ALREADY_EXISTS) |
| 429 | Too Many Requests (RESOURCE_EXHAUSTED) |
| 500 | Internal Server Error (INTERNAL) |
| 503 | Service Unavailable (UNAVAILABLE) |

## Error Handling Best Practices

### JavaScript

```javascript
try {
  const memo = await client.createMemo({ content: 'Test', visibility: 'PRIVATE' });
} catch (error) {
  if (error instanceof MemosError) {
    switch (error.status) {
      case 16: // UNAUTHENTICATED
        console.error('Authentication failed. Check your token.');
        break;
      case 5: // NOT_FOUND
        console.error('Resource not found:', error.message);
        break;
      case 3: // INVALID_ARGUMENT
        console.error('Invalid request:', error.message);
        break;
      default:
        console.error('API error:', error.message);
    }
  } else {
    throw error;
  }
}
```

### Bash

```bash
response=$(curl -s -w "\n%{http_code}" \
  -X POST "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"content": "Test", "visibility": "PRIVATE"}')

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -ge 400 ]; then
  echo "Error: HTTP $http_code"
  echo "$body" | jq '.message'
  exit 1
fi

echo "Success: $body"
```

## Rate Limiting

If you encounter rate limiting (HTTP 429):

1. Implement exponential backoff
2. Reduce request frequency
3. Batch operations when possible
4. Use webhooks for real-time updates instead of polling

## Debugging Tips

1. **Enable verbose output:**
   ```bash
   curl -v -X GET "${MEMOS_URL}/api/v1/memos" \
     -H "Authorization: Bearer ${MEMOS_TOKEN}"
   ```

2. **Check server logs:**
   - Memos logs typically show detailed error information
   - Check instance settings for debug mode

3. **Validate JSON:**
   ```bash
   echo '{"content": "Test"}' | jq .
   ```

4. **Test with minimal request:**
   ```bash
   # Simplest possible memo creation
   curl -X POST "${MEMOS_URL}/api/v1/memos" \
     -H "Authorization: Bearer ${MEMOS_TOKEN}" \
     -H "Content-Type: application/json" \
     -d '{"content": "x", "visibility": "PRIVATE"}'
   ```