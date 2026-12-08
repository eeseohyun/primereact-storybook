export type PlaygroundRun = {
  kind: 'prime-playground-run';
  exportName: string;
  modules: Record<string, string>;
};
