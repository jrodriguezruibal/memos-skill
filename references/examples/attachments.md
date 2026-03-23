# Attachments Examples

Examples for working with file attachments.

## Creating Attachments

### Upload from Base64

```bash
# First, encode file as base64
FILE_CONTENT=$(base64 -w 0 image.png)

curl -X POST "${MEMOS_URL}/api/v1/attachments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "image.png",
    "type": "image/png",
    "content": "'${FILE_CONTENT}'"
  }'
```

### Upload with External Link

```bash
curl -X POST "${MEMOS_URL}/api/v1/attachments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "document.pdf",
    "type": "application/pdf",
    "externalLink": "https://example.com/document.pdf"
  }'
```

### Attach to a Memo

```bash
curl -X POST "${MEMOS_URL}/api/v1/attachments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "screenshot.png",
    "type": "image/png",
    "content": "'${FILE_CONTENT}'",
    "memo": "memos/abc123"
  }'
```

## Getting Attachments

```bash
curl -X GET "${MEMOS_URL}/api/v1/attachments/att123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Listing Attachments

```bash
curl -X GET "${MEMOS_URL}/api/v1/attachments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Attachments for a Memo

```bash
curl -X GET "${MEMOS_URL}/api/v1/memos/abc123/attachments" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## Deleting Attachments

```bash
curl -X DELETE "${MEMOS_URL}/api/v1/attachments/att123" \
  -H "Authorization: Bearer ${MEMOS_TOKEN}"
```

## JavaScript Examples

### Upload File

```javascript
async function uploadFile(file, memoId = null) {
  const content = await fileToBase64(file);
  
  const response = await fetch(`${process.env.MEMOS_URL}/api/v1/attachments`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.MEMOS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      filename: file.name,
      type: file.type,
      content: content,
      ...(memoId && { memo: `memos/${memoId}` })
    })
  });
  
  return response.json();
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
  });
}

// Usage
const fileInput = document.querySelector('input[type="file"]');
const attachment = await uploadFile(fileInput.files[0], 'abc123');
```

### Download Attachment

```javascript
async function downloadAttachment(attachmentId) {
  const response = await fetch(
    `${process.env.MEMOS_URL}/api/v1/attachments/${attachmentId}`,
    {
      headers: { 'Authorization': `Bearer ${process.env.MEMOS_TOKEN}` }
    }
  );
  
  const data = await response.json();
  
  // Decode base64 content
  const binary = atob(data.content);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  
  return new Blob([bytes], { type: data.type });
}

// Usage
const blob = await downloadAttachment('att123');
const url = URL.createObjectURL(blob);
// Use url in <a href="..."> or <img src="...">
```

## Supported File Types

Memos supports most common file types:

| Category | Types |
|----------|-------|
| Images | `image/png`, `image/jpeg`, `image/gif`, `image/webp` |
| Documents | `application/pdf`, `application/msword` |
| Text | `text/plain`, `text/markdown`, `text/csv` |
| Archives | `application/zip`, `application/x-tar` |
| Code | `application/json`, `text/javascript`, `text/python` |

## Size Limits

Check your instance configuration for attachment size limits. Default is typically 8MB per file.