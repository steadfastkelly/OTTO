# Writes film.json, the unboxing film's keys (owner storyboard, 2026-12-09), for render_still.py.
# Millimetres in the page's space: x right, y away from the desktop camera, z up. Piece keys are
# [frame, dx, dy, dz, rx, ry, rz]: a move from where the piece ships, turned about its own centre.
# Scene A is one continuous move: the lid opens and every piece lands flat on the table. C is the flat lay. B, the dealer tile turning, now plays beside the tile turn in section 03 (owner, 2026-12-10).
import json, math, os
REST = {'tilepouch': (75, 56, 69.7), 'tray': (8.5, -27.4, 49.5), 'sleeve': (-72.5, 16.5, 58.5), 'dicepouch': (96.7, 35.4, 45),
        'die0': (73.5, -11.5, 48), 'die1': (96.5, -8.5, 48), 'dealer': (158, 16.5, 59.8),
        **{f'shuffler{i}': (-72.5, 16.5, 47.2 + 2.6 * i) for i in range(4)},
        **{f'rod{i}': (-83.2 if i % 2 == 0 else 83.2, -89 if i < 2 else -73, 58) for i in range(4)}}
TRAY = [n for n in REST if n not in ('tilepouch',)]
RISE = 100                      # the tray lifts clear of the rim with everything still in it
# Owner, 2026-12-10: every piece floats up and out of the box and lays flat on the table, landing where the flat lay (scene C) shows it,
# so the film runs straight into the flat lay's zoom out. CENTRE is each piece's measured centre as it ships, LAND its centre lying on
# the table: the flat lay's positions moved from its box at (-395, 62) to this film's box at the origin.
CENTRE = {'tilepouch': (0, -2.2, 66), 'tray': (0, 0, 49.9), 'sleeve': (-72.5, 16.5, 58.5), 'dicepouch': (86.6, 34.4, 47.6),
          'die0': (73.5, -11.5, 48), 'die1': (96.5, -8.5, 48), 'dealer': (158, 16.5, 58.5),
          **{f'shuffler{i}': (-72.5, 16.5, 47.25 + 2.5 * i) for i in range(4)},
          **{f'rod{i}': (-83.2 if i % 2 == 0 else 83.2, -89 if i < 2 else -73, 58) for i in range(4)}}
LAND = {'tilepouch': (856, 48, 4.5), 'tray': (437, 128, 12.9), 'sleeve': (933, -136, 2.5), 'dicepouch': (285, -39, 7.6),
        'die0': (343, -39, 8), 'die1': (371, -39, 8), 'dealer': (407, -39, 2.5),
        'shuffler3': (736, -134, 1.25), 'shuffler2': (730, -270, 1.25), 'shuffler1': (733, -273, 3.75), 'shuffler0': (736, -276, 6.25),
        **{f'rod{i}': (933, -272 - 20 * i, 3) for i in range(4)}}
# When each piece leaves the raised tray and when it is down: the sleeve before the shufflers under it, the top shuffler first.
GO = {'rod0': (112, 132), 'rod1': (112, 132), 'rod2': (112, 132), 'rod3': (112, 132), 'die0': (116, 136), 'die1': (118, 138),
      'dicepouch': (120, 140), 'dealer': (122, 142), 'sleeve': (126, 146),
      'shuffler3': (132, 152), 'shuffler2': (135, 155), 'shuffler1': (138, 158), 'shuffler0': (141, 161)}
SPIN = {'die0': .5, 'die1': -.4}
BACK = -(math.pi + math.asin(30 / 213))   # the lid folded flat behind the box, as in the flat lay
def move(n):
    cx, cy, cz = CENTRE[n]; x, y, z = LAND[n]; return x - cx, y - cy, z - cz
def unbox():
    acts = {'lid': {'pivot': 'origin', 'keys': [[24, 0, 0, 0], [59, 0, 0, 0, -1.7907, 0, 0], [150, 0, 0, 0, -1.7907, 0, 0], [172, 0, 0, 0, BACK, 0, 0]]}}
    for n, (a, b) in GO.items():   # up out of the tray, across at height (clear of the rim and the lid), then down flat
        dx, dy, dz = move(n); s = SPIN.get(n, 0)
        acts[n] = {'keys': [[96, 0, 0, 0], [112, 0, 0, RISE], [a, 0, 0, RISE], [a + 7, 0, 0, RISE + 120],
                            [b - 6, dx, dy, dz + 45, 0, 0, s], [b, dx, dy, dz, 0, 0, s]]}
    dx, dy, dz = move('tray')   # the empty tray last: up, out to the right, back, then down beside the box
    acts['tray'] = {'keys': [[96, 0, 0, 0], [112, 0, 0, RISE], [150, 0, 0, RISE], [157, 0, 0, RISE + 30], [165, dx, 0, RISE + 30],
                             [171, dx, dy, RISE + 30], [179, dx, dy, dz]]}
    # The tile pouch, folded flat on top, moves as a hand would lift it (owner, 2026-12-10: no hovering, nothing through the box): well clear
    # of the rim (walls are 72 mm, the pouch's underside rises to 121) and a little forward, away from the open lid's side flaps, across over the right wall, then down onto the table.
    dx, dy, dz = move('tilepouch')
    acts['tilepouch'] = {'keys': [[60, 0, 0, 0], [69, 0, -30, 60], [85, 420, -30, 60], [93, dx, dy, dz + 15], [97, dx, dy, dz]]}
    return acts
desk = unbox()
phone = unbox()
cam = lambda *k: [[f, list(p), list(t)] for f, p, t in k]
A = {'frames': 192, 'bounce': .6, 'light': {'at': [-350, -450, 1500], 'to': [0, 0, 0], 'size': 1500, 'power': 30},
     # Desktop widens to the whole landing and ends where the flat lay's camera starts (its box moved to this one's origin). Phone stays on the box
# while pieces float out of frame to the right, then ends over the box, where the flat lay's phone pan starts and finds them laid out.
     'camera': {'desktop': {'size': [1600, 1000], 'fov': 30, 'keys': cam(
                    (0, (560, -1250, 880), (0, 0, 40)), (23, (440, -980, 720), (0, 0, 40)), (59, (390, -900, 680), (20, 15, 80)),
                    (95, (660, -1400, 1350), (480, 0, 30)), (112, (580, -1350, 1300), (430, 0, 40)), (140, (520, -1300, 1450), (430, -30, 20)),
                    (165, (480, -1250, 1500), (415, -24, 10)), (191, (415, -962, 1800), (415, -24, 0)))},
                'phone': {'size': [1000, 1250], 'fov': 34, 'keys': cam(
                    (0, (340, -1120, 980), (0, 0, 40)), (23, (290, -930, 820), (0, 0, 40)), (59, (300, -1050, 920), (0, 20, 100)),
                    (100, (260, -1150, 1150), (60, -10, 90)), (160, (200, -1050, 1250), (60, -10, 60)), (191, (65, -25, 1050), (65, -24, 0)))}},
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
