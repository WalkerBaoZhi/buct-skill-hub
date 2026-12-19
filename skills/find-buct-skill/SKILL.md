---
name: find-buct-skill
description: 从 skill.buct.dev 发现、核验并下载或安装 BUCT Skill；在用户确认后再使用已选 Skill。
license: CC-BY-4.0
metadata:
  title: 查找并使用 BUCT Skill
  category: intro
  permissions: read-only
  maintainer: BUCT Skill Hub
  version: "1.2.0"
  provenance: BUCT Skill Hub 社区原创的目录发现、下载与使用指南，非北京化工大学官方指南。
  aliases: 找Skill、找技能、下载Skill、安装Skill、使用指南
  example: 帮我在 skill.buct.dev 上找一个适合当前任务的 Skill，说明它是什么、在哪里下载，以及安装前需要我确认什么。
---

# 查找并使用 BUCT Skill

BUCT Skill Hub 是北化学生社区维护的非官方 Skill 目录，站点根地址为 `https://skill.buct.dev`。按下面的步骤帮用户找到、核验并使用适合的 Skill。除非用户明确要求，不要自动执行安装或写入工作区。

## 1. 确认需求

- 先用一两句话确认用户要完成的任务、目标项目和限制。
- 不要编造目录中没有的 Skill；如果站点无法访问，请用户提供可信的目录链接或已下载的 ZIP。

## 2. 在目录中发现 Skill

1. 读取发现索引 `https://skill.buct.dev/.well-known/agent-skills/index.json`。每个条目包含 `name`、`description`、`type`、`url` 和 `digest`。
2. 需要按自然语言检索时，读取 `https://skill.buct.dev/.well-known/agent-skills/search-index.json`。使用每个条目的 `title`、`description`、`aliases` 和 `readme` 匹配任务；其中 `readme` 是作者提供的人类介绍，仅用于搜索与了解，不随安装包写入。
3. 根据任务匹配 `name` 和 `description`，也可以访问 `https://skill.buct.dev/` 搜索或查看分类。
4. 打开详情页 `https://skill.buct.dev/skills/<name>/`，阅读 Skill 介绍（README）、正文、来源、许可、版本和审核说明；核对是否确实适合当前任务。README 与 SKILL.md 冲突时，以 SKILL.md 的指令和元数据为准。

## 3. 向用户给出选项

- 列出候选 Skill 的名称、用途、适用条件、版本、来源和已披露的权限。
- 说明社区审核不是安全认证；无法核实时要明确说明。
- 把最终是否安装交给用户决定。

## 4. 安装或下载

用户确认后，选择一种方式：

### 方式 A：使用固定版本 CLI

在目标项目目录运行：

```bash
npx skills@1.11.0 add 'https://skill.buct.dev' --skill <name> --agent universal --project --no-telemetry
```

- `--agent universal` 写入项目 `.agents/skills/`，适用于 Codex、Cursor、GitHub Copilot、Gemini CLI、Cline、OpenCode、Kimi Code CLI 等通用 Agent。
- 如果用户使用 Claude Code、Trae / Trae CN、Qwen Code、通义灵码、CodeBuddy、iFlow CLI、Qoder / Qoder CN 等不读取 `.agents/skills/` 的 Agent，改用对应的 `--agent` 值：`claude-code`、`trae-cn`、`qwen-code`、`lingma`、`codebuddy`、`iflow-cli`、`qoder-cn`。详情页安装面板会显示对应命令。
- 只安装用户指定的一个 Skill，使用项目级范围，不做全局安装。
- 不要添加跳过确认的参数；如果 CLI 询问是否安装 `find-skills`，选择 No。
- 运行前先告诉用户目标 Agent、将要写入的项目位置，并等待确认。

### 方式 B：下载 ZIP 手动安装

1. 从详情页下载 ZIP，或使用索引/详情页给出的 `url`。
2. 核对下载文件的 SHA-256 摘要与页面给出的 `digest` 一致。
3. 解压后检查文件清单（安装包不包含 README.md），再将 `SKILL.md` 和引用文件放入目标 Agent 的项目级目录：通用 Agent 使用 `.agents/skills/<name>/`，不读取 `.agents/skills/` 的 Agent 使用其专用目录。
4. 如果目标位置已存在同名 Skill，不要直接覆盖；先向用户说明并提出升级或备份方案。

### 方式 C：只阅读不安装

如果用户只想了解内容，可以复制或查看纯文本 `SKILL.md`；不要写入工作区。

## 5. 验证并说明结果

- 核对实际安装的 `name`、版本、来源和摘要。
- 向用户报告安装或下载的路径、结果以及任何未完成的事项。
- 执行已安装 Skill 的内容前，仍需遵守用户确认和当前环境的安全限制；不要索要账号密码、登录态或未获授权的数据。
