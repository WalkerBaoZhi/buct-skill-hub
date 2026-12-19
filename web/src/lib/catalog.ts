import data from '../../.generated/catalog.json';
import config from '../../../release/project.json';
import type { Catalog } from '../../../scripts/build-registry.ts';
import { projectConfig } from '../../../scripts/project.ts';

export const catalog = data as Catalog;
export const project = projectConfig(config);
export const contributorUrl = project.repository && project.contributorRef ? `https://github.com/${project.repository}/tree/${project.contributorRef}/contributor-tools/buct-skill-pr` : null;
export const installCommand = (name?: string) => {
  if (catalog.mode !== 'release' || !project.origin) return undefined;
  return `npx skills@${project.cliVersion} add ${project.origin}${name ? ` --skill ${name}` : ' --list'}`;
};
export const categoryLabels = { research: '学业科研', campus: '校园办事', intro: '入门指南' } as const;
export const categoryIcons = { research: 'document', campus: 'compass', intro: 'spark' } as const;
export type CategoryName = keyof typeof categoryLabels;
export const sitePath = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/u, '')}${path}`;
