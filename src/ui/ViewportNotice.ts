export class ViewportNotice {
  private readonly element: HTMLParagraphElement;
  private disposed = false;

  constructor(root: HTMLElement) {
    this.element = document.createElement('p');
    this.element.className = 'viewport-notice';
    this.element.dataset.testid = 'viewport-notice';
    this.element.setAttribute('role', 'status');
    this.element.textContent = 'Für PortOrbit werden mindestens 1280 × 720 Pixel benötigt.';
    this.element.hidden = true;
    root.append(this.element);
  }

  update(width: number, height: number): void {
    if (this.disposed) return;
    this.element.hidden = width >= 1280 && height >= 720;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.element.remove();
  }
}
