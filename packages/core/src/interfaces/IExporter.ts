export type ExportFormat = "gif" | "video" | "png";

export interface IExportOptions {
  format: ExportFormat;
  fps?: number;
  width?: number;
  height?: number;
}

export interface IExporter {
  export(sceneFrames: unknown[], options: IExportOptions): Promise<Blob>;
}