import "./index.css";
import { Composition } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { MeetingVideo } from "./MeetingVideo";
import type { BriefingData } from "./types";
import { calculateTotalFrames } from "./types";

const calculateMetadata: CalculateMetadataFunction<{
  data: BriefingData;
}> = ({ props }) => {
  return { durationInFrames: calculateTotalFrames(props.data) };
};

const sampleData: BriefingData = {
  title: "회의 보고",
  date: "2026-03-19",
  presenters: ["PM"],
  segments: [
    {
      presenter: "PM",
      narration: "사장님 안녕하세요. 회의 결과를 보고드립니다.",
      title: "샘플 안건",
      decisions: ["결정사항 예시"],
    },
  ],
  actionItems: [{ assignee: "Dev", task: "샘플 할 일" }],
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MeetingVideo"
    component={MeetingVideo}
    calculateMetadata={calculateMetadata}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ data: sampleData }}
  />
);
