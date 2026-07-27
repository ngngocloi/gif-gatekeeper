const shared = globalThis.CatGatekeeperShared;

const preventScroll = (e) => e.preventDefault();

const SHADOW_HOST_ID = 'cat-gk-host';
const OVERLAY_ID = 'cat-gatekeeper-overlay';

const hostname = location.hostname;
const USAGE_STORAGE_KEY = 'catGatekeeperUsage';
const USAGE_STALE_AFTER_MS = 30 * 60 * 1000;
const USAGE_SAVE_INTERVAL_SECONDS = 5;
const CUSTOM_GIF_STORAGE_KEY = 'customGif';
const CUSTOM_GIF_DATA_URL_PREFIX = 'data:image/gif;base64,';
const SETTINGS_STORAGE_KEYS = new Set([
  'catEnabled',
  'usageLimit',
  'breakTime',
  'customDomains',
  'sns',
  CUSTOM_GIF_STORAGE_KEY,
]);

function mergeSettingsWithDefaults(settings) {
  return shared.normalizeSettings(settings);
}

function getMatchedDomain(settings) {
  return shared.normalizeDomainList(settings.customDomains).find((domain) =>
    shared.hostnameMatchesDomain(hostname, domain)
  ) || '';
}

function isSiteEnabled(settings) {
  return !!getMatchedDomain(settings);
}

function normalizeCustomGif(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    typeof value.dataUrl !== 'string' ||
    !value.dataUrl.startsWith(CUSTOM_GIF_DATA_URL_PREFIX)
  ) {
    return null;
  }

  return {
    dataUrl: value.dataUrl,
    name: typeof value.name === 'string' ? value.name : 'custom.gif',
  };
}

function applySettings(settings, { resetUsage = false } = {}) {
  const mergedSettings = mergeSettingsWithDefaults(settings);
  currentUsageLimit = mergedSettings.usageLimit;
  currentBreakTime = mergedSettings.breakTime;
  currentCustomDomains = mergedSettings.customDomains;
  currentCustomGif = normalizeCustomGif(settings[CUSTOM_GIF_STORAGE_KEY]);
  currentUsageKey = getMatchedDomain(mergedSettings);
  currentSnsEnabled = mergedSettings.catEnabled && !!currentUsageKey;

  if (!currentSnsEnabled) {
    stopTracker();
    return;
  }

  if (!catIsActive) {
    startTracking(currentUsageLimit, currentBreakTime, { resetUsage });
  }
}

let catIsActive = false;
let trackerRunning = false;

function getShadowRoot({ create = true } = {}) {
  let host = document.getElementById(SHADOW_HOST_ID);
  if (!host && create) {
    host = document.createElement('div');
    host.id = SHADOW_HOST_ID;
    host.style.position = 'fixed';
    host.style.top = '0';
    host.style.left = '0';
    host.style.width = '0';
    host.style.height = '0';
    host.style.zIndex = '2147483647';
    host.style.pointerEvents = 'none';
    document.documentElement.appendChild(host);
  }

  if (!host) return null;

  if (!host.shadowRoot) {
    host.attachShadow({ mode: 'open' });
  }

  return host.shadowRoot;
}

function removeShadowHost() {
  document.getElementById(SHADOW_HOST_ID)?.remove();
}

function ensureShadowStyles(shadow, callback) {
  const existingLink = shadow.querySelector('link[data-cat-gatekeeper-style]');
  if (existingLink) {
    callback();
    return;
  }

  const link = document.createElement('link');
  link.dataset.catGatekeeperStyle = 'true';
  link.rel = 'stylesheet';
  link.href = chrome.runtime.getURL('content.css');
  link.addEventListener('load', callback, { once: true });
  link.addEventListener('error', callback, { once: true });
  shadow.appendChild(link);
}

