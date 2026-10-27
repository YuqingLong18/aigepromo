// The lesson videos shown on the 课程展示 tab: every finished lesson of the three books, layered book → chapter → lesson.
// lib/lessons.json and media/lessons/<id>.mp4 (+ poster <id>.jpg) are written by scripts/sync-lessons.mjs.
// The ids are stored with each feedback record, so keep them stable.
import catalog from "./lessons.json";

export type Book = { id: string; label: string; name: string };
export type CourseDemo = {
  id: string; book: string; chapter: number; chapterTitle: string;
  lesson: number; lessonLabel: string; title: string; length: string; version: string;
};
export type Chapter = { book: string; chapter: number; title: string; lessons: CourseDemo[] };

export const books: Book[] = catalog.books;
export const courseDemos: CourseDemo[] = catalog.lessons;
export const videoUrl = (id: string) => `/media/lessons/${id}.mp4`;
export const posterUrl = (id: string) => `/media/lessons/${id}.jpg`;

export const bookNotes: Record<string, string> = {
  primary: "温暖友好的纸艺风格，适合小学生，每课约 2 分钟。",
  middle: "漫画分镜风格，适合初中生，每课约 3 分钟。",
  high: "纸张拼贴风格，适合高中生，每课约 4 分钟。",
};

export function chaptersOf(book: string): Chapter[] {
  const out: Chapter[] = [];
  for (const d of courseDemos.filter((x) => x.book === book)) {
    let c = out.find((x) => x.chapter === d.chapter);
    if (!c) out.push(c = { book, chapter: d.chapter, title: d.chapterTitle, lessons: [] });
    c.lessons.push(d);
  }
  return out;
}

// what reviewers say about a lesson as a whole
export const verdicts = [
  { id: "ok", label: "可以使用", hint: "没有需要改的地方" },
  { id: "minor", label: "小改后可用", hint: "有几处需要修改" },
  { id: "major", label: "需要较大修改", hint: "内容或画面问题较多" },
] as const;
export type VerdictId = (typeof verdicts)[number]["id"];
// what a timed suggestion is about
export const categories = ["字幕/文字", "旁白/读音", "画面", "内容准确性", "节奏", "其他"] as const;

export const demoById = (id: string) => courseDemos.find((d) => d.id === id);
export const bookById = (id: string) => books.find((b) => b.id === id);
export const verdictLabel = (id: string) => verdicts.find((v) => v.id === id)?.label ?? "";
export const demoLabel = (id: string) => { const d = demoById(id); return d ? `${bookById(d.book)?.label} · ${d.chapterTitle} · ${d.lessonLabel} ${d.title}` : id; };
// 125 -> "2:05"
export const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
