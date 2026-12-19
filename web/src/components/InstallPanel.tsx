import { useState } from 'react';
import { GlassButton } from '../vendor/liquid-glass/glass-button';
import { GlassCard } from '../vendor/liquid-glass/glass-card';
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger } from '../vendor/liquid-glass/glass-dialog';
import { Icon } from './Icon';

export function InstallPanel({ title, markdown, zipUrl, preview, copyText, nativeInstall }: { title: string; markdown: string; zipUrl: string; preview: boolean; copyText: boolean; nativeInstall?: string }) {
  const [copied, setCopied] = useState('');
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied('已复制。');
    } catch {
      setCopied('无法访问剪贴板，请手动选择下方内容复制。');
    }
  };
  return <GlassCard tint={0.93} className="use-panel rounded-[24px]">
    <p className="eyebrow">GET STARTED</p>
    <h2>在 Agent 中使用</h2>
    <p>先核对适用范围与来源，再选择安装方式。</p>
    <GlassDialog onOpenChange={() => setCopied('')}>
      <GlassDialogTrigger material="tinted" size="lg" className="brand-button" icon={<Icon name="arrow" />} iconPosition="end">查看安装方式</GlassDialogTrigger>
      <GlassDialogContent className="install-dialog" tint={0.92}>
        <GlassDialogTitle>选择安装方式</GlassDialogTitle>
        <GlassDialogDescription>{title} · {preview ? '预览资产，未经过正式审核' : '安装由你确认，站点不会替你执行'}</GlassDialogDescription>
        <div className="modal-methods">
          {nativeInstall && <div className="modal-method"><h3>CLI 安装</h3><p>阅读命令后自行运行，不会静默安装。</p><pre>{nativeInstall}</pre><GlassButton size="sm" onClick={() => copy(nativeInstall)}>复制命令</GlassButton></div>}
          {copyText && <div className="modal-method"><h3>复制纯文本</h3><p>先阅读正文，再手动贴入支持文本指令的 Agent。</p><GlassButton size="sm" icon={<Icon name="copy" />} onClick={() => copy(markdown)}>复制 SKILL.md</GlassButton><details><summary>手动查看文本</summary><pre tabIndex={0}>{markdown}</pre></details></div>}
          <div className="modal-method"><h3>下载 ZIP</h3><p>解压检查后，按你的 Agent 指南放入 Skill 目录。</p><a className="quiet-button" href={zipUrl} download><Icon name="download" /> {preview ? '下载预览 ZIP' : '下载 ZIP'}</a></div>
        </div>
        <p className="fine" aria-live="polite">{copied}</p>
        <GlassDialogFooter><GlassDialogClose>关闭</GlassDialogClose></GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
    <a className="quiet-button standalone-download" href={zipUrl} download><Icon name="download" /> {preview ? '预览 ZIP' : '下载 ZIP'}</a>
    <p className="fine">{preview ? '开发预览 · 未发布' : '纯指令 · 安装前请自行确认'}</p>
  </GlassCard>;
}
