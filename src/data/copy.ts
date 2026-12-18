import release from './release.json';

export const product = {
  name: 'WSLc Desktop',
  version: release.version,
  versionNumber: release.versionNumber,
  installerName: release.installerName,
  license: 'Apache-2.0',
} as const;

export const links = {
  installer: release.installerUrl,
  latest: 'https://github.com/timeroute/wslc-desktop/releases/latest',
  releases: 'https://github.com/timeroute/wslc-desktop/releases',
  repo: 'https://github.com/timeroute/wslc-desktop',
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
  websiteRepo: 'https://github.com/timeroute/wslc-desktop-website',
} as const;

export const meta = {
  title: {
    zh: 'WSLc Desktop，Windows 上的 WSL 容器管理器',
    en: 'WSLc Desktop, WSL container manager for Windows',
  },
  description: {
    zh: 'WSLc Desktop 是 Windows 上的 WSL 容器桌面管理器，用来管理容器、镜像、卷和网络。',
    en: 'WSLc Desktop is a Windows desktop manager for WSL containers, images, volumes, and networks.',
  },
} as const;

export type Localized = {
  zh: string;
  en: string;
};

export const hero = {
  note: {
    zh: '不是 Docker Desktop，也不是发行版管理器。',
    en: 'Not Docker Desktop, not a distro manager.',
  },
  facts: [
    { zh: '需要 WSL 2.9.3+', en: 'Requires WSL 2.9.3+' },
    { zh: '首次启动安装 SDK 3.0.5+', en: 'Installs SDK 3.0.5+ on first launch' },
    { zh: '内存占用约 60 MB', en: 'About 60 MB memory' },
  ],
} as const;

export const nav = [
  { href: '#features', zh: '功能', en: 'Features' },
  { href: '#screenshots', zh: '界面', en: 'Screenshots' },
  { href: '#download', zh: '下载', en: 'Download' },
  { href: 'changelog/', zh: '更新日志', en: 'Changelog' },
] as const;

export const screenshots = [
  {
    light: 'screenshots/main-light.png',
    dark: 'screenshots/main-dark.png',
    width: 1624,
    height: 1081,
    zh: '主界面',
    en: 'Main screen',
    caption: {
      zh: '引擎状态、版本与资源摘要。',
      en: 'Engine status, versions, and resources.',
    },
    alt: {
      zh: 'WSLc Desktop 主界面',
      en: 'WSLc Desktop main screen',
    },
  },
  {
    light: 'screenshots/container-light.png',
    dark: 'screenshots/container-dark.png',
    width: 1624,
    height: 1081,
    zh: '容器界面',
    en: 'Containers',
    caption: {
      zh: '容器列表、交互终端与流式日志。',
      en: 'Container list, interactive shell, and streaming logs.',
    },
    alt: {
      zh: 'WSLc Desktop 容器界面',
      en: 'WSLc Desktop containers screen',
    },
  },
  {
    light: 'screenshots/pull-light.png',
    dark: 'screenshots/pull-dark.png',
    width: 1624,
    height: 1081,
    zh: '镜像界面',
    en: 'Images',
    caption: {
      zh: '拉取镜像。',
      en: 'Pull an image.',
    },
    alt: {
      zh: 'WSLc Desktop 拉取镜像',
      en: 'WSLc Desktop pull image',
    },
  },
] as const;

export const features: {
  zh: string;
  en: string;
  line: Localized;
}[] = [
  {
    zh: '容器',
    en: 'Containers',
    line: {
      zh: '按镜像创建；行内交互终端（Shell）与 logs --follow 流式日志。',
      en: 'Create from images; per-row interactive Shell and streaming logs --follow.',
    },
  },
  {
    zh: '网络',
    en: 'Networks',
    line: { zh: '会话网络、静态 IP、别名与 capabilities。', en: 'Session networks, static IPs, aliases, and capabilities.' },
  },
  {
    zh: '镜像',
    en: 'Images',
    line: { zh: '拉取、删除。', en: 'Pull and delete.' },
  },
  {
    zh: '卷',
    en: 'Volumes',
    line: { zh: '创建、删除。', en: 'Create and delete.' },
  },
  {
    zh: '总览',
    en: 'Overview',
    line: { zh: '版本、资源、语言与跟随系统主题。', en: 'Versions, resources, language, and system theme.' },
  },
  {
    zh: '设置',
    en: 'Settings',
    line: {
      zh: '主题、会话资源、主机回环；可「重启会话以应用」使 CPU/内存立即生效。',
      en: 'Theme, session resources, host loopback; restart session to apply CPU/memory now.',
    },
  },
];
