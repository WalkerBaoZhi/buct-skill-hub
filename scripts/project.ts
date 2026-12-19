import { check } from './validate.ts';

export type Project = { repository: string | null; contributorRef: string | null; origin: string | null; cliVersion: string };
export function projectConfig(config: Project) {
  check(config.repository === null || typeof config.repository === 'string' && /^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*$/iu.test(config.repository), 'Repository must be an owner/repo pair');
  check(config.contributorRef === null || config.repository && /^[0-9a-f]{40}$/u.test(config.contributorRef), 'Contributor link needs an immutable commit and repository');
  if (config.origin !== null) {
    const url = new URL(config.origin);
    check(url.protocol === 'https:' && url.origin === config.origin && /^[a-z0-9.-]+$/iu.test(url.hostname) && !url.port, 'Production origin must be an HTTPS host without a path, port or credentials');
  }
  check(typeof config.cliVersion === 'string' && /^\d+\.\d+\.\d+$/u.test(config.cliVersion), 'CLI version must be fixed');
  return config;
}
