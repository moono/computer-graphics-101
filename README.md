# Computer Graphics 101 · Graphics Lab

A bilingual computer graphics learning site with two courses:

- **Foundations / 입문:** ten visual lessons for beginners, imported from the
  supplied `graphics-lab.html` into [`index.html`](index.html).
- **Intermediate / 중급:** eight chapters combining undergraduate-level theory,
  derivations, worked examples, numerical experiments, and implementation tasks.
  Open [`intermediate/`](intermediate/index.html) through the course selector.

**한국어가 기본 언어입니다.** Use **English** in the top bar to switch to English,
or **한국어** to switch back. The browser remembers your choice. First visits,
unrecognized saved language values, and browsers that block storage start in Korean.

The foundations course includes ten lessons, interactive Canvas experiments, quizzes, a
searchable glossary, reference links, and a final pump digital-twin challenge:

1. Scenes and rendering
2. Geometry and meshes
3. Coordinates and transforms
4. Cameras and projection
5. Rasterization and the rendering pipeline
6. Materials and textures
7. Light and shadow
8. Real-time performance
9. Formats and interoperability
10. Digital twins and connected data

## Intermediate course

The intermediate track assumes basic linear algebra and calculus. It includes
eight numerical labs, 16 automatically checked calculation problems, written
reasoning with model answers, saved notes, and a small renderer project with a
downloadable Python starter. Plan for about 6–8 hours of notes and experiments,
plus a separate 4–8 hour implementation project; these are study estimates.

1. Frames, affine transforms, and inverse-transpose normals
2. Projection, barycentric coordinates, and perspective-correct interpolation
3. Sampling, aliasing, reconstruction, and mipmaps
4. Ray intersections and BVH acceleration
5. Radiometry, BRDFs, and the rendering equation
6. Monte Carlo integration and path tracing
7. Bézier curves, de Casteljau, and continuity
8. Animation, numerical integration, and stability

Each chapter links relevant public material from MIT 6.837 or Stanford CS148.
The explanations, numerical examples, exercises, and code are independently
written. See [curriculum and reference notes](docs/intermediate-course.md).

## Run with Docker Compose

With Docker Engine and the Compose plugin installed:

```bash
docker compose up -d --build --wait
```

Open [http://localhost:8080](http://localhost:8080). For a remote Ubuntu host, use
its IP address or hostname instead of `localhost`.

The default is port `8080` on all host interfaces. To change it, copy
`.env.example` to `.env`, edit `PORT` and/or `BIND_ADDRESS`, and run the command
again. No environment file is required for the defaults.

See [Ubuntu deployment instructions](docs/ubuntu-deployment.md) for Docker
installation, network access, updates, logs, and troubleshooting.

To stop the service:

```bash
docker compose down
```

## Local preview

No package installation or build step is needed for the course:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [http://localhost:8080](http://localhost:8080) in a modern browser with
JavaScript enabled. This preview server serves the repository directory; the
Docker image only serves the course page.

## Content and saved progress

The foundations course is bundled in `index.html`; the intermediate course is
in `intermediate/`. External reference links are optional; the lessons do not load
third-party scripts, fonts, or APIs. The experiments are teaching illustrations,
not engineering simulations.

Language preference and quiz/challenge progress are stored in the browser's
`localStorage`, using the original `graphics-lab-language-v1` and
`graphics-lab-progress-v1` keys. They are specific to the browser and origin
(scheme, hostname, and port). Changing the URL, clearing site data, or using a
different browser starts a separate history. If storage is blocked, the course
still works, but choices and progress cannot survive a reload. No accounts,
database, or server-side progress storage are required.

The intermediate course uses `graphics-lab-intermediate-progress-v1` for its
calculation answers, written notes, lab settings, last chapter, and project
checklist. It shares the language preference with the foundations course while
leaving the original learning progress untouched. Chapter progress counts solved
calculation exercises; written responses and project work are self-assessed.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Complete bilingual foundations course |
| `intermediate/` | Intermediate content, UI, numerical labs, and Python project starter |
| `tests/` | Numerical correctness and browser regression checks |
| `Dockerfile` | Packages the course in the official Nginx Alpine image |
| `nginx.conf` | UTF-8 static hosting and cache revalidation |
| `compose.yaml` | Port configuration, restart policy, and bounded logs |
| `.env.example` | Optional host address and port settings |
| `docs/ubuntu-deployment.md` | Ubuntu installation and operations guide |

After content changes, rebuild the container. Check both language buttons,
refresh to confirm the selected language persists, and exercise a lesson's lab
and quiz. Hash links such as `/#lesson/pipeline/learn` should open directly.
Intermediate links such as `/intermediate/#chapter/transforms` should also open
directly. Rebuild an existing deployment to include the new course files.

## Development checks

Node.js 18+ is optional for the numerical tests; there are no npm dependencies:

```bash
node --test tests/*.test.js
```

For browser regression checks against a running deployment, install Playwright
in a separate Python virtual environment:

```bash
python3 -m venv /tmp/graphics-lab-tests
/tmp/graphics-lab-tests/bin/pip install playwright
/tmp/graphics-lab-tests/bin/python -m playwright install chromium
/tmp/graphics-lab-tests/bin/python tests/intermediate-browser.py http://127.0.0.1:8080
```

The browser checks use fresh contexts, including blocked and malformed storage,
and verify that intermediate progress does not alter beginner progress. Screenshots
are written to `/tmp`; install a Korean font on the test machine for readable
Korean screenshots. The production image requires neither Node.js nor Python.
