#!/usr/bin/env python3
"""
Draws the store icons and splash marks for both app variants.

    pip install cairocffi
    python3 scripts/make-icons.py          # writes assets/resident/* and assets/guard/*

Resident = a house mark on deep green; Guard = a shield with a check on deep blue.
Outputs per variant (sizes follow Expo's icon guidance: 1024 px squares; the Android
adaptive foreground keeps the mark inside the central 66% safe zone):
    icon.png                     1024, full-bleed background + mark (iOS / store)
    adaptive-foreground.png      1024, transparent, mark in the safe zone
    adaptive-background.png      1024, solid background
    adaptive-monochrome.png      1024, white mark on transparent (Android 13 themed icons)
    splash-icon.png              1024, mark on transparent (expo-splash-screen draws the colour)
    favicon.png                  48
"""
import math
import os

import cairocffi as cairo

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', 'assets')

VARIANTS = {
    'resident': {'bg': (0x0B, 0x3D, 0x2E), 'accent': (0x7F, 0xD8, 0xA6), 'mark': 'house'},
    'guard': {'bg': (0x13, 0x31, 0x5C), 'accent': (0xFF, 0xC8, 0x57), 'mark': 'shield'},
}


def rgb(c, a=1.0):
    return (c[0] / 255, c[1] / 255, c[2] / 255, a)


def rounded_rect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def house(ctx, cx, cy, s, fg, accent):
    """House mark centred at (cx, cy), about s wide."""
    roof_top = cy - 0.46 * s
    eave = cy - 0.06 * s
    half = 0.5 * s
    body_half = 0.36 * s
    bottom = cy + 0.44 * s
    # roof
    ctx.set_source_rgba(*fg)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(cx - half, eave)
    ctx.line_to(cx, roof_top)
    ctx.line_to(cx + half, eave)
    ctx.close_path()
    ctx.fill()
    # body
    rounded_rect(ctx, cx - body_half, eave - 0.02 * s, 2 * body_half, bottom - eave + 0.02 * s, 0.05 * s)
    ctx.fill()
    # door (accent)
    if accent is not None:
        ctx.set_source_rgba(*accent)
        dw = 0.2 * s
        rounded_rect(ctx, cx - dw / 2, cy + 0.12 * s, dw, bottom - (cy + 0.12 * s), 0.04 * s)
        ctx.fill()
    else:
        # monochrome: cut the door out
        ctx.set_operator(cairo.OPERATOR_CLEAR)
        dw = 0.2 * s
        rounded_rect(ctx, cx - dw / 2, cy + 0.12 * s, dw, bottom - (cy + 0.12 * s) + 1, 0.04 * s)
        ctx.fill()
        ctx.set_operator(cairo.OPERATOR_OVER)


def shield(ctx, cx, cy, s, fg, accent):
    """Shield-with-check mark centred at (cx, cy), about s wide."""
    w = 0.86 * s
    top = cy - 0.48 * s
    shoulder = cy - 0.30 * s
    tip = cy + 0.52 * s
    ctx.set_source_rgba(*fg)
    ctx.move_to(cx, top)
    ctx.curve_to(cx + 0.22 * w, shoulder + 0.02 * s, cx + 0.42 * w, shoulder - 0.06 * s, cx + 0.5 * w, shoulder)
    ctx.curve_to(cx + 0.5 * w, cy + 0.10 * s, cx + 0.30 * w, cy + 0.36 * s, cx, tip)
    ctx.curve_to(cx - 0.30 * w, cy + 0.36 * s, cx - 0.5 * w, cy + 0.10 * s, cx - 0.5 * w, shoulder)
    ctx.curve_to(cx - 0.42 * w, shoulder - 0.06 * s, cx - 0.22 * w, shoulder + 0.02 * s, cx, top)
    ctx.close_path()
    ctx.fill()
    # check
    if accent is not None:
        ctx.set_source_rgba(*accent)
    else:
        ctx.set_operator(cairo.OPERATOR_CLEAR)
    ctx.set_line_width(0.11 * s)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(cx - 0.20 * s, cy + 0.02 * s)
    ctx.line_to(cx - 0.04 * s, cy + 0.18 * s)
    ctx.line_to(cx + 0.24 * s, cy - 0.14 * s)
    ctx.stroke()
    ctx.set_operator(cairo.OPERATOR_OVER)


MARKS = {'house': house, 'shield': shield}


def render(path, size, *, bg=None, mark=None, mark_scale=0.0, fg=(1, 1, 1, 1), accent=None):
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    ctx = cairo.Context(surface)
    if bg is not None:
        ctx.set_source_rgba(*bg)
        ctx.paint()
    if mark:
        MARKS[mark](ctx, size / 2, size / 2, mark_scale * size, fg, accent)
    surface.write_to_png(path)


def main():
    for name, v in VARIANTS.items():
        out = os.path.join(ASSETS, name)
        os.makedirs(out, exist_ok=True)
        bg = rgb(v['bg'])
        white = (1, 1, 1, 1)
        accent = rgb(v['accent'])
        render(os.path.join(out, 'icon.png'), 1024, bg=bg, mark=v['mark'], mark_scale=0.56, fg=white, accent=accent)
        # Adaptive icons are masked to a circle/squircle; keep the mark within the 66% safe zone.
        render(os.path.join(out, 'adaptive-foreground.png'), 1024, mark=v['mark'], mark_scale=0.40, fg=white, accent=accent)
        render(os.path.join(out, 'adaptive-background.png'), 1024, bg=bg)
        render(os.path.join(out, 'adaptive-monochrome.png'), 1024, mark=v['mark'], mark_scale=0.40, fg=white, accent=None)
        render(os.path.join(out, 'splash-icon.png'), 1024, mark=v['mark'], mark_scale=0.62, fg=white, accent=accent)
        render(os.path.join(out, 'favicon.png'), 48, bg=bg, mark=v['mark'], mark_scale=0.62, fg=white, accent=accent)
        print(f'{name}: wrote 6 images to {os.path.relpath(out)}')


if __name__ == '__main__':
    main()
