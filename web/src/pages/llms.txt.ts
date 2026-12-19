import type { APIRoute } from 'astro';
import { catalog, project, sitePath } from '../lib/catalog';

export const GET: APIRoute = () => {
  const origin = (project.origin ?? 'https://skill.buct.dev').replace(/\/+$/u, '');
  const skills = catalog.skills.map(({ name, title, description }) => `- [${title}](${origin}${sitePath(`/skills/${name}/`)}): ${description}`).join('\n');
  const body = `# BUCT Skill Hub

> 北化学生社区维护的非官方 Agent Skill 目录，不接入校内账号或系统。

## 站点与机器可读入口

- 站点：${origin}${sitePath('/')}
- 发现索引（Discovery v0.2.0）：${origin}/.well-known/agent-skills/index.json
- 搜索索引（含 README 人类介绍）：${origin}/.well-known/agent-skills/search-index.json
- 使用指南：${origin}${sitePath('/guide/')}
- 投稿说明：${origin}${sitePath('/contribute/')}

## 正式 Skill

${skills || '- 暂无'}

## 安装方式

通用 Agent（写入 .agents/skills/）：

\`\`\`bash
npx skills@${project.cliVersion} add '${origin}' --skill <name> --agent universal --project --no-telemetry
\`\`\`

Claude Code、Trae、Qwen Code、通义灵码、CodeBuddy、iFlow CLI、Qoder 等不读取 .agents/skills/ 的 Agent，请改用对应 --agent 值，详见 ${origin}${sitePath('/guide/')}。
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
