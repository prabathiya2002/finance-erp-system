type AppNoticeType = 'success' | 'error' | 'info';

type AppDialogOptions = {
  title?: string;
  confirmText?: string;
  cancelText?: string;
  placeholder?: string;
};

let container: HTMLDivElement | null = null;

function ensureContainer(): HTMLDivElement {
  if (container) {
    return container;
  }

  container = document.createElement('div');
  container.id = 'app-notice-container';
  container.style.position = 'fixed';
  container.style.top = '16px';
  container.style.right = '16px';
  container.style.zIndex = '100000';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '8px';
  container.style.maxWidth = '440px';
  container.style.pointerEvents = 'none';
  document.body.appendChild(container);

  return container;
}

function getStyles(type: AppNoticeType): { background: string; border: string; color: string } {
  if (type === 'success') {
    return { background: '#e9f9ee', border: '#79c78f', color: '#184f27' };
  }

  if (type === 'error') {
    return { background: '#fff0f0', border: '#e17d7d', color: '#7a1a1a' };
  }

  return { background: '#eef5ff', border: '#7ea7de', color: '#173f76' };
}

export function appAlert(message: unknown, type: AppNoticeType = 'info'): void {
  const host = ensureContainer();
  const toast = document.createElement('div');
  const styles = getStyles(type);

  toast.textContent = String(message ?? '');
  toast.style.background = styles.background;
  toast.style.border = `1px solid ${styles.border}`;
  toast.style.color = styles.color;
  toast.style.borderRadius = '10px';
  toast.style.padding = '10px 12px';
  toast.style.fontSize = '13px';
  toast.style.fontWeight = '600';
  toast.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.16)';
  toast.style.whiteSpace = 'pre-line';
  toast.style.pointerEvents = 'auto';
  toast.style.opacity = '0';
  toast.style.transform = 'translateY(-6px)';
  toast.style.transition = 'opacity 150ms ease, transform 150ms ease';

  host.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0px)';
  });

  const removeToast = () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-6px)';
    setTimeout(() => {
      toast.remove();
      if (host.childElementCount === 0) {
        host.remove();
        container = null;
      }
    }, 160);
  };

  toast.addEventListener('click', removeToast);
  setTimeout(removeToast, 4200);
}

function renderDialog(
  message: unknown,
  options: AppDialogOptions,
  showInput: boolean,
  initialValue = ''
): {
  overlay: HTMLDivElement;
  input?: HTMLInputElement;
  confirmBtn: HTMLButtonElement;
  cancelBtn: HTMLButtonElement;
} {
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.background = 'rgba(9, 20, 35, 0.45)';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '100001';
  overlay.style.padding = '16px';

  const card = document.createElement('div');
  card.style.background = '#ffffff';
  card.style.border = '1px solid #d5dce8';
  card.style.borderRadius = '12px';
  card.style.boxShadow = '0 24px 48px rgba(0, 0, 0, 0.24)';
  card.style.width = 'min(520px, 100%)';
  card.style.display = 'flex';
  card.style.flexDirection = 'column';
  card.style.gap = '12px';
  card.style.padding = '16px';

  const title = document.createElement('h3');
  title.textContent = options.title || 'Confirm Action';
  title.style.margin = '0';
  title.style.fontSize = '18px';
  title.style.color = '#10213b';

  const body = document.createElement('div');
  body.textContent = String(message ?? '');
  body.style.whiteSpace = 'pre-line';
  body.style.color = '#30455f';
  body.style.fontSize = '14px';
  body.style.lineHeight = '1.45';

  card.appendChild(title);
  card.appendChild(body);

  let input: HTMLInputElement | undefined;
  if (showInput) {
    input = document.createElement('input');
    input.type = 'text';
    input.value = initialValue;
    input.placeholder = options.placeholder || '';
    input.style.padding = '10px 12px';
    input.style.border = '1px solid #b7c5d8';
    input.style.borderRadius = '8px';
    input.style.fontSize = '14px';
    input.style.outline = 'none';
    card.appendChild(input);
  }

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.justifyContent = 'flex-end';
  actions.style.gap = '10px';
  actions.style.marginTop = '4px';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.textContent = options.cancelText || 'Cancel';
  cancelBtn.style.padding = '8px 14px';
  cancelBtn.style.border = '1px solid #b7c5d8';
  cancelBtn.style.background = '#ffffff';
  cancelBtn.style.borderRadius = '8px';
  cancelBtn.style.cursor = 'pointer';

  const confirmBtn = document.createElement('button');
  confirmBtn.type = 'button';
  confirmBtn.textContent = options.confirmText || 'Confirm';
  confirmBtn.style.padding = '8px 14px';
  confirmBtn.style.border = '1px solid #1f5ea8';
  confirmBtn.style.background = '#2a72c7';
  confirmBtn.style.color = '#ffffff';
  confirmBtn.style.borderRadius = '8px';
  confirmBtn.style.cursor = 'pointer';

  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);
  card.appendChild(actions);
  overlay.appendChild(card);

  return { overlay, input, confirmBtn, cancelBtn };
}

export function appConfirm(message: unknown, options: AppDialogOptions = {}): Promise<boolean> {
  const dialog = renderDialog(message, options, false);

  return new Promise<boolean>((resolve) => {
    const done = (value: boolean) => {
      dialog.overlay.remove();
      resolve(value);
    };

    dialog.cancelBtn.addEventListener('click', () => done(false));
    dialog.confirmBtn.addEventListener('click', () => done(true));
    dialog.overlay.addEventListener('click', (event) => {
      if (event.target === dialog.overlay) {
        done(false);
      }
    });

    document.body.appendChild(dialog.overlay);
    dialog.confirmBtn.focus();
  });
}

export function appPrompt(
  message: unknown,
  initialValue = '',
  options: AppDialogOptions = {}
): Promise<string | null> {
  const dialog = renderDialog(message, options, true, initialValue);

  return new Promise<string | null>((resolve) => {
    const done = (value: string | null) => {
      dialog.overlay.remove();
      resolve(value);
    };

    dialog.cancelBtn.addEventListener('click', () => done(null));
    dialog.confirmBtn.addEventListener('click', () => done(dialog.input?.value ?? ''));
    dialog.input?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        done(dialog.input?.value ?? '');
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        done(null);
      }
    });
    dialog.overlay.addEventListener('click', (event) => {
      if (event.target === dialog.overlay) {
        done(null);
      }
    });

    document.body.appendChild(dialog.overlay);
    dialog.input?.focus();
    dialog.input?.select();
  });
}
