# Runs inside gdb (see plugin.ts). Writes one JSON record per executed line of
# solution.cpp to trace.jsonl: the program state *before* that line runs.
# Env: ENTRY (function to break on), AV (harness-owned input globals), MAX_STEPS.
import itertools
import json
import os
import re
import sys

import gdb

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nodes import SMART, node_kind, pointee  # noqa: E402

USER = "solution.cpp"
CAP, DEPTH = 200, 4
MAX_STEPS = int(os.environ.get("MAX_STEPS", "2000"))
MAX_BYTES = 8 << 20
SET_TYPE = re.compile(r"^std::(__cxx11::)?(unordered_)?(multi)?set<")
# drawn by their access order, not as plain lists
ADAPTER = re.compile(r"^std::(__cxx11::)?(stack|queue|priority_queue|deque|list|forward_list)<")
AS = {"priority_queue": "heap", "forward_list": "list"}
# code and random generators: their insides say nothing about the program
HIDDEN = re.compile(r"^(const )?std::(function<|random_device\b|\w+_(engine|distribution)\b)")
ITERATOR = re.compile(r"^(__gnu_cxx::__normal_iterator|std::(__detail::_Node_|_(Rb_tree|List|Deque|Fwd_list)_)(const_)?iterator)<")
heap, pending = {}, []  # list/tree nodes of the current record
freed = set()  # addresses given back with `delete`


def shown(t):
    if t.code in (gdb.TYPE_CODE_REF, gdb.TYPE_CODE_RVALUE_REF):
        t = t.target()
    return not HIDDEN.match(str(t.strip_typedefs()))


