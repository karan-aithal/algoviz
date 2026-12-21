import type { VizProfile } from "./VizProfile";

export function parseAnnotations(source: string): Partial<VizProfile> {
  const out: Partial<VizProfile> & { pointerRoles?: Record<string, string> } = {};
  const rx = /^\s*\/\/\s*@viz\s+(.+)$/gm;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(source))) {
    const parts = m[1].trim().split(/\s+/);
    const [cmd, ...args] = parts;
    switch (cmd) {
      case "off": out.off = true; break;
      case "entry":
      case "graph":
      case "sorted": break; // read by the tracer
      case "window":
        if (args.length === 2) out.window = { left: args[0], right: args[1] };
        else console.warn(`@viz window expects 2 vars, got: ${m[1]}`);
        break;
      case "freq": {
        if (args.length >= 1) {
          const need = args.find((a) => a.startsWith("need="))?.slice(5);
          (out.freqMaps ??= []).push({ map: args[0], need });
        } else console.warn(`@viz freq expects a map var: ${m[1]}`);
        break;
      }
      case "set":
        if (args[0]) (out.sets ??= []).push(args[0]);
        else console.warn(`@viz set expects a var: ${m[1]}`);
        break;
      case "pointer": {
        for (const a of args) {
          const [role, v] = a.split("=");
          if (role && v && ["left","right","i","j","k","slow","fast","mid"].includes(role))
            (out.pointerRoles ??= {})[v] = role;
          else console.warn(`@viz pointer bad pair: ${a}`);
        }
        break;
      }
      case "chart":
        if (args[0]) (out.charts ??= []).push(args[0]);
        else console.warn(`@viz chart expects an array var: ${m[1]}`);
        break;
      case "board": {
        if (args[0]) {
          const box = args.find((a) => a.startsWith("box="))?.slice(4);
          (out.boards ??= []).push({ name: args[0], boxSize: box ? parseInt(box, 10) : undefined });
        } else console.warn(`@viz board expects a matrix var: ${m[1]}`);
        break;
      }
      case "aggregate":
        if (args.length) (out.aggregates ??= []).push(...args);
        else console.warn(`@viz aggregate expects vars: ${m[1]}`);
        break;
      default:
        console.warn(`Unknown @viz directive: ${m[1]}`);
    }
  }
  return out;
}
