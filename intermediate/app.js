import { b, chapters, project } from './content.js';
import { mountLab } from './labs.js';

const LANGUAGE_KEY = 'graphics-lab-language-v1';
const PROGRESS_KEY = 'graphics-lab-intermediate-progress-v1';
let language = 'ko', storageAvailable = true;
let progress = { answers: {}, drafts: {}, attempts: {}, notes: {}, labs: {}, project: {}, last: '' };
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
try {
  const storedLanguage = localStorage.getItem(LANGUAGE_KEY);
  if (['ko', 'en'].includes(storedLanguage)) language = storedLanguage;
  const stored = JSON.parse(localStorage.getItem(PROGRESS_KEY));
  if (isRecord(stored)) {
    for (const field of ['answers', 'drafts', 'attempts', 'notes', 'labs', 'project']) if (isRecord(stored[field])) progress[field] = stored[field];
    if (chapters.some(chapter => chapter.id === stored.last)) progress.last = stored.last;
  }
} catch { /* A corrupt progress record must not stop the course. */ }
try {
  const probe = 'graphics-lab-storage-check'; localStorage.setItem(probe, '1'); localStorage.removeItem(probe);
} catch { storageAvailable = false; }
const t = value => typeof value === 'string' ? value : value[language];
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const e = value => escape(t(value));
const $ = selector => document.querySelector(selector);
const num = i => String(i + 1).padStart(2, '0');
const key = (chapter, i) => `${chapter.id}:${i}`;
const correct = (value, problem) => typeof value === 'number' && Number.isFinite(value) && Math.abs(value - problem.answer) <= problem.tolerance;
const solved = (chapter, i) => correct(progress.answers[key(chapter, i)], chapter.problems[i]);
const completed = chapter => chapter.problems.every((_, i) => solved(chapter, i));
const completedCount = () => chapters.filter(completed).length;
const mobileLayout = matchMedia('(max-width: 760px)');

function setMenu(open) {
  const sidebar = $('#course-sidebar');
  if (!sidebar) return;
  sidebar.classList.toggle('open', open);
  sidebar.inert = mobileLayout.matches && !open;
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
}
mobileLayout.addEventListener('change', () => setMenu(false));

function persist() {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); }
  catch { storageAvailable = false; updateProgress(); }
}

function updateProgress() {
  const count = completedCount();
  const label = $('#progress-label');
  if (!label) return;
  label.textContent = t(b(`계산 문제 완료: ${count} / 8장`, `Calculation exercises complete: ${count} / 8 chapters`));
  $('#progress-fill').style.width = `${count / 8 * 100}%`;
  $('#storage-status').textContent = storageAvailable ? t(b('이 브라우저에 자동 저장됩니다.', 'Saved automatically in this browser.')) : t(b('브라우저 저장소를 사용할 수 없습니다. 새로고침하면 이번 학습 기록이 사라질 수 있습니다.', 'Browser storage is unavailable. This session’s progress may be lost on reload.'));
  $('#storage-status').className = storageAvailable ? '' : 'storage-note';
  chapters.forEach((chapter, i) => {
    const badge = document.querySelector(`[data-badge="${chapter.id}"]`);
    if (badge) { badge.classList.toggle('done', completed(chapter)); badge.textContent = completed(chapter) ? '✓' : num(i); }
  });
}

