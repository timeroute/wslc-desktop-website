import release from './release.json';

export const product = {
  name: 'WSLc Desktop',
  version: release.version,
  versionNumber: release.versionNumber,
  msiName: release.msiName,
  license: 'Apache-2.0',
} as const;

export const links = {
  msi: release.msiUrl,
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
    src: 'screenshots/overview.png',
    width: 2164,
    height: 1442,
    zh: '总览',
    en: 'Overview',
    caption: {
      zh: '版本和资源占用。',
      en: 'Versions and resource use.',
    },
    alt: {
      zh: 'WSLc Desktop 总览',
      en: 'WSLc Desktop overview',
    },
  },
  {
    src: 'screenshots/containers-logs.png',
    width: 2164,
    height: 1442,
    zh: '容器日志',
    en: 'Containers logs',
    caption: {
      zh: '容器日志。',
      en: 'Container logs.',
    },
    alt: {
      zh: 'WSLc Desktop 容器日志',
      en: 'WSLc Desktop container logs',
    },
  },
  {
    src: 'screenshots/images-pull.png',
    width: 2164,
    height: 1442,
    zh: '拉取镜像',
    en: 'Pull image',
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
    line: { zh: '按镜像创建，可填端口、挂载、命名卷和环境变量。', en: 'Create from images with ports, mounts, named volumes, and env vars.' },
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
    line: { zh: '主题、会话资源、主机回环与更新检查。', en: 'Theme, session resources, host loopback, and update check.' },
  },
];
