# Phosphor Scope kit

[Turn the wheel and screen both films](https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=en) · [中文展映页](https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh)

Install requirements.txt into a Python environment. Author scene.py with FPS, FRAMES and frame(index) returning a 1920 × 1080 BGR uint8 picture. Use scope.Glass to draw in pixel coordinates. Its grid takes a projected origin and division spacing, line takes screen points, text accepts a left-to-right reveal from 0 to 1, and display applies the glass and glow. For zooms, transform the world before drawing. Use proportional camera damping and several earlier samples of moving tips. The shared fonts carry their licences in fonts/.

Use python render.py --still 96 for an early proof. Run python render.py --frames and python render.py --encode film.mp4 --mix audio/master.wav after locking the mix to the same frame count. FFmpeg must be on PATH. Each encode waits on the shared lock and any already running ffmpeg process. Keep the source recordings and frame cue list with the production.