function shell(active) {
  $('#app').innerHTML = `<aside class="sidebar" id="course-sidebar" aria-label="${e(b('중급 과정 탐색', 'Intermediate course navigation'))}">
    <a class="brand" href="#home">graphics<span>lab</span><small>${e(b('원리에서 구현까지', 'FROM PRINCIPLES TO CODE'))}</small></a>
    <nav class="course-switch" aria-label="${e(b('과정 선택', 'Choose a course'))}"><a href="../">${e(b('입문 과정', 'Foundations'))}</a><a href="#home" aria-current="page">${e(b('중급 과정', 'Intermediate'))}</a></nav>
    <a class="side-link ${active === 'home' ? 'active' : ''}" href="#home">${e(b('과정 안내와 선수 지식', 'Overview & prerequisites'))}</a>
    <nav class="chapter-nav" aria-label="${e(b('중급 강의 목록', 'Intermediate chapters'))}">${chapters.map((chapter, i) => `<a class="chapter-link ${active === chapter.id ? 'active' : ''}" href="#chapter/${chapter.id}" ${active === chapter.id ? 'aria-current="page"' : ''}><span class="number" data-badge="${chapter.id}">${num(i)}</span><span>${e(chapter.title)}</span></a>`).join('')}</nav>
    <a class="side-link ${active === 'project' ? 'active' : ''}" href="#project">${e(b('종합 구현 과제', 'Implementation project'))}</a>
    <a class="side-link ${active === 'sources' ? 'active' : ''}" href="#sources">${e(b('공개 강의와 참고 자료', 'Open lectures & references'))}</a>
    <div class="sidebar-bottom"><p id="progress-label"></p><div class="progress"><div id="progress-fill"></div></div><small id="storage-status"></small></div>
    </aside><div class="page-shell"><header class="topbar"><button class="menu-button" id="menu-toggle" type="button" aria-controls="course-sidebar" aria-expanded="false" aria-label="${e(b('강의 메뉴 열기/닫기', 'Toggle course navigation'))}">☰</button><span class="breadcrumb">COMPUTER GRAPHICS / ${e(b('중급 과정', 'INTERMEDIATE'))}</span><span class="top-tag">THEORY + PRACTICE</span><button class="language-button" id="language-toggle" type="button" lang="${language === 'ko' ? 'en' : 'ko'}" aria-label="${e(b('영어로 전환', 'Switch to Korean'))}">${language === 'ko' ? 'English' : '한국어'}</button></header>
    <main id="main" tabindex="-1"></main><footer class="footer"><span>Graphics Lab · ${e(b('컴퓨터 그래픽스 중급 과정', 'Intermediate computer graphics'))}</span><span>${e(b('유도하고, 실험하고, 구현하기.', 'Derive. Experiment. Implement.'))}</span></footer></div>`;
  $('#menu-toggle').onclick = () => {
    setMenu($('#menu-toggle').getAttribute('aria-expanded') !== 'true');
  };
  setMenu(false);
  $('#language-toggle').onclick = () => {
    const position = scrollY;
    const openDetails = [...document.querySelectorAll('details[open]')].map(node => node.id);
    language = language === 'ko' ? 'en' : 'ko';
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { storageAvailable = false; }
    render();
    openDetails.forEach(id => { const node = document.getElementById(id); if (node) node.open = true; });
    $('#language-toggle').focus({ preventScroll: true }); scrollTo(0, position);
  };
  updateProgress();
}

const readings = chapter => chapter.readings.map(source => `<a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.title)} ↗</a>`).join('');

