import { defineConfig, mergeConfig, type Plugin } from 'vite';
import baseConfig from './vite.config.ts';

const sessionProbe: Plugin = {
  name: 'tr-b01-session-probe',
  enforce: 'pre',
  transform(source, id) {
    if (!id.replaceAll('\\', '/').endsWith('/src/app/AppHost.ts')) return;

    const marker = 'return await GameSession.create(this.canvasHost, this.viewportNotice, player);';
    if (!source.includes(marker)) throw new Error('TR-B01 probe marker missing in AppHost');

    return source.replace(marker, [
      'const session = await GameSession.create(this.canvasHost, this.viewportNotice, player);',
      'const probe = (window as unknown as { __f001Review?: { sessions: unknown[] } }).__f001Review ??= { sessions: [] };',
      'probe.sessions.push(session);',
      'return session;',
    ].join('\n'));
  },
};

export default mergeConfig(baseConfig, defineConfig({ plugins: [sessionProbe] }));
