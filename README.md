# Memos API Skill

A universal Agent Skill for interacting with [Memos](https://usememos.com) API. Compatible with OpenCode, Claude Code, and any AI agent that supports the [Agent Skills specification](https://agentskills.io/specification).

## What is Memos?

[Memos](https://usememos.com) is an open-source, self-hosted note-taking application with a RESTful API. This skill enables AI agents to:

- Create, read, update, and delete memos
- Manage users and personal access tokens
- Handle file attachments
- Configure shortcuts and instance settings

## Installation

### For OpenCode

1. Clone or copy this skill to your project or global configuration:

```bash
# Project-level (recommended)
mkdir -p .opencode/skills
cp -r memos-skill .opencode/skills/memos

# Global configuration
mkdir -p ~/.config/opencode/skills
cp -r memos-skill ~/.config/opencode/skills/memos
```

### For Claude Code

```bash
# Project-level
mkdir -p .claude/skills
cp -r memos-skill .claude/skills/memos

# Global configuration
mkdir -p ~/.claude/skills
cp -r memos-skill ~/.claude/skills/memos
```

### For Other Agents

Copy the `memos-skill` directory to your agent's skills directory. Most agents support:

- `.agents/skills/memos/` (project-level)
- `~/.agents/skills/memos/` (global)

## Configuration

### Environment Variables

Set the following environment variables before using the skill:

```bash
export MEMOS_URL="http://localhost:5230"  # Your Memos instance URL
export MEMOS_TOKEN="your-access-token"    # Personal Access Token
```

### Obtaining an Access Token

1. Log in to your Memos instance
2. Navigate to **Settings** → **My Account** → **Access Tokens**
3. Click **Create Access Token**
4. Copy the generated token

## Usage

Once installed, ask your AI agent to interact with your Memos instance:

```
Create a new memo with the title "Meeting Notes" and content "Discussed Q4 planning"
```

```
List all my public memos
```

```
Find memos tagged with "important" and update them to be pinned
```

## API Coverage

| Service | Endpoints | Coverage |
|---------|----------|----------|
| Memo Service | 17 endpoints | ✅ Full |
| User Service | 16 endpoints | ✅ Full |
| Auth Service | 4 endpoints | ✅ Full |
| Attachment Service | 5 endpoints | ✅ Full |
| Shortcut Service | 5 endpoints | ✅ Full |
| Instance Service | 3 endpoints | ✅ Full |

## Project Structure

```
memos-skill/
├── SKILL.md                    # Main skill definition
├── LICENSE                     # MIT License
├── README.md                   # This file
├── references/
│   ├── REFERENCE.md            # Complete API reference
│   └── examples/               # Detailed examples
│       ├── memo-operations.md
│       ├── user-management.md
│       ├── authentication.md
│       ├── attachments.md
│       └── advanced-features.md
├── scripts/
│   ├── memos-api.sh            # Bash helper script
│   └── memos-client.js         # JavaScript client
└── assets/
    └── error-codes.md          # Error code reference
```

## Validation

Validate this skill using the [skills-ref](https://github.com/agentskills/agentskills/tree/main/skills-ref) tool:

```bash
skills-ref validate ./memos-skill
```

## Contributing

1. Fork this repository
2. Create a feature branch
3. Make your changes
4. Run `skills-ref validate`
5. Submit a pull request

## Resources

- [Memos Documentation](https://usememos.com/docs)
- [Memos API Reference](https://usememos.com/docs/api)
- [Agent Skills Specification](https://agentskills.io/specification)
- [Memos GitHub](https://github.com/usememos/memos)

## License

MIT License - see [LICENSE](LICENSE) for details.