function home() {
  const target = chapters.find(chapter => chapter.id === progress.last) || chapters[0];
  $('#main').innerHTML = `<section class="hero"><div><div class="eyebrow">COMPUTER GRAPHICS · INTERMEDIATE</div><h1>${e(b('픽셀의 원리를,', 'From seeing pixels'))}<br><em>${e(b('수식과 코드로.', 'to deriving them.'))}</em></h1><p class="lead">${e(b('왜 이 식을 쓰는지 유도하고, 숫자로 확인하고, 직접 구현합니다. 대학 학부 컴퓨터 그래픽스의 핵심 주제를 이론과 실습으로 연결하는 8개 장입니다.', 'Derive why an equation works, verify it numerically, and implement it. Eight chapters connect core undergraduate graphics topics with practical experiments.'))}</p><a class="button primary" href="#chapter/${target.id}">${e(progress.last ? b('이어서 학습하기', 'Continue learning') : b('1장 시작하기', 'Start chapter 1'))} →</a><div class="meta"><span>${e(b('8개 장 · 수치 실험 8개', '8 chapters · 8 numerical labs'))}</span><span>${e(b('계산 문제 16개 + 서술 문제', '16 calculations + written reasoning'))}</span><span>${e(b('본문·실험 약 6–8시간', 'About 6–8 hours of notes and labs'))}</span></div></div>
    <div class="theory-art" aria-hidden="true"><svg viewBox="0 0 340 210"><path d="M25 175H320M45 195V20" stroke="#9cb58b" fill="none"/><path d="M65 165 280 165 170 35Z" fill="#d5e5c2" stroke="#527d54" stroke-width="2"/><path d="M65 165 175 115 280 165M170 35 175 115" stroke="#93aa70" fill="none" stroke-dasharray="4 4"/><circle cx="175" cy="115" r="6" fill="#1f5542"/><text x="190" y="107" font-size="14" fill="#1f5542">p = Σ λᵢvᵢ</text><text x="110" y="193" font-size="12" fill="#55754c">Σ λᵢ = 1</text></svg><p>${e(b('관찰 → 수학적 모델 → 수치 검증', 'OBSERVATION → MODEL → NUMERICAL CHECK'))}</p></div></section>
    <section class="prerequisites"><h2>${e(b('시작하기 전에', 'Before you begin'))}</h2><p>${e(b('벡터 내적, 행렬 곱과 역행렬, 기본 미분·적분을 알고 있다면 적합합니다. 6장에서는 기댓값과 확률밀도, 8장에서는 미분방정식의 기초를 사용합니다. 구현 과제에는 함수와 반복문을 작성할 수 있는 Python 지식이 필요합니다.', 'You should know dot products, matrix multiplication and inverses, and basic calculus. Chapter 6 uses expectation and probability density; chapter 8 uses basic differential equations. The project requires writing Python functions and loops.'))}</p><p>${e(b('입문 강의를 모두 완료할 필요는 없습니다. 낯선 용어는 입문 과정에서 확인하고 돌아오세요. 먼저 손으로 예제를 풀고, 실험에서 한 변수를 바꾼 뒤, 연습 문제와 구현 과제로 확인하는 순서를 권합니다.', 'You do not need to finish the foundations course first. Revisit it for unfamiliar terminology. Work the example by hand, change one variable in the lab, then test your understanding with calculations and implementation tasks.'))}</p></section>
    <div class="section-heading"><h2>${e(b('중급 학습 순서', 'The intermediate sequence'))}</h2><small>${e(b('각 장: 이론 → 유도 → 예제 → 실험 → 문제', 'Each chapter: theory → derivation → example → lab → problems'))}</small></div>
    <div class="chapter-grid">${chapters.map((chapter, i) => `<a class="chapter-card" href="#chapter/${chapter.id}"><div class="eyebrow"><span>CHAPTER ${num(i)}</span><span>${completed(chapter) ? '✓ ' + e(b('계산 문제 완료', 'Exercises complete')) : chapter.minutes + e(b('분', ' min'))}</span></div><h3>${e(chapter.title)}</h3><p>${e(chapter.summary)}</p><small>${e(b('선수 지식: ', 'Prerequisites: '))}${e(chapter.prerequisite)}</small></a>`).join('')}</div>
    <section class="project-callout"><h2>${e(project.title)}</h2><p>${e(b('Barycentric 좌표, 원근 보정 보간, Lambert 셰이딩을 연결하는 종합 과제입니다. 시작 코드와 검사 명령을 제공합니다.', 'A capstone connects barycentric coordinates, perspective correction, and Lambert shading, with starter code and self-checks.'))}</p><a class="button" href="#project">${e(b('구현 과제 열기', 'Open the project'))} →</a></section>
    <p class="source-note">${e(b('MIT 6.837과 Stanford CS148의 공개 자료를 추가 읽기로 연결한 독립 학습 과정입니다. 대학 강의 전체나 학점을 대체하지 않습니다.', 'An independent study course with further reading from MIT 6.837 and Stanford CS148. It does not replace the full university courses or confer credit.'))} <a href="#sources">${e(b('자료별 출처 보기', 'View references'))} →</a></p>`;
}