// ポップアップからのメッセージを受け取る
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_CAT_STATUS') {
    sendResponse({
      catIsActive,
      hostname,
      trackerRunning,
      customDomains: currentCustomDomains,
      isTracked: currentSnsEnabled,
      trackedDomain: currentUsageKey,
      hasFocus: document.hasFocus(),
      isHidden: document.hidden,
    });
    return;
  }

  if (message.type === 'DISMISS_CAT') {
    const shadow = getShadowRoot({ create: false });
    const overlay = shadow?.getElementById(OVERLAY_ID);
    if (!overlay) {
      pendingShowRunId++;
      catIsActive = false;
      stopCountdown();
      removeShadowHost();
      return;
    }
    const dismissedUsageKey = currentUsageKey;
    catIsActive = false;
    stopCountdown();
    resetUsageSeconds(dismissedUsageKey);
    overlay.style.transition = 'opacity 0.5s';
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.remove();
      removeShadowHost();
      document.documentElement.style.overflow = '';
      document.removeEventListener('wheel', preventScroll);
      document.removeEventListener('touchmove', preventScroll);
      if (currentSnsEnabled && dismissedUsageKey === currentUsageKey) {
        startTracking(currentUsageLimit, currentBreakTime);
      }
    }, 500);
  }
});

let resetSeconds = () => {};
let stopTracker = () => {};
let stopCountdown = () => {};
let currentUsageLimit = 60;
let currentBreakTime = 5;
let currentSnsEnabled = false;
let currentCustomDomains = [];
let currentCustomGif = null;
let currentUsageKey = '';
let trackerRunId = 0;
let pendingShowRunId = 0;

function getUsageStorageKey(usageKey) {
  return `${USAGE_STORAGE_KEY}:${usageKey}`;
}

function loadUsageSeconds(usageKey, callback) {
  const storageKey = getUsageStorageKey(usageKey);

  chrome.storage.local.get({ [storageKey]: null }, (result) => {
    const entry = result[storageKey];
    const now = Date.now();

    if (!entry || typeof entry !== 'object') {
      callback(0);
      return;
    }

    if (now - Number(entry.updatedAt || 0) > USAGE_STALE_AFTER_MS) {
      callback(0);
      return;
    }

    callback(Math.max(0, Number.parseInt(entry.seconds, 10) || 0));
  });
}

function saveUsageSeconds(usageKey, seconds) {
  if (!usageKey) return;

  chrome.storage.local.set({
    [getUsageStorageKey(usageKey)]: {
      seconds: Math.max(0, seconds),
      updatedAt: Date.now(),
    },
  });
}

function resetUsageSeconds(usageKey) {
  saveUsageSeconds(usageKey, 0);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetSeconds({ clearStoredUsage: true });
});

window.addEventListener('pagehide', () => {
  resetSeconds();
});

function startTracking(usageLimit, breakTime, { resetUsage = false } = {}) {
  stopTracker();
  const runId = ++trackerRunId;
  currentUsageLimit = usageLimit;
  currentBreakTime = breakTime;
  const usageKey = currentUsageKey;

  if (resetUsage) {
    resetUsageSeconds(usageKey);
  }

  loadUsageSeconds(usageKey, (initialSeconds) => {
    if (
      runId !== trackerRunId ||
      usageKey !== currentUsageKey ||
      catIsActive ||
      !currentSnsEnabled
    ) {
      return;
    }

    trackerRunning = true;
    let localSeconds = resetUsage ? 0 : initialSeconds;
    let secondsSinceSave = 0;
    let shouldPersistUsage = true;

    resetSeconds = ({ clearStoredUsage = false } = {}) => {
      if (clearStoredUsage) {
        shouldPersistUsage = false;
        localSeconds = 0;
        resetUsageSeconds(usageKey);
        return;
      }

      saveUsageSeconds(usageKey, localSeconds);
    };

    const tracker = setInterval(() => {
      if (usageKey !== currentUsageKey || catIsActive || !currentSnsEnabled) {
        clearInterval(tracker);
        trackerRunning = false;
        return;
      }

      if (document.hidden || !document.hasFocus()) return;

      localSeconds++;
      secondsSinceSave++;

      if (secondsSinceSave >= USAGE_SAVE_INTERVAL_SECONDS) {
        saveUsageSeconds(usageKey, localSeconds);
        secondsSinceSave = 0;
      }

      if (localSeconds >= usageLimit * 60) {
        clearInterval(tracker);
        trackerRunning = false;
        catIsActive = true;
        shouldPersistUsage = false;
        localSeconds = 0;
        resetUsageSeconds(usageKey);
        showCat(breakTime, usageLimit, () => {
          if (currentSnsEnabled && usageKey === currentUsageKey) {
            startTracking(currentUsageLimit, currentBreakTime);
          }
        });
      }
    }, 1000);

    stopTracker = () => {
      trackerRunning = false;
      if (shouldPersistUsage) {
        saveUsageSeconds(usageKey, localSeconds);
      }
      clearInterval(tracker);
      trackerRunId++;
    };
  });
}

