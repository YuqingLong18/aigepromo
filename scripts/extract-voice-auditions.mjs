import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = path.join(root, "public/content/chinese_voice_auditions/chinese_voice_auditions.html");
const output = path.join(root, "public/audio/voice-auditions");
const html = fs.readFileSync(source, "utf8");
const blocks = [...html.matchAll(/<span class="vid">([^<]+)<\/span>[\s\S]*?<audio[^>]+src="data:audio\/mpeg;base64,([^"]+)"/g)];

if (blocks.length !== 12) throw new Error(`Expected 12 voice clips, found ${blocks.length}`);
fs.mkdirSync(output, { recursive: true });
for (const [, id, encoded] of blocks) {
  fs.writeFileSync(path.join(output, `${id}.mp3`), Buffer.from(encoded, "base64"));
}
console.log(`Extracted ${blocks.length} voice clips to ${output}`);
