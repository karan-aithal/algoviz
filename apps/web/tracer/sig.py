# Runs inside gdb on a shared object built from solution.cpp: prints the user's
# functions with parameter names and types as one "SIGS <json>" line.
import json
import os
import re
import sys

import gdb

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nodes import SMART, node_kind  # noqa: E402

SCALARS = ("bool", "int", "char", "float")


def kind(t):
    if t.code in (gdb.TYPE_CODE_REF, gdb.TYPE_CODE_RVALUE_REF):
        return kind(t.target())
    t = t.unqualified().strip_typedefs().unqualified()
    c = t.code
    if c == gdb.TYPE_CODE_BOOL:
        return {"k": "bool", "cpp": "bool"}
    if c in (gdb.TYPE_CODE_INT, gdb.TYPE_CODE_CHAR):
        return {"k": "char" if t.sizeof == 1 else "int", "cpp": str(t)}
    if c == gdb.TYPE_CODE_FLT:
        return {"k": "float", "cpp": str(t)}
    if c == gdb.TYPE_CODE_PTR:
        target = t.target().strip_typedefs().unqualified()
        node = node_kind(target)
        # the harness links the nodes it builds with raw pointers
        if node and not any(f.name in node[1] and SMART.search(str(f.type.strip_typedefs())) for f in target.fields()):
            fields, links, tree = node
            data = next(({"name": f.name, "type": kind(f.type)} for f in fields
                         if kind(f.type)["k"] in SCALARS), None)
            return {"k": "node", "cpp": target.tag, "tree": tree, "links": links, "data": data}
        return {"k": "ptr", "of": kind(t.target())}
    if c == gdb.TYPE_CODE_STRUCT:
        tag = t.tag or ""
        if tag.startswith("std::vector<"):
            return {"k": "vector", "of": kind(t.template_argument(0))}
        if tag.startswith("std::__cxx11::basic_string<char,"):
            return {"k": "string"}
    return {"k": "other", "cpp": str(t)}


def main():
    lines, mine = set(), False
    for text in gdb.execute("info functions -n", to_string=True).splitlines():
        if text.startswith("File "):
            mine = text.rstrip(":").endswith("solution.cpp")
        elif mine:
            m = re.match(r"(\d+):", text)
            if m:
                lines.add(int(m.group(1)))

    found = {}
    for line in sorted(lines):
        for sal in gdb.decode_line(f"solution.cpp:{line}")[1] or []:
            block = gdb.block_for_pc(sal.pc)
            while block is not None and block.function is None:
                block = block.superblock
            if block is None:
                continue
            fn = block.function
            name = fn.name.split("(")[0]
            parts = name.split("::")
            # skip compiler-made functions, lambdas, operators, constructors
            if (name.startswith("_") or "<" in name or "operator" in name or parts[-1].startswith("~")
                    or (len(parts) > 1 and parts[-1] == parts[-2])):
                continue
            args = [s for s in block if s.is_argument]
            found[(name, fn.line)] = {
                "name": name,
                "line": fn.line,
                "member": any(s.name == "this" for s in args),
                "params": [{"name": s.name, "type": kind(s.type)} for s in args if s.name != "this"],
            }
    print("SIGS " + json.dumps(list(found.values())))


main()
