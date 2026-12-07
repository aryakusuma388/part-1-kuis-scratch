// Scratch 3.0 Visual Block Renderer
// Renders structured Scratch block AST into authentic colorful puzzle-shaped DOM elements.

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderIcon(iconName) {
  if (iconName === "flag") {
    return `<span class="sb-icon sb-flag" title="Bendera Hijau">
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <path d="M4 2v16" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        <path d="M5 3c3-1.2 5 1.2 8 0s3 0 3 0v7s-2 .8-4 0-5-1.2-7 0V3z" fill="#4CBF56" stroke="#2d8a35" stroke-width="1"/>
      </svg>
    </span>`;
  }
  if (iconName === "turnRight") {
    return `<span class="sb-icon" title="Putar Kanan">
      <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
        <path d="M10 4a6 6 0 1 1-5.2 9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="10,1 14,4.5 10,8" fill="#fff"/>
      </svg>
    </span>`;
  }
  return "";
}

function renderTokens(tokens) {
  if (!Array.isArray(tokens)) return "";
  return tokens
    .map((tok) => {
      if (typeof tok === "string") {
        return `<span class="sb-label">${escapeHtml(tok)}</span>`;
      }
      if (tok.icon) {
        return renderIcon(tok.icon);
      }
      if (tok.input !== undefined) {
        return `<span class="sb-input">${escapeHtml(tok.input)}</span>`;
      }
      if (tok.dropdown !== undefined) {
        return `<span class="sb-dropdown">${escapeHtml(tok.dropdown)} <span class="sb-caret">▾</span></span>`;
      }
      if (tok.bool !== undefined) {
        const cat = tok.cat || "operators";
        return `<span class="sb-bool sb-cat-${escapeHtml(cat)}">${escapeHtml(tok.bool)}</span>`;
      }
      if (tok.reporter !== undefined) {
        const cat = tok.cat || "sensing";
        return `<span class="sb-reporter sb-cat-${escapeHtml(cat)}">${escapeHtml(tok.reporter)}</span>`;
      }
      return "";
    })
    .join(" ");
}

function renderSingleBlock(block) {
  const cat = escapeHtml(block.cat || "motion");

  if (block.type === "hat") {
    return `
      <div class="sb-block sb-hat sb-cat-${cat}">
        <div class="sb-hat-dome"></div>
        <div class="sb-row">${renderTokens(block.text)}</div>
        <div class="sb-notch-bottom"></div>
      </div>
    `;
  }

  if (block.type === "cblock") {
    const childrenHtml = (block.children || []).map(renderSingleBlock).join("");
    return `
      <div class="sb-cblock">
        <div class="sb-c-head sb-cat-${cat}">
          <div class="sb-row">${renderTokens(block.text)}</div>
        </div>
        <div class="sb-c-body">
          <div class="sb-c-spine sb-cat-${cat}"></div>
          <div class="sb-c-children">${childrenHtml}</div>
        </div>
        <div class="sb-c-foot sb-cat-${cat}"></div>
      </div>
    `;
  }

  if (block.type === "cblock_else") {
    const childrenHtml = (block.children || []).map(renderSingleBlock).join("");
    const elseHtml = (block.elseChildren || []).map(renderSingleBlock).join("");
    return `
      <div class="sb-cblock">
        <div class="sb-c-head sb-cat-${cat}">
          <div class="sb-row">${renderTokens(block.text)}</div>
        </div>
        <div class="sb-c-body">
          <div class="sb-c-spine sb-cat-${cat}"></div>
          <div class="sb-c-children">${childrenHtml}</div>
        </div>
        <div class="sb-c-mid sb-cat-${cat}">
          <div class="sb-row">${renderTokens(block.elseText || ["lainnya"])}</div>
        </div>
        <div class="sb-c-body">
          <div class="sb-c-spine sb-cat-${cat}"></div>
          <div class="sb-c-children">${elseHtml}</div>
        </div>
        <div class="sb-c-foot sb-cat-${cat}"></div>
      </div>
    `;
  }

  return `
    <div class="sb-block sb-stack sb-cat-${cat}">
      <div class="sb-row">${renderTokens(block.text)}</div>
      <div class="sb-notch-bottom" aria-hidden="true"></div>
    </div>
  `;
}

