#!/usr/bin/env python3
"""Generates docs/css/anime.css: comic-style buttons built on classic anime tropes (original designs, no characters or logos).
Run: python3 scripts/gen-anime.py"""
import os
STY = {  # key: (label, blurb, price)
 'ninja':   ('Shinobi scroll 🥷', 'Ink scroll: smoke poofs, flying shuriken, a log swap', 440),
 'warrior': ('Golden warrior ⚡', 'Spiky gold aura, lightning and a power surge', 520),
 'bounty':  ('Pirate bounty 🏴‍☠️', 'Wanted poster with a stretchy rubber punch', 460),
 'magical': ('Moon magic 🌙', 'Transformation sparkles, hearts and a crescent moon', 480),
 'mecha':   ('Mecha alert 🤖', 'Warning stripes, lock-on reticle and shield ripples', 500),
 'slash':   ('Soul slash 🗡️', 'Ink-black manga panel with katana slashes', 460),
 'checker': ('Breathing blade 🌊', 'Checkered pattern with water and flame swirls', 480),
 'isekai':  ('RPG window 📜', 'Status window: damage numbers, level up, magic circle', 440),
}
BASE = ":is(%s) .b { position: relative; font-weight: 800; letter-spacing: .2px; text-shadow: none; transition: filter .15s; background: var(--ov, linear-gradient(transparent, transparent)), var(--bg) }\n"
STATES = """:is({L}) .b.sel {{ --ov: linear-gradient(rgba(255,255,255,.2), rgba(255,255,255,.2)) }}
:is({L}) .b.ok {{ --ov: linear-gradient(rgba(34,197,94,.55), rgba(34,197,94,.55)) }}
:is({L}) .b.bad {{ --ov: linear-gradient(rgba(239,68,68,.55), rgba(239,68,68,.55)) }}
:is({L}) .b.p {{ --ov: linear-gradient(rgba(255,214,10,.28), rgba(255,214,10,.28)); text-align: center }}
:is({L}) .b:hover {{ filter: brightness(1.08) }}
"""
CSS = {
'ninja': """.bs-ninja .b, .swb.bs-ninja .b, .pvmock.bs-ninja .b { --bg: linear-gradient(90deg, #7b4a1e 0, #c2813f 7px, #7b4a1e 14px, transparent 14px calc(100% - 14px), #7b4a1e calc(100% - 14px), #c2813f calc(100% - 7px), #7b4a1e 100%), linear-gradient(#f6e7bd, #e7d095 55%, #d9bd7c); color: #3b2410; border: 2px solid #5b3a14; border-radius: 6px; padding-left: 26px !important; padding-right: 38px !important; box-shadow: 0 3px 0 #4a2f10; font-family: Georgia, 'Times New Roman', serif }
.bs-ninja .b::after { content: ""; position: absolute; right: 18px; top: 50%; width: 15px; height: 15px; margin-top: -7px; background: #111; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); opacity: .85 }
.bs-ninja .b.p::after { display: none }""",
'warrior': """.bs-warrior .b, .swb.bs-warrior .b, .pvmock.bs-warrior .b { --bg: linear-gradient(180deg, #25389a, #0e1745); color: #ffe27a; padding-top: 18px !important; border: 0; border-radius: 0; text-shadow: 0 2px 0 #000, 0 0 8px rgba(251,191,36,.6); box-shadow: inset 0 0 0 2px #fbbf24, inset 0 -10px 18px rgba(251,191,36,.25);
  clip-path: polygon(0 26%, 3% 8%, 6% 24%, 10% 0, 14% 22%, 19% 6%, 23% 24%, 28% 2%, 32% 22%, 37% 8%, 41% 24%, 46% 0, 50% 22%, 55% 6%, 59% 24%, 64% 2%, 68% 22%, 73% 8%, 77% 24%, 82% 0, 86% 22%, 91% 6%, 95% 24%, 98% 8%, 100% 26%, 100% 100%, 0 100%) }
.bs-warrior .b::after { content: "⚡"; position: absolute; right: 12px; top: 55%; transform: translateY(-50%); font-size: 16px }
.bs-warrior .b.p::after { display: none }""",
'bounty': """.bs-bounty .b, .swb.bs-bounty .b, .pvmock.bs-bounty .b { --bg: radial-gradient(circle at 20% 30%, rgba(120,70,20,.18), transparent 40%), radial-gradient(circle at 80% 70%, rgba(120,70,20,.16), transparent 40%), linear-gradient(#f0d9a3, #dfc287); color: #4a2a0c; border: 0; border-radius: 0; font-family: Georgia, 'Times New Roman', serif; text-transform: uppercase; letter-spacing: .6px; padding-right: 44px !important; box-shadow: inset 0 0 0 3px #8a5a24, inset 0 0 0 5px #efd9a6, inset 0 0 0 6px #8a5a24;
  clip-path: polygon(0 4px, 3% 0, 7% 4px, 11% 0, 16% 4px, 21% 0, 27% 4px, 33% 0, 39% 4px, 45% 0, 52% 4px, 58% 0, 64% 4px, 71% 0, 77% 4px, 84% 0, 90% 4px, 96% 0, 100% 4px, 100% calc(100% - 4px), 96% 100%, 90% calc(100% - 4px), 84% 100%, 77% calc(100% - 4px), 71% 100%, 64% calc(100% - 4px), 58% 100%, 52% calc(100% - 4px), 45% 100%, 39% calc(100% - 4px), 33% 100%, 27% calc(100% - 4px), 21% 100%, 16% calc(100% - 4px), 11% 100%, 7% calc(100% - 4px), 3% 100%, 0 calc(100% - 4px)) }
.bs-bounty .b::after { content: "👒"; position: absolute; right: 12px; top: 50%; transform: translateY(-50%) rotate(12deg); font-size: 20px }
.bs-bounty .b.p::after { display: none }""",
'magical': """.bs-magical .b, .swb.bs-magical .b, .pvmock.bs-magical .b { --bg: radial-gradient(circle at 12% 30%, #fff 1.4px, transparent 2px), radial-gradient(circle at 46% 74%, #fff 1.2px, transparent 2px), radial-gradient(circle at 84% 26%, #fff 1.6px, transparent 2.2px), linear-gradient(100deg, #ff9ed2, #d9b3ff 55%, #9fd8ff); color: #5b1a63; border: 3px solid #fff; border-radius: 999px; box-shadow: 0 0 0 2px #f472b6, 0 5px 16px rgba(244,114,182,.55); text-shadow: 0 1px 0 rgba(255,255,255,.8); padding-right: 40px !important }
.bs-magical .b::after { content: "🌙"; position: absolute; right: 16px; top: 50%; transform: translateY(-50%); font-size: 16px }
.bs-magical .b.p::after { display: none }""",
'mecha': """.bs-mecha .b, .swb.bs-mecha .b, .pvmock.bs-mecha .b { --bg: repeating-linear-gradient(45deg, #facc15 0 6px, #111 6px 12px) top/100% 5px no-repeat, linear-gradient(180deg, #2b3340, #141922); color: #fdba74; border: 0; border-left: 6px solid #f97316; border-radius: 0; font-family: 'Courier New', ui-monospace, monospace; text-transform: uppercase; letter-spacing: 1px; padding-top: 14px !important; padding-right: 54px !important; box-shadow: inset 0 0 0 1px rgba(253,186,116,.35);
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px) }
.bs-mecha .b::after { content: "● RDY"; position: absolute; right: 12px; top: 58%; transform: translateY(-50%); font-size: 9px; letter-spacing: 1px; color: #4ade80 }
.bs-mecha .b.p::after { display: none }""",
'slash': """.bs-slash .b, .swb.bs-slash .b, .pvmock.bs-slash .b { --bg: radial-gradient(circle, rgba(0,0,0,.18) 1px, transparent 1.6px) 0 0/6px 6px, linear-gradient(115deg, transparent 0 84%, #dc2626 84% 86.5%, transparent 86.5%), #fafafa; color: #111; border: 3px solid #111; border-radius: 0; font-style: italic; text-transform: uppercase; box-shadow: 4px 4px 0 #111; padding-right: 40px !important;
  clip-path: polygon(0 0, 100% 0, 98% 50%, 100% 100%, 0 100%, 2% 50%) }
.bs-slash .b::after { content: "🗡️"; position: absolute; right: 12px; top: 50%; transform: translateY(-50%) rotate(20deg); font-size: 16px }
.bs-slash .b.p::after { display: none }""",
'checker': """.bs-checker .b, .swb.bs-checker .b, .pvmock.bs-checker .b { --bg: linear-gradient(90deg, transparent, rgba(0,0,0,.62) 14% 86%, transparent), conic-gradient(#14803c 25%, #0d0d0d 0 50%, #14803c 0 75%, #0d0d0d 0) 0 0/20px 20px; color: #fff; border: 2px solid #34d399; border-radius: 8px; text-shadow: 0 1px 2px #000; padding-right: 40px !important }
.bs-checker .b::after { content: "🌊"; position: absolute; right: 14px; top: 50%; transform: translateY(-50%); font-size: 16px }
.bs-checker .b.p::after { display: none }""",
'isekai': """.bs-isekai .b, .swb.bs-isekai .b, .pvmock.bs-isekai .b { --bg: linear-gradient(90deg, #22c55e 0 72%, rgba(0,0,0,.35) 72%) left bottom/100% 4px no-repeat, linear-gradient(180deg, rgba(37,66,160,.96), rgba(18,32,98,.96)); color: #e0f2fe; border: 3px double #93c5fd; border-radius: 8px; box-shadow: 0 0 12px rgba(96,165,250,.45), inset 0 0 14px rgba(147,197,253,.18); text-shadow: 0 1px 2px #000; padding-right: 44px !important }
.bs-isekai .b::after { content: "LV.99"; position: absolute; right: 10px; top: 50%; transform: translateY(-50%); font: 800 9px ui-monospace, monospace; color: #fde68a; letter-spacing: .5px }
.bs-isekai .b.p::after { display: none }""",
}
def build():
    L = ','.join('.bs-' + k for k in STY)
    out = ['/* GENERATED by scripts/gen-anime.py - v54 comic-style buttons built on classic anime tropes (original art, no characters or logos). */']
    out.append(BASE % L); out.append(STATES.format(L=L))
    out.append(f":is({L}) .b {{ min-height: 46px }}\n.swb:is({L}) .b {{ min-height: 34px; font-size: 11px; padding: 6px 28px 6px 14px !important; text-align: center }}\n.swb:is({L}) .b::after {{ transform: translateY(-50%) scale(.8) }}\n")
    for k in STY: out.append(CSS[k])
    return '\n'.join(out) + '\n'
if __name__ == '__main__':
    p = os.path.join(os.path.dirname(__file__), '..', 'docs', 'css', 'anime.css'); open(p, 'w', encoding='utf-8').write(build()); print('wrote', os.path.normpath(p))
