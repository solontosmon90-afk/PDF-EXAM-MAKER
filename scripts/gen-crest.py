#!/usr/bin/env python3
"""Generates docs/css/crest.css: the ornate "crest" button styles (frame + animated head emblem).
Run:  python3 scripts/gen-crest.py     (edit the HEADS / PAL tables below to change art or colours)
Frame = SVG border-image (scales to any button size). Head = ::before, eyes/wings = ::after (both are small SVGs)."""
import urllib.parse, os

def uri(svg):
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg.replace('\n', ''), safe="/:=,;'()!*~-_.") + '")'
def S(body, defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><defs>{defs}</defs>{body}</svg>'
def lg(i, a, b, v=True):
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{0 if v else 1}" y2="{1 if v else 0}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
def mir(b):  # mirror a group to the other half
    return f'<g>{b}</g><g transform="translate(64 0) scale(-1 1)">{b}</g>'

# ---------------- frames ----------------
def frame(m1, m2, m3, dk, gem):
    d = ('M24 4 L72 4 C80 4 86 2 92 0 C90 8 94 12 96 20 L96 28 C94 36 90 40 92 48 C86 46 80 44 72 44 L24 44 '
         'C16 44 10 46 4 48 C6 40 2 36 0 28 L0 20 C2 12 6 8 4 0 C10 2 16 4 24 4 Z M24 14 L72 14 L72 34 L24 34 Z')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48" viewBox="0 0 96 48"><defs>'
            f'<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{m1}"/><stop offset=".42" stop-color="{m2}"/><stop offset=".56" stop-color="{m3}"/><stop offset="1" stop-color="{m2}"/></linearGradient></defs>'
            f'<path fill-rule="evenodd" fill="url(#m)" stroke="{dk}" stroke-width="1.3" stroke-linejoin="round" d="{d}"/>'
            f'<path d="M24 14 L72 14 M24 34 L72 34" stroke="{dk}" stroke-width="1.4"/><path d="M26 7 L70 7" stroke="{m1}" stroke-width="1" opacity=".8"/><path d="M26 41 L70 41" stroke="{m1}" stroke-width="1" opacity=".5"/>'
            f'<path d="M5 24 Q10 14 20 17 M5 24 Q10 34 20 31 M2 22 Q6 10 12 6 M2 26 Q6 38 12 42" stroke="{dk}" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
            f'<path d="M91 24 Q86 14 76 17 M91 24 Q86 34 76 31 M94 22 Q90 10 84 6 M94 26 Q90 38 84 42" stroke="{dk}" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
            f'<circle cx="86" cy="24" r="3.4" fill="{gem}" stroke="{dk}" stroke-width="1"/><circle cx="85" cy="23" r="1" fill="#fff" opacity=".8"/></svg>')

