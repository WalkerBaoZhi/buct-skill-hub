# BUCT Skill Hub v0.1 技术契约

- **应用**：Astro 静态输出；索引与详情是 HTML，`Catalog` 和 `InstallPanel` 两个 React 岛提供搜索和弹窗。真实 Liquid Glass 使用 `GlassInput`、`GlassTabs`、`GlassCard`、`GlassButton`、`GlassDialog`，只由 props 与样式定制。主色 `#242A7E`、点缀 `#D29942`，参考[北化公开官网样式](https://www.buct.edu.cn/_upload/tpl/01/f4/500/template500/css/style.css)；正文实底。此设计不宣称使用了校方标准色，不引用校徽。
- **依赖**：Node `24.24.0`，npm `11.21.3`，以根 `package-lock.json` 为准。Liquid Glass 执行版本、文件及 MIT 许可见 `web/src/vendor/README.md`。站点不从 CDN 取字体、图片或组件脚本。
- **源资产**：每个 `skills/<name>/` 含一份 `SKILL.md` 与可选 `references/` 的 UTF-8 Markdown/文本。2 MiB/128 文件上限。校验器接受受限名称、稳定 SemVer、只读用途披露和字符串元数据。`title`、逗号或顿号分隔的 `aliases`、`example` 只用于展示；不改标准前置字段。原始 HTML 丢弃，渲染用标签白名单；不会自动加载投稿内的远程资源。
- **构建产物**：`scripts/build-registry.ts` 从同一条记录生成 Astro 页面、`.well-known/agent-skills/index.json` 和 `release-manifest.json`。索引使用 Discovery v0.2.0 兼容格式；包按实际字节寻址并用 SHA-256 摘要核对。有引用文件用 ZIP，否则 CLI 可取 `SKILL.md`；所有条目都提供手动 ZIP。ZIP 的顺序、时间和权限固定。`npm run build` 为预览版，含尚未过审的样例并标记 noindex；`npm run build:release` 对未审核内容默认拒绝。
- **投稿与信任**：`buct-skill-pr` 独立放在 `contributor-tools/`，不是公开目录中的 Skill。正式仓库及该工具的固定 SHA 在 `release/project.json` 配置。上游 CI 用 base 的代码，只从 head 读取 Git 对象数据，不执行投稿。CLI 校验和关键词初筛不能证明指令安全。
- **发布**：保护 `main`；审核记录绑定版本、内容树摘要、PR 和 GitHub 审核提交时间。release-candidate 工作流再次核对公开 PR 的实际审核、提交历史和内容，再生成候选；不自动部署。紧急撤销通过 `release/revocations.json`，过滤条目及对应公开包。
- **兼容证据**：`skills@1.11.0` 在回环静态站列出 3 个样例，并交互确认项目级安装了 `buct-find-skills` 和 `buct-thesis-check`。Codex CLI `0.179.0` 的本地 `skills/list` 识别两者，未调用模型。不等同于真实校园网可达或其它 Agent 兼容。
- **浏览器与下架证据**：无 WebGL2 的 Firefox 通过搜索、分类、窄屏、详情和安装弹窗测试；软件 WebGL2 Chromium 确认卡片和弹窗启用真实折射且无页面错误。隔离仓库构建带夹具审核的发布后，撤销最后一个 Skill，验证旧详情、旧 ZIP 均不在新产物内。
- **外部待办**：公开上游与域名、独立审核人、两种校园网络和不同时段的实装、托管与备份机制、安全联系人、正式发布审核。预览样例不代表学校官方制度。