export function renderScratchBlocks(blocks) {
  if (!blocks || !blocks.length) return "";
  return `<div class="sb-workspace" aria-label="Blok Kode Scratch">${blocks
    .map(renderSingleBlock)
    .join("")}</div>`;
}

// Cute SVG Avatars for Students & Game Sprites
export const AVATARS = [
  {
    id: "scratchy",
    name: "Kucing Koding",
    color: "#FF8C1A",
    svg: `<svg viewBox="0 0 64 64" width="48" height="48">
      <circle cx="32" cy="34" r="22" fill="#FF9F1C"/>
      <polygon points="14,22 10,6 25,14" fill="#FF9F1C" stroke="#E07A00" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="50,22 54,6 39,14" fill="#FF9F1C" stroke="#E07A00" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="24" cy="31" rx="4.5" ry="5.5" fill="#fff"/>
      <ellipse cx="40" cy="31" rx="4.5" ry="5.5" fill="#fff"/>
      <circle cx="25" cy="31" r="2.3" fill="#1E293B"/>
      <circle cx="41" cy="31" r="2.3" fill="#1E293B"/>
      <polygon points="32,37 29,40 35,40" fill="#1E293B"/>
      <path d="M26 44 Q32 49 38 44" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="8" y1="36" x2="18" y2="37" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="8" y1="41" x2="18" y2="40" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="46" y1="37" x2="56" y2="36" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="46" y1="40" x2="56" y2="41" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "aibot",
    name: "Robot AI-Bot",
    color: "#4C97FF",
    svg: `<svg viewBox="0 0 64 64" width="48" height="48">
      <line x1="32" y1="6" x2="32" y2="15" stroke="#4C97FF" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="6" r="4" fill="#FFBF00"/>
      <rect x="13" y="15" width="38" height="36" rx="10" fill="#4C97FF" stroke="#2563EB" stroke-width="2"/>
      <rect x="19" y="23" width="26" height="14" rx="5" fill="#0F172A"/>
      <circle cx="26" cy="30" r="3.5" fill="#38BDF8"/>
      <circle cx="38" cy="30" r="3.5" fill="#38BDF8"/>
      <rect x="23" y="42" width="18" height="4" rx="2" fill="#E0F2FE"/>
      <rect x="7" y="27" width="6" height="12" rx="3" fill="#9966FF"/>
      <rect x="51" y="27" width="6" height="12" rx="3" fill="#9966FF"/>
    </svg>`
  },
  {
    id: "fox",
    name: "Rubah Pixel",
    color: "#EC4899",
    svg: `<svg viewBox="0 0 64 64" width="48" height="48">
      <polygon points="12,26 12,8 27,18" fill="#F43F5E"/>
      <polygon points="52,26 52,8 37,18" fill="#F43F5E"/>
      <circle cx="32" cy="35" r="21" fill="#FB7185"/>
      <path d="M13 38 Q32 56 51 38 Q42 54 32 54 Q22 54 13 38z" fill="#FFF1F2"/>
      <circle cx="24" cy="32" r="3.5" fill="#1E293B"/>
      <circle cx="40" cy="32" r="3.5" fill="#1E293B"/>
      <circle cx="25" cy="31" r="1.2" fill="#fff"/>
      <circle cx="41" cy="31" r="1.2" fill="#fff"/>
      <circle cx="32" cy="40" r="3" fill="#1E293B"/>
    </svg>`
  },
  {
    id: "owl",
    name: "Burung Hantu Logic",
    color: "#9966FF",
    svg: `<svg viewBox="0 0 64 64" width="48" height="48">
      <ellipse cx="32" cy="36" rx="21" ry="20" fill="#8B5CF6"/>
      <polygon points="15,21 12,10 24,16" fill="#7C3AED"/>
      <polygon points="49,21 52,10 40,16" fill="#7C3AED"/>
      <circle cx="24" cy="30" r="8" fill="#fff"/>
      <circle cx="40" cy="30" r="8" fill="#fff"/>
      <circle cx="24" cy="30" r="3.8" fill="#1E293B"/>
      <circle cx="40" cy="30" r="3.8" fill="#1E293B"/>
      <polygon points="32,35 28,41 36,41" fill="#F59E0B"/>
      <ellipse cx="32" cy="48" rx="10" ry="6" fill="#DDD6FE"/>
    </svg>`
  }
];
