export interface ReportSegment {
  presenter: string;
  narration: string;
  sectionTitle?: string;
  title?: string;
  decisions?: string[];
  audioFile?: string;
  audioDurationSeconds?: number;
}

export interface ActionItem {
  assignee: string;
  task: string;
}

export interface BriefingData {
  title: string;
  date: string;
  presenters: string[];
  segments: ReportSegment[];
  actionItems: ActionItem[];
}

export const PRESENTER_COLORS = [
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#a78bfa",
  "#fb923c",
];

export function getPresenterColor(
  name: string,
  presenters: string[],
): string {
  const i = presenters.indexOf(name);
  return PRESENTER_COLORS[i >= 0 ? i % PRESENTER_COLORS.length : 0];
}

export const FRAMES = {
  TITLE: 90,
  SECTION_TITLE: 90,
  PER_ACTION: 45,
  MIN_ACTIONS: 120,
  END: 75,
} as const;

export function getSegmentDuration(seg: ReportSegment): number {
  if (seg.audioDurationSeconds) {
    return Math.ceil(seg.audioDurationSeconds * 30) + 20;
  }
  return Math.max(120, Math.ceil(seg.narration.length * 2) + 40);
}

export function calculateTotalFrames(data: BriefingData): number {
  let total = FRAMES.TITLE;
  for (const seg of data.segments) {
    if (seg.sectionTitle) total += FRAMES.SECTION_TITLE;
    total += getSegmentDuration(seg);
  }
  if (data.actionItems.length > 0) {
    total += Math.max(
      data.actionItems.length * FRAMES.PER_ACTION,
      FRAMES.MIN_ACTIONS,
    );
  }
  total += FRAMES.END;
  return total;
}
