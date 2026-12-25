export default {
  // refs/ links to large source trees; watching them exhausts inotify.
  optimizeDeps: { entries: ["index.html"] },
  server: { watch: { ignored: ["**/refs/**"], followSymlinks: false } },
};