# ---------------- heads (base layer) and life layers (eyes / wings) ----------------
OUT = '#3a1206'
def dragon():
    g = lg('r', '#ef4444', '#7f1d1d') + lg('g', '#fde68a', '#b45309')
    b = (f'<path d="M21 20 C15 14 11 8 7 2 C15 3 22 8 26 16Z" fill="url(#g)" stroke="#5b2a06" stroke-width="1.2"/><path d="M43 20 C49 14 53 8 57 2 C49 3 42 8 38 16Z" fill="url(#g)" stroke="#5b2a06" stroke-width="1.2"/>'
         '<path d="M13 30 L1 24 L6 34 L2 42 L14 40Z" fill="#b91c1c" stroke="#450a0a" stroke-width="1.2"/><path d="M51 30 L63 24 L58 34 L62 42 L50 40Z" fill="#b91c1c" stroke="#450a0a" stroke-width="1.2"/>'
         '<path d="M32 9 C44 9 52 18 52 29 C52 38 47 46 42 51 L40 59 C37 61 27 61 24 59 L22 51 C17 46 12 38 12 29 C12 18 20 9 32 9Z" fill="url(#r)" stroke="#450a0a" stroke-width="1.5"/>'
         '<path d="M15 25 Q24 19 31 27 L29 30 Q23 25 16 29Z" fill="#5b1010"/><path d="M49 25 Q40 19 33 27 L35 30 Q41 25 48 29Z" fill="#5b1010"/>'
         '<path d="M24 42 C24 38 40 38 40 42 L40 52 C40 57 24 57 24 52Z" fill="#b91c1c" stroke="#450a0a" stroke-width="1"/><circle cx="28.5" cy="46" r="1.6" fill="#1a0505"/><circle cx="35.5" cy="46" r="1.6" fill="#1a0505"/>'
         '<path d="M26 53 L28 59 L30 53Z M34 53 L36 59 L38 53Z" fill="#fff7e0"/><path d="M32 12 L35 17 L32 22 L29 17Z" fill="#fde047" stroke="#92400e" stroke-width=".8"/>'
         '<path d="M18 38 q3 3 6 0 M40 38 q3 3 6 0 M20 44 q3 3 6 0 M38 44 q3 3 6 0" stroke="#7f1d1d" fill="none" stroke-width="1.2"/><path d="M13 44 Q4 46 2 54 M51 44 Q60 46 62 54" stroke="#fbbf24" fill="none" stroke-width="1.6" stroke-linecap="round"/>')
    e = ('<defs><radialGradient id="q"><stop offset="0" stop-color="#fde047" stop-opacity=".9"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient></defs>'
         '<circle cx="23" cy="31" r="8" fill="url(#q)"/><circle cx="41" cy="31" r="8" fill="url(#q)"/>'
         '<ellipse cx="23" cy="31" rx="5" ry="3.2" transform="rotate(-14 23 31)" fill="#fde047"/><ellipse cx="41" cy="31" rx="5" ry="3.2" transform="rotate(14 41 31)" fill="#fde047"/>'
         '<ellipse cx="23" cy="31" rx="1.1" ry="3" transform="rotate(-14 23 31)" fill="#111"/><ellipse cx="41" cy="31" rx="1.1" ry="3" transform="rotate(14 41 31)" fill="#111"/>')
    return S(b, g), S(e)

def lion():
    pts = lambda R, r, n, cx=32, cy=34: ' '.join(f'{cx + (R if i % 2 == 0 else r) * __import__("math").cos(i * 3.14159 / n - 1.5708):.1f},{cy + (R if i % 2 == 0 else r) * __import__("math").sin(i * 3.14159 / n - 1.5708):.1f}' for i in range(2 * n))
    g = lg('a', '#d97706', '#78350f') + lg('b', '#fbbf24', '#b45309') + lg('f', '#fde68a', '#f59e0b')
    b = (f'<polygon points="{pts(31.5, 24, 14)}" fill="url(#a)" stroke="#3b1c05" stroke-width="1.2" stroke-linejoin="round"/><polygon points="{pts(27, 22, 14)}" fill="url(#b)" stroke="#78350f" stroke-width=".8" stroke-linejoin="round"/>'
         '<circle cx="15" cy="15" r="5.5" fill="#f59e0b" stroke="#3b1c05" stroke-width="1.1"/><circle cx="49" cy="15" r="5.5" fill="#f59e0b" stroke="#3b1c05" stroke-width="1.1"/><circle cx="15" cy="15" r="2.6" fill="#7c2d12"/><circle cx="49" cy="15" r="2.6" fill="#7c2d12"/>'
         '<ellipse cx="32" cy="36" rx="17" ry="18" fill="url(#f)" stroke="#92400e" stroke-width="1.3"/><ellipse cx="32" cy="45" rx="10.5" ry="8" fill="#fff3c4" stroke="#d97706" stroke-width=".8"/>'
         '<path d="M28 38 L36 38 L32 43.5Z" fill="#5b2a06" stroke="#3b1c05" stroke-width=".8" stroke-linejoin="round"/><path d="M32 43.5 L32 47.5 M32 47.5 Q27 52.5 22.5 47.5 M32 47.5 Q37 52.5 41.5 47.5" stroke="#5b2a06" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
         '<path d="M17 28 Q22 24 28 28 M47 28 Q42 24 36 28" stroke="#92400e" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="26" cy="46" r=".8" fill="#b45309"/><circle cx="38" cy="46" r=".8" fill="#b45309"/><circle cx="24" cy="44" r=".8" fill="#b45309"/><circle cx="40" cy="44" r=".8" fill="#b45309"/>')
    e = ('<ellipse cx="23.5" cy="32.5" rx="4.3" ry="3" fill="#fff8dc" stroke="#7c2d12" stroke-width=".8"/><ellipse cx="40.5" cy="32.5" rx="4.3" ry="3" fill="#fff8dc" stroke="#7c2d12" stroke-width=".8"/>'
         '<circle cx="23.8" cy="32.5" r="2.2" fill="#d97706"/><circle cx="40.2" cy="32.5" r="2.2" fill="#d97706"/><circle cx="23.8" cy="32.5" r="1.1" fill="#1a0a00"/><circle cx="40.2" cy="32.5" r="1.1" fill="#1a0a00"/><circle cx="23" cy="31.6" r=".7" fill="#fff"/><circle cx="39.4" cy="31.6" r=".7" fill="#fff"/>')
    return S(b, g), S(e)

