#!/usr/bin/env python3
"""Compile po/*.po into locale/<lang>/LC_MESSAGES/<domain>.mo.

Minimal pure-Python .mo writer (no gettext/msgfmt dependency), for the
simple .po files in this project: single msgid/msgstr pairs, no plurals,
no msgctxt. Usage:

    python3 tools/compile-translations.py
"""

import ast
import os
import re
import struct
import sys

DOMAIN = "muse-assistant@koshnarek.com"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def parse_po(path):
    """Return {msgid: msgstr} from a .po file."""
    text = open(path, encoding="utf-8").read()
    messages = {}
    # Split into entries on blank lines; each entry has msgid/msgstr lines.
    entries = re.split(r"\n\s*\n", text)
    for entry in entries:
        if "msgid" not in entry:
            continue
        strings = {}

        def collect(kind):
            parts = []
            # msgid "..." possibly followed by continuation "..." lines
            m = re.search(rf'^{kind}\s+((?:"(?:[^"\\]|\\.)*"\s*)+)', entry,
                          re.MULTILINE)
            if not m:
                return None
            for lit in re.findall(r'"(?:[^"\\]|\\.)*"', m.group(1)):
                parts.append(ast.literal_eval(lit))
            return "".join(parts)

        msgid = collect("msgid")
        msgstr = collect("msgstr")
        if msgid is not None and msgstr is not None:
            messages[msgid] = msgstr
    return messages


def write_mo(messages, path):
    keys = sorted(messages)
    ids = b""
    strs = b""
    offsets = []
    for key in keys:
        id_bytes = key.encode("utf-8")
        str_bytes = messages[key].encode("utf-8")
        offsets.append((len(ids), len(id_bytes), len(strs), len(str_bytes)))
        ids += id_bytes + b"\0"
        strs += str_bytes + b"\0"
    n = len(keys)
    keystart = 7 * 4 + 16 * n
    valuestart = keystart + len(ids)
    output = struct.pack(
        "Iiiiiii", 0x950412DE, 0, n, 7 * 4, 7 * 4 + 8 * n, 0, 0)
    for o1, l1, _o2, _l2 in offsets:
        output += struct.pack("ii", l1, keystart + o1)
    for _o1, _l1, o2, l2 in offsets:
        output += struct.pack("ii", l2, valuestart + o2)
    output += ids + strs
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(output)
    return n


def main():
    po_dir = os.path.join(HERE, "po")
    compiled = 0
    for name in sorted(os.listdir(po_dir)):
        if not name.endswith(".po"):
            continue
        lang = name[:-3]
        messages = parse_po(os.path.join(po_dir, name))
        # Skip the header entry (empty msgid) from the count check only;
        # it is kept in the .mo as the metadata entry.
        out = os.path.join(
            HERE, "locale", lang, "LC_MESSAGES", DOMAIN + ".mo")
        n = write_mo(messages, out)
        print(f"{name}: {n} messages -> {out}")
        compiled += 1
    if not compiled:
        print("no .po files found", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
