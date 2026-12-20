export interface LinkItem {
  label: string;
  handle: string;
  url: string;
}

export interface SecondaryLink {
  label: string;
  url: string;
}

export interface WorkItem {
  title: string;
  subtitle: string;
  year: string;
  url: string;
  description: string;
  stack: string[];
  secondaryLink?: SecondaryLink;
}

export interface WritingItem {
  title: string;
  subtitle: string;
  period: string;
  url: string;
  description: string;
  topics: string[];
  secondaryLink?: SecondaryLink;
}

export interface ProfileData {
  name: string;
  role: string;
  location: string;
  bio: string;
  works: WorkItem[];
  writing: WritingItem;
  links: LinkItem[];
  footerNote: string;
}

export const PROFILE: ProfileData = {
  name: 'li.li',
  role: '十年全栈工程师',
  location: '上海',
  bio: '十年全栈与前端工程经验，长期关注产品体验、视觉设计与现代 Web 架构。近期专注 AI 应用、LLM 工作流与 Agents 实践。',
  works: [
    {
      title: 'Dudu',
      subtitle: '宠物入镜',
      year: '2026',
      url: 'https://dudu.xiaoli.app',
      description:
        '把你的宠物放进任意视频。贴入视频链接并上传几张照片，即可让猫狗自然入镜，保持毛色特征、动作节奏与光影一致。',
      stack: ['React', 'TypeScript', 'Video Generation', 'Character Lock'],
    },
    {
      title: 'Neon',
      subtitle: 'AI 创作画板',
      year: '2026',
      url: 'https://github.com/lili21',
      description:
        '极简无限画布 AI 图片与视频创作平台。在黑白空间内编排生图、视频分镜、参考素材与提示词连线，由轻量守护进程 neond 驱动任务队列。',
      stack: ['React 19', 'TypeScript', 'Tailwind', 'Vite', 'Node Daemon'],
    },
    {
      title: 'Soda',
      subtitle: '汽水铺',
      year: '2025',
      url: 'https://soda.xiaoli.app',
      description:
        'AI 宠物与人物九宫格表情包生成器，适配微信与 LINE。上传 1–3 张照片一键生成风格统一的 3×3 套装，支持多轮微调、透明 PNG 导出与无损切图。',
      stack: ['Next.js', 'TypeScript', 'Gemini Image', 'Canvas Slicer'],
      secondaryLink: {
        label: 'wx-sticker-skill',
        url: 'https://github.com/lili21/wx-sticker-skill',
      },
    },
    {
      title: 'Momo',
      subtitle: '会议转译',
      year: '2025',
      url: 'https://momo.xiaoli.app',
      description:
        '日中双语会议录音转译与 AI 结构化纪要。边听边看与音频实时同步的双语字幕，自动提炼核心结论、议题与待办事项，支持长图保存与分享。',
      stack: ['TypeScript', 'Web Audio', 'ASR Pipeline', 'LLM Minutes'],
    },
  ],
  writing: {
    title: '工程笔记',
    subtitle: 'blog.xiaoli.app',
    period: '2015–2026',
    url: 'https://blog.xiaoli.app',
    description:
      '持续记录十年一线全栈与前端实践：从零实现 React Server Components、Remix SSG/ISR 缓存策略、LlamaIndex 与 LangChain 解析器，以及 AI 时代的工程师工具箱。',
    topics: ['Next.js', 'RSC Internals', 'Remix', 'LlamaIndex', 'LangChain'],
    secondaryLink: {
      label: 'new-blog',
      url: 'https://github.com/lili21/new-blog',
    },
  },
  links: [
    {
      label: 'Blog',
      handle: 'blog.xiaoli.app',
      url: 'https://blog.xiaoli.app',
    },
    {
      label: 'GitHub',
      handle: 'github.com/lili21',
      url: 'https://github.com/lili21',
    },
    {
      label: 'X',
      handle: '@SeaphenLi8t',
      url: 'https://x.com/SeaphenLi8t',
    },
  ],
  footerNote: 'Shanghai · 2026',
};
