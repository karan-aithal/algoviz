# Which structs are list or tree nodes. Shared by sig.py and trace.py (in gdb).
import re

import gdb

# links that point backwards do not decide between a list and a tree
BACK_LINKS = {"prev", "previous", "parent", "back"}

MAP = re.compile(r"^std::(__cxx11::)?(unordered_)?map<")

_kinds = {}


def node_kind(t):
    """(data fields, link names, is tree) of a struct that points to its own kind, else None."""
    if t.code != gdb.TYPE_CODE_STRUCT or not t.tag:
        return None
    if t.tag not in _kinds:
        def own(p):
            p = p.strip_typedefs()
            return p.code == gdb.TYPE_CODE_PTR and p.target().strip_typedefs().tag == t.tag

        data, links, many = [], [], False
        for f in t.fields():
            if not f.name or not hasattr(f, "bitpos") or f.artificial or f.is_base_class:
                continue
            ft = f.type.strip_typedefs()
            vector = (ft.tag or "").startswith("std::vector<") and own(ft.template_argument(0))
            keyed = MAP.match(ft.tag or "") and own(ft.template_argument(1))
            if own(ft):
                links.append(f.name)
            elif vector or keyed or (ft.code == gdb.TYPE_CODE_ARRAY and own(ft.target())):
                links.append(f.name)
                many = True
            else:
                data.append(f)
        forward = [n for n in links if n not in BACK_LINKS]
        tree = many or bool({"left", "right"} & set(links)) or ("next" not in forward and len(forward) > 1)
        _kinds[t.tag] = (data, links, tree) if links else None
    return _kinds[t.tag]
