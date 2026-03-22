import fs from "fs/promises";
import path from "path";
import { EdgeTTS } from "edge-tts-universal";
import { parseBuffer } from "music-metadata";

const FEMALE = "ko-KR-SunHiNeural";
const MALE = "ko-KR-InJoonNeural";
const RATE = "+20%";

// 에이전트별 고정 음성 매핑
const VOICE_MAP: Record<string, string> = {
  PM: FEMALE,
  UXR: FEMALE,
  Lead: FEMALE,
  Brand: FEMALE,
  Motion: MALE,
  Dev: MALE,
};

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

async function generateAudio(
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

async function main() {
  const jsonPath = path.resolve(process.argv[2] || "src/data/meeting.json");
  const raw = await fs.readFile(jsonPath, "utf-8");
  const json = JSON.parse(raw);
  const data: BriefingData = json.data;

  const audioDir = path.join(process.cwd(), "public", "audio");
  await fs.mkdir(audioDir, { recursive: true });

  // 발표자별 음성 할당 (고정 매핑 우선, 없으면 여성 기본)
  console.log("🎙️  음성 할당:");
  for (const name of data.presenters) {
    const voice = VOICE_MAP[name] || FEMALE;
    console.log(`   ${name} → ${voice === FEMALE ? "여성" : "남성"} (${RATE})`);
  }
  console.log("");

  let count = 0;
  let totalDuration = 0;

  for (let i = 0; i < data.segments.length; i++) {
    const seg = data.segments[i];
    const fileName = `report_${i}.mp3`;
    const filePath = path.join(audioDir, fileName);
    const voice = VOICE_MAP[seg.presenter] || FEMALE;

    try {
      const duration = await generateAudio(seg.narration, voice, filePath);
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

  await fs.writeFile(jsonPath, JSON.stringify(json, null, 2), "utf-8");
  console.log(
    `\n✅ 완료! ${count}개 음성 생성, 총 ${Math.round(totalDuration)}초 (${(totalDuration / 60).toFixed(1)}분)`,
  );
}

main().catch(console.error);
