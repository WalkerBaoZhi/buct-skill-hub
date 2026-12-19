# Agent 兼容性

站点的安装面板默认选择 **通用 Agent**，对应 `skills@1.11.0` 的 `--agent universal`，写入项目级目录：

```text
.agents/skills/<name>/
```

## 读取通用目录的常用 Agent

以下 Agent 使用 `.agents/skills/`，可直接使用默认命令：

- Codex
- Cursor
- GitHub Copilot
- Gemini CLI
- Cline
- OpenCode
- Kimi Code CLI
- Antigravity

完整支持列表以 `skills` CLI 的 [Supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) 为准。

## 需要专用目录的常用 Agent

以下 Agent 不读取 `.agents/skills/`，需要在安装面板中选择对应目标，或把 `--agent` 替换为下表的值：

| Agent | `--agent` | 项目级目录 |
| --- | --- | --- |
| Claude Code | `claude-code` | `.claude/skills/` |
| Trae / Trae CN | `trae-cn` | `.trae/skills/` |
| Qwen Code | `qwen-code` | `.qwen/skills/` |
| 通义灵码 Lingma | `lingma` | `.lingma/skills/` |
| CodeBuddy | `codebuddy` | `.codebuddy/skills/` |
| iFlow CLI | `iflow-cli` | `.iflow/skills/` |
| Qoder / Qoder CN | `qoder-cn` | `.qoder/skills/` |

## 安装命令

通用 Agent：

```bash
npx skills@1.11.0 add 'https://skill.buct.dev' --skill <name> --agent universal --project --no-telemetry
```

专用 Agent：把 `--agent universal` 替换为表中的值，例如 Claude Code：

```bash
npx skills@1.11.0 add 'https://skill.buct.dev' --skill <name> --agent claude-code --project --no-telemetry
```

如手动下载 ZIP，请把 `SKILL.md` 和引用文件放到对应 Agent 的**项目级目录**下；不要把 README.md 一起安装。`skills` CLI 支持更多 Agent，若使用未列出的常见 Agent，请先查其官方文档确认目录，再决定是否用 `--agent <id>`。
