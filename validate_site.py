import os
import re
import subprocess
from html.parser import HTMLParser

class HTMLValidator(HTMLParser):
    void_tags = {
        'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
        'link', 'meta', 'param', 'source', 'track', 'wbr'
    }

    def __init__(self):
        super().__init__()
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        tag_lower = tag.lower()
        if tag_lower not in self.void_tags:
            self.stack.append(tag_lower)

    def handle_endtag(self, tag):
        tag_lower = tag.lower()
        if self.stack and self.stack[-1] == tag_lower:
            self.stack.pop()
        else:
            self.errors.append(f'HTML mismatched closing tag </{tag_lower}>')

    def finalize(self):
        if self.stack:
            self.errors.append('HTML unclosed tags: ' + ', '.join(self.stack[-10:]))
        return self.errors

errors = []
project_root = os.path.dirname(os.path.abspath(__file__))
html_path = os.path.join(project_root, 'index.html')
css_path = os.path.join(project_root, 'css', 'style.css')
js_path = os.path.join(project_root, 'js', 'script.js')

# HTML validation
with open(html_path, 'r', encoding='utf-8') as f:
    html_content = f.read()
validator = HTMLValidator()
validator.feed(html_content)
errors.extend(validator.finalize())

# CSS validation
with open(css_path, 'r', encoding='utf-8') as f:
    css_content = f.read()
if css_content.count('{') != css_content.count('}'):
    errors.append(f'CSS braces mismatch: {{{css_content.count("{")}}} vs {{{css_content.count("}")}}}')
if 'body.dark' in css_content:
    errors.append('CSS contains body.dark selectors; use html.dark for consistency')

# JS syntax check
try:
    completed = subprocess.run(['node', '--check', js_path], capture_output=True, text=True)
    if completed.returncode != 0:
        stderr = completed.stderr.strip().splitlines()
        errors.append('JS syntax error: ' + (stderr[-1] if stderr else completed.stderr.strip()))
except FileNotFoundError:
    errors.append('Node not installed; JS syntax not checked')

# Asset references
for attr, path in re.findall(r'(?:src|href)="([^"]+)"', html_content):
    if path.startswith(('http://', 'https://', '#', 'mailto:', 'tel:', 'data:')):
        continue
    normalized = path.lstrip('/')
    if normalized and not os.path.exists(os.path.join(project_root, normalized)):
        errors.append(f'Referenced file missing: {path}')

# Duplicate IDs
ids = []
for match in re.findall(r'id="([^"]+)"', html_content):
    if match in ids:
        errors.append(f'Duplicate id: {match}')
    ids.append(match)

# Alt text
for match in re.findall(r'<img[^>]*alt="([^"]*)"', html_content):
    if not match.strip():
        errors.append('Empty alt text in image')

if errors:
    print('ERRORS FOUND:')
    for e in errors:
        print('-', e)
else:
    print('NO_ERRORS')
