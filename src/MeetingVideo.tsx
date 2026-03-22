import { useMemo } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import type { BriefingData, ReportSegment } from "./types";
import { FRAMES, getSegmentDuration } from "./types";
import { TitleScene } from "./scenes/TitleScene";
import { SectionTitleScene } from "./scenes/SectionTitleScene";
import { ReportSlide } from "./scenes/ReportSlide";
import { ActionItemsScene } from "./scenes/ActionItemsScene";
import { EndScene } from "./scenes/EndScene";

type Entry =
  | { type: "title"; from: number; duration: number }
  | { type: "section"; from: number; duration: number; num: number; title: string }
  | { type: "report"; from: number; duration: number; segment: ReportSegment }
  | { type: "actions"; from: number; duration: number }
  | { type: "end"; from: number; duration: number };

export const MeetingVideo: React.FC<{ data: BriefingData }> = ({ data }) => {
  const timeline = useMemo(() => {
    const entries: Entry[] = [];
    let offset = 0;
    let sectionNum = 0;

    entries.push({ type: "title", from: offset, duration: FRAMES.TITLE });
    offset += FRAMES.TITLE;

    for (const seg of data.segments) {
      if (seg.sectionTitle) {
        sectionNum++;
        entries.push({
          type: "section",
          from: offset,
          duration: FRAMES.SECTION_TITLE,
          num: sectionNum,
          title: seg.sectionTitle,
        });
        offset += FRAMES.SECTION_TITLE;
      }

      const dur = getSegmentDuration(seg);
      entries.push({ type: "report", from: offset, duration: dur, segment: seg });
      offset += dur;
    }

    if (data.actionItems.length > 0) {
      const dur = Math.max(
        data.actionItems.length * FRAMES.PER_ACTION,
        FRAMES.MIN_ACTIONS,
      );
      entries.push({ type: "actions", from: offset, duration: dur });
      offset += dur;
    }

    entries.push({ type: "end", from: offset, duration: FRAMES.END });
    return entries;
  }, [data]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0d1a" }}>
      {timeline.map((e, i) => {
        switch (e.type) {
          case "title":
            return (
              <Sequence key={i} from={e.from} durationInFrames={e.duration}>
                <TitleScene title={data.title} date={data.date} />
              </Sequence>
            );
          case "section":
            return (
              <Sequence key={i} from={e.from} durationInFrames={e.duration}>
                <SectionTitleScene sectionNumber={e.num} sectionTitle={e.title} />
              </Sequence>
            );
          case "report":
            return (
              <Sequence key={i} from={e.from} durationInFrames={e.duration}>
                <ReportSlide segment={e.segment} presenters={data.presenters} />
              </Sequence>
            );
          case "actions":
            return (
              <Sequence key={i} from={e.from} durationInFrames={e.duration}>
                <ActionItemsScene items={data.actionItems} />
              </Sequence>
            );
          case "end":
            return (
              <Sequence key={i} from={e.from} durationInFrames={e.duration}>
                <EndScene
                  title={data.title}
                  date={data.date}
                  decisionCount={data.segments.reduce((acc, s) => acc + (s.decisions?.length || 0), 0)}
                  actionItemCount={data.actionItems.length}
                  presenters={data.presenters}
                />
              </Sequence>
            );
        }
      })}
    </AbsoluteFill>
  );
};
