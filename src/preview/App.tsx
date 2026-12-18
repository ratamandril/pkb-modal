import { useEffect, useRef, useState } from 'react';
import { Check, CodeXml, Layers, Moon, PanelTop, Plus, Sun } from 'lucide-react';
import { ActivityModal } from '../modals/ActivityModal/ActivityModal';
import type { ActivityModalResult, ThemeMode } from '../types/modal';
import { StatusDot } from '../components/StatusDot';
import { ComponentGallery } from './ComponentGallery';
import { openObsidianModal } from '../hosts/ObsidianHost';
import { createBrowserModalApi } from './BrowserHost';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastResult, setLastResult] = useState<ActivityModalResult | null>(null);
  const [toast, setToast] = useState('');
  const hostMountRef = useRef<HTMLDivElement>(null);
  const hasAutoOpenedRef = useRef(false);
  const modalActiveRef = useRef(false);

  function openActivityPreview() {
    const hostMount = hostMountRef.current;
    if (!hostMount || modalActiveRef.current) return;

    modalActiveRef.current = true;
    setLastResult(null);
    setToast('');
    setIsModalOpen(true);

    const context = {
      app: {},
      obsidian: createBrowserModalApi(hostMount),
    };

    void openObsidianModal(context, {
      component: ActivityModal,
      ariaLabelledBy: 'activity-modal-title',
      size: 'medium',
      includeBaseStyles: false,
    }).then((result) => {
      setIsModalOpen(false);
      if (result !== null) {
        setLastResult(result);
        setToast('Resultado recibido por el laboratorio.');
      } else {
        setToast('El modal se canceló o se cerró.');
      }
    }).catch((error: unknown) => {
      setIsModalOpen(false);
      setToast(error instanceof Error ? error.message : 'No se pudo abrir el modal.');
    }).finally(() => {
      modalActiveRef.current = false;
    });
  }

  useEffect(() => {
    if (hasAutoOpenedRef.current) return;
    hasAutoOpenedRef.current = true;
    openActivityPreview();
  }, []);

  function reopenModal() {
    openActivityPreview();
  }

  return (
    <main className="orm-app om:min-h-screen" data-theme={theme}>
      <div className="lab-shell">
        <aside className="lab-sidebar">
          <div className="brand-lockup om:flex om:items-center">
            <div className="brand-mark">OM</div>
            <div><strong>Modal Lab</strong><span>OBSIDIAN REACT MODALS</span></div>
          </div>

          <div className="sidebar-section-label">LABORATORIO</div>
          <button className="nav-item nav-item--active" type="button" onClick={reopenModal}>
            <span className="nav-item-icon"><PanelTop aria-hidden="true" /></span>
            <span>Actividad</span>
            <span className="nav-item-state"><StatusDot /></span>
          </button>
          <button className="nav-item" type="button" disabled>
            <span className="nav-item-icon"><Layers aria-hidden="true" /></span>
            <span>Confirmación</span>
            <span className="nav-item-soon">PRONTO</span>
          </button>

          <div className="sidebar-bottom">
            <div className="connection-status"><StatusDot /><span>Entorno de previsualización</span></div>
            <span className="version-label">PROTO 0.1.0</span>
          </div>
        </aside>

        <section className="lab-main">
          <header className="topbar">
            <div className="breadcrumb"><span>Laboratorio</span><span className="breadcrumb-separator">/</span><strong>Actividad</strong></div>
            <div className="topbar-actions om:flex om:items-center">
              <span className="environment-pill"><span />NAVEGADOR</span>
              <button className="theme-toggle" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                <span>{theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}</span>
              </button>
            </div>
          </header>

          <div className="workspace-content">
            <div className="page-heading">
              <div>
                <p className="eyebrow">PREVISUALIZACIÓN INTERACTIVA</p>
                <h1>Modal de actividad</h1>
                <p>Comprueba la estructura, los controles y los estados antes de integrar el componente en Obsidian.</p>
              </div>
              <button className="button button--primary button--compact" type="button" onClick={reopenModal}><Plus aria-hidden="true" /> Abrir modal</button>
            </div>

            <div className="preview-stage">
              <div className="stage-toolbar">
                <div className="stage-window-controls"><i /><i /><i /></div>
                <span>VISTA DEL MODAL</span>
                <span className="stage-theme-label">{theme === 'dark' ? 'DARK' : 'LIGHT'}</span>
              </div>
              <div className="stage-canvas">
                <div className="obsidian-ghost-sidebar"><div /><div /><div /><div /></div>
                <div className="obsidian-ghost-content">
                  <div className="ghost-line ghost-line--short" />
                  <div className="ghost-line ghost-line--title" />
                  <div className="ghost-grid"><div /><div /><div /></div>
                </div>
                <div className="browser-host-mount" ref={hostMountRef} />
                {!isModalOpen && (
                  <div className="closed-state">
                    <div className="closed-state-icon"><Check aria-hidden="true" /></div>
                    <strong>Vista cerrada</strong>
                    <span>{toast || 'Abre el modal para continuar probando.'}</span>
                    <button className="button button--secondary" type="button" onClick={reopenModal}>Volver a abrir</button>
                  </div>
                )}
              </div>
            </div>

            <div className="details-grid om:grid">
              <section className="detail-card">
                <div className="card-heading"><div><span className="card-kicker">01 / INTERACCIÓN</span><h2>Resultado de prueba</h2></div><span className="card-icon"><CodeXml aria-hidden="true" /></span></div>
                {lastResult ? (
                  <pre className="result-code">{JSON.stringify(lastResult, null, 2)}</pre>
                ) : (
                  <div className="empty-result"><span className="empty-result-dot" /><span>Completa el formulario y confirma para inspeccionar el objeto devuelto.</span></div>
                )}
              </section>
              <section className="detail-card detail-card--checks">
                <div className="card-heading"><div><span className="card-kicker">02 / COMPONENTES</span><h2>En esta demostración</h2></div><span className="card-icon"><Layers aria-hidden="true" /></span></div>
                <ul className="component-list">
                  <li><span><StatusDot /> React controlado</span><span className="check-label">ACTIVO</span></li>
                  <li><span><StatusDot /> Radix Select</span><span className="check-label">ACTIVO</span></li>
                  <li><span><StatusDot /> Radix Popover</span><span className="check-label">ACTIVO</span></li>
                  <li><span><StatusDot /> Radix Checkbox</span><span className="check-label">ACTIVO</span></li>
                  <li><span><StatusDot /> ObsidianHost con BrowserHost simulado</span><span className="check-label">ACTIVO</span></li>
                </ul>
              </section>
            </div>

            <ComponentGallery />

            <footer className="workspace-footer"><span>El mismo adaptador se prueba con un Modal simulado. La validación final se realizará dentro de Obsidian.</span><span>React · TypeScript · Radix · Tailwind · Lucide</span></footer>
          </div>
        </section>
      </div>
    </main>
  );
}

