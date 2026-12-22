"""렌더링된 에셋을 .ktheme 와 서명 전 APK 로 묶는다.
사용법: python3 pack.py <렌더 폴더> <v2 apk> <출력 폴더>
APK 는 v2 의 코드/레이아웃을 그대로 쓰고 이미지, 색상, 이름, 패키지명만 바꾼다."""
import os, struct, sys, zipfile, zlib

src, base, out = sys.argv[1:4]
here = os.path.dirname(os.path.abspath(__file__))
OLD, NEW = 'com.kakao.talk.theme.apchin', 'com.kakao.talk.theme.apchin3'
NAME = {'압친': '압친 3.0', 'Apply Now': '테마 적용하기', 'Install KakaoTalk': '카카오톡 설치하기'}

BG, INK, SUB, COB, PALE = 0xFFF6FAFB, 0xFF0D0F16, 0xFF4A585E, 0xFF2233E6, 0xFFE6F0F2
DEEP, LIME, WHITE = 0xFF1725B8, 0xFF6FFB3C, 0xFFFFFFFF
COLORS = {
    'actionButtonBorderColor': 0x24000000, 'actionButtonPressedColor': PALE, 'statusBarColor': BG,
    'theme_background_color': BG, 'theme_header_cell_color': BG, 'theme_header_color': INK,
    'theme_body_cell_border_color': 0x140D0F16, 'theme_body_cell_color': 0x00F6FAFB,
    'theme_body_cell_pressed_color': 0x142233E6, 'theme_body_secondary_cell_color': PALE,
    'theme_title_color': INK, 'theme_title_pressed_color': INK, 'theme_section_title_color': SUB,
    'theme_description_color': SUB, 'theme_description_pressed_color': SUB,
    'theme_paragraph_color': SUB, 'theme_paragraph_pressed_color': SUB,
    'theme_chatroom_background_color': 0xFFB4D5DA, 'theme_chatroom_bubble_me_color': WHITE,
    'theme_chatroom_bubble_you_color': INK, 'theme_chatroom_unread_count_color': COB,
    'theme_chatroom_input_bar_background_color': BG, 'theme_chatroom_input_bar_color': SUB,
    'theme_chatroom_input_bar_menu_button_color': 0x142233E6, 'theme_chatroom_input_bar_menu_icon_color': INK,
    'theme_chatroom_input_bar_send_button_color': COB, 'theme_chatroom_input_bar_send_icon_color': LIME,
    'theme_direct_share_background_color': BG, 'theme_direct_share_button_color': COB, 'theme_direct_share_color': INK,
    'theme_feature_browse_tab_color': SUB, 'theme_feature_browse_tab_focused_color': COB,
    'theme_feature_primary_color': COB, 'theme_feature_primary_pressed_color': COB,
    'theme_maintab_cell_color': WHITE, 'theme_notification_background_color': BG,
    'theme_notification_background_pressed_color': PALE, 'theme_notification_color': INK,
    'theme_passcode_background_color': COB, 'theme_passcode_color': WHITE,
    'theme_passcode_keypad_background_color': DEEP, 'theme_passcode_keypad_color': WHITE,
    'theme_passcode_keypad_pressed_background_color': LIME, 'theme_passcode_keypad_pressed_color': INK,
    'theme_passcode_pattern_line_color': LIME, 'theme_tab_bannerbadge_background_color': COB,
    'theme_tab_lightbannerbadge_background_color': LIME,
}
# 9-patch: (늘어나는 x, 늘어나는 y, 안쪽 여백 좌/우/상/하), 단위 px @3x
NINE = {'me_01': ((54, 57), (99, 102), (39, 57, 72, 24)), 'me_02': ((54, 57), (51, 54), (39, 57, 24, 24)),
        'you_01': ((132, 135), (99, 102), (57, 39, 72, 24)), 'you_02': ((72, 75), (51, 54), (57, 39, 24, 24)),
        'cell': ((700, 741), (60, 151), (0, 0, 0, 0))}


def read_pool(b, at):
    n, _, flags, start, _ = struct.unpack_from('<5I', b, at + 8)
    utf8, res = bool(flags & 256), []
    for o in struct.unpack_from(f'<{n}I', b, at + 28):
        q = at + start + o
        def ln(q):
            if utf8:
                v = b[q]; return (((v & 127) << 8) | b[q + 1], q + 2) if v & 128 else (v, q + 1)
            v, = struct.unpack_from('<H', b, q); return v, q + 2
        c, q = ln(q)
        if utf8:
            c, q = ln(q); res.append(b[q:q + c].decode())
        else:
            res.append(b[q:q + 2 * c].decode('utf-16-le'))
    return res, utf8, flags