def element(it, t):
    """The element an iterator stands on, None when it stands on none.
    ponytail: the end of a vector, deque or list reads as whatever lies there."""
    names = {f.name for f in t.fields()}
    if "_M_current" in names:  # vector, string
        return it["_M_current"].dereference()
    if t.tag.startswith("std::_Deque"):
        return it["_M_cur"].dereference()
    hashed = "_Node_" in t.tag
    node = it["_M_cur" if hashed else "_M_node"]
    if int(node) == 0:
        return None
    if "_Rb_tree" in t.tag:
        # the end is a red node that is its parent's parent; a red root cannot be
        parent = node["_M_parent"]
        if int(parent) == 0 or (int(node["_M_color"]) == 0 and int(parent["_M_parent"]) == int(node)):
            return None
    # the value lies right behind the links of its node
    kind = t.template_argument(0)
    at = int(node) + (8 if hashed else node.type.strip_typedefs().target().sizeof)
    return gdb.Value(-(-at // kind.alignof) * kind.alignof).cast(kind.pointer()).dereference()


def reach(addr, val, kind, depth, ranges):
    """Registers the node at `addr`. None when it cannot be read or there are too many."""
    key = hex(addr)
    if key not in heap:
        if len(heap) >= CAP:
            return None
        data, links, tree = kind
        try:
            obj = val.dereference()
            obj.fetch_lazy()  # raises on a wild pointer
        except gdb.error:
            return None
        parts = [ser(obj[f], depth + 1, ranges) for f in data]
        label = ", ".join(p if isinstance(p, str) else json.dumps(p) for p in parts)
        node = heap[key] = {"label": label[:12], "tree": tree, "links": []}
        pending.append((node, obj, links))
    return heap[key]


def follow(ranges):
    """Fills in links breadth first, so a long list does not recurse."""
    for node, obj, links in pending:  # grows while iterating
        for name in links:
            value = ser(obj[name], 1, ranges)
            if isinstance(value, dict) and "$map" in value:
                # in order of the keys, so children of a hash map keep their places
                for key, child in sorted(value["$map"], key=lambda kv: (isinstance(kv[0], str), json.dumps(kv[0]) if isinstance(kv[0], (dict, list)) else kv[0])):
                    if isinstance(child, dict) and child.get("$node"):
                        node["links"].append([f"{name}[{key if isinstance(key, (str, int)) else json.dumps(key)}]", child["$node"]])
                continue
            children = value if isinstance(value, list) else [value]
            for i, child in enumerate(children):
                if isinstance(child, dict) and child.get("$node"):
                    # 26 children is a trie: the slot is the letter
                    link = f"{name}[{chr(97 + i)}]" if len(children) == 26 else name
                    node["links"].append([link, child["$node"]])


def own_node(name, val, ranges):
    """A variable that is a list or tree node itself, not a pointer to one, is drawn too."""
    try:
        if val.type.strip_typedefs().code in (gdb.TYPE_CODE_REF, gdb.TYPE_CODE_RVALUE_REF):
            val = val.referenced_value()
        kind = node_kind(val.type.strip_typedefs().unqualified())
        node = kind and reach(int(val.address), val.address, kind, 0, ranges)
        if node and name not in node.setdefault("names", []):
            node["names"].append(name)
    except (gdb.error, TypeError):
        pass  # no address, or not readable


def ser(val, depth=0, ranges=()):
    if not isinstance(val, gdb.Value):
        return val if isinstance(val, (int, float, str, bool)) or val is None else str(val)
    if depth > DEPTH:
        return "..."
    try:
        t = val.type
        if t.code in (gdb.TYPE_CODE_REF, gdb.TYPE_CODE_RVALUE_REF):
            val = val.referenced_value()
            t = val.type
        t = t.strip_typedefs()
        c = t.code
        if c == gdb.TYPE_CODE_BOOL:
            return bool(val)
        if c in (gdb.TYPE_CODE_INT, gdb.TYPE_CODE_CHAR):
            n = int(val)
            # one byte is a letter, or a small number such as a 0/1 flag
            return chr(n) if t.sizeof == 1 and (32 <= n < 127 or n in (9, 10, 13)) else n
        if c == gdb.TYPE_CODE_FLT:
            f = float(val)
            return f if f == f and abs(f) != float("inf") else str(f)  # JSON has no nan/inf
        if c == gdb.TYPE_CODE_ENUM:
            return str(val)
        if c == gdb.TYPE_CODE_PTR:
            addr = int(val)
            # `int arr[]` params decay to pointers: resolve against known arrays
            for name, base, size, esize in ranges:
                if base <= addr < base + size:
                    return {"$ref": name, "$off": (addr - base) // esize}
            kind = node_kind(t.target().strip_typedefs())
            if kind:
                if addr == 0:
                    return {"$node": None}
                node = reach(addr, val, kind, depth, ranges)
                if node is not None:
                    return {"$node": hex(addr), "$label": node["label"]}
            target = t.target().strip_typedefs()
            # two levels only: objects can point at each other
            if depth < 2 and target.code == gdb.TYPE_CODE_STRUCT and not re.match(r"std::|_", target.tag or "_"):
                if addr == 0:
                    return {"$ptr": hex(addr), "$to": None}
                if addr in freed:
                    return {"$ptr": hex(addr), "$to": "deleted"}
                try:
                    obj = val.dereference()
                    obj.fetch_lazy()  # raises on a wild pointer
                    return {"$ptr": hex(addr), "$to": ser(obj, depth + 1, ranges)}
                except gdb.error:
                    pass
            return {"$ptr": hex(addr)}
        if c == gdb.TYPE_CODE_ARRAY:
            lo, hi = t.range()
            return [ser(val[i], depth + 1, ranges) for i in range(lo, min(hi + 1, lo + CAP))]
        if SMART.match(t.tag or ""):
            shared = "unique" not in t.tag[:12]
            if shared and (int(val["_M_refcount"]["_M_pi"]) == 0 or int(val["_M_refcount"]["_M_pi"]["_M_use_count"]) == 0):
                raw = gdb.Value(0).cast(pointee(t).pointer())  # empty, or a weak one that outlived its object
            else:
                raw = next(iter(gdb.default_visualizer(val).children()))[1]
            to = pointee(t)
            if node_kind(to) or to.code == gdb.TYPE_CODE_STRUCT and not (to.tag or "").startswith("std::"):
                return ser(raw, depth, ranges)
            return {"$ptr": hex(int(raw)), "$to": ser(raw.dereference(), depth + 1, ranges) if int(raw) else None}
        if ITERATOR.match(t.tag or ""):
            at = element(val, t)
            return {"$ptr": "0x0" if at is None else hex(int(at.address)), "$to": "end" if at is None else ser(at, depth + 1, ranges)}
        # pair has a list-like printer; it is a record, not a sequence
        vis = None if (t.tag or "").startswith("std::pair<") else gdb.default_visualizer(val)
        if vis is not None:
            hint = vis.display_hint() if hasattr(vis, "display_hint") else None
            if hint == "string":
                s = vis.to_string()
                if type(s).__name__ == "LazyString":
                    return s.value().string(length=max(0, min(s.length, CAP)))
                return str(s)
            if hasattr(vis, "children"):
                if hint == "map":
                    kids = list(itertools.islice(vis.children(), 2 * CAP))
                    return {"$map": [[ser(kids[i][1], depth + 1, ranges), ser(kids[i + 1][1], depth + 1, ranges)]
                                     for i in range(0, len(kids) - 1, 2)]}
                items = [ser(v, depth + 1, ranges) for _, v in itertools.islice(vis.children(), CAP)]
                adapter = ADAPTER.match(t.tag or "")
                if adapter:
                    return {"$as": AS.get(adapter.group(2), adapter.group(2)), "$items": items}
                return {"$set": items} if SET_TYPE.match(t.tag or "") else items
            return ser(vis.to_string(), depth + 1, ranges)
        if (t.tag or "").startswith("std::array<"):
            return ser(val["_M_elems"], depth, ranges)
        if c in (gdb.TYPE_CODE_STRUCT, gdb.TYPE_CODE_UNION):
            return {f.name: ser(val[f], depth + 1, ranges) for f in t.fields()
                    if f.name and hasattr(f, "bitpos") and not f.artificial and not f.is_base_class
                    and shown(f.type)}
        return str(val)
    except Exception as e:  # garbage memory must never stop the trace
        return "?" + type(e).__name__


def function_ends():
    """Returns a lookup: first line of a function -> line of its closing brace."""
    with open(USER, errors="replace") as f:
        code = f.read()
    # blank out comments and literals so their braces are not counted
    code = re.sub(r'//[^\n]*|/\*.*?\*/|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'',
                  lambda m: "\n" * m.group(0).count("\n"), code, flags=re.S)
    lines = code.split("\n")
    cache = {}

    def end(start):
        if start not in cache:
            depth, opened, found = 0, False, 0
            for n in range(start - 1, len(lines)):
                for ch in lines[n]:
                    if ch == "{":
                        depth, opened = depth + 1, True
                    elif ch == "}":
                        depth -= 1
                if opened and depth <= 0:
                    found = n + 1
                    break
            cache[start] = found if found > start else 0  # one-liners: never "ended"
        return cache[start]

    return end


def first_line(frame):
    """Where the frame's function starts; a lambda has no line of its own."""
    function = frame.function()
    if function is None:
        return 0
    if function.line:
        return function.line
    block = frame.block()
    while block.function is None:
        block = block.superblock
    return gdb.find_pc_line(block.start).line


def source_line(n):
    with open(USER, errors="replace") as source:
        return next(itertools.islice(source, n - 1, None), "")


def called(frame):
    """The function's name; a lambda goes by the variable that holds it."""
    name, first = frame.name(), first_line(frame)
    if name and "operator()" in name and first:
        held = re.search(r"(\w+)\s*=\s*\[", source_line(first))
        if held:
            return held.group(1)
    return name


def generated(frame):
    """In a destructor the compiler wrote: no code of the user runs, and the
    caller's locals are being destroyed, so reading them gives garbage."""
    if "::~" not in (frame.name() or ""):
        return False
    # it has the line of its struct, or of `~T() = default;`
    first = first_line(frame)
    return first > 0 and not re.search(r"~\s*\w+\s*\([^)]*\)(?!\s*(noexcept\s*)?=\s*default)", source_line(first))


def is_user(frame):
    st = frame.find_sal().symtab
    return st is not None and os.path.basename(st.filename) == USER


def user_stack():
    f, res = gdb.newest_frame(), []
    while f is not None:
        if is_user(f):
            res.append(f)
        f = f.older()
    return res[::-1]


def symbols(frame):
    block = frame.block()
    while block is not None:
        for s in block:
            if (s.is_argument or s.is_variable) and s.name != "this" and not s.name.startswith("__") and shown(s.type):
                yield s
        if block.function is not None:
            break
        block = block.superblock


def memory(frames):
    """Address ranges of every known array, and their contents keyed by name."""
    ranges, values = [], {}

    def add(name, v):
        t = v.type.strip_typedefs()
        if t.code == gdb.TYPE_CODE_ARRAY and v.address is not None:
            ranges.append((name, int(v.address), t.sizeof, t.target().sizeof))
            values[name] = v

    for name in filter(None, os.environ.get("AV", "").split(",")):
        sym = gdb.lookup_global_symbol(name) or gdb.lookup_static_symbol(name)
        if sym is not None:
            v = sym.value()
            add(name, v)
            values[name] = v  # vector globals too
    for d, f in enumerate(frames):
        for s in symbols(f):
            try:
                add(f"{s.name}@{d}", s.value(f))
            except Exception:
                pass
    return ranges, values


class State:
    def __init__(self):
        self.seen = []  # per stack depth: [function, live names, ended, previous line, last values, returned]
        self.returns = []
        self.written = 0


class Ret(gdb.FinishBreakpoint):
    def __init__(self, state, frame, fn, entry):
        super().__init__(frame, internal=True)
        self.state, self.fn, self.entry = state, fn, entry

    def stop(self):
        self.entry[5] = True
        try:
            if self.return_value is not None:
                self.state.returns.append([self.fn, ser(self.return_value)])
        except Exception:
            pass
        return False


class Delete(gdb.Breakpoint):
    """Remembers what was deleted: reading it would show garbage."""
    def stop(self):
        try:
            freed.add(int(gdb.parse_and_eval("$rdi")))
        except Exception:
            pass  # not x86-64
        return False


def closing_line(frame, end_of):
    first = first_line(frame)
    return end_of(first) if first else 0


def entering(frame, end):
    """On the closing line, but before any of the body: how `int a[n];` starts."""
    try:
        block = frame.block()
        while block.function is None:
            block = block.superblock
        rows = [r for r in frame.find_sal().symtab.linetable() if block.start <= r.pc < block.end]
        header = min(rows, key=lambda r: r.pc).line
        body = [r.pc for r in rows if r.line not in (0, header, end)]
        return bool(body) and frame.pc() < min(body)
    except Exception:
        return False


def members(frame, ranges):
    """The fields of `this`, so a class keeps its data in view like a function does."""
    try:
        this = frame.read_var("this").dereference()
        own = this.type.strip_typedefs().unqualified()
        if (frame.name() or "").split("(")[0].split("::")[-1].lstrip("~") == str(own.tag).split("::")[-1]:
            return {}  # being built or torn down: fields may be garbage
        fields = [x for x in own.fields() if x.name and not x.is_base_class and hasattr(x, "bitpos") and shown(x.type)]
        for x in fields:
            if pointee(x.type) == own:
                return {}  # a list or tree node, drawn as one
        return {x.name: ser(this[x], 0, ranges) for x in fields}
    except Exception:
        return {}  # not a member function


def torn_down(symbol, frame, inner):
    """An object of a finished function (or a pointer to one), while the destructor
    of another runs in `inner`: it may be gone already, so its last value is kept."""
    try:
        obj = symbol.value(frame)
        if obj.type.strip_typedefs().code in (gdb.TYPE_CODE_PTR, gdb.TYPE_CODE_REF, gdb.TYPE_CODE_RVALUE_REF):
            obj = obj.referenced_value()
        if obj.type.strip_typedefs().code != gdb.TYPE_CODE_STRUCT:
            return False
        at, this = int(obj.address), int(inner.read_var("this"))
        return not at <= this < at + obj.type.sizeof
    except Exception:
        return False


def record(state, frames, end_of, out):
    """Appends one record. Returns False when the line was skipped."""
    ranges, values = memory(frames)
    heap.clear()
    pending.clear()
    del state.seen[len(frames):]
    stack = []
    for d, f in enumerate(frames):
        # `for (...) f(i);` calls again before any line of the caller is recorded
        if d >= len(state.seen) or state.seen[d][0] != called(f) or state.seen[d][5]:
            del state.seen[d:]
            state.seen.append([called(f), set(), False, 0, {}, False])
            try:
                Ret(state, f, called(f), state.seen[d])
            except Exception:
                pass  # outermost frame has no caller to finish into
        entry = state.seen[d]
        line = f.find_sal().line
        at_end = line == closing_line(f, end_of)
        args, local = [], {}
        for s in symbols(f):
            # a local is garbage until its declaration line has run; on that line it
            # counts only if it was already live (a `for` header being re-run)
            live = s.line < line or (s.line == line and s.name in entry[1])
            if at_end:  # an early `return` jumps here past declarations that never ran
                live = s.name in entry[1] or s.line == entry[3]
            if s.name in local or not (s.is_argument or live):
                continue
            if s.is_argument:
                args.append(s.name)
            old = entry[4].get(s.name)
            # nodes are read again: a kept one would point into an older heap
            if entry[2] and d + 1 < len(frames) and old is not None \
                    and '"$node"' not in json.dumps(old) and torn_down(s, f, frames[d + 1]):
                local[s.name] = old
                continue
            try:
                local[s.name] = ser(s.value(f), 0, ranges)
                own_node(s.name, s.value(f), ranges)
            except Exception as e:
                local[s.name] = "?" + type(e).__name__
        entry[1], entry[4] = set(local), dict(local)  # what left scope is forgotten
        for name, value in members(f, ranges).items():
            local.setdefault(name, value)
        entry[3] = line
        stack.append({"fn": called(f), "line": line, "args": args, "vars": local})

    # After the closing brace gdb revisits lines with locals already destroyed
    top = state.seen[len(frames) - 1]
    if top[2]:
        return False
    if stack[-1]["line"] == closing_line(frames[-1], end_of):
        if entering(frames[-1], stack[-1]["line"]):
            return False
        top[2] = True

    glob = {}
    st = frames[-1].find_sal().symtab
    for blk in (st.global_block(), st.static_block()):
        for s in blk:
            if s.is_variable and s.symtab is not None and os.path.basename(s.symtab.filename) == USER \
                    and shown(s.type):
                glob[s.name] = ser(s.value(), 0, ranges)
                own_node(s.name, s.value(), ranges)
    mem = {n: ser(v) for n, v in values.items()}
    follow(ranges)
    text = json.dumps({"line": stack[-1]["line"], "stack": stack, "globals": glob,
                       "mem": mem, "returns": state.returns, **({"heap": heap} if heap else {})}) + "\n"
    text = text.replace("[abi:cxx11]", "")  # part of the symbol name of anything made of std::string
    state.returns.clear()
    state.written += len(text)
    out.write(text)
    out.flush()  # keep the partial trace if the run is killed
    return True


def main():
    for cmd in ("set pagination off", "set confirm off", "set print elements 200",
                "skip -rfunction ^std::", "skip -rfunction ^__gnu_cxx::",
                "skip -file leetcode.hpp"):  # node types we supplied

        gdb.execute(cmd, to_string=True)
    crash = []
    gdb.events.stop.connect(lambda e: crash.append(e.stop_signal)
                            if isinstance(e, gdb.SignalEvent) else None)
    gdb.execute(f"tbreak {USER}:{os.environ['ENTRY']}", to_string=True)
    gdb.execute("run > stdout.txt < stdin.txt", to_string=True)

    # `function<int(int)> f = [&](int x) {`: calls go through std::, which is
    # skipped, so stop inside. Lambdas handed to the library stay skipped.
    with open(USER, errors="replace") as source:
        for at, text in enumerate(source, 1):
            if re.search(r"\bfunction\s*<.*\w\s*=\s*\[", text):
                gdb.Breakpoint(f"{USER}:{at}")
    with open(USER, errors="replace") as source:
        if re.search(r"\bdelete\b", source.read()):
            Delete("operator delete(void*)", internal=True)

    state, end_of, n, status, last_line = State(), function_ends(), 0, "done", 0
    with open("trace.jsonl", "w") as out:
        try:
            while not crash:
                if gdb.selected_inferior().pid == 0 or not user_stack():
                    break
                if not is_user(gdb.newest_frame()):
                    gdb.execute("finish", to_string=True)
                    continue
                if n >= MAX_STEPS:
                    status = "step limit"
                    break
                if state.written >= MAX_BYTES:
                    status = "trace too large"
                    break
                frames = user_stack()
                previous, last_line = last_line, frames[-1].find_sal().line
                # new objects may reuse the memory of deleted ones
                if previous and re.search(r"\bnew\b|\bmake_", source_line(previous)):
                    freed.clear()
                if not generated(frames[-1]) and record(state, frames, end_of, out):
                    n += 1
                gdb.execute("step", to_string=True)
        except gdb.error as e:
            status = "gdb: " + str(e)
        if crash:
            frames = user_stack() if gdb.selected_inferior().pid else []
            status = f"signal {crash[0]} at line {frames[-1].find_sal().line if frames else last_line}"
        elif state.returns:  # the entry function returns after the last record
            out.write(json.dumps({"line": 0, "stack": [], "globals": {}, "mem": {},
                                  "returns": state.returns}) + "\n")
    flush_output(status == "done")
    print(f"TRACE status={status}")


def flush_output(finished):
    """Text still in the program's buffers is lost when gdb kills it."""
    try:
        if gdb.selected_inferior().pid:
            # a finished program flushes on exit; a stopped one must not run on
            gdb.execute("continue" if finished else "call (int)fflush(0)", to_string=True)
    except gdb.error:
        pass  # the program is too broken to flush; keep the trace


main()
