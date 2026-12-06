#!/usr/bin/env python3
"""Lightweight HTTP server for ScratchQuest KKA quiz & teacher review persistence."""

import json
import mimetypes
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data", "submissions.json")
DATA_LOCK = threading.Lock()

mimetypes.add_type("application/javascript; charset=utf-8", ".js")
mimetypes.add_type("text/css; charset=utf-8", ".css")


def read_submissions():
    with DATA_LOCK:
        if not os.path.exists(DATA_FILE):
            return []
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                return data if isinstance(data, list) else []
        except (json.JSONDecodeError, OSError):
            return []


def write_submissions(items):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    with DATA_LOCK:
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(items, f, ensure_ascii=False, indent=2)


class QuizHandler(BaseHTTPRequestHandler):
    def send_json(self, status_code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/submissions":
            self.send_json(200, {"submissions": read_submissions()})
            return

        rel_path = "index.html" if path == "/" else path.lstrip("/")
        safe_path = os.path.normpath(os.path.join(BASE_DIR, rel_path))
        if not safe_path.startswith(BASE_DIR) or not os.path.isfile(safe_path):
            self.send_error(404, "Not found")
            return

        mime, _ = mimetypes.guess_type(safe_path)
        if safe_path.endswith(".js"):
            mime = "application/javascript; charset=utf-8"
        elif safe_path.endswith(".css"):
            mime = "text/css; charset=utf-8"
        elif safe_path.endswith(".html"):
            mime = "text/html; charset=utf-8"

        with open(safe_path, "rb") as f:
            content = f.read()
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/submissions":
            self.send_error(404, "Not found")
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length)
        try:
            payload = json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError:
            self.send_json(400, {"error": "Invalid JSON"})
            return

        if not isinstance(payload, dict) or not payload.get("studentName"):
            self.send_json(400, {"error": "Missing studentName"})
            return

        items = read_submissions()
        items = [x for x in items if x.get("id") != payload.get("id")]
        items.insert(0, payload)
        write_submissions(items)
        self.send_json(201, {"submissions": items})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        prefix = "/api/submissions/"
        if not parsed.path.startswith(prefix):
            self.send_error(404, "Not found")
            return
        sub_id = unquote(parsed.path[len(prefix):])
        items = read_submissions()
        items = [x for x in items if x.get("id") != sub_id]
        write_submissions(items)
        self.send_json(200, {"submissions": items})

    def log_message(self, format, *args):
        pass


class ReusableHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8765"))
    server = ReusableHTTPServer(("127.0.0.1", port), QuizHandler)
    print(f"ScratchQuest KKA server running on http://127.0.0.1:{port}", flush=True)
    server.serve_forever()
