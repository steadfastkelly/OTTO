# Writes film.json, the unboxing film's keys (owner storyboard, 2026-12-09), for render_still.py.
# Millimetres in the page's space: x right, y away from the desktop camera, z up. Piece keys are
# [frame, dx, dy, dz, rx, ry, rz]: a move from where the piece ships, turned about its own centre.
# Scene A is one continuous move (beats 1 to 5), B the dealer tile turning, C the flat lay; the page fades between scenes.
import json, math, os
REST = {'tilepouch': (75, 56, 69.7), 'tray': (8.5, -27.4, 49.5), 'sleeve': (-72.5, 16.5, 58.5), 'dicepouch': (96.7, 35.4, 45),
        'die0': (73.5, -11.5, 48), 'die1': (96.5, -8.5, 48), 'dealer': (158, 16.5, 59.8),
        **{f'shuffler{i}': (-72.5, 16.5, 47.2 + 2.6 * i) for i in range(4)},
        **{f'rod{i}': (-83.2 if i % 2 == 0 else 83.2, -89 if i < 2 else -73, 58) for i in range(4)}}
TRAY = [n for n in REST if n not in ('tilepouch',)]
RISE = 130                      # the tray lifts clear of the rim
# Exploded view: every piece rises straight up from its own well and holds there, layered like a diagram, so each one can be named.
# Heights are the extra lift above the raised tray, in millimetres.
LIFT = {'tray': 0, **{f'rod{i}': 85 for i in range(4)}, 'die0': 150, 'die1': 150, 'dicepouch': 180, 'dealer': 230,
        **{f'shuffler{i}': 150 + 38 * i for i in range(4)}, 'sleeve': 330}
SPIN = {'die0': .5, 'die1': -.4}
def fan(scale=1):
    acts = {'lid': {'pivot': 'origin', 'keys': [[24, 0, 0, 0], [59, 0, 0, 0, -1.7907, 0, 0]]}}
    for i, n in enumerate(TRAY):
        up = RISE + LIFT[n] * scale
        go = 116 + 3 * min(6, int(LIFT[n] / 30))            # lower layers leave first
        keys = [[96, 0, 0, 0], [115, 0, 0, RISE], [go, 0, 0, RISE], [go + 26, 0, 0, up, 0, 0, SPIN.get(n, 0)],
                [160, 0, 0, up, 0, 0, SPIN.get(n, 0)], [180, 0, 400, up + 650, 0, 0, SPIN.get(n, 0)]]   # then lift away so the camera can look into the box
        acts[n] = {'keys': keys}
    return acts
desk = fan()
# The tile pouch lifts out folded, then stands on its gusset base and fills, zip along the top seam. Its eighth value is the fill.
UP, FULL, STAND = -math.pi / 2, 58 / 8, 13
desk['tilepouch'] = {'keys': [[60, 0, 0, 0, 0, 0, 0, 1], [72, 0, 0, 150, 0, 0, 0, 1], [95, 300, 120, STAND, UP, 0, .2, FULL]]}
phone = fan(1.3)
phone['tilepouch'] = {'keys': [[60, 0, 0, 0, 0, 0, 0, 1], [72, 0, 0, 150, 0, 0, 0, 1], [95, 30, -255, STAND, UP, 0, .12, FULL], [160, 30, -255, STAND, UP, 0, .12, FULL], [178, 520, -255, STAND, UP, 0, .12, FULL]]}   # clears the foreground before the camera looks in
cam = lambda *k: [[f, list(p), list(t)] for f, p, t in k]
A = {'frames': 192, 'bounce': .6, 'light': {'at': [-350, -450, 1500], 'to': [0, 0, 0], 'size': 1500, 'power': 30},
     'camera': {'desktop': {'size': [1600, 1000], 'fov': 30, 'keys': cam(
                    (0, (560, -1250, 880), (0, 0, 40)), (23, (440, -980, 720), (0, 0, 40)), (59, (390, -900, 680), (20, 15, 80)),
                    (95, (400, -960, 700), (70, 10, 80)), (115, (360, -1000, 720), (30, 0, 140)), (145, (430, -1000, 1020), (20, 0, 290)),
                    (160, (250, -1060, 1000), (20, 0, 290)), (180, (140, -420, 720), (0, -10, 20)), (191, (60, -300, 560), (0, -5, 15)))},
                'phone': {'size': [1000, 1250], 'fov': 34, 'keys': cam(
                    (0, (340, -1120, 980), (0, 0, 40)), (23, (290, -930, 820), (0, 0, 40)), (59, (300, -1050, 920), (0, 20, 100)),
                    (95, (280, -1150, 980), (20, -60, 80)), (115, (250, -1200, 1000), (20, 0, 160)), (145, (300, -1150, 1300), (20, 0, 330)),
                    (160, (300, -1150, 1300), (20, 0, 330)), (180, (80, -330, 760), (0, -10, 20)), (191, (40, -230, 600), (0, -5, 15)))}},
     'actors': {}, 'desktop_actors': desk, 'phone_actors': phone,
     'labels': ['box', 'lid', 'tilepouch', 'tray', 'sleeve', 'shuffler1', 'dicepouch', 'rod1', 'dealer', 'pack1', 'pack3']}
B = {'frames': 72, 'bounce': .8, 'light': {'at': [-140, -200, 280], 'to': [0, 0, 24], 'size': 320, 'power': 40},
     # The tile's faces reflect what is around the camera: a dark card behind it, a softbox strip up and to the right, so the bronze reads as metal.
     'flags': [{'at': [0, -420, 30], 'to': [0, 0, 24], 'size': 500}, {'at': [220, -260, 200], 'to': [0, 0, 24], 'size': 160, 'glow': 25},
               {'at': [-260, -200, 60], 'to': [0, 0, 24], 'size': 120, 'glow': 10}],
     'polish': .16,
     'camera': {'desktop': {'size': [1600, 1000], 'fov': 22, 'fstop': 8, 'focus': 'dealer', 'keys': cam((0, (-30, -112, 38), (0, 0, 26)), (71, (30, -112, 38), (0, 0, 26)))},
                'phone': {'size': [1000, 1250], 'fov': 24, 'fstop': 8, 'focus': 'dealer', 'keys': cam((0, (-20, -100, 36), (0, 0, 26)), (71, (20, -100, 36), (0, 0, 26)))}},
     'actors': {'dealer': {'keys': [[0, 0, 0, 22, math.pi / 2, 0, 0], [71, 0, 0, 22, math.pi / 2, 0, 2 * math.pi]]}}, 'labels': ['dealer']}
C = {'frames': 48, 'light': {'at': [-400, -350, 2300], 'to': [20, 38, 0], 'size': 2200, 'power': 55},
     'camera': {'desktop': {'size': [1600, 1000], 'fov': 25, 'keys': cam((0, (20, -900, 1800), (20, 20, 0)), (47, (20, 8, 2350), (20, 20, 0)))},
                'phone': {'size': [1000, 1250], 'fov': 34, 'keys': cam((0, (-330, 37, 1050), (-330, 38, 0)), (47, (330, 37, 1050), (330, 38, 0)))}},
     'actors': {}, 'labels': []}
json.dump({'scenes': {'A': A, 'B': B, 'C': C}}, open(os.path.join(os.path.dirname(__file__) or '.', 'film.json'), 'w'), indent=1)
