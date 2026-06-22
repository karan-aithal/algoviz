import { IPlugin, IPluginContext } from "../../core/src/interfaces/IPlugin";

export class PluginManager {
  private plugins = new Map<string, IPlugin>();

  constructor(private ctx: IPluginContext) {}

  register(plugin: IPlugin): void {
    if (this.plugins.has(plugin.id)) return;
    plugin.register(this.ctx);
    this.plugins.set(plugin.id, plugin);
  }

  list(): readonly IPlugin[] {
    return Array.from(this.plugins.values());
  }
}