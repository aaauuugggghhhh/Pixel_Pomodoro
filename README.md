# Pixel Pomodoro

A cozy retro pixel-themed Pomodoro web app built with Flask, SQLite, HTML, CSS, and vanilla JavaScript.

## Features

- Pomodoro timer with work, short break, and long break modes
- Custom timer durations
- Quest-style task list
- Pixel-themed task delete confirmation modal
- Session tracking for completed work Pomodoros
- Retro RPG-inspired UI with chunky button animations

## Setup

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the app:

```bash
py app.py
```

If `py` is not available, use:

```bash
python app.py
```

Open the app in your browser:

```text
http://127.0.0.1:5000
```

## Stats

The stats panel tracks completed work sessions only:

- `POMS`: number of completed work Pomodoros
- `TIME`: total completed work time in minutes