def wolf():
    g = lg('w', '#e2e8f0', '#475569') + lg('c', '#ffffff', '#cbd5e1')
    b = ('<path d="M12 6 L26 21 L9 30Z" fill="#64748b" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/><path d="M52 6 L38 21 L55 30Z" fill="#64748b" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 12 L21 21 L12 26Z" fill="#1e293b"/><path d="M51 12 L43 21 L52 26Z" fill="#1e293b"/>'
         '<path d="M32 13 C44 13 53 21 56 33 L51 36 L55 45 L45 45 L39 58 L32 61 L25 58 L19 45 L9 45 L13 36 L8 33 C11 21 20 13 32 13Z" fill="url(#w)" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round"/>'
         '<path d="M32 35 C39 35 43 43 39 54 L32 59 L25 54 C21 43 25 35 32 35Z" fill="url(#c)" stroke="#475569" stroke-width="1"/><path d="M17 30 Q24 27 29 32 M47 30 Q40 27 35 32" stroke="#334155" stroke-width="2" fill="none" stroke-linecap="round"/>'
         '<path d="M29.5 51 L34.5 51 L32 55Z" fill="#0b1220"/><path d="M32 55 L32 58 M32 58 Q29 60 27 58 M32 58 Q35 60 37 58" stroke="#334155" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
         '<path d="M14 40 L20 41 M13 44 L19 44 M50 40 L44 41 M51 44 L45 44" stroke="#94a3b8" stroke-width="1" stroke-linecap="round"/>')
    e = ('<defs><radialGradient id="q"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".9"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient></defs><circle cx="23.5" cy="35" r="7" fill="url(#q)"/><circle cx="40.5" cy="35" r="7" fill="url(#q)"/>'
         '<path d="M18 35 Q23.5 30.5 29 35 Q23.5 38.5 18 35Z" fill="#bae6fd" stroke="#0f172a" stroke-width=".9"/><path d="M46 35 Q40.5 30.5 35 35 Q40.5 38.5 46 35Z" fill="#bae6fd" stroke="#0f172a" stroke-width=".9"/>'
         '<circle cx="24" cy="34.8" r="1.8" fill="#0c4a6e"/><circle cx="40" cy="34.8" r="1.8" fill="#0c4a6e"/><circle cx="23.4" cy="34.2" r=".6" fill="#fff"/><circle cx="39.4" cy="34.2" r=".6" fill="#fff"/>')
    return S(b, g), S(e)

def fox():
    g = lg('o', '#fb923c', '#c2410c')
    b = ('<path d="M10 4 L27 20 L8 32Z" fill="url(#o)" stroke="#431407" stroke-width="1.3" stroke-linejoin="round"/><path d="M54 4 L37 20 L56 32Z" fill="url(#o)" stroke="#431407" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 4 L18 13 L12 17Z" fill="#1c0a03"/><path d="M54 4 L46 13 L52 17Z" fill="#1c0a03"/><path d="M13 20 L22 22 L12 28Z" fill="#fde7d3"/><path d="M51 20 L42 22 L52 28Z" fill="#fde7d3"/>'
         '<path d="M32 17 C45 17 57 25 59 36 L50 53 L40 55 L32 61 L24 55 L14 53 L5 36 C7 25 19 17 32 17Z" fill="url(#o)" stroke="#431407" stroke-width="1.5" stroke-linejoin="round"/>'
         '<path d="M5 36 L25 45 L14 53Z M59 36 L39 45 L50 53Z" fill="#fff7ed" stroke="#431407" stroke-width="1" stroke-linejoin="round"/><path d="M32 38 C39 38 42 47 32 61 C22 47 25 38 32 38Z" fill="#fff7ed" stroke="#9a3412" stroke-width="1"/>'
         '<circle cx="32" cy="55.5" r="2.7" fill="#140803"/><circle cx="31" cy="54.6" r=".8" fill="#fff" opacity=".7"/><path d="M32 58 L32 60 M32 60 Q29 62 27 60 M32 60 Q35 62 37 60" stroke="#431407" stroke-width="1" fill="none"/><path d="M16 32 Q22 29 27 33 M48 32 Q42 29 37 33" stroke="#7c2d12" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    e = ('<path d="M17.5 36 Q23 31.5 28.5 36 Q23 39.5 17.5 36Z" fill="#fef08a" stroke="#1c0a03" stroke-width=".9"/><path d="M46.5 36 Q41 31.5 35.5 36 Q41 39.5 46.5 36Z" fill="#fef08a" stroke="#1c0a03" stroke-width=".9"/>'
         '<ellipse cx="23" cy="35.8" rx="1" ry="2.6" fill="#111"/><ellipse cx="41" cy="35.8" rx="1" ry="2.6" fill="#111"/>')
    return S(b, g), S(e)

