#!/bin/bash

# Memos API Helper Functions
# Source this file or run directly

set -e

# Default values
MEMOS_URL="${MEMOS_URL:-http://localhost:5230}"

# Helper function for API calls
memos_api() {
    local method="$1"
    local endpoint="$2"
    local data="$3"
    
    local args=(-X "${method}" "${MEMOS_URL}/api/v1/${endpoint}")
    
    if [[ -n "${MEMOS_TOKEN}" ]]; then
        args+=(-H "Authorization: Bearer ${MEMOS_TOKEN}")
    fi
    
    if [[ -n "${data}" ]]; then
        args+=(-H "Content-Type: application/json" -d "${data}")
    fi
    
    curl -s "${args[@]}"
}

# Memo operations
memos_list() {
    local page_size="${1:-50}"
    local filter="$2"
    local args="pageSize=${page_size}"
    [[ -n "$filter" ]] && args+="&filter=$(printf '%s' "$filter" | jq -sRr @uri)"
    memos_api GET "memos?${args}"
}

memos_get() {
    local memo_id="$1"
    memos_api GET "memos/${memo_id}"
}

memos_create() {
    local content="$1"
    local visibility="${2:-PRIVATE}"
    local data=$(jq -n --arg c "$content" --arg v "$visibility" '{content: $c, visibility: $v}')
    memos_api POST "memos" "$data"
}

memos_update() {
    local memo_id="$1"
    local content="$2"
    local visibility="$3"
    local update_mask="content"
    [[ -n "$visibility" ]] && update_mask+=",visibility"
    local data=$(jq -n --arg c "$content" --arg v "$visibility" '{content: $c, visibility: $v}')
    memos_api PATCH "memos/${memo_id}?updateMask=${update_mask}" "$data"
}

memos_delete() {
    local memo_id="$1"
    local force="${2:-false}"
    memos_api DELETE "memos/${memo_id}?force=${force}"
}

# User operations
memos_users_list() {
    memos_api GET "users"
}

memos_user_get() {
    local user_id="$1"
    memos_api GET "users/${user_id}"
}

# Instance profile
memos_profile() {
    memos_api GET "instance/profile"
}

# Token operations
memos_tokens_list() {
    local user_id="$1"
    memos_api GET "users/${user_id}/personalAccessTokens"
}

memos_token_create() {
    local user_id="$1"
    local description="$2"
    local expires_in="${3:-0}"
    local data=$(jq -n --arg d "$description" --argjson e "$expires_in" '{description: $d, expiresInDays: $e}')
    memos_api POST "users/${user_id}/personalAccessTokens" "$data"
}

memos_token_delete() {
    local user_id="$1"
    local token_id="$2"
    memos_api DELETE "users/${user_id}/personalAccessTokens/${token_id}"
}

# Authentication
memos_signin() {
    local username="$1"
    local password="$2"
    local data=$(jq -n --arg u "$username" --arg p "$password" \
        '{passwordCredentials: {username: $u, password: $p}}')
    memos_api POST "auth/signin" "$data"
}

memos_signout() {
    memos_api POST "auth/signout"
}

memos_current_user() {
    memos_api GET "auth/user"
}

# Help
memos_help() {
    cat << EOF
Memos API Helper

Usage: source memos-api.sh && memos_<command> [args]

Setup:
    export MEMOS_URL="http://localhost:5230"
    export MEMOS_TOKEN="your-token"

Memo Commands:
    memos_list [page_size] [filter]       List memos
    memos_get <memo_id>                   Get memo
    memos_create <content> [visibility]   Create memo
    memos_update <id> <content> [vis]     Update memo
    memos_delete <memo_id> [force]        Delete memo

User Commands:
    memos_users_list                      List users
    memos_user_get <user_id>              Get user

Auth Commands:
    memos_signin <username> <password>    Sign in
    memos_signout                         Sign out
    memos_current_user                    Get current user

Token Commands:
    memos_tokens_list <user_id>           List tokens
    memos_token_create <user> <desc> [days]  Create token
    memos_token_delete <user> <token>     Delete token

Instance Commands:
    memos_profile                         Get instance profile

Examples:
    memos_create "My first note" PRIVATE
    memos_list 10 'visibility == "PUBLIC"'
    memos_get abc123
    memos_update abc123 "Updated content" PUBLIC
EOF
}

# Run help if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    memos_help
fi