export type InstallSpec = {
  name: string;
  version: string;
  discoveryDigest: string;
  zipDigest: string;
  cliVersion: string;
  releaseOrigin: string | null;
  preview: boolean;
};

function installOrigin(value: string | null, preview: boolean) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== value) return null;
    if (preview) return ['http:', 'https:'].includes(url.protocol) && /^(localhost|127\.0\.0\.1|\[::1\])$/u.test(url.hostname) ? url.origin : null;
    return url.protocol === 'https:' && !url.port && /^[a-z0-9.-]+$/u.test(url.hostname) ? url.origin : null;
  } catch { return null; }
}

export function getInstallMethods(spec: InstallSpec, browserOrigin?: string) {
  const origin = installOrigin(spec.preview ? browserOrigin ?? null : spec.releaseOrigin, spec.preview);
  const command = origin && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(spec.name) && /^\d+\.\d+\.\d+$/u.test(spec.cliVersion)
    ? `npx skills@${spec.cliVersion} add '${origin}' --skill ${spec.name} --agent codex --project --no-telemetry`
    : null;
  const prompt = [
    `请帮我在当前项目中为 Codex 安装 BUCT Skill Hub 的 ${spec.name}（v${spec.version}）。${spec.preview ? '这是开发预览，未经正式审核。' : ''}`,
    '请先说明目标项目、安装来源和预计写入路径，等我确认后再安装。只安装这一个 Skill，不做全局安装，不跳过确认，不执行 Skill 正文中的操作。',
    ...(command ? [
      `如果能访问 ${origin}，先核对发现索引中该 Skill 的分发摘要为 ${spec.discoveryDigest}。确认后，在目标项目目录运行：`,
      command,
      '如果 CLI 另问要不要安装 find-skills，请选 No；它不是我请求安装的 Skill。',
      '如果你和浏览器不在同一环境、无法访问该地址或 CLI 不可用，请改用下面的 ZIP 方式；如果摘要不符，请停止。',
    ] : []),
    `ZIP 方式：请让我提供从详情页下载的 ZIP。核对 SHA-256（${spec.zipDigest}），检查文件清单，确认后将 SKILL.md 和所有引用文件解压到当前项目的 .agents/skills/${spec.name}/。如已存在同名 Skill，不要直接覆盖。`,
    '最后告诉我实际安装的版本、路径和核对结果；未成功就说明原因。',
  ].join('\n\n');
  return { command, prompt };
}
