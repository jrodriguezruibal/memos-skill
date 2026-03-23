# Memos API Complete Reference

Complete reference for all Memos API v1 endpoints.

## Table of Contents

- [Authentication](#authentication)
- [Base URL](#base-url)
- [Request/Response Format](#requestresponse-format)
- [Memo Service](#memo-service)
- [User Service](#user-service)
- [Auth Service](#auth-service)
- [Attachment Service](#attachment-service)
- [Shortcut Service](#shortcut-service)
- [Instance Service](#instance-service)

---

## Authentication

All API requests require authentication via Bearer token:

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

## Base URL

All endpoints are relative to: `{MEMOS_URL}/api/v1`

Example: `http://localhost:5230/api/v1`

---

## Request/Response Format

All requests and responses use JSON format.

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {token}
```

**Error Response:**
```json
{
  "code": 3,
  "message": "Invalid argument",
  "details": []
}
```

---

## Memo Service

### Create Memo

Create a new memo.

**Endpoint:** `POST /memos`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `content` | string | Yes | Memo content in Markdown format |
| `visibility` | string | Yes | `PRIVATE`, `PROTECTED`, or `PUBLIC` |
| `state` | string | No | `NORMAL` or `ARCHIVED` (default: `NORMAL`) |
| `pinned` | boolean | No | Whether memo is pinned |
| `memoId` | string | No | Custom memo ID (in query params) |

**Example:**
```bash
curl -X POST "${MEMOS_URL}/api/v1/memos" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "My memo content in **Markdown**",
    "visibility": "PRIVATE"
  }'
```

**Response:** `200 OK`
```json
{
  "name": "memos/abc123",
  "state": "NORMAL",
  "creator": "users/1",
  "createTime": "2024-01-15T10:30:00Z",
  "updateTime": "2024-01-15T10:30:00Z",
  "displayTime": "2024-01-15T10:30:00Z",
  "content": "My memo content in **Markdown**",
  "visibility": "PRIVATE",
  "pinned": false,
  "tags": [],
  "snippet": "My memo content in Markdown"
}
```

---

### List Memos

List memos with pagination and filtering.

**Endpoint:** `GET /memos`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `pageSize` | integer | Max items per page (1-1000, default: 50) |
| `pageToken` | string | Token for next page |
| `state` | string | Filter by state: `NORMAL` or `ARCHIVED` |
| `orderBy` | string | Sort order (e.g., `display_time desc`) |
| `filter` | string | CEL filter expression |
| `showDeleted` | boolean | Include deleted memos |

**Example:**
```bash
curl -X GET "${MEMOS_URL}/api/v1/memos?pageSize=10&state=NORMAL" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

**Response:** `200 OK`
```json
{
  "memos": [
    {
      "name": "memos/abc123",
      "state": "NORMAL",
      "creator": "users/1",
      "content": "...",
      "visibility": "PRIVATE"
    }
  ],
  "nextPageToken": "eyJ..."
}
```

---

### Get Memo

Retrieve a specific memo by ID.

**Endpoint:** `GET /memos/{memo}`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `memo` | string | Memo ID (e.g., `abc123` or `memos/abc123`) |

**Example:**
```bash
curl -X GET "${MEMOS_URL}/api/v1/memos/abc123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

---

### Update Memo

Update a memo's content or properties.

**Endpoint:** `PATCH /memos/{memo}`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `updateMask` | string | Comma-separated fields to update |

**Request Body:**
| Field | Type | Description |
|-------|------|-------------|
| `content` | string | Updated content |
| `visibility` | string | `PRIVATE`, `PROTECTED`, or `PUBLIC` |
| `state` | string | `NORMAL` or `ARCHIVED` |
| `pinned` | boolean | Pin status |

**Example:**
```bash
curl -X PATCH "${MEMOS_URL}/api/v1/memos/abc123?updateMask=content,visibility" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Updated content",
    "visibility": "PUBLIC"
  }'
```

---

### Delete Memo

Delete a memo.

**Endpoint:** `DELETE /memos/{memo}`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `force` | boolean | Force delete even with associated data |

**Example:**
```bash
curl -X DELETE "${MEMOS_URL}/api/v1/memos/abc123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

---

### Create Memo Comment

Add a comment to a memo.

**Endpoint:** `POST /memos/{memo}/comments`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `content` | string | Yes | Comment content |

---

### List Memo Comments

List all comments for a memo.

**Endpoint:** `GET /memos/{memo}/comments`

---

### Create Memo Reaction

Add a reaction to a memo.

**Endpoint:** `POST /memos/{memo}/reactions`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `reactionType` | string | Yes | Type of reaction (e.g., `👍`, `❤️`) |

---

### Delete Memo Reaction

Remove a reaction from a memo.

**Endpoint:** `DELETE /memos/{memo}/reactions/{reaction}`

---

### Create Memo Share

Create a share link for a memo.

**Endpoint:** `POST /memos/{memo}/shares`

---

### List Memo Shares

List all share links for a memo.

**Endpoint:** `GET /memos/{memo}/shares`

---

### Delete Memo Share

Revoke a share link.

**Endpoint:** `DELETE /memos/{memo}/shares/{share}`

---

### Get Memo by Share

Get a memo using a share token (no authentication required).

**Endpoint:** `GET /memos:byShare/{shareToken}`

---

### List Memo Relations

Get relations for a memo.

**Endpoint:** `GET /memos/{memo}/relations`

---

### Set Memo Relations

Set relations for a memo.

**Endpoint:** `PATCH /memos/{memo}/relations`

---

### List Memo Attachments

List attachments for a memo.

**Endpoint:** `GET /memos/{memo}/attachments`

---

### Set Memo Attachments

Set attachments for a memo.

**Endpoint:** `PATCH /memos/{memo}/attachments`

---

## User Service

### Create User

Create a new user.

**Endpoint:** `POST /users`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | string | Yes | Unique username |
| `email` | string | No | User email |
| `displayName` | string | No | Display name |
| `password` | string | Yes | User password |

---

### Get User

Get user by ID or username.

**Endpoint:** `GET /users/{user}`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `user` | string | User ID or username (e.g., `1` or `steven`) |

---

### List Users

List all users.

**Endpoint:** `GET /users`

---

### Update User

Update user properties.

**Endpoint:** `PATCH /users/{user}`

---

### Delete User

Delete a user.

**Endpoint:** `DELETE /users/{user}`

---

### Create Personal Access Token

Create a new personal access token for a user.

**Endpoint:** `POST /users/{user}/personalAccessTokens`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `description` | string | No | Token description |
| `expiresInDays` | integer | No | Days until expiration (0 = never) |

**Response:** Returns token value only once upon creation.

---

### List Personal Access Tokens

List all personal access tokens for a user.

**Endpoint:** `GET /users/{user}/personalAccessTokens`

---

### Delete Personal Access Token

Revoke a personal access token.

**Endpoint:** `DELETE /users/{user}/personalAccessTokens/{token}`

---

### Get User Settings

Get user settings.

**Endpoint:** `GET /users/{user}/settings`

---

### Update User Settings

Update user settings.

**Endpoint:** `PATCH /users/{user}/settings`

---

### Get User Stats

Get statistics for a user.

**Endpoint:** `GET /users/{user}/stats`

---

### List All User Stats

Get statistics for all users.

**Endpoint:** `GET /users/-/stats`

---

### List User Webhooks

List webhooks for a user.

**Endpoint:** `GET /users/{user}/webhooks`

---

### Create User Webhook

Create a webhook for a user.

**Endpoint:** `POST /users/{user}/webhooks`

---

### Update User Webhook

Update a webhook.

**Endpoint:** `PATCH /users/{user}/webhooks/{webhook}`

---

### Delete User Webhook

Delete a webhook.

**Endpoint:** `DELETE /users/{user}/webhooks/{webhook}`

---

## Auth Service

### Sign In

Authenticate with username and password.

**Endpoint:** `POST /auth/signin`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `passwordCredentials` | object | Yes* | Username/password auth |
| `ssoCredentials` | object | Yes* | SSO provider auth |

*One of `passwordCredentials` or `ssoCredentials` is required.

**Password Credentials:**
```json
{
  "passwordCredentials": {
    "username": "user",
    "password": "pass"
  }
}
```

**Response:**
```json
{
  "user": { ... },
  "accessToken": "eyJ...",
  "accessTokenExpiresAt": "2024-01-15T12:00:00Z"
}
```

---

### Sign Out

Sign out current user.

**Endpoint:** `POST /auth/signout`

---

### Refresh Token

Refresh access token using refresh token cookie.

**Endpoint:** `POST /auth/refresh`

---

### Get Current User

Get the currently authenticated user.

**Endpoint:** `GET /auth/user`

---

## Attachment Service

### Create Attachment

Upload a file attachment.

**Endpoint:** `POST /attachments`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `filename` | string | Yes | File name |
| `type` | string | Yes | MIME type |
| `content` | string | No | Base64-encoded content |
| `externalLink` | string | No | External URL |
| `memo` | string | No | Related memo ID |

---

### Get Attachment

Retrieve an attachment.

**Endpoint:** `GET /attachments/{attachment}`

---

### List Attachments

List all attachments.

**Endpoint:** `GET /attachments`

---

### Update Attachment

Update attachment properties.

**Endpoint:** `PATCH /attachments/{attachment}`

---

### Delete Attachment

Delete an attachment.

**Endpoint:** `DELETE /attachments/{attachment}`

---

## Shortcut Service

Shortcuts are saved filters for quick memo access.

### Create Shortcut

Create a new shortcut.

**Endpoint:** `POST /users/{user}/shortcuts`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Shortcut title |
| `filter` | string | No | CEL filter expression |

**Example filter:** `visibility == "PUBLIC" && pinned == true`

---

### Get Shortcut

Get a specific shortcut.

**Endpoint:** `GET /users/{user}/shortcuts/{shortcut}`

---

### List Shortcuts

List all shortcuts for a user.

**Endpoint:** `GET /users/{user}/shortcuts`

---

### Update Shortcut

Update shortcut properties.

**Endpoint:** `PATCH /users/{user}/shortcuts/{shortcut}`

---

### Delete Shortcut

Delete a shortcut.

**Endpoint:** `DELETE /users/{user}/shortcuts/{shortcut}`

---

## Instance Service

### Get Instance Profile

Get public instance information.

**Endpoint:** `GET /instance/profile`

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

---

### Get Instance Setting

Get instance setting by key.

**Endpoint:** `GET /instance/settings/{key}`

---

### Update Instance Setting

Update an instance setting.

**Endpoint:** `PATCH /instance/settings/{key}`

---

## Common Filter Expressions

CEL (Common Expression Language) filters for various queries:

| Filter | Description |
|--------|-------------|
| `visibility == "PUBLIC"` | Public memos only |
| `visibility == "PRIVATE"` | Private memos only |
| `pinned == true` | Pinned memos only |
| `state == "ARCHIVED"` | Archived memos |
| `creator == "users/1"` | Memos by specific user |
| `"tag" in tags` | Memos containing tag |
| `has_link == true` | Memos with links |
| `has_code == true` | Memos with code blocks |

Combine with `&&` (and) and `||` (or):
```
visibility == "PUBLIC" && pinned == true
```