def cat():
    g = lg('p', '#ffe4f1', '#f9a8d4')
    b = ('<path d="M10 6 L25 20 L7 28Z" fill="url(#p)" stroke="#9d174d" stroke-width="1.3" stroke-linejoin="round"/><path d="M54 6 L39 20 L57 28Z" fill="url(#p)" stroke="#9d174d" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 11 L21 20 L11 24Z" fill="#f472b6"/><path d="M52 11 L43 20 L53 24Z" fill="#f472b6"/>'
         '<ellipse cx="32" cy="37" rx="22" ry="19" fill="url(#p)" stroke="#9d174d" stroke-width="1.5"/><ellipse cx="17" cy="43" rx="4.5" ry="3" fill="#fb7185" opacity=".55"/><ellipse cx="47" cy="43" rx="4.5" ry="3" fill="#fb7185" opacity=".55"/>'
         '<path d="M32 43 C30 41 27 42.5 28.5 44.5 L32 48 L35.5 44.5 C37 42.5 34 41 32 43Z" fill="#ec4899" stroke="#9d174d" stroke-width=".8"/><path d="M32 48 Q28.5 52 25 49 M32 48 Q35.5 52 39 49" stroke="#9d174d" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
         '<path d="M9 40 L1 38 M9 44 L1 46 M55 40 L63 38 M55 44 L63 46" stroke="#be185d" stroke-width="1.2" stroke-linecap="round"/>'
         '<path d="M8 12 L2 6 L3 17Z M8 12 L16 8 L14 17Z" fill="#e11d48" stroke="#881337" stroke-width="1" stroke-linejoin="round"/><circle cx="8" cy="12" r="2.4" fill="#fb7185" stroke="#881337" stroke-width="1"/>')
    e = ('<ellipse cx="22.5" cy="36" rx="5" ry="5.8" fill="#3b0764"/><ellipse cx="41.5" cy="36" rx="5" ry="5.8" fill="#3b0764"/><ellipse cx="22.5" cy="36.5" rx="3.4" ry="4.2" fill="#a855f7"/><ellipse cx="41.5" cy="36.5" rx="3.4" ry="4.2" fill="#a855f7"/>'
         '<circle cx="21" cy="34" r="1.8" fill="#fff"/><circle cx="40" cy="34" r="1.8" fill="#fff"/><circle cx="24" cy="38.4" r=".9" fill="#fff"/><circle cx="43" cy="38.4" r=".9" fill="#fff"/>')
    return S(b, g), S(e)

