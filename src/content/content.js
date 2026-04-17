// ============================================================
// EMAIL DETECTION
// ============================================================
try {
  const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

  function detectEmails() {
    const text = document.body.innerText;
    const found = [...new Set(text.match(emailRegex) || [])];
    const noise = ["noreply", "no-reply", "support", "info", "admin", "contact", "help"];
    const filtered = found.filter(e =>
      !noise.includes(e.split("@")[0].toLowerCase())
    );
    if (filtered.length > 0) {
      chrome.storage.local.set({
        detectedEmail: filtered[0],
        detectedEmails: filtered,
        detectedSource: window.location.hostname,
        detectedUrl: window.location.href
      });
      console.log("[Bankie] Emails detected:", filtered);
    }
  }

  detectEmails();

  // Watch for LinkedIn/SPA navigation
  new MutationObserver(detectEmails).observe(document.body, {
    childList: true,
    subtree: true
  });

} catch (err) {
  console.error("[Bankie] email detection error:", err);
}


// ============================================================
// DRAGGABLE FLOATING WIDGET
// ============================================================
(function () {
  const WIDGET_ID = 'bankie-floating-widget';

  // If widget already exists on page, just make sure it's visible
  const existing = document.getElementById(WIDGET_ID);
  if (existing) {
    existing.style.display = 'flex';
    return;
  }

  // ── Create the host container ─────────────────────────────
  const host = document.createElement('div');
  host.id = WIDGET_ID;
  Object.assign(host.style, {
    position:      'fixed',
    top:           '80px',
    left:          (window.innerWidth - 400) + 'px',
    width:         '380px',
    zIndex:        '2147483647',
    display:       'flex',
    flexDirection: 'column',
    borderRadius:  '14px',
    overflow:      'hidden',
    boxShadow:     '0 12px 40px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.12)',
    fontFamily:    `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`,
  });

  host.innerHTML = `
    <style>
      #${WIDGET_ID} * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      #bankie-handle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 11px 14px;
        background: #1d4ed8;
        cursor: grab;
        flex-shrink: 0;
        user-select: none;
      }
      #bankie-handle:active {
        cursor: grabbing;
      }

      .b-title {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #fff;
        font-weight: 700;
        font-size: 15px;
        pointer-events: none;
      }
      .b-logo {
        width: 28px;
        height: 28px;
        background: #fff;
        color: #1d4ed8;
        border-radius: 7px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        font-size: 15px;
      }
      .b-hint {
        font-size: 11px;
        color: rgba(255,255,255,0.55);
      }

      .b-btns {
        display: flex;
        gap: 5px;
      }
      .b-btn {
        background: rgba(255,255,255,0.18);
        border: none;
        color: #fff;
        border-radius: 6px;
        width: 28px;
        height: 28px;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s;
      }
      .b-btn:hover {
        background: rgba(255,255,255,0.32);
      }

      #bankie-body {
        background: #fff;
        flex: 1;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      #bankie-body iframe {
        width: 100%;
        height: 500px;
        border: none;
        display: block;
      }
    </style>

    <div id="bankie-handle">
      <div class="b-title">
        <div class="b-logo">B</div>
        Bankie
        <span class="b-hint">⠿ drag me</span>
      </div>
      <div class="b-btns">
        <button class="b-btn" id="bankie-min" title="Minimize">—</button>
        <button class="b-btn" id="bankie-close" title="Close">✕</button>
      </div>
    </div>

    <div id="bankie-body"></div>
  `;

  document.body.appendChild(host);

  // ── Load React popup inside iframe ────────────────────────
  const iframe = document.createElement('iframe');
iframe.src = chrome.runtime.getURL('src/popup/index.html');
  document.getElementById('bankie-body').appendChild(iframe);

  // ── Drag logic ────────────────────────────────────────────
  const handle = document.getElementById('bankie-handle');
  let dragging = false, ox = 0, oy = 0;

  handle.addEventListener('mousedown', (e) => {
    dragging = true;
    const rect = host.getBoundingClientRect();
    ox = e.clientX - rect.left;
    oy = e.clientY - rect.top;
    handle.style.cursor = 'grabbing';
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    let x = e.clientX - ox;
    let y = e.clientY - oy;
    // Keep within viewport bounds
    x = Math.max(0, Math.min(window.innerWidth  - host.offsetWidth,  x));
    y = Math.max(0, Math.min(window.innerHeight - host.offsetHeight, y));
    host.style.left = x + 'px';
    host.style.top  = y + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    handle.style.cursor = 'grab';
  });

  // ── Minimize (toggle body) ────────────────────────────────
  document.getElementById('bankie-min').addEventListener('click', () => {
    const body = document.getElementById('bankie-body');
    body.style.display = body.style.display === 'none' ? 'flex' : 'none';
  });

  // ── Close ─────────────────────────────────────────────────
  document.getElementById('bankie-close').addEventListener('click', () => {
    host.remove();
  });

})();