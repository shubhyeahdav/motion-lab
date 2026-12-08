import { defineConfig } from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';
import ffmpeg from '@motion-canvas/ffmpeg';
export default defineConfig({ plugins: [motionCanvas.default ? motionCanvas.default({ project: './src/project.js' }) : motionCanvas({ project: './src/project.js' }), ffmpeg.default ? ffmpeg.default() : ffmpeg()] });
