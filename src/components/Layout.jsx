import { useEffect, useRef, useState } from 'react';
import '../styles/layout.scss';

const MIN_PANEL_HEIGHT = 96;

export const Layout = ({ top, bottom }) => {
  const shellRef = useRef(null);
  const [topHeight, setTopHeight] = useState(0);

  useEffect(() => {
    const shell = shellRef.current;

    if (!shell) {
      return undefined;
    }

    const syncHeight = () => {
      const { height } = shell.getBoundingClientRect();
      const availableHeight = Math.max(0, Math.floor(height));
      const nextTopHeight = availableHeight > 0 ? Math.max(MIN_PANEL_HEIGHT, Math.floor(availableHeight / 2)) : 0;
      setTopHeight(nextTopHeight);
    };

    syncHeight();

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(syncHeight)
      : null;

    if (resizeObserver) {
      resizeObserver.observe(shell);
    }

    window.addEventListener('resize', syncHeight);

    return () => {
      window.removeEventListener('resize', syncHeight);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  const handlePointerDown = (event) => {
    const shell = shellRef.current;

    if (!shell) {
      return;
    }

    const startY = event.clientY;
    const startTopHeight = topHeight || Math.floor(shell.getBoundingClientRect().height / 2);
    const { height } = shell.getBoundingClientRect();
    const maxTopHeight = Math.max(MIN_PANEL_HEIGHT, Math.floor(height) - MIN_PANEL_HEIGHT - 8);

    event.preventDefault();

    const handlePointerMove = (moveEvent) => {
      const nextTopHeight = Math.min(
        maxTopHeight,
        Math.max(MIN_PANEL_HEIGHT, startTopHeight + (moveEvent.clientY - startY)),
      );

      setTopHeight(nextTopHeight);
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.body.classList.remove('layout-shell--dragging');
    };

    document.body.classList.add('layout-shell--dragging');
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const topPanelStyle = topHeight > 0 ? { flex: '0 0 auto', height: `${topHeight}px` } : undefined;

  return (
    <div ref={shellRef} className="layout-shell">
      <section className="layout-panel layout-panel--top" style={topPanelStyle}>
        {top}
      </section>
      <button
        type="button"
        className="layout-splitter"
        onPointerDown={handlePointerDown}
        aria-label="Resize panels"
      />
      <section className="layout-panel layout-panel--bottom">
        {bottom}
      </section>
    </div>
  );
};

export default Layout;