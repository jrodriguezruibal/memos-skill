/**
 * Memos API Client
 * A simple JavaScript/Node.js client for the Memos API
 */

class MemosClient {
    /**
     * Create a new Memos client
     * @param {Object} options - Configuration options
     * @param {string} options.baseUrl - Base URL of the Memos instance
     * @param {string} options.token - Personal access token (optional)
     */
    constructor(options = {}) {
        this.baseUrl = options.baseUrl || process.env.MEMOS_URL || 'http://localhost:5230';
        this.token = options.token || process.env.MEMOS_TOKEN;
    }

    /**
     * Make an API request
     * @private
     */
    async request(method, endpoint, data = null) {
        const url = `${this.baseUrl}/api/v1/${endpoint}`;
        const headers = { 'Content-Type': 'application/json' };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const options = { method, headers };
        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        
        if (!response.ok) {
            const error = await response.json();
            throw new MemosError(error.message || 'API request failed', response.status, error);
        }

        // Handle empty responses
        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }

    // =====================
    // Memo Operations
    // =====================

    /**
     * List memos with optional filtering and pagination
     * @param {Object} options - List options
     * @param {number} options.pageSize - Items per page (default: 50, max: 1000)
     * @param {string} options.pageToken - Pagination token
     * @param {string} options.filter - CEL filter expression
     * @param {string} options.state - Filter by state: NORMAL or ARCHIVED
     * @param {string} options.orderBy - Sort order
     */
    async listMemos(options = {}) {
        const params = new URLSearchParams();
        if (options.pageSize) params.set('pageSize', options.pageSize);
        if (options.pageToken) params.set('pageToken', options.pageToken);
        if (options.filter) params.set('filter', options.filter);
        if (options.state) params.set('state', options.state);
        if (options.orderBy) params.set('orderBy', options.orderBy);
        
        return this.request('GET', `memos?${params}`);
    }

    /**
     * Get a single memo
     * @param {string} memoId - Memo ID
     */
    async getMemo(memoId) {
        return this.request('GET', `memos/${memoId}`);
    }

    /**
     * Create a new memo
     * @param {Object} memo - Memo data
     * @param {string} memo.content - Content in Markdown
     * @param {string} memo.visibility - PRIVATE, PROTECTED, or PUBLIC
     * @param {string} [memo.memoId] - Custom memo ID
     */
    async createMemo(memo) {
        return this.request('POST', 'memos', {
            content: memo.content,
            visibility: memo.visibility || 'PRIVATE',
            state: memo.state,
            pinned: memo.pinned,
            memoId: memo.memoId
        });
    }

    /**
     * Update a memo
     * @param {string} memoId - Memo ID
     * @param {Object} updates - Fields to update
     * @param {string[]} updateMask - Fields to include in update
     */
    async updateMemo(memoId, updates, updateMask = null) {
        const mask = updateMask || Object.keys(updates);
        return this.request('PATCH', `memos/${memoId}?updateMask=${mask.join(',')}`, updates);
    }

    /**
     * Delete a memo
     * @param {string} memoId - Memo ID
     * @param {boolean} force - Force delete with associated data
     */
    async deleteMemo(memoId, force = false) {
        return this.request('DELETE', `memos/${memoId}?force=${force}`);
    }

    // =====================
    // Memo Comments
    // =====================

    async listComments(memoId) {
        return this.request('GET', `memos/${memoId}/comments`);
    }

    async createComment(memoId, content) {
        return this.request('POST', `memos/${memoId}/comments`, { content });
    }

    // =====================
    // Memo Reactions
    // =====================

    async listReactions(memoId) {
        return this.request('GET', `memos/${memoId}/reactions`);
    }

    async createReaction(memoId, reactionType) {
        return this.request('POST', `memos/${memoId}/reactions`, { reactionType });
    }

    async deleteReaction(memoId, reactionId) {
        return this.request('DELETE', `memos/${memoId}/reactions/${reactionId}`);
    }