function feedback(chapter, index, raw) {
  const problem = chapter.problems[index];
  const node = document.getElementById(`feedback-${index}`);
  if (raw === undefined) { node.textContent = ''; return; }
  const value = String(raw).trim() === '' ? NaN : Number(raw);
  const ok = correct(value, problem);
  node.className = `feedback ${ok ? 'correct' : ''}`;
  node.textContent = !Number.isFinite(value) ? t(b('유한한 숫자를 입력해 주세요. 예: 0.3333', 'Enter a finite number, for example 0.3333.')) : ok ? t(b('맞습니다. ', 'Correct. ')) + t(problem.solution) : t(b('다시 계산해 보세요. 가정과 단위를 확인하거나 아래 풀이를 열어 보세요.', 'Try again. Check your assumptions and units, or open the solution below.'));
  return { ok, value };
}

function chapterPage(chapter) {
  progress.last = chapter.id; persist();
  const index = chapters.indexOf(chapter);
  $('#main').innerHTML = `<a class="back-link" href="#home">← ${e(b('과정 전체 보기', 'Course overview'))}</a><section class="chapter-heading"><div class="eyebrow">CHAPTER ${num(index)} / 08 · ${chapter.minutes}${e(b('분', ' MIN'))}</div><h1>${e(chapter.title)}</h1><p class="lead">${e(chapter.summary)}</p><div class="objectives"><strong>${e(b('학습 목표', 'Learning objectives'))}</strong><ul>${chapter.objectives.map(value => `<li>${e(value)}</li>`).join('')}</ul></div></section>
    <nav class="jump-nav" aria-label="${e(b('장 안에서 이동', 'Jump within chapter'))}">${[['theory', b('이론', 'Theory')], ['derivation', b('유도', 'Derivation')], ['example', b('풀이 예제', 'Worked example')], ['experiment', b('수치 실험', 'Experiment')], ['exercises', b('연습 문제', 'Exercises')], ['implementation', b('구현 과제', 'Implementation')]].map(([id, title]) => `<button type="button" data-jump="${id}">${e(title)}</button>`).join('')}</nav>
    <div class="lesson-layout"><article class="lesson-content"><div id="theory">${chapter.sections.map((section, i) => `<section class="theory-section"><div class="eyebrow">${num(i)} / ${e(b('핵심 개념', 'CORE CONCEPT'))}</div><h2>${e(section.title)}</h2><p>${e(section.text)}</p>${section.equation ? `<pre class="equation">${escape(section.equation)}</pre>` : ''}${section.legend ? `<p class="equation-legend">${e(section.legend)}</p>` : ''}</section>`).join('')}</div>
    <section class="derivation" id="derivation"><h2>${e(b('식을 직접 유도하기', 'Derive it yourself'))}</h2><ol>${chapter.derivation.map(value => `<li>${e(value)}</li>`).join('')}</ol></section>
    <section class="worked-example" id="example"><div class="eyebrow">${e(b('풀이 예제', 'WORKED EXAMPLE'))}</div><h2>${e(chapter.example.prompt)}</h2><ol>${chapter.example.steps.map(value => `<li>${e(value)}</li>`).join('')}</ol></section>
    <section class="lab-section" id="experiment"><div class="eyebrow">${e(b('직접 검증하기', 'VERIFY NUMERICALLY'))}</div><h2>${e(b('수식과 관찰을 연결하세요.', 'Connect the equation to the result.'))}</h2><p>${e(chapter.lab.intro)}</p><div class="lab" id="lab-mount"></div><p class="reflection-prompt">${e(chapter.lab.question)}</p></section>
    <section class="exercise-section" id="exercises"><div class="eyebrow">${e(b('계산 문제 · 자동 확인', 'CALCULATIONS · AUTOMATIC CHECK'))}</div><h2>${e(b('직접 계산해 보세요.', 'Work it out.'))}</h2><p class="muted">${e(b('숫자만 입력하세요. 소수는 최소 세 자리로 입력하면 됩니다. 풀이를 열기 전에 먼저 계산해 보세요.', 'Enter numbers only, with at least three decimal places when needed. Try calculating before opening the solution.'))}</p>${chapter.problems.map((problem, i) => {
      const saved = progress.drafts[key(chapter, i)] ?? progress.answers[key(chapter, i)] ?? '';
      return `<form class="problem" data-problem="${i}"><div class="eyebrow">${e(b('문제', 'PROBLEM'))} ${i + 1}</div><label for="answer-${i}">${e(problem.prompt)}</label><div class="answer-row"><input id="answer-${i}" name="answer" type="text" inputmode="decimal" autocomplete="off" value="${escape(typeof saved === 'string' || typeof saved === 'number' ? saved : '')}" aria-describedby="feedback-${i}"><button type="submit" class="primary">${e(b('답 확인', 'Check answer'))}</button></div><div id="feedback-${i}" class="feedback" aria-live="polite"></div><details id="solution-${i}"><summary>${e(b('풀이 보기', 'Show solution'))}</summary><p>${e(problem.solution)}</p></details></form>`;
    }).join('')}<p id="chapter-status" class="status-line"></p></section>
    <section class="reflection-section"><div class="eyebrow">${e(b('서술 문제 · 자기 점검', 'WRITTEN REASONING · SELF-ASSESSMENT'))}</div><h2>${e(chapter.reflection.prompt)}</h2><label for="reasoning">${e(b('내 풀이 메모 (이 브라우저에 자동 저장)', 'My reasoning (saved automatically in this browser)'))}</label><textarea id="reasoning">${escape(typeof progress.notes[chapter.id] === 'string' ? progress.notes[chapter.id] : '')}</textarea><details id="reflection-solution"><summary>${e(b('모범 답안과 비교하기', 'Compare with the model answer'))}</summary><p>${e(chapter.reflection.solution)}</p></details></section>
    <section class="implementation-section" id="implementation"><h2>${e(b('코드로 확인하기', 'Test it in code'))}</h2><p>${e(chapter.implementation)}</p><a class="button secondary" href="#project">${e(b('종합 구현 과제와 시작 코드', 'Project and starter code'))} →</a></section>
    <nav class="lesson-navigation" aria-label="${e(b('이전·다음 장', 'Previous and next chapters'))}"><a class="button secondary" href="${index ? '#chapter/' + chapters[index - 1].id : '#home'}">← ${e(index ? b('이전 장', 'Previous chapter') : b('과정 안내', 'Overview'))}</a><a class="button primary" href="${index < 7 ? '#chapter/' + chapters[index + 1].id : '#project'}">${e(index < 7 ? b('다음 장', 'Next chapter') : b('종합 구현 과제', 'Implementation project'))} →</a></nav></article>
    <aside class="reading-aside"><h3>${e(b('이 장의 선수 지식', 'Prerequisites'))}</h3><p class="prerequisite">${e(chapter.prerequisite)}</p><div class="reading-list"><h3>${e(b('공개 강의로 더 깊이', 'Read the open lecture notes'))}</h3>${readings(chapter)}<p>${e(b('강의명은 원문으로 표시합니다. 설명·예제·실험·문제는 이 과정을 위해 작성했습니다.', 'Reference titles remain in their original language. Notes, examples, labs, and exercises were written for this course.'))}</p></div></aside></div>`;
  document.querySelectorAll('[data-jump]').forEach(button => { button.onclick = () => {
    const section = document.getElementById(button.dataset.jump); section.tabIndex = -1; section.focus({ preventScroll: true }); section.scrollIntoView({ behavior: 'instant', block: 'start' });
  }; });
  const status = () => { $('#chapter-status').textContent = t(b(`계산 문제 ${chapter.problems.filter((_, i) => solved(chapter, i)).length}/2 완료. 서술 문제는 모범 답안으로 직접 점검하세요.`, `${chapter.problems.filter((_, i) => solved(chapter, i)).length}/2 calculations complete. Self-assess the written response with the model answer.`)); };
  document.querySelectorAll('[data-problem]').forEach(form => {
    const i = Number(form.dataset.problem), input = form.elements.answer, id = key(chapter, i);
    input.oninput = () => { progress.drafts[id] = input.value; delete progress.attempts[id]; persist(); feedback(chapter, i, undefined); };
    form.onsubmit = event => {
      event.preventDefault(); progress.attempts[id] = input.value;
      const result = feedback(chapter, i, input.value);
      if (result.ok) progress.answers[id] = result.value;
      persist(); updateProgress(); status();
    };
    if (Object.hasOwn(progress.attempts, id)) feedback(chapter, i, progress.attempts[id]);
    else if (solved(chapter, i) && !Object.hasOwn(progress.drafts, id)) feedback(chapter, i, progress.answers[id]);
  });
  $('#reasoning').oninput = event => { progress.notes[chapter.id] = event.target.value; persist(); };
  mountLab($('#lab-mount'), chapter.id, language, progress.labs[chapter.id], values => { progress.labs[chapter.id] = values; persist(); });
  status();
}