function prepareCustomGif(src) {
  const image = document.createElement('img');
  image.className = 'custom-gif';
  image.src = src;
  image.alt = '';
  image.decoding = 'async';
  image.draggable = false;
  return image;
}

function prepareDefaultBreakScreen() {
  const screen = document.createElement('div');
  screen.className = 'default-break-screen';

  const mark = document.createElement('div');
  mark.className = 'default-break-mark';
  mark.textContent = 'GIF';

  const title = document.createElement('div');
  title.className = 'default-break-title';
  title.textContent = chrome.i18n.getMessage('breakOverlayTitle') || 'Time for a break';

  const body = document.createElement('div');
  body.className = 'default-break-body';
  body.textContent = chrome.i18n.getMessage('breakOverlayBody') ||
    'Choose a custom GIF from the extension popup.';

  screen.appendChild(mark);
  screen.appendChild(title);
  screen.appendChild(body);
  return screen;
}

chrome.storage.local.get(null, (settings) => {
  applySettings(settings);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;

  const settingsChanged = Object.keys(changes).some((key) =>
    SETTINGS_STORAGE_KEYS.has(key)
  );

  if (!settingsChanged) return;

  chrome.storage.local.get(null, (settings) => {
    const shouldResetUsage = Object.keys(changes).some(
      (key) => key !== CUSTOM_GIF_STORAGE_KEY && SETTINGS_STORAGE_KEYS.has(key)
    );
    applySettings(settings, { resetUsage: shouldResetUsage });
  });
});

function showCat(breakMinutes, usageLimit, onBreakEnd) {
  const showRunId = ++pendingShowRunId;
  const shadow = getShadowRoot();
  const host = document.getElementById(SHADOW_HOST_ID);
  if (!shadow || !host) return;

  if (shadow.getElementById(OVERLAY_ID)) {
    return;
  }

  host.style.width = '100vw';
  host.style.height = '100vh';
  host.style.pointerEvents = 'auto';

  const customGif = currentCustomGif;

  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;
  overlay.style.setProperty('opacity', '1', 'important');
  overlay.style.transition = '';
  if (customGif) {
    overlay.classList.add('custom-gif-mode');
  }

  // カウントダウン
  const countdown = document.createElement('div');
  countdown.id = 'cat-gatekeeper-countdown';
  countdown.style.zIndex = '2';
  let seconds = breakMinutes * 60;

  let countdownCancelled = false;
  stopCountdown = () => { countdownCancelled = true; };

  function updateCountdown() {
    if (countdownCancelled) return;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    countdown.textContent = `${m}:${String(s).padStart(2, '0')}`;
    if (seconds > 0) {
      seconds--;
      setTimeout(updateCountdown, 1000);
    } else {
      catIsActive = false;
      overlay.style.transition = 'opacity 1s';
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.remove();
        removeShadowHost();
        document.documentElement.style.overflow = '';
        document.removeEventListener('wheel', preventScroll);
        document.removeEventListener('touchmove', preventScroll);
        onBreakEnd();
      }, 1000);
    }
  }
  updateCountdown();

  overlay.appendChild(countdown);

  if (customGif) {
    overlay.appendChild(prepareCustomGif(customGif.dataUrl));
  } else {
    overlay.classList.add('default-break-mode');
    overlay.appendChild(prepareDefaultBreakScreen());
  }

  ensureShadowStyles(shadow, () => {
    const currentHost = document.getElementById(SHADOW_HOST_ID);
    if (
      showRunId === pendingShowRunId &&
      currentHost?.shadowRoot === shadow &&
      !shadow.getElementById(OVERLAY_ID)
    ) {
      shadow.appendChild(overlay);
      document.documentElement.style.overflow = 'hidden';
      document.addEventListener('wheel', preventScroll, { passive: false });
      document.addEventListener('touchmove', preventScroll, { passive: false });

      // ページ上の動画を一時停止（猫の動画は除く）
      document.querySelectorAll('video').forEach(v => {
        if (!shadow.contains(v)) v.pause();
      });
    }
  });
}
