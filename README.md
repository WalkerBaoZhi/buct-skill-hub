# BUCT Skill Hub

[![skills.sh](https://skills.sh/b/buct-commons/buct-skill-hub)](https://skills.sh/b/buct-commons/buct-skill-hub)

北化学生自发维护的非官方社区项目，不代表北京化工大学。不接入校内账号、系统或数据。

这是可离线构建的 Astro 静态 Skill 广场，站点地址为 `https://skill.buct.dev`。目前提供两个正式 Skill：`find-buct-skill` 用于在目录中发现、下载和使用 Skill，`buct-skill-pr` 用于把你自己的 Skill 整理、预检并提交 PR 分享到目录。页面使用 Liquid Glass UI 的真实 React 组件及 WebGL 渲染；没有 WebGL 时组件自己回退。主题取北化公开首页的蓝紫、暖金作为灵感，**不是官方视觉规范**，不使用校徽或官网标识。

## 开发与测试

在仓库目录使用 `.nvmrc` 中的 Node 版本：

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run validate
npm test
npm run build
node scripts/check-dist.ts
npm run preview -- --host 127.0.0.1
```

远程工作机的项目专用 Node 可用 `export PATH="$PWD/.tooling/node-v24.24.0-linux-x64/bin:$PATH"` 启用。无需修改系统 Node。预览资产未经过正式审核，不可上传到生产托管。

- [SPEC.md](SPEC.md)：输入、文件结构、主题与发布契约。
- [Skill README 规范](docs/skill-readme-standard.md)：README 用于人类介绍和目录搜索，不进入安装包。
- [Agent 兼容性](docs/agent-compatibility.md)：通用 `.agents/skills/` 目录与常用 Agent 的专用目录。
- [投稿 Skill](skills/buct-skill-pr/README.md)：预检、预览与一次用户确认；确认后向 GitHub 提 PR。
- [docs/runbook.md](docs/runbook.md)：验证、上线门槛、备份和撤销。
- [docs/security.md](docs/security.md)：风险边界与报告流程。

仓库级许可和维护者待确认；Skill 资产各自声明许可。第三方 Liquid Glass UI MIT 许可证见 `web/src/vendor/liquid-glass/LICENSE`。
