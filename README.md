# Computer Graphics 101 · Graphics Lab

An interactive introduction to computer graphics for digital twins, imported from
the supplied `graphics-lab.html` course into [`index.html`](index.html).

**한국어가 기본 언어입니다.** Use **English** in the top bar to switch to English,
or **한국어** to switch back. The browser remembers your choice. First visits,
unrecognized saved language values, and browsers that block storage start in Korean.

The course includes ten lessons, interactive Canvas experiments, quizzes, a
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

All course code, styles, illustrations, and translations are bundled in
`index.html`. External reference links are optional; the lessons do not load
third-party scripts, fonts, or APIs. The experiments are teaching illustrations,
not engineering simulations.

Language preference and quiz/challenge progress are stored in the browser's
`localStorage`, using the original `graphics-lab-language-v1` and
`graphics-lab-progress-v1` keys. They are specific to the browser and origin
(scheme, hostname, and port). Changing the URL, clearing site data, or using a
different browser starts a separate history. If storage is blocked, the course
still works, but choices and progress cannot survive a reload. No accounts,
database, or server-side progress storage are required.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Complete bilingual course; edit content and translations here |
| `Dockerfile` | Packages the course in the official Nginx Alpine image |
| `nginx.conf` | UTF-8 static hosting and cache revalidation |
| `compose.yaml` | Port configuration, restart policy, and bounded logs |
| `.env.example` | Optional host address and port settings |
| `docs/ubuntu-deployment.md` | Ubuntu installation and operations guide |

After content changes, rebuild the container. Check both language buttons,
refresh to confirm the selected language persists, and exercise a lesson's lab
and quiz. Hash links such as `/#lesson/pipeline/learn` should open directly.