    // =====================
    // Memo Shares
    // =====================

    async listShares(memoId) {
        return this.request('GET', `memos/${memoId}/shares`);
    }

    async createShare(memoId) {
        return this.request('POST', `memos/${memoId}/shares`);
    }

    async deleteShare(memoId, shareId) {
        return this.request('DELETE', `memos/${memoId}/shares/${shareId}`);
    }

    async getMemoByShare(shareToken) {
        return this.request('GET', `memos:byShare/${shareToken}`);
    }

    // =====================
    // User Operations
    // =====================

    async listUsers() {
        return this.request('GET', 'users');
    }

    async getUser(userId) {
        return this.request('GET', `users/${userId}`);
    }

    async createUser(user) {
        return this.request('POST', 'users', user);
    }

    async updateUser(userId, updates, updateMask = null) {
        const mask = updateMask || Object.keys(updates);
        return this.request('PATCH', `users/${userId}?updateMask=${mask.join(',')}`, updates);
    }

    async deleteUser(userId) {
        return this.request('DELETE', `users/${userId}`);
    }

    // =====================
    // Personal Access Tokens
    // =====================

    async listTokens(userId) {
        return this.request('GET', `users/${userId}/personalAccessTokens`);
    }

    async createToken(userId, description, expiresInDays = 0) {
        return this.request('POST', `users/${userId}/personalAccessTokens`, {
            description,
            expiresInDays
        });
    }

    async deleteToken(userId, tokenId) {
        return this.request('DELETE', `users/${userId}/personalAccessTokens/${tokenId}`);
    }

    // =====================
    // Authentication
    // =====================

    async signIn(username, password) {
        return this.request('POST', 'auth/signin', {
            passwordCredentials: { username, password }
        });
    }

    async signOut() {
        return this.request('POST', 'auth/signout');
    }

    async refreshToken() {
        return this.request('POST', 'auth/refresh');
    }

    async getCurrentUser() {
        return this.request('GET', 'auth/user');
    }

    // =====================
    // Attachments
    // =====================

    async listAttachments() {
        return this.request('GET', 'attachments');
    }

    async getAttachment(attachmentId) {
        return this.request('GET', `attachments/${attachmentId}`);
    }

    async createAttachment(attachment) {
        return this.request('POST', 'attachments', attachment);
    }

    async deleteAttachment(attachmentId) {
        return this.request('DELETE', `attachments/${attachmentId}`);
    }

    // =====================
    // Shortcuts
    // =====================

    async listShortcuts(userId) {
        return this.request('GET', `users/${userId}/shortcuts`);
    }

    async createShortcut(userId, shortcut) {
        return this.request('POST', `users/${userId}/shortcuts`, shortcut);
    }

    async deleteShortcut(userId, shortcutId) {
        return this.request('DELETE', `users/${userId}/shortcuts/${shortcutId}`);
    }

    // =====================
    // Instance
    // =====================

    async getInstanceProfile() {
        return this.request('GET', 'instance/profile');
    }
}

/**
 * Custom error class for Memos API errors
 */
class MemosError extends Error {
    constructor(message, status, data) {
        super(message);
        this.name = 'MemosError';
        this.status = status;
        this.data = data;
    }
}

// Export for Node.js and browsers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MemosClient, MemosError };
} else if (typeof window !== 'undefined') {
    window.MemosClient = MemosClient;
    window.MemosError = MemosError;
}

// Example usage
/*
// Node.js
const { MemosClient } = require('./memos-client');
const client = new MemosClient();

// Browser
const client = new MemosClient({
    baseUrl: 'https://memos.example.com',
    token: 'your-personal-access-token'
});

// Create a memo
const memo = await client.createMemo({
    content: '# My Note\n\nHello, world!',
    visibility: 'PUBLIC'
});

// List memos
const { memos } = await client.listMemos({ pageSize: 10 });

// Get current user
const user = await client.getCurrentUser();
*/