def bunny():
    g = lg('w', '#ffffff', '#e9d5ff')
    b = ('<g transform="rotate(-10 23 16)"><ellipse cx="23" cy="15" rx="6" ry="15" fill="url(#w)" stroke="#6b21a8" stroke-width="1.3"/><ellipse cx="23" cy="16" rx="3" ry="11" fill="#f9a8d4"/></g>'
         '<g transform="rotate(10 41 16)"><ellipse cx="41" cy="15" rx="6" ry="15" fill="url(#w)" stroke="#6b21a8" stroke-width="1.3"/><ellipse cx="41" cy="16" rx="3" ry="11" fill="#f9a8d4"/></g>'
         '<ellipse cx="32" cy="43" rx="19" ry="16" fill="url(#w)" stroke="#6b21a8" stroke-width="1.5"/><ellipse cx="17" cy="47" rx="4.5" ry="3" fill="#f9a8d4" opacity=".75"/><ellipse cx="47" cy="47" rx="4.5" ry="3" fill="#f9a8d4" opacity=".75"/>'
         '<path d="M29.5 45 L34.5 45 L32 48Z" fill="#ec4899" stroke="#9d174d" stroke-width=".8" stroke-linejoin="round"/><path d="M32 48 L32 51 M32 51 Q29 54 26 51 M32 51 Q35 54 38 51" stroke="#7e22ce" stroke-width="1.2" fill="none" stroke-linecap="round"/><rect x="30" y="52" width="4" height="4.4" rx="1" fill="#fff" stroke="#7e22ce" stroke-width=".8"/>'
         '<path d="M25 29 L32 33 L39 29 L39 36 L32 33 L25 36Z" fill="#f472b6" stroke="#9d174d" stroke-width="1" stroke-linejoin="round"/><circle cx="32" cy="32.8" r="2.2" fill="#fb7185" stroke="#9d174d" stroke-width="1"/>')
    e = ('<ellipse cx="24" cy="42" rx="3.1" ry="3.9" fill="#2e1065"/><ellipse cx="40" cy="42" rx="3.1" ry="3.9" fill="#2e1065"/><circle cx="23" cy="40.6" r="1.3" fill="#fff"/><circle cx="39" cy="40.6" r="1.3" fill="#fff"/><circle cx="25" cy="43.5" r=".6" fill="#fff"/><circle cx="41" cy="43.5" r=".6" fill="#fff"/>')
    return S(b, g), S(e)

def butterfly():
    g = lg('a', '#f9a8d4', '#a855f7') + lg('b', '#67e8f9', '#f472b6')
    b = ('<path d="M32 18 Q24 6 20 3 M32 18 Q40 6 44 3" stroke="#4c1d95" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="3.4" r="1.7" fill="#f472b6"/><circle cx="44" cy="3.4" r="1.7" fill="#f472b6"/>'
         '<ellipse cx="32" cy="36" rx="3" ry="15" fill="#4c1d95" stroke="#2e1065" stroke-width="1"/><circle cx="32" cy="21" r="4.4" fill="#5b21b6" stroke="#2e1065" stroke-width="1"/><circle cx="30.6" cy="20.4" r="1" fill="#fff"/><circle cx="33.6" cy="20.4" r="1" fill="#fff"/><path d="M32 30 L32 46 M30 36 L34 36 M30 41 L34 41" stroke="#a78bfa" stroke-width=".9"/>')
    e = ('<g><path d="M30 30 C16 6 1 12 4 28 C6 36 20 38 30 33Z" fill="url(#a)" stroke="#6b21a8" stroke-width="1.3" stroke-linejoin="round"/><path d="M30 36 C18 34 6 42 12 54 C18 60 29 49 30 40Z" fill="url(#b)" stroke="#6b21a8" stroke-width="1.3" stroke-linejoin="round"/><circle cx="14" cy="22" r="4.5" fill="#fff" opacity=".55"/><circle cx="12" cy="22" r="2" fill="#7c3aed" opacity=".8"/><circle cx="18" cy="48" r="3" fill="#fff" opacity=".5"/></g>'
         '<g transform="translate(64 0) scale(-1 1)"><path d="M30 30 C16 6 1 12 4 28 C6 36 20 38 30 33Z" fill="url(#a)" stroke="#6b21a8" stroke-width="1.3" stroke-linejoin="round"/><path d="M30 36 C18 34 6 42 12 54 C18 60 29 49 30 40Z" fill="url(#b)" stroke="#6b21a8" stroke-width="1.3" stroke-linejoin="round"/><circle cx="14" cy="22" r="4.5" fill="#fff" opacity=".55"/><circle cx="12" cy="22" r="2" fill="#7c3aed" opacity=".8"/><circle cx="18" cy="48" r="3" fill="#fff" opacity=".5"/></g>')
    return S(b), S(e, g)

