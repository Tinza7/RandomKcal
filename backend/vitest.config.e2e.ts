import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // ทุกไฟล์ใช้ Database เดียวกัน จึงรันทีละไฟล์
    fileParallelism: false,
  },
});
