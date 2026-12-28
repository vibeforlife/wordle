# Wordle 2.0

Solve a five-letter word in six guesses. Type or tap letters, then Enter. Choose a difficulty above the board. Open the question mark for examples, the chart for statistics or sliders for preferences. Wait for Offline ready before disconnecting. Completed games stay available until you start a new one.

[Requirements](docs/REQUIREMENTS.md) · [Status](docs/PROJECT_STATUS.md) · [Architecture](docs/ARCHITECTURE.md) · [Dictionary](docs/DICTIONARY.md) · [Credits](THIRD_PARTY.md) · [Tests](docs/TEST_REPORT.md) · [Rollback](docs/ROLLBACK.md)

After a win or loss, use **Share** on supported devices or **Copy grid** to paste the difficulty, score and colored squares into a message. The answer, guesses and definition stay private.

## Preview

In the current Codex Cloud desktop browser visit http://127.0.0.1:8010/wordle/ while the preview server is running. This address is local to Cloud. No installation on the Mac is needed. For a restored Cloud session an agent can serve the checkout from its root with python3 -m http.server 8010 --bind 127.0.0.1 and open the root path instead. Use an isolated copy under a wordle directory to exercise the Pages path as tests/browser.py does. HTTPS or loopback is needed for service workers.

![Phone](docs/portrait.png)
![Landscape](docs/landscape.png)