function projectPage() {
  $('#main').innerHTML = `<div class="eyebrow">${e(b('종합 구현 과제', 'IMPLEMENTATION PROJECT'))}</div><h1>${e(project.title)}</h1><p class="lead">${e(project.intro)}</p><a class="button primary" href="renderer-starter.py" download>${e(b('시작 코드 내려받기', 'Download starter code'))} ↓</a><pre class="command">python3 renderer-starter.py --check\npython3 renderer-starter.py --output perspective.ppm\npython3 renderer-starter.py --affine --output affine.ppm</pre><p>${e(b('시작 코드에는 TODO가 있습니다. 완성 전 --check는 구현할 함수를 안내합니다. 세 함수를 완성한 뒤 검사를 통과하면 이미지를 생성하세요. PPM은 이미지 편집기에서 열 수 있습니다.', 'The starter includes TODOs. Before completion, --check identifies the functions to implement. Complete all three, pass the checks, then generate images. Open PPM files in an image editor.'))}</p><h2>${e(b('구현 단계', 'Milestones'))}</h2>${project.milestones.map((value, i) => `<label class="project-step"><input type="checkbox" data-project-step="${i}" ${progress.project[i] === true ? 'checked' : ''}><span>${e(value)}</span></label>`).join('')}<section class="prerequisites"><h2>${e(b('평가 기준', 'Assessment rubric'))}</h2><p>${e(project.rubric)}</p></section><h2>${e(b('확장 과제', 'Extensions'))}</h2><p>${e(project.extensions)}</p><a class="button secondary" href="#home">← ${e(b('과정 전체 보기', 'Course overview'))}</a>`;
  document.querySelectorAll('[data-project-step]').forEach(input => { input.onchange = () => { progress.project[input.dataset.projectStep] = input.checked; persist(); }; });
}

