import fs from "fs/promises";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import { EdgeTTS } from "edge-tts-universal";
import { parseBuffer } from "music-metadata";
import OpenAI from "openai";
import dotenv from "dotenv";

const execFileAsync = promisify(execFile);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const EDGE_FEMALE = "ko-KR-SunHiNeural";
const EDGE_MALE = "ko-KR-InJoonNeural";
const RATE = "+20%";

type VoiceConfig =
  | { engine: "edge"; voice: string }
  | { engine: "openai"; voice: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer" };

// 에이전트별 고정 음성 매핑
const VOICE_MAP: Record<string, VoiceConfig> = {
  PM: { engine: "edge", voice: EDGE_FEMALE },
  Dev: { engine: "edge", voice: EDGE_MALE },
  Lead: { engine: "openai", voice: "onyx" },
  UXR: { engine: "openai", voice: "nova" },
  Brand: { engine: "openai", voice: "shimmer" },
  Motion: { engine: "openai", voice: "fable" },
  PdM: { engine: "openai", voice: "echo" },
  FE: { engine: "openai", voice: "onyx" },
};

const DEFAULT_VOICE: VoiceConfig = { engine: "openai", voice: "alloy" };

interface ReportSegment {
  presenter: string;
  narration: string;
  sectionTitle?: string;
  title?: string;
  decisions?: string[];
  audioFile?: string;
  audioDurationSeconds?: number;
}

interface BriefingData {
  title: string;
  date: string;
  presenters: string[];
  segments: ReportSegment[];
  actionItems: { assignee: string; task: string }[];
}

async function generateEdgeAudio(
  text: string,
  voice: string,
  filePath: string,
): Promise<number> {
  const tts = new EdgeTTS(text, voice, { rate: RATE });
  const result = await tts.synthesize();
  const buffer = Buffer.from(await result.audio.arrayBuffer());
  await fs.writeFile(filePath, buffer);
  const metadata = await parseBuffer(buffer, { mimeType: "audio/mpeg" });
  return metadata.format.duration || 0;
}

async function generateOpenAIAudio(
  text: string,
  voice: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer",
  filePath: string,
): Promise<number> {
  const response = await openai.audio.speech.create({
    model: "tts-1",
    voice,
    input: text,
    speed: 1.2,
  });
  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(filePath, buffer);
  const metadata = await parseBuffer(buffer, { mimeType: "audio/mpeg" });
  return metadata.format.duration || 0;
}

async function generateAudio(
  text: string,
  config: VoiceConfig,
  filePath: string,
): Promise<number> {
  if (config.engine === "edge") {
    return generateEdgeAudio(text, config.voice, filePath);
  }
  return generateOpenAIAudio(text, config.voice, filePath);
}

async function main() {
  const jsonPath = path.resolve(process.argv[2] || "src/data/meeting.json");
  const raw = await fs.readFile(jsonPath, "utf-8");
  const json = JSON.parse(raw);
  const data: BriefingData = json.data;

  const audioDir = path.join(process.cwd(), "public", "audio");
  await fs.mkdir(audioDir, { recursive: true });

  // 발표자별 음성 할당
  console.log("🎙️  음성 할당:");
  for (const name of data.presenters) {
    const config = VOICE_MAP[name] || DEFAULT_VOICE;
    console.log(`   ${name} → ${config.engine}/${config.voice}`);
  }
  console.log("");

  let count = 0;
  let totalDuration = 0;

  for (let i = 0; i < data.segments.length; i++) {
    const seg = data.segments[i];
    const fileName = `report_${i}.mp3`;
    const filePath = path.join(audioDir, fileName);
    const config = VOICE_MAP[seg.presenter] || DEFAULT_VOICE;

    try {
      const duration = await generateAudio(seg.narration, config, filePath);
      seg.audioFile = fileName;
      seg.audioDurationSeconds = Math.round(duration * 100) / 100;
      totalDuration += duration;
      count++;

      const preview =
        seg.narration.length > 40
          ? seg.narration.slice(0, 40) + "..."
          : seg.narration;
      console.log(
        `✓ [${count}] ${fileName} (${duration.toFixed(1)}s) ${seg.presenter}: ${preview}`,
      );
    } catch (err) {
      console.error(`✗ ${fileName} 실패:`, err);
    }
  }

  // 음량 노멀라이즈 (-18 dBFS 기준)
  const TARGET_LOUDNESS = -18;
  console.log(`\n🔊 음량 노멀라이즈 (${TARGET_LOUDNESS} dBFS)...`);
  for (let i = 0; i < data.segments.length; i++) {
    const seg = data.segments[i];
    if (!seg.audioFile) continue;
    const filePath = path.join(audioDir, seg.audioFile);
    const tmpPath = filePath.replace(".mp3", "_norm.mp3");
    try {
      await execFileAsync("ffmpeg", [
        "-y", "-i", filePath,
        "-af", `loudnorm=I=${TARGET_LOUDNESS}:TP=-1.5:LRA=11`,
        "-ar", "24000",
        tmpPath,
      ]);
      await fs.rename(tmpPath, filePath);
      // 노멀라이즈 후 duration 재측정
      const buf = await fs.readFile(filePath);
      const meta = await parseBuffer(buf, { mimeType: "audio/mpeg" });
      seg.audioDurationSeconds = Math.round((meta.format.duration || 0) * 100) / 100;
      console.log(`   ✓ ${seg.audioFile} normalized`);
    } catch (err) {
      console.error(`   ✗ ${seg.audioFile} 노멀라이즈 실패:`, err);
    }
  }

  await fs.writeFile(jsonPath, JSON.stringify(json, null, 2), "utf-8");
  console.log(
    `\n✅ 완료! ${count}개 음성 생성, 총 ${Math.round(totalDuration)}초 (${(totalDuration / 60).toFixed(1)}분)`,
  );
}

main().catch(console.error);
