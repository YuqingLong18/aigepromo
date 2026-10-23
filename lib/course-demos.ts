// The course demo videos shown on the 课程展示 tab (lessons made with the series robot Xiaoqing).
// Files live in public/videos/course-demo/<id>.mp4 with a poster <id>.jpg. The ids are stored with each feedback record,
// so keep them stable; add new videos to the end of a level.

export const demoLevels = ["小学", "初中", "高中"] as const;
export type DemoLevel = (typeof demoLevels)[number];

export type CourseDemo = { id: string; level: DemoLevel; book: string; lesson: string; title: string; length: string };

export const courseDemos: CourseDemo[] = [
  { id: "primary-u1-lesson-01", level: "小学", book: "《人工智能通识》小学版 · 第1单元", lesson: "第1课", title: "偃师的故事", length: "1:59" },
  { id: "primary-u1-lesson-02", level: "小学", book: "《人工智能通识》小学版 · 第1单元", lesson: "第2课", title: "加扎利的音乐团", length: "2:04" },
  { id: "primary-u1-lesson-03", level: "小学", book: "《人工智能通识》小学版 · 第1单元", lesson: "第3课", title: "电影中的人工智能", length: "2:18" },
  { id: "primary-u1-lesson-04", level: "小学", book: "《人工智能通识》小学版 · 第1单元", lesson: "第4课", title: "什么是人工智能", length: "2:18" },
  { id: "middle-ch5-lesson-01", level: "初中", book: "《人工智能》初中通识版 · 第五章 人工智能伦理", lesson: "第一节", title: "机器人三定律", length: "3:22" },
  { id: "middle-ch5-lesson-02", level: "初中", book: "《人工智能》初中通识版 · 第五章 人工智能伦理", lesson: "第二节", title: "信息伪造", length: "3:09" },
  { id: "middle-ch5-lesson-03", level: "初中", book: "《人工智能》初中通识版 · 第五章 人工智能伦理", lesson: "第三节", title: "信息泄露", length: "2:56" },
  { id: "middle-ch5-lesson-04", level: "初中", book: "《人工智能》初中通识版 · 第五章 人工智能伦理", lesson: "第四节", title: "信息茧房", length: "3:00" },
  { id: "middle-ch5-lesson-05", level: "初中", book: "《人工智能》初中通识版 · 第五章 人工智能伦理", lesson: "第五节", title: "人工智能与社会公平", length: "2:54" },
  { id: "middle-ch5-lesson-06", level: "初中", book: "《人工智能》初中通识版 · 第五章 人工智能伦理", lesson: "第六节", title: "法律责任", length: "3:37" },
  { id: "ch2-lesson-01", level: "高中", book: "《AI通识》高中版 · 第二章 人工智能基础", lesson: "第一节", title: "基于知识的人工智能", length: "4:09" },
  { id: "ch2-lesson-02", level: "高中", book: "《AI通识》高中版 · 第二章 人工智能基础", lesson: "第二节", title: "基于学习的人工智能", length: "4:02" },
  { id: "ch2-lesson-03", level: "高中", book: "《AI通识》高中版 · 第二章 人工智能基础", lesson: "第三节", title: "机器学习基本流程", length: "3:51" },
  { id: "ch2-lesson-04", level: "高中", book: "《AI通识》高中版 · 第二章 人工智能基础", lesson: "第四节", title: "机器学习方法", length: "4:25" },
  { id: "ch2-lesson-05", level: "高中", book: "《AI通识》高中版 · 第二章 人工智能基础", lesson: "第五节", title: "机器学习四大学派", length: "4:06" },
];

export const levelNotes: Record<DemoLevel, string> = {
  小学: "温暖友好的纸艺风格，适合小学生，每课约 2 分钟。",
  初中: "漫画分镜风格，适合初中生，每课约 3 分钟。",
  高中: "纸张拼贴风格，适合高中生，每课约 4 分钟。",
};

export const demoById = (id: string) => courseDemos.find((d) => d.id === id);
export const demoLabel = (id: string) => { const d = demoById(id); return d ? `${d.level} · ${d.lesson} ${d.title}` : id; };
// 125 -> "2:05"
export const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