function sourcesPage() {
  $('#main').innerHTML = `<div class="eyebrow">${e(b('공개 강의와 참고 자료', 'OPEN LECTURES & REFERENCES'))}</div><h1>${e(b('대학 강의로 더 깊이 공부하기', 'Continue with university lecture notes'))}</h1><p class="lead">${e(b('이 과정의 주제와 수학적 깊이는 학부 그래픽스 교육을 기준으로 잡았습니다. 아래 원문은 추가 읽기이며, 이 사이트의 예제·풀이·실습·구현 과제는 독립적으로 작성했습니다.', 'This course targets the topics and mathematical depth of undergraduate graphics education. The originals below are further reading; this site’s examples, solutions, experiments, and implementation tasks were independently written.'))}</p>
    <section class="source-card"><h2>MIT OpenCourseWare · 6.837 Computer Graphics (Fall 2012)</h2><p>Wojciech Matusik · Frédo Durand</p><p><a href="https://ocw.mit.edu/courses/6-837-computer-graphics-fall-2012/pages/lecture-notes/" target="_blank" rel="noopener noreferrer">${e(b('공개 강의 노트 목록', 'Public lecture notes'))} ↗</a></p><p>${e(b('MIT 원문은 별도 표시가 없는 경우 CC BY-NC-SA 조건으로 제공됩니다. 원문·이미지·과제의 재사용 조건은 MIT에서 확인하세요. 이 사이트는 원본 슬라이드, 이미지, 과제 문구를 재배포하지 않습니다.', 'MIT originals are offered under CC BY-NC-SA unless otherwise marked. Consult MIT for reuse conditions on source material and third-party assets. This site does not redistribute the original slides, images, or assignment wording.'))} <a href="https://ocw.mit.edu/pages/privacy-and-terms-of-use/" target="_blank" rel="noopener noreferrer">${e(b('MIT 이용 조건', 'MIT terms'))} ↗</a></p></section>
    <section class="source-card"><h2>Stanford · CS148 Introduction to Computer Graphics and Imaging</h2><p><a href="https://web.stanford.edu/class/cs148/lectures.html" target="_blank" rel="noopener noreferrer">${e(b('공개 강의 노트와 읽기 자료', 'Public lecture notes and readings'))} ↗</a></p><p>${e(b('삼각형, 광선 추적, 셰이딩, 샘플링 등의 공개 자료를 연결합니다. 공개 열람을 자료 재배포 허가로 해석하지 않으며, 영상이나 수강 시스템 접근을 전제로 하지 않습니다.', 'Links cover triangles, ray tracing, shading, and sampling. Public access is not treated as redistribution permission; no access to recordings or enrollment systems is assumed.'))}</p></section>
    <section class="source-card"><h2>Physically Based Rendering, 4th edition</h2><p>Matt Pharr · Wenzel Jakob · Greg Humphreys</p><p><a href="https://www.pbr-book.org/4ed/Monte_Carlo_Integration" target="_blank" rel="noopener noreferrer">Monte Carlo Integration ↗</a></p><p>${e(b('몬테카를로 적분을 더 깊이 공부할 수 있는 저자 제공 온라인 교재입니다.', 'An author-published online textbook for deeper study of Monte Carlo integration.'))}</p></section>
    <h2>${e(b('장별 읽기 목록', 'Reading map by chapter'))}</h2>${chapters.map((chapter, i) => `<section class="source-card"><h3>${num(i)} · ${e(chapter.title)}</h3><div class="reading-list">${readings(chapter)}</div></section>`).join('')}<p class="source-note">${e(b('MIT·Stanford와 제휴하거나 이 대학들의 승인을 받은 과정은 아닙니다. 외부 자료의 내용과 주소는 변경될 수 있습니다.', 'This course is not affiliated with or endorsed by MIT or Stanford. External materials and URLs may change.'))}</p>`;
}

