import './styles.css';
import { AppHost } from './app/AppHost';
import { ViewportNotice } from './ui/ViewportNotice';

const canvasHost = document.querySelector<HTMLElement>('#game-canvas-host');
const overlayRoot = document.querySelector<HTMLElement>('#overlay-root');

if (!canvasHost || !overlayRoot) throw new Error('Die PortOrbit-Spieloberfläche ist unvollständig.');

const viewportNotice = new ViewportNotice(overlayRoot);
const appHost = new AppHost(canvasHost, overlayRoot, viewportNotice);
void appHost.start();

window.addEventListener('pagehide', () => {
  void appHost.dispose();
  viewportNotice.dispose();
}, { once: true });