def write_pool(b, at, repl):
    """at 위치의 문자열 풀을 치환해서 새 청크를 돌려준다."""
    strs, utf8, flags = read_pool(b, at)
    assert struct.unpack_from('<I', b, at + 12)[0] == 0, 'styled pool'
    missing = set(repl) - set(strs); assert not missing, missing
    data, offs = b'', []
    for s in (repl.get(s, s) for s in strs):
        offs.append(len(data)); u16 = len(s.encode('utf-16-le')) // 2
        if utf8:
            e = s.encode(); ln = lambda v: bytes([v]) if v < 128 else bytes([128 | v >> 8, v & 255])
            data += ln(u16) + ln(len(e)) + e + b'\0'
        else:
            data += struct.pack('<H', u16) + s.encode('utf-16-le') + b'\0\0'
    data += b'\0' * (-len(data) % 4)
    start = 28 + 4 * len(strs)
    return struct.pack('<HHI5I', 1, 28, start + len(data), len(strs), 0, flags & ~1, start, 0) + struct.pack(f'<{len(offs)}I', *offs) + data


def patch_arsc(b):
    b = bytearray(b); hs, = struct.unpack_from('<H', b, 2)
    osz, = struct.unpack_from('<I', b, hs + 4)
    b[hs:hs + osz] = write_pool(bytes(b), hs, NAME)
    struct.pack_into('<I', b, 4, len(b))
    pk = hs + struct.unpack_from('<I', b, hs + 4)[0]
    assert b[pk + 12:pk + 268].decode('utf-16-le').rstrip('\0') == OLD
    b[pk + 12:pk + 268] = NEW.encode('utf-16-le').ljust(256, b'\0')
    tstr, _, kstr = struct.unpack_from('<3I', b, pk + 268)
    types, keys = read_pool(b, pk + tstr)[0], read_pool(b, pk + kstr)[0]
    p, done = pk + struct.unpack_from('<H', b, pk + 2)[0], set()
    while p < len(b):
        t, h, sz = struct.unpack_from('<HHI', b, p)
        if t == 0x201 and types[b[p + 8] - 1] == 'color':
            assert b[p + 9] == 0, 'sparse/offset16'
            n, st = struct.unpack_from('<II', b, p + 12)
            for o in struct.unpack_from(f'<{n}I', b, p + h):
                if o == 0xFFFFFFFF: continue
                e = p + st + o; _, fl, key = struct.unpack_from('<HHI', b, e)
                assert not fl & 9, 'complex/compact'
                if keys[key] in COLORS:
                    b[e + 11] = 0x1C; struct.pack_into('<I', b, e + 12, COLORS[keys[key]]); done.add(keys[key])
                else:
                    assert keys[key].endswith('_selector'), keys[key]
        p += sz
    assert done == set(COLORS), set(COLORS) - done
    return bytes(b)


def patch_manifest(b):
    b = bytearray(b); osz, = struct.unpack_from('<I', b, 12)
    b[8:8 + osz] = write_pool(bytes(b), 8, {OLD: NEW, '1.0': '3.0'})
    struct.pack_into('<I', b, 4, len(b))
    names, p, done = read_pool(b, 8)[0], 8, set()
    while p < len(b):
        t, _, sz = struct.unpack_from('<HHI', b, p)
        if t == 0x102:
            st, _, cnt = struct.unpack_from('<HHH', b, p + 24)
            for i in range(cnt):
                a = p + 16 + st + 20 * i; k = names[struct.unpack_from('<I', b, a + 4)[0]]
                v = {'versionCode': 300, 'debuggable': 0}.get(k)
                if v is not None: struct.pack_into('<I', b, a + 16, v); done.add(k)
        p += sz
    assert done == {'versionCode', 'debuggable'}
    return bytes(b)


def nine(png, key):
    (x0, x1), (y0, y1), pad = NINE[key]
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    body = struct.pack('>4B2I4iI', 1, 2, 2, 9, 0, 0, *pad, 0) + struct.pack('>4i9I', x0, x1, y0, y1, *[1] * 9)
    return png[:33] + chunk(b'npOl', struct.pack('<4ifI', 0, 0, 0, 0, 0.0, 255)) + chunk(b'npTc', body) + png[33:]


os.makedirs(out, exist_ok=True)
zin = zipfile.ZipFile(base)
with zipfile.ZipFile(f'{out}/unsigned.apk', 'w') as z:
    for i in zin.infolist():
        n = i.filename
        if n.startswith('META-INF/'): continue
        d = zin.read(n)
        if n.endswith('.png'):
            d = open(f'{src}/android/{n}', 'rb').read()
            if n.endswith('.9.png'): d = nine(d, next(k for k in NINE if k in n))
        elif n == 'resources.arsc': d = patch_arsc(d)
        elif n == 'AndroidManifest.xml': d = patch_manifest(d)
        info = zipfile.ZipInfo(n, (2026, 1, 1, 0, 0, 0)); info.compress_type = i.compress_type
        if i.compress_type == 0:  # 무압축 항목은 4바이트 정렬 (안 하면 Android 11+ 설치 실패)
            pad = -(z.fp.tell() + 30 + len(n.encode()) + 4) % 4
            info.extra = struct.pack('<HH', 0xD935, pad) + b'\0' * pad
        z.writestr(info, d)

with zipfile.ZipFile(f'{out}/apchin-theme-v3.ktheme', 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(f'{here}/KakaoTalkTheme.css', 'KakaoTalkTheme.css')
    for f in sorted(os.listdir(f'{src}/ios/Images')): z.write(f'{src}/ios/Images/{f}', f'Images/{f}')