function render() {
  let [route, id] = location.hash.slice(1).split('/');
  route ||= 'home';
  if (route === 'main') route = 'home';
  const chapter = route === 'chapter' ? chapters.find(value => value.id === id) : null;
  if (!['home', 'project', 'sources'].includes(route) && !chapter) {
    history.replaceState(null, '', '#home'); route = 'home';
  }
  document.documentElement.lang = language;
  document.querySelector('.skip-link').textContent = t(b('본문으로 이동', 'Skip to content'));
  document.querySelector('meta[name=description]').content = t(b('수식 유도와 수치 실험으로 배우는 컴퓨터 그래픽스 중급 과정.', 'Intermediate computer graphics through derivations and numerical experiments.'));
  shell(chapter?.id || route);
  if (chapter) chapterPage(chapter); else if (route === 'project') projectPage(); else if (route === 'sources') sourcesPage(); else home();
  document.title = `${t(chapter?.title || (route === 'project' ? project.title : b('컴퓨터 그래픽스 중급 과정', 'Intermediate computer graphics')))} · Graphics Lab`;
}
document.querySelector('.skip-link').onclick = event => { event.preventDefault(); $('#main').focus(); $('#main').scrollIntoView(); };
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); $('#main').focus({ preventScroll: true }); });
window.addEventListener('keydown', event => { if (event.key === 'Escape' && $('#course-sidebar')?.classList.contains('open')) { setMenu(false); $('#menu-toggle').focus(); } });
render();
