/**
 * Phyto Intelligence — Official Website Application Controller
 * Handles dynamic GitHub release fetching, direct APK download triggers,
 * SVG neural Bezier connection paths, scroll reveals, mode toggles, FAQ, and mobile drawer.
 */

(function () {
  'use strict';

  // Configuration
  const GITHUB_OWNER = 'Ganesh7t755';
  const GITHUB_REPO = 'Phyto-Update-Server';
  const RELEASES_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
  const FALLBACK_RELEASE_PAGE = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;
  const FALLBACK_APK_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/app-release.apk`;

  // State
  let cachedReleaseData = null;
  let cachedApkAsset = null;
  let isFetchingRelease = false;

  // DOM Elements
  const elReleaseVersion = document.getElementById('releaseVersion');
  const elReleaseFileName = document.getElementById('releaseFileName');
  const elReleaseFileSize = document.getElementById('releaseFileSize');
  const elReleaseDate = document.getElementById('releaseDate');
  const elLiveReleaseText = document.getElementById('liveReleaseText');
  const btnDownloadApk = document.getElementById('btnDownloadApk');
  const btnDownloadText = document.getElementById('btnDownloadText');
  const btnRetryRelease = document.getElementById('btnRetryRelease');
  const releaseErrorBanner = document.getElementById('releaseErrorBanner');
  const releaseErrorMessage = document.getElementById('releaseErrorMessage');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const toastNotification = document.getElementById('toastNotification');
  const toastMessage = document.getElementById('toastMessage');

  /**
   * Format byte size into human-readable string (MB)
   */
  function formatBytes(bytes) {
    if (!bytes || isNaN(bytes)) return '42.2 MB';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }

  /**
   * Format ISO date string into readable botanical date
   */
  function formatDate(isoStr) {
    if (!isoStr) return 'Recent Release';
    try {
      const d = new Date(isoStr);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(d);
    } catch (e) {
      return isoStr.substring(0, 10);
    }
  }

  /**
   * Display accessible toast message
   */
  let toastTimer = null;
  function showToast(message) {
    if (!toastNotification || !toastMessage) return;
    toastMessage.textContent = message;
    toastNotification.classList.add('show');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.remove('show');
    }, 4000);
  }

  /**
   * Fetch the latest release info from GitHub API
   */
  async function fetchLatestRelease() {
    if (isFetchingRelease) return;
    isFetchingRelease = true;

    if (releaseErrorBanner) releaseErrorBanner.style.display = 'none';
    if (btnRetryRelease) btnRetryRelease.style.display = 'none';
    if (elReleaseVersion) elReleaseVersion.textContent = 'Fetching latest version...';
    if (elReleaseFileSize) elReleaseFileSize.textContent = 'Calculating...';

    try {
      const response = await fetch(RELEASES_API, {
        headers: { 'Accept': 'application/vnd.github.v3+json' }
      });

      if (!response.ok) {
        throw new Error(`GitHub API returned status ${response.status}`);
      }

      const data = await response.json();
      cachedReleaseData = data;

      const assets = data.assets || [];
      let targetAsset = assets.find(a => a.name && /^Phyto-Intelligence-v.*\.apk$/i.test(a.name));
      if (!targetAsset) {
        targetAsset = assets.find(a => a.name && a.name.toLowerCase() === 'app-release.apk');
      }
      if (!targetAsset) {
        targetAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.apk'));
      }
      if (!targetAsset) {
        targetAsset = assets.find(a => a.content_type === 'application/vnd.android.package-archive');
      }

      if (targetAsset) {
        cachedApkAsset = targetAsset;
        const tag = data.tag_name || 'Latest';
        const name = data.name && data.name !== tag ? ` (${data.name})` : '';
        const sizeDisplay = formatBytes(targetAsset.size);

        if (elReleaseVersion) elReleaseVersion.textContent = `${tag}${name}`;
        if (elReleaseFileName) elReleaseFileName.textContent = targetAsset.name;
        if (elReleaseFileSize) elReleaseFileSize.textContent = sizeDisplay;
        if (elReleaseDate) elReleaseDate.textContent = formatDate(targetAsset.updated_at || data.published_at);
        if (elLiveReleaseText) elLiveReleaseText.textContent = `· ${tag} Android APK • ${sizeDisplay}`;
        if (btnDownloadText) btnDownloadText.textContent = `Download ${targetAsset.name}`;
      } else {
        const tag = data.tag_name || 'Latest';
        if (elReleaseVersion) elReleaseVersion.textContent = tag;
        if (elReleaseFileName) elReleaseFileName.textContent = 'app-release.apk';
        if (elReleaseFileSize) elReleaseFileSize.textContent = '~42.2 MB';
        if (elReleaseDate) elReleaseDate.textContent = formatDate(data.published_at);
        if (elLiveReleaseText) elLiveReleaseText.textContent = `· ${tag} Android APK`;
        cachedApkAsset = {
          name: 'app-release.apk',
          browser_download_url: FALLBACK_APK_URL
        };
      }
    } catch (err) {
      console.warn('Failed to fetch release metadata dynamically:', err);

      if (elReleaseVersion) elReleaseVersion.textContent = 'v6.0 (Latest Production)';
      if (elReleaseFileName) elReleaseFileName.textContent = 'app-release.apk';
      if (elReleaseFileSize) elReleaseFileSize.textContent = 'Direct APK';
      if (elReleaseDate) elReleaseDate.textContent = 'Verified Release';
      if (elLiveReleaseText) elLiveReleaseText.textContent = '· Android APK';

      if (releaseErrorBanner) {
        releaseErrorBanner.style.display = 'block';
        if (releaseErrorMessage) {
          releaseErrorMessage.textContent = 'Live GitHub API rate limited or unreachable. Direct APK download is still active.';
        }
      }
      if (btnRetryRelease) btnRetryRelease.style.display = 'inline-flex';

      cachedApkAsset = {
        name: 'app-release.apk',
        browser_download_url: FALLBACK_APK_URL
      };
    } finally {
      isFetchingRelease = false;
    }
  }

  /**
   * Trigger direct binary download stream without navigating away
   */
  function triggerDirectDownload(url, filename) {
    if (!url) {
      window.location.href = FALLBACK_RELEASE_PAGE;
      return;
    }

    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.setAttribute('download', filename || 'app-release.apk');
    downloadLink.setAttribute('rel', 'noopener noreferrer');
    downloadLink.style.display = 'none';

    document.body.appendChild(downloadLink);
    downloadLink.click();

    setTimeout(() => {
      document.body.removeChild(downloadLink);
    }, 1000);

    showToast(`Downloading ${filename || 'app-release.apk'}... Check your notifications.`);
  }

  function handleApkDownloadTrigger(e) {
    if (e) e.preventDefault();
    const url = (cachedApkAsset && cachedApkAsset.browser_download_url)
      ? cachedApkAsset.browser_download_url
      : FALLBACK_APK_URL;
    const name = (cachedApkAsset && cachedApkAsset.name) ? cachedApkAsset.name : 'app-release.apk';

    if (btnDownloadApk) btnDownloadApk.classList.add('loading');
    if (btnDownloadText) btnDownloadText.textContent = 'Initiating download...';

    triggerDirectDownload(url, name);

    setTimeout(() => {
      if (btnDownloadApk) btnDownloadApk.classList.remove('loading');
      if (btnDownloadText) {
        btnDownloadText.textContent = cachedApkAsset ? `Download ${cachedApkAsset.name}` : 'Download Android APK';
      }
    }, 1800);
  }

  /**
   * Set up Download CTA event listeners
   */
  function setupDownloadActions() {
    if (btnDownloadApk) {
      btnDownloadApk.addEventListener('click', handleApkDownloadTrigger);
    }

    document.querySelectorAll('[data-download-apk]').forEach(btn => {
      btn.addEventListener('click', handleApkDownloadTrigger);
    });

    if (btnRetryRelease) {
      btnRetryRelease.addEventListener('click', function () {
        fetchLatestRelease();
      });
    }
  }

  /**
   * Draw dynamic SVG Bezier curves connecting satellite cards to the central 16:9 node
   */
  function setupNeuralConnections() {
    const stage = document.getElementById('neuralStage');
    const svg = document.getElementById('neuralSvg');
    const central = document.getElementById('centralNode');
    if (!stage || !svg || !central) return;

    const satellites = stage.querySelectorAll('.satellite-card');

    function drawPaths() {
      // Clear existing path elements while preserving <defs>
      svg.querySelectorAll('path').forEach(p => p.remove());

      if (window.innerWidth <= 1080) return;

      const stageRect = stage.getBoundingClientRect();
      const cRect = central.getBoundingClientRect();
      const cx = cRect.left - stageRect.left + cRect.width / 2;
      const cy = cRect.top - stageRect.top + cRect.height / 2;

      svg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);

      satellites.forEach(sat => {
        const sRect = sat.getBoundingClientRect();
        const isLeft = sRect.left < cRect.left;
        const x1 = (isLeft ? sRect.right : sRect.left) - stageRect.left;
        const y1 = sRect.top - stageRect.top + sRect.height / 2;
        const x2 = (isLeft ? cRect.left : cRect.right) - stageRect.left;
        const y2 = cy + ((y1 < cy) ? -cRect.height * 0.18 : cRect.height * 0.18);

        const dx = (x2 - x1) * 0.55;
        const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

        const basePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        basePath.setAttribute('d', d);
        basePath.setAttribute('class', 'node-line');

        const flowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        flowPath.setAttribute('d', d);
        flowPath.setAttribute('class', 'node-line-flow');

        svg.appendChild(basePath);
        svg.appendChild(flowPath);
      });
    }

    let rafId = null;
    function scheduleDraw() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawPaths);
    }

    window.addEventListener('resize', scheduleDraw);
    window.addEventListener('load', scheduleDraw);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleDraw);
    }
    scheduleDraw();
  }

  /**
   * Set up IntersectionObserver for smooth scroll reveals
   */
  function setupScrollReveals() {
    const reveals = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    reveals.forEach(el => observer.observe(el));
  }

  /**
   * Set up Overview / Tech Specs pill toggle in Intelligence Modes
   */
  function setupModeToggle() {
    const toggleBtns = document.querySelectorAll('.toggle-btn[data-mode-view]');
    const modeLists = document.querySelectorAll('.mode-list[data-view]');
    if (!toggleBtns.length) return;

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetView = btn.dataset.modeView;
        toggleBtns.forEach(b => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });

        modeLists.forEach(list => {
          list.classList.toggle('is-hidden', list.dataset.view !== targetView);
        });
      });
    });
  }

  /**
   * Set up FAQ Accordion
   */
  function setupFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
      const questionBtn = item.querySelector('.faq-question');
      if (!questionBtn) return;

      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        faqItems.forEach(otherItem => {
          otherItem.classList.remove('active');
          const otherBtn = otherItem.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!isActive) {
          item.classList.add('active');
          questionBtn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /**
   * Set up Mobile Drawer & Navigation
   */
  function setupMobileNavigation() {
    if (!mobileMenuBtn || !mobileDrawer) return;

    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', !isOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.setAttribute('aria-hidden', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a, button').forEach(item => {
      item.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /**
   * Initialize all components on DOM ready
   */
  function init() {
    setupDownloadActions();
    setupNeuralConnections();
    setupScrollReveals();
    setupModeToggle();
    setupFaqAccordion();
    setupMobileNavigation();
    fetchLatestRelease();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
