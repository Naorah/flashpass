/**
 * Déclenche le callback quand le nœud entre dans le viewport, une seule fois.
 */
export function inView(node, callback) {
  if (typeof callback !== 'function') {
    return {};
  }

  if (typeof IntersectionObserver === 'undefined') {
    callback();
    return {};
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      callback();
      observer.disconnect();
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );

  observer.observe(node);

  return {
    update(next) {
      callback = next;
    },
    destroy() {
      observer.disconnect();
    }
  };
}
