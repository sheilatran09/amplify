import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: ['index.html', 'course.html', 'plan.html', 'how.html', 'classroom.html', 'story.html'] },
  },
});
