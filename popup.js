// 翻訳を適用
document.querySelectorAll('[data-i18n]').forEach(el => {
  el.textContent = chrome.i18n.getMessage(el.dataset.i18n);
});

document.querySelectorAll('[data-i18n-title]').forEach(el => {
  const message = chrome.i18n.getMessage(el.dataset.i18nTitle);
  el.title = message;
  el.setAttribute('aria-label', message);
});

document.querySelectorAll('[data-ja-href]').forEach(el => {
  const locale = chrome.i18n.getMessage('@@ui_locale');
  if (locale.startsWith('ja')) {
    el.href = el.dataset.jaHref;
  }
});

const shared = globalThis.CatGatekeeperShared;
const CUSTOM_GIF_STORAGE_KEY = 'customGif';
const MAX_CUSTOM_GIF_BYTES = 5 * 1024 * 1024;

const customGifInput = document.getElementById('customGifInput');
const customGifPreviewWrap = document.getElementById('customGifPreviewWrap');
const customGifPreview = document.getElementById('customGifPreview');
const customGifMeta = document.getElementById('customGifMeta');
const customGifStatus = document.getElementById('customGifStatus');
const removeCustomGifBtn = document.getElementById('removeCustomGifBtn');

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isStoredGif(value) {
  return !!value &&
    typeof value === 'object' &&
    typeof value.dataUrl === 'string' &&
    value.dataUrl.startsWith('data:image/gif;base64,');
}

function setCustomGifStatus(messageKey = '', kind = '') {
  customGifStatus.textContent = messageKey
    ? chrome.i18n.getMessage(messageKey)
    : '';
  customGifStatus.classList.toggle('is-error', kind === 'error');
  customGifStatus.classList.toggle('is-success', kind === 'success');
}

function renderCustomGif(customGif) {
  if (!isStoredGif(customGif)) {
    customGifPreview.removeAttribute('src');
    customGifMeta.textContent = '';
    customGifPreviewWrap.classList.remove('is-visible');
    return;
  }

  customGifPreview.src = customGif.dataUrl;
  const displayName = typeof customGif.name === 'string'
    ? customGif.name
    : 'custom.gif';
  const displaySize = formatFileSize(Number(customGif.size));
  customGifMeta.textContent = displaySize
    ? `${displayName} · ${displaySize}`
    : displayName;
  customGifPreviewWrap.classList.add('is-visible');
}

async function hasGifSignature(file) {
  const signature = new Uint8Array(await file.slice(0, 6).arrayBuffer());
  const header = String.fromCharCode(...signature);
  return header === 'GIF87a' || header === 'GIF89a';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), { once: true });
    reader.addEventListener('error', () => reject(reader.error), { once: true });
    reader.readAsDataURL(file);
  });
}

function setStoredCustomGif(customGif) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [CUSTOM_GIF_STORAGE_KEY]: customGif }, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }
      resolve();
    });
  });
}

customGifInput.addEventListener('change', async () => {
  const [file] = customGifInput.files;
  customGifInput.value = '';
  if (!file) return;

  setCustomGifStatus();

  if (file.size > MAX_CUSTOM_GIF_BYTES) {
    setCustomGifStatus('customGifTooLarge', 'error');
    return;
  }

  customGifInput.disabled = true;
  try {
    if (!(await hasGifSignature(file))) {
      setCustomGifStatus('customGifInvalid', 'error');
      return;
    }

    const dataUrl = await readFileAsDataUrl(file);
    const customGif = {
      dataUrl,
      name: file.name || 'custom.gif',
      size: file.size,
      updatedAt: Date.now(),
    };

    await setStoredCustomGif(customGif);
    renderCustomGif(customGif);
    setCustomGifStatus('customGifSaved', 'success');
  } catch (_error) {
    setCustomGifStatus('customGifStoreError', 'error');
  } finally {
    customGifInput.disabled = false;
  }
});

removeCustomGifBtn.addEventListener('click', () => {
  chrome.storage.local.remove(CUSTOM_GIF_STORAGE_KEY, () => {
    const error = chrome.runtime.lastError;
    if (error) {
      setCustomGifStatus('customGifStoreError', 'error');
      return;
    }

    renderCustomGif(null);
    setCustomGifStatus('customGifRemoved', 'success');
  });
});

function mergeSettingsWithDefaults(settings) {
  return shared.normalizeSettings(settings);
}

function getClampedNumberValue(inputId, fallbackValue) {
  const input = document.getElementById(inputId);
  const parsedValue = Number.parseInt(input.value, 10);
  const minValue = Number.parseInt(input.min, 10);
  const maxValue = Number.parseInt(input.max, 10);

  if (Number.isNaN(parsedValue)) {
    return fallbackValue;
  }

  return Math.min(Math.max(parsedValue, minValue), maxValue);
}

// 猫が出てるときだけ閉じるボタンを表示
const dismissBtn = document.getElementById('dismissBtn');
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_CAT_STATUS' }, (res) => {
    void chrome.runtime.lastError;
    if (res?.catIsActive) dismissBtn.style.display = 'block';
  });
});

dismissBtn.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { type: 'DISMISS_CAT' }, () => {
      void chrome.runtime.lastError;
    });
    dismissBtn.style.display = 'none';
  });
});

const defaults = {
  ...shared.DEFAULT_SETTINGS,
};

// 設定を読み込む
chrome.storage.local.get(null, (settings) => {
  const mergedSettings = mergeSettingsWithDefaults(settings);

  document.getElementById('usageLimit').value = mergedSettings.usageLimit;
  document.getElementById('breakTime').value = mergedSettings.breakTime;
  document.getElementById('customDomains').value = mergedSettings.customDomains.join('\n');
  document.getElementById('catEnabled').checked = mergedSettings.catEnabled;
  renderCustomGif(settings[CUSTOM_GIF_STORAGE_KEY]);
});

// 設定を保存する
document.getElementById('saveBtn').addEventListener('click', () => {
  const settings = {
    catEnabled: document.getElementById('catEnabled').checked,
    usageLimit: getClampedNumberValue('usageLimit', defaults.usageLimit),
    breakTime: getClampedNumberValue('breakTime', defaults.breakTime),
    customDomains: shared.normalizeDomainList(document.getElementById('customDomains').value),
  };

  document.getElementById('usageLimit').value = settings.usageLimit;
  document.getElementById('breakTime').value = settings.breakTime;
  document.getElementById('customDomains').value = settings.customDomains.join('\n');

  chrome.storage.local.set(settings, () => {
    const msg = document.getElementById('savedMsg');
    msg.style.display = 'block';
    setTimeout(() => msg.style.display = 'none', 2000);
  });
});