def unicorn():
    g = lg('w', '#ffffff', '#e0e7ff') + lg('h', '#fde68a', '#d97706') + lg('m1', '#f9a8d4', '#c084fc') + lg('m2', '#67e8f9', '#a5b4fc')
    b = ('<path d="M7 20 C-1 30 2 46 10 56 C14 52 12 44 14 38 C10 34 8 26 7 20Z" fill="url(#m1)" stroke="#7e22ce" stroke-width="1.1"/><path d="M57 20 C65 30 62 46 54 56 C50 52 52 44 50 38 C54 34 56 26 57 20Z" fill="url(#m2)" stroke="#4f46e5" stroke-width="1.1"/>'
         '<path d="M12 17 L22 24 L10 30Z" fill="#fbcfe8" stroke="#9d174d" stroke-width="1.2" stroke-linejoin="round"/><path d="M52 17 L42 24 L54 30Z" fill="#fbcfe8" stroke="#9d174d" stroke-width="1.2" stroke-linejoin="round"/>'
         '<ellipse cx="32" cy="38" rx="16" ry="18" fill="url(#w)" stroke="#6b21a8" stroke-width="1.4"/><path d="M26 22 C22 14 24 8 20 4 C28 8 34 8 38 4 C36 10 40 16 38 22 C34 20 30 20 26 22Z" fill="url(#m1)" stroke="#7e22ce" stroke-width="1"/>'
         '<path d="M32 0 L26.5 20 L37.5 20Z" fill="url(#h)" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/><path d="M28.6 13 L36 10.6 M27.6 17 L37 14.4 M29.6 8.6 L34.6 7.2" stroke="#b45309" stroke-width="1"/>'
         '<path d="M24 46 C24 40 40 40 40 46 C40 54 36 57 32 57 C28 57 24 54 24 46Z" fill="#fff0f7" stroke="#9d174d" stroke-width="1"/><circle cx="29.6" cy="50" r=".8" fill="#be185d"/><circle cx="34.4" cy="50" r=".8" fill="#be185d"/><path d="M29.5 54 Q32 55.6 34.5 54" stroke="#9d174d" stroke-width="1" fill="none" stroke-linecap="round"/>'
         '<ellipse cx="20" cy="45" rx="3.6" ry="2.4" fill="#f9a8d4" opacity=".8"/><ellipse cx="44" cy="45" rx="3.6" ry="2.4" fill="#f9a8d4" opacity=".8"/>')
    e = ('<ellipse cx="25" cy="37.5" rx="3.6" ry="4.4" fill="#4c1d95"/><ellipse cx="39" cy="37.5" rx="3.6" ry="4.4" fill="#4c1d95"/><circle cx="24" cy="36" r="1.5" fill="#fff"/><circle cx="38" cy="36" r="1.5" fill="#fff"/><circle cx="26" cy="39.4" r=".7" fill="#fff"/><circle cx="40" cy="39.4" r=".7" fill="#fff"/>'
         '<path d="M20.5 33.6 L18 31.6 M21.6 32.4 L20 29.8 M43.5 33.6 L46 31.6 M42.4 32.4 L44 29.8" stroke="#4c1d95" stroke-width="1.2" stroke-linecap="round"/>')
    return S(b, g), S(e)

