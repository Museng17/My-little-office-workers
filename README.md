# My Little Office Workers (MEOW)

> 나의 작은 사무실 일꾼들 — AI 에이전트 팀이 당신의 직원처럼 일합니다.

AI 에이전트들이 기획을 조사하고, 팀 회의를 진행하고, 결정사항을 정리하고, 보고 영상까지 자동으로 만들어줍니다. 당신은 사장님처럼 앉아서 결재만 하세요.

## 주요 기능

- **프로젝트 기획** - Research + Plan 작성, 사용자 피드백 반영
- **AI 팀 회의** - 안건에 맞는 에이전트를 자동 소집, 실제 회의처럼 토론
- **회의록 생성** - 결정사항, 액션아이템 자동 정리
- **보고 영상 제작** - 회의 결과를 TTS + 애니메이션 영상으로 자동 생성
- **코드 구현** - 회의 결정 기반으로 브랜치 생성 후 구현

## 파이프라인

```
Plan 작성 → 에이전트 소집 → 팀 회의 → 회의록 → 보고 영상 → 구현
```

## 설치

### 1. 클론 + 심링크

```bash
git clone https://github.com/Museng17/My-little-office-workers ~/Projects/My-little-office-workers
ln -s ~/Projects/My-little-office-workers ~/.claude/skills/my-little-office-workers
```

또는 skills 디렉토리에 직접 클론:

```bash
git clone https://github.com/Museng17/My-little-office-workers ~/.claude/skills/my-little-office-workers
```

### 2. 에이전트 설치

회의에 참여할 AI 에이전트가 필요합니다. [awesome-claude-code-toolkit](https://github.com/anthropics/awesome-claude-code-toolkit)에서 에이전트를 설치하세요.

```bash
git clone https://github.com/anthropics/awesome-claude-code-toolkit ~/repos/awesome-claude-code-toolkit
```

필요한 에이전트를 `~/.claude/agents/`에 복사하세요. 스킬 첫 실행 시 어떤 에이전트가 필요한지 안내해드립니다.

### 3. Remotion 설치 (보고 영상 제작용)

이 스킬은 보고 영상 제작에 [Remotion](https://remotion.dev)을 사용합니다.

> **Remotion 라이선스**: Remotion은 별도 라이선스 정책이 있습니다. 설치 전 [Remotion License](https://www.remotion.dev/license)를 반드시 확인하세요.

스킬 첫 실행 시 Remotion이 설치되어 있지 않으면 자동으로 설치를 안내합니다.

## 사용법

Claude Code에서 슬래시 커맨드로 실행합니다:

```
/my-little-office-workers 결제 시스템 보안 점검
```

```
/my-little-office-workers 메인 페이지 리디자인
```

```
/my-little-office-workers 할 일 관리 앱 만들어줘
```

### 진행 방식 선택

첫 실행 시 파이프라인 진행 방식을 선택할 수 있습니다:

1. **자동 연속 진행 (추천!)** - 회의부터 보고영상까지 끊김 없이 자동 진행
2. **단계별 승인** - 각 단계마다 승인 후 다음 단계 진행

## 보고 영상

보고 영상은 다음과 같은 구성으로 자동 생성됩니다:

- **타이틀** - 회의 제목, 날짜
- **섹션 카드** - 안건별 구분
- **보고 슬라이드** - 캐릭터 + TTS 나레이션 + 자막
- **결정사항** - 화이트보드 + 포스트잇 스타일
- **액션아이템** - 담당자별 할 일 목록
- **종료** - 결정/액션 건수 요약

### 출력 사양

| 항목 | 값 |
|------|-----|
| 해상도 | 1920x1080 (Full HD) |
| FPS | 30 |
| 포맷 | MP4 |
| TTS | Edge TTS 한국어 (1.2배속) |

## 요구사항

- [Claude Code](https://claude.com/claude-code)
- Node.js 18+
- [Remotion](https://remotion.dev) (보고 영상 제작)
- AI 에이전트 파일 (`~/.claude/agents/`)

## 프로젝트 구조

```
my-little-office-workers/
├── SKILL.md              # 스킬 정의 (메인 파이프라인)
├── package.json          # 의존성
├── remotion.config.ts    # Remotion 설정
├── meetings/             # 회의록 저장 (gitignore)
├── scripts/
│   └── generate-tts.ts   # TTS 음성 생성
├── src/
│   ├── MeetingVideo.tsx   # 메인 영상 컴포지션
│   ├── Root.tsx           # Remotion 엔트리포인트
│   ├── types.ts           # 데이터 타입
│   ├── data/
│   │   └── meeting.json   # 회의 데이터 (gitignore)
│   ├── components/
│   │   └── Presenter.tsx  # 캐릭터 컴포넌트
│   └── scenes/
│       ├── TitleScene.tsx
│       ├── SectionTitleScene.tsx
│       ├── ReportSlide.tsx
│       ├── ActionItemsScene.tsx
│       └── EndScene.tsx
└── public/
    └── audio/             # 생성된 TTS 오디오
```

## 라이선스

MIT License

이 프로젝트는 보고 영상 제작에 [Remotion](https://remotion.dev)을 사용합니다. Remotion은 별도 라이선스 정책이 있으며, 사용 전 [라이선스](https://www.remotion.dev/license)를 확인해주세요.
