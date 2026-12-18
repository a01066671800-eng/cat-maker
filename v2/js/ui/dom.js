// 아주 작은 DOM 헬퍼 — 프레임워크 없이 화면을 조립한다.
export function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
  }
  if (children != null) {
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c == null || c === false) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function clamp(v, a = 0, b = 100) {
  return Math.max(a, Math.min(b, v));
}

export function sign(n) {
  return n > 0 ? `+${n}` : `${n}`;
}

export function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** assets/... 상대 경로를 지금 문서 기준 절대 URL 로 */
export function assetUrl(path) {
  try {
    return new URL(path, document.baseURI).href;
  } catch (e) {
    return path;
  }
}