# key: (display name, blurb, price, head fn, palette, life-layer kind)
# palette: frame m1,m2,m3,dark,gem | plate p1,p2 | selected s1,s2 | accent a1,a2 | text | glow
STY = {
 'crestdragon':   ('Dragon crest 🐉', 'Gold frame, a dragon head that stirs', 520, dragon,   ('#fff1b8', '#e0a93a', '#8a5a12', '#3a1b05', '#ef4444'), ('#3a1410', '#1c0907'), ('#5a2218', '#2c100c'), ('#b91c1c', '#7f1d1d'), '#ffe9b0', '#fbbf24', 'blink'),
 'crestlion':     ('Lion crest 🦁',   'Golden mane that breathes',           520, lion,     ('#fff1b8', '#e8b34a', '#8a5a12', '#3a1b05', '#f59e0b'), ('#3b2a0a', '#1e1405'), ('#5b4010', '#2c1e08'), ('#b45309', '#78350f'), '#fff0b8', '#fbbf24', 'blink'),
 'crestwolf':     ('Wolf crest 🐺',   'Steel frame, glowing ice-blue eyes',  540, wolf,     ('#f1f8ff', '#9db9d6', '#3c5a7a', '#0f2236', '#38bdf8'), ('#0f2236', '#07121f'), ('#1a3a5a', '#0b1c30'), ('#0369a1', '#0c4a6e'), '#e0f2fe', '#7dd3fc', 'blink'),
 'crestfox':      ('Fox crest 🦊',    'Copper frame, a sly blinking fox',    520, fox,      ('#ffd9b8', '#d9803a', '#6b3314', '#2a1004', '#f97316'), ('#45200a', '#240e03'), ('#683410', '#34190a'), ('#c2410c', '#7c2d12'), '#ffe3c8', '#fb923c', 'blink'),
 'crestcat':      ('Kitty crest 🐱',  'Rose-gold frame, a sparkly-eyed kitty', 500, cat,    ('#ffe9ef', '#f0a3ba', '#a8526b', '#4a1230', '#fb7185'), ('#4a1236', '#260a1c'), ('#6e1c52', '#381030'), ('#db2777', '#9d174d'), '#ffe0f0', '#f9a8d4', 'blink'),
 'crestbunny':    ('Bunny crest 🐰',  'Lavender frame, a bright-eyed bunny', 500, bunny,    ('#f6eeff', '#bd93ec', '#5e3a94', '#241043', '#f472b6'), ('#34205a', '#1b0f33'), ('#4d3380', '#271750'), ('#9333ea', '#6b21a8'), '#f3e8ff', '#d8b4fe', 'blink'),
 'crestbutterfly':('Butterfly crest 🦋', 'Wings that flutter',               540, butterfly, ('#ffd9f3', '#e263b4', '#8a2870', '#340a30', '#a855f7'), ('#4a1450', '#240a2c'), ('#6e2078', '#381040'), ('#c026d3', '#86198f'), '#ffd9f6', '#f0abfc', 'flap'),
 'crestunicorn':  ('Unicorn crest 🦄', 'Rainbow mane and a golden horn',     580, unicorn,  ('#e6fffc', '#85dcd3', '#2f7f86', '#0a2f35', '#f0abfc'), ('#0f3a40', '#061f24'), ('#18545c', '#0a2d33'), ('#0d9488', '#115e59'), '#d8fffb', '#99f6e4', 'blink'),
}

