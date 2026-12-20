/// <reference types="vite/client" />

declare module 'virtual:posts-meta' {
  export interface PostMeta {
    id: string;
    title: string;
    date: string;
    readingMinutes: number;
  }

  export const POSTS_META: PostMeta[];
}
