import type { Category } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'developer-tools', name: 'Developer Tools', icon: 'Code2',         keywords: ['ide', 'editor', 'terminal', 'git', 'database', 'sql', 'docker', 'api', 'debug', 'code', 'develop', 'programming', 'compiler', 'sdk', 'cli', 'studio', 'postman', 'insomnia', 'vim', 'emacs', 'vscode', 'intellij', 'xcode'] },
  { id: 'productivity',    name: 'Productivity',    icon: 'Zap',           keywords: ['productivity', 'task', 'note', 'todo', 'calendar', 'email', 'office', 'word', 'excel', 'spreadsheet', 'presentation', 'project', 'management', 'notion', 'obsidian', 'alfred', 'raycast', 'clipboard', 'launcher'] },
  { id: 'photo-video',     name: 'Photo/Video',     icon: 'Film',          keywords: ['photo', 'video', 'image', 'camera', 'edit', 'render', 'animation', 'gif', 'ffmpeg', 'vlc', 'player', 'stream', 'capture', 'screen', 'recording', 'handbrake', 'plex', 'infuse'] },
  { id: 'graphic-design',  name: 'Graphic/Design',  icon: 'Palette',       keywords: ['design', 'graphic', 'figma', 'sketch', 'illustrator', 'photoshop', 'inkscape', 'canva', 'affinity', 'font', 'icon', 'svg', 'draw', 'art'] },
  { id: 'social',          name: 'Social',          icon: 'MessageCircle', keywords: ['social', 'chat', 'message', 'slack', 'discord', 'telegram', 'whatsapp', 'zoom', 'meet', 'skype', 'teams', 'twitter', 'reddit', 'communication'] },
  { id: 'music',           name: 'Music',           icon: 'Music2',        keywords: ['music', 'audio', 'sound', 'podcast', 'spotify', 'player', 'eq', 'dj', 'midi', 'recording', 'garage', 'logic', 'ableton', 'headphone', 'volume'] },
  { id: 'utilities',       name: 'Utilities',       icon: 'Wrench',        keywords: ['utility', 'tool', 'system', 'monitor', 'cleaner', 'compress', 'archive', 'zip', 'disk', 'backup', 'sync', 'transfer', 'rename', 'finder', 'file', 'manager', 'password', 'security', 'vpn', 'network', 'battery'] },
  { id: 'menubar',         name: 'Menubar',         icon: 'PanelTop',      keywords: ['menubar', 'menu bar', 'status bar', 'tray', 'indicator', 'stats', 'weather', 'clock', 'cpu', 'memory'] },
  { id: 'browser',         name: 'Browser',         icon: 'Globe',         keywords: ['browser', 'firefox', 'chrome', 'safari', 'edge', 'opera', 'tor', 'web'] },
  { id: 'business',        name: 'Business',        icon: 'Briefcase',     keywords: ['business', 'finance', 'accounting', 'invoice', 'crm', 'erp', 'analytics', 'report', 'billing', 'payment', 'trading', 'stock', 'crypto', 'wallet'] },
  { id: 'education',       name: 'Education',       icon: 'BookOpen',      keywords: ['education', 'learning', 'study', 'course', 'language', 'math', 'science', 'book', 'reading', 'anki', 'flashcard', 'tutor'] },
  { id: 'games',           name: 'Games',           icon: 'Gamepad2',      keywords: ['game', 'gaming', 'steam', 'emulator', 'play', 'controller', 'joystick', 'retro', 'arcade'] },
  { id: 'security',        name: 'Security',        icon: 'Shield',        keywords: ['security', 'password', 'vpn', 'firewall', 'antivirus', 'encrypt', 'privacy', '1password', 'bitwarden', 'keychain', 'authenticator', '2fa', 'certificate'] },
  { id: 'writing',         name: 'Writing',         icon: 'PenLine',       keywords: ['writing', 'markdown', 'text', 'typora', 'ulysses', 'scrivener', 'draft', 'blog', 'documentation', 'wiki'] },
  { id: 'other',           name: 'Other',           icon: 'Package',       keywords: [] },
];

export function categorizeApp(name: string, description: string, token?: string): string {
  const searchText = `${name} ${description} ${token ?? ''}`.toLowerCase();

  for (const cat of DEFAULT_CATEGORIES) {
    if (cat.id === 'other') continue;
    for (const kw of cat.keywords) {
      if (searchText.includes(kw)) return cat.id;
    }
  }
  return 'other';
}

export const CATEGORY_MAP: Record<string, string> = {
  // browser
  firefox: 'browser', 'google-chrome': 'browser', chromium: 'browser', 'microsoft-edge': 'browser',
  opera: 'browser', 'tor-browser': 'browser', arc: 'browser', brave: 'browser', vivaldi: 'browser',
  // developer
  iterm2: 'developer-tools', 'visual-studio-code': 'developer-tools', xcode: 'developer-tools',
  'android-studio': 'developer-tools', 'jetbrains-toolbox': 'developer-tools', sublime: 'developer-tools',
  tableplus: 'developer-tools', sequel: 'developer-tools', 'github-desktop': 'developer-tools',
  sourcetree: 'developer-tools', tower: 'developer-tools', 'fork': 'developer-tools',
  proxyman: 'developer-tools', charles: 'developer-tools', 'postman': 'developer-tools',
  insomnia: 'developer-tools', docker: 'developer-tools', 'cursor': 'developer-tools',
  // productivity
  notion: 'productivity', obsidian: 'productivity', 'microsoft-office': 'productivity',
  alfred: 'productivity', raycast: 'productivity', 'craft': 'productivity',
  'things': 'productivity', todoist: 'productivity', 'fantastical': 'productivity',
  '2do': 'productivity', omnifocus: 'productivity', 'ticktick': 'productivity',
  // photo/video
  'vlc': 'photo-video', handbrake: 'photo-video', iina: 'photo-video',
  'plex': 'photo-video', infuse: 'photo-video', 'obs': 'photo-video',
  capcut: 'photo-video', 'final-cut-pro': 'photo-video',
  // design
  figma: 'graphic-design', sketch: 'graphic-design', 'affinity-designer': 'graphic-design',
  inkscape: 'graphic-design', 'affinity-photo': 'graphic-design',
  // social
  slack: 'social', discord: 'social', telegram: 'social',
  zoom: 'social', 'microsoft-teams': 'social', skype: 'social', signal: 'social',
  // music
  spotify: 'music', 'vox': 'music', 'swinsian': 'music',
  // utilities
  '1password': 'security', bitwarden: 'security', keepassxc: 'security',
  bartender: 'menubar', 'istatmenus': 'menubar',
  'the-unarchiver': 'utilities', keka: 'utilities', 'bettertouchtool': 'utilities',
  rectangle: 'utilities', magnet: 'utilities', 'macs-fan-control': 'utilities',
  'appcleaner': 'utilities', cleanmymac: 'utilities', 'onyx': 'utilities',
  // writing
  typora: 'writing', 'mark-text': 'writing', ulysses: 'writing', scrivener: 'writing',
  // games
  steam: 'games', 'openemu': 'games',
};