def build():
    L = list(STY)
    sel = lambda suf='': ','.join(f'.bs-{k} .b{suf}' for k in L)
    css = ['/* GENERATED by scripts/gen-crest.py - do not edit by hand. v51 crest buttons: ornate frame (SVG border-image) + animated head emblem. */']
    css.append(f""":is({','.join('.bs-' + k for k in L)}) .b {{
  position: relative; overflow: visible; clip-path: none; box-sizing: border-box; min-height: 52px; line-height: 24px;
  border-style: solid; border-color: transparent; border-width: 14px 24px; border-radius: 0; border-image-slice: 14 24 14 24; border-image-width: 14px 24px 14px 24px; border-image-repeat: stretch;
  padding: 0 4px 0 46px !important; margin: 7px 0; text-align: left; font-weight: 800; letter-spacing: .2px; color: var(--tx); text-shadow: 0 1px 2px rgba(0,0,0,.85);
  background: linear-gradient(180deg, var(--p1), var(--p2)) padding-box; background-clip: padding-box; box-shadow: none; transform: none; transition: filter .15s;
}}
:is({','.join('.bs-' + k for k in L)}) .b.sel {{ --p1: var(--s1); --p2: var(--s2); filter: drop-shadow(0 0 5px var(--glow)) }}
:is({','.join('.bs-' + k for k in L)}) .b.ok {{ --p1: #0e4a2a; --p2: #062a17; --tx: #c9ffe0; filter: drop-shadow(0 0 6px #22c55e) }}
:is({','.join('.bs-' + k for k in L)}) .b.bad {{ --p1: #5a1414; --p2: #2e0808; --tx: #ffd6d6; filter: drop-shadow(0 0 6px #ef4444) }}
:is({','.join('.bs-' + k for k in L)}) .b.p {{ --p1: var(--a1); --p2: var(--a2); --tx: #fff; text-align: center; padding-left: 4px !important; filter: drop-shadow(0 0 6px var(--glow)) }}
:is({','.join('.bs-' + k for k in L)}) .b.p::before, :is({','.join('.bs-' + k for k in L)}) .b.p::after {{ display: none }}
:is({','.join('.bs-' + k for k in L)}) .b:hover {{ filter: brightness(1.12) drop-shadow(0 0 7px var(--glow)) }}
:is({','.join('.bs-' + k for k in L)}) .b::before, :is({','.join('.bs-' + k for k in L)}) .b::after {{
  content: ""; position: absolute; left: -6px; top: 50%; width: 48px; height: 48px; margin-top: -24px; background-repeat: no-repeat; background-position: center; background-size: contain; pointer-events: none; transform-origin: 50% 52%;
}}
:is({','.join('.bs-' + k for k in L)}) .b::before {{ background-image: var(--head); filter: drop-shadow(0 2px 2px rgba(0,0,0,.65)) }}
:is({','.join('.bs-' + k for k in L)}) .b::after {{ background-image: var(--life) }}
/* the head only moves on the first 10 buttons of a list (keeps long lists light) and wakes up when hovered / pressed */
:is({','.join('.bs-' + k for k in L)}) .b:nth-child(-n+10)::before {{ animation: crBob 3.4s ease-in-out infinite }}
:is({','.join('.bs-' + k for k in L)}) .b:nth-child(-n+10)::after {{ animation: crBob 3.4s ease-in-out infinite, crBlink 4.6s infinite }}
:is({','.join('.bs-' + k for k in L)}) .b:hover::before, :is({','.join('.bs-' + k for k in L)}) .b:active::before {{ animation: crLunge .6s ease-in-out infinite }}
:is({','.join('.bs-' + k for k in L)}) .b:hover::after, :is({','.join('.bs-' + k for k in L)}) .b:active::after {{ animation: crLunge .6s ease-in-out infinite, crGlare 1.1s ease-in-out infinite; filter: brightness(1.35) saturate(1.3) }}
.bs-crestbutterfly .b:nth-child(-n+10)::after {{ animation: crBob 3.4s ease-in-out infinite, crFlap 1.1s ease-in-out infinite }}
.bs-crestbutterfly .b:hover::after, .bs-crestbutterfly .b:active::after {{ animation: crLunge .6s ease-in-out infinite, crFlap .32s ease-in-out infinite; filter: brightness(1.15) }}
@keyframes crBob {{ 0%, 100% {{ transform: translateY(0) rotate(-2deg) }} 50% {{ transform: translateY(-2px) rotate(2deg) }} }}
@keyframes crLunge {{ 0%, 100% {{ transform: translate(0, 0) rotate(-4deg) scale(1) }} 35% {{ transform: translate(2px, -2px) rotate(5deg) scale(1.13) }} 70% {{ transform: translate(-1px, 1px) rotate(-6deg) scale(1.06) }} }}
@keyframes crBlink {{ 0%, 91%, 100% {{ scale: 1 1 }} 94.5% {{ scale: 1 .08 }} }}
@keyframes crGlare {{ 0%, 100% {{ scale: 1 1 }} 50% {{ scale: 1.08 .72 }} }}
@keyframes crFlap {{ 0%, 100% {{ scale: 1 1 }} 50% {{ scale: .38 1 }} }}
@media (prefers-reduced-motion: reduce) {{ :is({','.join('.bs-' + k for k in L)}) .b::before, :is({','.join('.bs-' + k for k in L)}) .b::after {{ animation: none !important }} }}
/* store cards / previews: smaller emblem, centred label */
.swb:is({','.join('.bs-' + k for k in L)}) .b {{ min-height: 40px; line-height: 14px; border-width: 11px 20px; border-image-width: 11px 20px 11px 20px; padding: 0 2px 0 22px !important; font-size: 11px; text-align: center }}
.swb:is({','.join('.bs-' + k for k in L)}) .b::before, .swb:is({','.join('.bs-' + k for k in L)}) .b::after {{ width: 34px; height: 34px; margin-top: -17px; left: -8px }}
""")
    for k, (n, bl, pr, fn, fr, pl, sl, ac, tx, gl, kind) in STY.items():
        head, life = fn()
        css.append(f""".bs-{k} .b, .swb.bs-{k} .b, .pvmock.bs-{k} .b {{ --p1: {pl[0]}; --p2: {pl[1]}; --s1: {sl[0]}; --s2: {sl[1]}; --a1: {ac[0]}; --a2: {ac[1]}; --tx: {tx}; --glow: {gl};
  border-image-source: {uri(frame(*fr))}; --head: {uri(head)}; --life: {uri(life)} }}""")
    return '\n'.join(css) + '\n'

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(__file__), '..', 'docs', 'css', 'crest.css')
    s = build(); open(out, 'w', encoding='utf-8').write(s); print('wrote', os.path.normpath(out), len(s), 'bytes')
    import json
    print(json.dumps({k: [v[0], v[1], v[2]] for k, v in STY.items()}, ensure_ascii=False))
