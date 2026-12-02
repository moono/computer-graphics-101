# 중급 과정: 이론과 실습

기존 입문 과정은 시각적 직관과 용어를 익히는 과정입니다. 중급 과정은
대학 학부 컴퓨터 그래픽스의 핵심 개념을 수식으로 유도하고, 예제를 계산한 뒤,
수치 실험과 작은 구현으로 확인하도록 구성했습니다. 한 학기 강의 전체를
축약 번역한 과정이나 대학의 공식 인증 과정은 아닙니다.

한국어를 기본으로 하며 모든 강의·풀이·실험 안내에 영어 전환을 제공합니다.
외부 강의와 교재의 제목은 원문을 유지합니다.

## 학습 범위와 원문 연결

| 장 | 수학적 핵심 | 실험 / 구현 | 추가 읽기 |
| --- | --- | --- | --- |
| 1. 좌표와 변환 | 동차좌표, 합성 순서, 법선 역전치 유도 | 비균일 스케일과 직교성 검사 | MIT 6.837 강의 3·4 |
| 2. 투영과 래스터화 | clip 공간, barycentric 좌표, 원근 보정 보간 | 정점 깊이에 따른 UV 변화 | MIT 강의 21·22, Stanford CS148 Triangles |
| 3. 샘플링 | 픽셀 적분, 주파수 접힘, footprint와 mipmap | cos 신호의 앨리어싱 | MIT 강의 17, Stanford CS148 Sampling |
| 4. 광선과 가속 | 이차방정식, 유효 광선 구간, slab, BVH·SAH | 구 교차와 비단위 방향 | MIT 강의 11·14 |
| 5. 빛과 재질 | 복사량의 단위, BRDF, 에너지 보존, 렌더링 방정식 | Lambert 반사와 입사각 | MIT 강의 15·18, Stanford CS148 |
| 6. 몬테카를로 | 불편 추정량, 분산, 중요도 샘플링, 경로 throughput | 두 적분 추정기의 수렴 비교 | MIT 강의 18, PBRT 4판 2장 |
| 7. 곡선 | Bernstein 표현, de Casteljau, C⁰·C¹·G¹ | 제어점과 매개변수 실험 | MIT 강의 1·2 |
| 8. 동역학 | ODE, 세 Euler 방법, 안정성과 에너지 | 무감쇠 진동자의 에너지 드리프트 | MIT 강의 7·8·9 |

필요한 선수 지식은 벡터 내적, 행렬 곱·역행렬, 기본 미분·적분입니다.
6장은 기댓값·확률밀도·분산, 8장은 미분방정식의 기본 개념을 사용합니다.
본문과 실험은 약 6–8시간, 별도 구현 과제는 약 4–8시간으로 예상합니다.
장별 구현 확장을 모두 수행하면 더 많은 시간이 필요합니다.

## 학습과 진도

각 장은 이론 3절 → 수식 유도 → 풀이 예제 → Canvas 수치 실험 → 계산 문제 2개
→ 서술 문제 → 구현 과제로 이어집니다. 계산 문제는 수치 허용오차를 적용해
즉시 피드백을 제공합니다. 서술 문제에는 저장 가능한 풀이 메모와 모범 답안이
있으며 자동으로 의미를 채점하지 않습니다.

`graphics-lab-intermediate-progress-v1`에 계산 정답, 작성 중인 답, 풀이 메모,
실험 설정, 최근 장, 종합 과제 체크리스트를 저장합니다. 언어는 기존
`graphics-lab-language-v1`을 공유하고, 입문 진도 키는 변경하지 않습니다.
진도는 계산 문제 완료를 의미하며, 구현 능력이나 서술 답안의 정확성을
자동 인증하는 지표는 아닙니다. 저장소를 사용할 수 없으면 안내를 표시하고
현재 페이지 세션에서는 계속 학습할 수 있습니다.

## 종합 과제

`intermediate/renderer-starter.py`는 Python 표준 라이브러리만 사용합니다.
학생이 완성할 함수는 barycentric 좌표, 원근 보정 보간, Lambert 셰이딩입니다.
`--check`가 기하·보간·조명의 대표 경계 조건을 검사합니다. 학생 구현 전에는
의도적으로 TODO 메시지와 종료 코드 1을 반환합니다.

완성 후 원근 보정/단순 보간 두 PPM 영상을 생성해 비교합니다. 투영 이전의
클리핑, 공유 변의 top-left 규칙, depth buffer, 안티앨리어싱은 이 작은 시작
코드에 이미 구현되어 있지 않습니다. 완성형 렌더러로 발전시키기 위한 확장
주제로 다룹니다. 제출·로그인·서버 코드 실행 기능은 없습니다.

## 참고 자료와 이용 범위

- Wojciech Matusik, Frédo Durand. **MIT 6.837 Computer Graphics, Fall 2012**.
  [공개 강의 노트](https://ocw.mit.edu/courses/6-837-computer-graphics-fall-2012/pages/lecture-notes/).
  MIT 원문은 별도 표시가 없는 경우 CC BY-NC-SA로 제공되며, 외부 이미지 등에는
  다른 조건이 있을 수 있습니다. 원문 재사용 시
  [MIT 이용 조건](https://ocw.mit.edu/pages/privacy-and-terms-of-use/)을 확인하세요.
- **Stanford CS148: Introduction to Computer Graphics and Imaging**.
  [공개 강의와 읽기 자료](https://web.stanford.edu/class/cs148/lectures.html).
  공개 열람 가능 여부를 재배포 라이선스로 간주하지 않습니다.
- Matt Pharr, Wenzel Jakob, Greg Humphreys. **Physically Based Rendering,
  4th edition**, [Monte Carlo Integration](https://www.pbr-book.org/4ed/Monte_Carlo_Integration).

이 저장소의 중급 설명, 문항, 수치 예제, 그래프와 구현 코드는 독립적으로
작성했습니다. 원본 슬라이드·도판·사진·과제 문구나 정답 코드를 복제·번역하여
배포하지 않고 관련 원문을 읽기 자료로 연결합니다. MIT·Stanford와의 제휴나
승인을 의미하지 않습니다. 별도의 외부 자료 라이선스를 저장소 전체의
라이선스로 지정하지 않습니다.

## 수정과 검증

- `intermediate/content.js`: 양언어 이론·문제·출처·과제.
- `intermediate/math.js`: 순수 수치 알고리즘. 단위 테스트는 `tests/`에 있습니다.
- `intermediate/labs.js`: 알고리즘을 사용하는 Canvas 실험과 조작부.
- `intermediate/app.js`: 탐색, 언어, 진도, 문제 채점.
- `intermediate/styles.css`: 반응형 레이아웃. 수식은 외부 렌더러 없이 읽을 수 있는
  Unicode 표기로 표시하고, 좁은 화면에서는 수식 영역만 가로 스크롤합니다.

수식이나 실험을 바꿀 때에는 해석해와 보존해야 하는 성질로 테스트하세요.
현재 검사는 법선의 직교성, barycentric의 기하 성질, 원근 보정, 앨리어싱,
광선 교차의 경계 조건, 적분의 알려진 해, Bézier 끝점, 진동자 에너지 거동을
확인합니다. 브라우저 검사는 양언어·16개 답안·메모/실험 저장·모바일·기존 진도
보존을 확인합니다. 실행 방법은 저장소 README를 참고하세요.
