// Curated list of popular macOS apps distributed via GitHub Releases
// Inspired by OpenHub-Store/Github-Store
import type { GithubSource } from './github';

export const CURATED_GITHUB_APPS: GithubSource[] = [
  // ── Developer Tools ───────────────────────────────────────────────────────
  { repoSlug: 'GitHubDesktop/desktop',             name: 'GitHub Desktop',          category: 'developer-tools' },
  { repoSlug: 'httpie/desktop',                    name: 'HTTPie Desktop',          category: 'developer-tools' },
  { repoSlug: 'usebruno/bruno',                    name: 'Bruno',                   category: 'developer-tools' },
  { repoSlug: 'dbeaver/dbeaver',                   name: 'DBeaver',                 category: 'developer-tools' },
  { repoSlug: 'massCodeIO/massCode',               name: 'massCode',                category: 'developer-tools' },
  { repoSlug: 'wez/wezterm',                       name: 'WezTerm',                 category: 'developer-tools' },
  { repoSlug: 'alacritty/alacritty',               name: 'Alacritty',               category: 'developer-tools' },
  { repoSlug: 'kovidgoyal/kitty',                  name: 'Kitty Terminal',          category: 'developer-tools' },
  { repoSlug: 'devToys-app/DevToys',               name: 'DevToys',                 category: 'developer-tools' },
  { repoSlug: 'CodeEditApp/CodeEdit',              name: 'CodeEdit',                category: 'developer-tools' },
  { repoSlug: 'Sequel-Ace/Sequel-Ace',             name: 'Sequel Ace',              category: 'developer-tools' },
  { repoSlug: 'sourcegit-scm/sourcegit',           name: 'SourceGit',               category: 'developer-tools' },
  { repoSlug: 'gitify-app/gitify',                 name: 'Gitify',                  category: 'developer-tools' },
  { repoSlug: 'coteditor/CotEditor',               name: 'CotEditor',               category: 'developer-tools' },
  { repoSlug: 'leits/MeetingBar',                  name: 'MeetingBar',              category: 'developer-tools' },
  { repoSlug: 'Kong/insomnia',                     name: 'Insomnia',                category: 'developer-tools' },
  { repoSlug: 'appflowy-io/appflowy',              name: 'AppFlowy',                category: 'developer-tools' },
  { repoSlug: 'ProxymanApp/Proxyman',              name: 'Proxyman',                category: 'developer-tools' },
  { repoSlug: 'vercel/hyper',                      name: 'Hyper',                   category: 'developer-tools' },
  { repoSlug: 'mockoon/mockoon',                   name: 'Mockoon',                 category: 'developer-tools' },
  { repoSlug: 'textmate/textmate',                 name: 'TextMate',                category: 'developer-tools' },
  { repoSlug: 'sveinbjornsson/Platypus',           name: 'Platypus',                category: 'developer-tools' },
  { repoSlug: 'ObuchiYuki/DevUtils-app',           name: 'DevUtils',                category: 'developer-tools' },
  { repoSlug: 'responsively-org/responsively-app', name: 'Responsively App',        category: 'developer-tools' },
  { repoSlug: 'zed-industries/zed',                name: 'Zed',                     category: 'developer-tools' },
  { repoSlug: 'microsoft/vscode',                  name: 'Visual Studio Code',      category: 'developer-tools' },
  { repoSlug: 'VSCodium/vscodium',                 name: 'VSCodium',                category: 'developer-tools' },
  { repoSlug: 'CommandPost/CommandPost',           name: 'CommandPost',             category: 'developer-tools' },
  { repoSlug: 'jgraph/drawio-desktop',             name: 'draw.io Desktop',         category: 'developer-tools' },
  { repoSlug: 'electron/fiddle',                   name: 'Electron Fiddle',         category: 'developer-tools' },
  { repoSlug: 'dbgate/dbgate',                     name: 'DbGate',                  category: 'developer-tools' },
  { repoSlug: 'arduino/arduino-ide',               name: 'Arduino IDE',             category: 'developer-tools' },

  // ── Writing & Notes ───────────────────────────────────────────────────────
  { repoSlug: 'Zettlr/Zettlr',                    name: 'Zettlr',                  category: 'writing' },
  { repoSlug: 'marktext/marktext',                 name: 'Mark Text',               category: 'writing' },
  { repoSlug: 'Automattic/simplenote-macos',       name: 'Simplenote',              category: 'writing' },
  { repoSlug: 'ahrm/sioyek',                       name: 'Sioyek PDF Reader',       category: 'writing' },
  { repoSlug: 'standardnotes/app',                 name: 'Standard Notes',          category: 'writing' },
  { repoSlug: 'tw93/MiaoYan',                      name: 'MiaoYan',                 category: 'writing' },
  { repoSlug: 'BoostIO/Boostnote.next',            name: 'Boost Note',              category: 'writing' },

  // ── Productivity & AI ─────────────────────────────────────────────────────
  { repoSlug: 'lencx/ChatGPT',                    name: 'ChatGPT Desktop',         category: 'productivity' },
  { repoSlug: 'tw93/Pake',                         name: 'Pake',                    category: 'productivity' },
  { repoSlug: 'johannesjo/super-productivity',     name: 'Super Productivity',      category: 'productivity' },
  { repoSlug: 'logseq/logseq',                     name: 'Logseq',                  category: 'productivity' },
  { repoSlug: 'netnewswire/netnewswire',           name: 'NetNewsWire',             category: 'productivity' },
  { repoSlug: 'nomic-ai/gpt4all',                  name: 'GPT4All',                 category: 'productivity' },
  { repoSlug: 'obsidianmd/obsidian-releases',      name: 'Obsidian',                category: 'productivity' },

  // ── Utilities & Window Management ─────────────────────────────────────────
  { repoSlug: 'rxhanson/Rectangle',                name: 'Rectangle',               category: 'utilities' },
  { repoSlug: 'lwouis/alt-tab-macos',              name: 'AltTab',                  category: 'utilities' },
  { repoSlug: 'alienator88/Pearcleaner',           name: 'Pearcleaner',             category: 'utilities' },
  { repoSlug: 'gee1k/uPic',                        name: 'uPic',                    category: 'utilities' },
  { repoSlug: 'Clipy/Clipy',                       name: 'Clipy',                   category: 'utilities' },
  { repoSlug: 'jacklandrin/OnlySwitch',            name: 'OnlySwitch',              category: 'utilities' },
  { repoSlug: 'pock/pock',                         name: 'Pock',                    category: 'utilities' },
  { repoSlug: 'pedrommcarrasco/Brooklyn',          name: 'Brooklyn',                category: 'utilities' },
  { repoSlug: 'jordanbaird/Ice',                   name: 'Ice',                     category: 'utilities' },
  { repoSlug: 'Caldis/Mos',                        name: 'Mos',                     category: 'utilities' },
  { repoSlug: 'dwarvesf/hidden',                   name: 'Hidden Bar',              category: 'utilities' },
  { repoSlug: 'linearmouse/linearmouse',           name: 'LinearMouse',             category: 'utilities' },
  { repoSlug: 'briankendall/scroll-reverser',      name: 'Scroll Reverser',         category: 'utilities' },
  { repoSlug: 'MonitorControl/MonitorControl',     name: 'MonitorControl',          category: 'utilities' },
  { repoSlug: 'aonez/Keka',                        name: 'Keka',                    category: 'utilities' },
  { repoSlug: 'transmission/transmission',         name: 'Transmission',            category: 'utilities' },
  { repoSlug: 'p0deje/Maccy',                      name: 'Maccy',                   category: 'utilities' },
  { repoSlug: 'alin23/Lunar',                      name: 'Lunar',                   category: 'utilities' },
  { repoSlug: 'sindresorhus/System-Color-Picker',  name: 'System Color Picker',     category: 'utilities' },
  { repoSlug: 'balena-io/etcher',                  name: 'balenaEtcher',            category: 'utilities' },
  { repoSlug: 'insidegui/VirtualBuddy',            name: 'VirtualBuddy',            category: 'utilities' },
  { repoSlug: 'ianyh/Amethyst',                    name: 'Amethyst',                category: 'utilities' },
  { repoSlug: 'nextcloud/desktop',                 name: 'Nextcloud Desktop',       category: 'utilities' },

  // ── Menubar ───────────────────────────────────────────────────────────────
  { repoSlug: 'swiftbar/SwiftBar',                 name: 'SwiftBar',                category: 'menubar' },
  { repoSlug: 'exelban/stats',                     name: 'Stats',                   category: 'menubar' },
  { repoSlug: 'Mortennn/Dozer',                    name: 'Dozer',                   category: 'menubar' },
  { repoSlug: 'iglance/iGlance',                   name: 'iGlance',                 category: 'menubar' },
  { repoSlug: 'Kyome22/RunCat_for_macOS',          name: 'RunCat',                  category: 'menubar' },
  { repoSlug: 'sindresorhus/Lungo',                name: 'Lungo',                   category: 'menubar' },
  { repoSlug: 'mattingalls/Soundflower',           name: 'Soundflower',             category: 'menubar' },

  // ── Photo, Video & Media ──────────────────────────────────────────────────
  { repoSlug: 'iina/iina',                         name: 'IINA',                    category: 'photo-video' },
  { repoSlug: 'HandBrake/HandBrake',               name: 'HandBrake',               category: 'photo-video' },
  { repoSlug: 'sindresorhus/Gifski',               name: 'Gifski',                  category: 'photo-video' },
  { repoSlug: 'mpv-player/mpv',                    name: 'mpv',                     category: 'photo-video' },
  { repoSlug: 'videolan/vlc',                      name: 'VLC',                     category: 'photo-video' },

  // ── Music ─────────────────────────────────────────────────────────────────
  { repoSlug: 'kyleneideck/BackgroundMusic',       name: 'Background Music',        category: 'music' },

  // ── Social & Communication ────────────────────────────────────────────────
  { repoSlug: 'signalapp/Signal-Desktop',          name: 'Signal',                  category: 'social' },
  { repoSlug: 'Dimillian/IceCubesApp',             name: 'Ice Cubes',               category: 'social' },
  { repoSlug: 'monal-im/Monal',                    name: 'Monal XMPP',              category: 'social' },
  { repoSlug: 'telegramdesktop/tdesktop',          name: 'Telegram Desktop',        category: 'social' },

  // ── Security & Privacy ────────────────────────────────────────────────────
  { repoSlug: 'ProtonMail/proton-bridge',          name: 'Proton Mail Bridge',      category: 'security' },
  { repoSlug: 'keepassxreboot/keepassxc',          name: 'KeePassXC',               category: 'security' },
  { repoSlug: 'maxgoedjen/secretive',              name: 'Secretive',               category: 'security' },

  // ── Games & Emulation ────────────────────────────────────────────────────
  { repoSlug: 'OpenEmu/OpenEmu',                   name: 'OpenEmu',                 category: 'games' },
  { repoSlug: 'PlayCover/PlayCover',               name: 'PlayCover',               category: 'games' },
  { repoSlug: 'yairm210/Unciv',                    name: 'Unciv',                   category: 'games' },
  { repoSlug: 'vcmi/vcmi',                         name: 'VCMI',                    category: 'games' },

  // ── Education ────────────────────────────────────────────────────────────
  { repoSlug: 'insidegui/WWDC',                    name: 'WWDC for macOS',          category: 'education' },
  { repoSlug: 'RobotsAndPencils/XcodesApp',        name: 'Xcodes',                  category: 'developer-tools' },
  { repoSlug: 'JohnCoates/Aerial',                 name: 'Aerial Screensaver',      category: 'utilities' },

  // ── Graphic Design & 3D ──────────────────────────────────────────────────
  { repoSlug: 'inkscape/inkscape',                 name: 'Inkscape',                category: 'graphic-design' },
  { repoSlug: 'blender/blender',                   name: 'Blender',                 category: 'graphic-design' },
  { repoSlug: 'FreeCAD/FreeCAD',                   name: 'FreeCAD',                 category: 'graphic-design' },

  // ── Business ─────────────────────────────────────────────────────────────
  { repoSlug: 'actualbudget/actual',               name: 'Actual Budget',           category: 'business' },
];
