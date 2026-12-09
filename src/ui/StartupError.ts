export class StartupError {
  private readonly panel: HTMLElement;
  private readonly message: HTMLParagraphElement;
  private readonly retryButton: HTMLButtonElement;
  private disposed = false;
  private readonly onRetry: () => void;

  constructor(root: HTMLElement, onRetry: () => void) {
    this.onRetry = onRetry;
    this.panel = document.createElement('section');
    this.panel.className = 'startup-error';
    this.panel.dataset.testid = 'startup-error';
    this.panel.setAttribute('role', 'alert');
    this.panel.hidden = true;

    const heading = document.createElement('h1');
    heading.textContent = 'PortOrbit konnte nicht starten';
    this.message = document.createElement('p');
    this.retryButton = document.createElement('button');
    this.retryButton.type = 'button';
    this.retryButton.dataset.testid = 'retry-start';
    this.retryButton.textContent = 'Erneut versuchen';
    this.retryButton.addEventListener('click', this.onRetry);

    this.panel.append(heading, this.message, this.retryButton);
    root.append(this.panel);
  }

  show(message: string): void {
    if (this.disposed) return;
    this.message.textContent = message;
    this.panel.hidden = false;
    this.retryButton.disabled = false;
  }

  hide(): void {
    this.panel.hidden = true;
  }

  setBusy(busy: boolean): void {
    this.retryButton.disabled = busy;
    this.retryButton.setAttribute('aria-busy', String(busy));
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.retryButton.removeEventListener('click', this.onRetry);
    this.panel.remove();
  }
}
