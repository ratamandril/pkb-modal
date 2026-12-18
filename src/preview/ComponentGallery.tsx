import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Button, Checkbox, FormField, Input, Popover, Select, Separator, Switch, Textarea } from '../components/ui';

const sampleOptions = [
  { value: 'draft', label: 'Borrador' },
  { value: 'published', label: 'Publicado' },
  { value: 'archived', label: 'Archivado', disabled: true },
];

export function ComponentGallery() {
  const [sampleValue, setSampleValue] = useState('draft');
  const [sampleChecked, setSampleChecked] = useState(true);
  const [sampleEnabled, setSampleEnabled] = useState(false);
  const [sampleText, setSampleText] = useState('');
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);

  return (
    <section className="component-gallery" aria-labelledby="component-gallery-title">
      <div className="component-gallery-heading">
        <div>
          <span className="card-kicker">03 / SISTEMA DE COMPONENTES</span>
          <h2 id="component-gallery-title">Componentes reutilizables</h2>
          <p>Controles base compartidos por los modales. Los cambios aquí solo afectan esta demostración.</p>
        </div>
        <span className="card-icon"><Plus aria-hidden="true" /></span>
      </div>

      <div className="component-gallery-grid">
        <section className="component-sample-card">
          <h3>Acciones</h3>
          <div className="component-sample-actions">
            <Button variant="primary" leadingIcon={<Plus aria-hidden="true" />}>Crear</Button>
            <Button variant="secondary">Cancelar</Button>
            <Button variant="ghost" size="compact">Secundaria</Button>
            <Button variant="danger" size="compact">Eliminar</Button>
          </div>
          <Separator />
          <Popover
            trigger={(
              <Button variant="secondary" trailingIcon={<ArrowUpRight aria-hidden="true" />}>
                Abrir ayuda
              </Button>
            )}
            portalContainer={portalContainer}
          >
            <strong>Popover reutilizable</strong>
            <p>Este contenido se posiciona mediante Radix y puede usar un portal específico en Obsidian.</p>
          </Popover>
        </section>

        <section className="component-sample-card">
          <h3>Campos</h3>
          <FormField id="gallery-input" label="Texto de ejemplo">
            <Input
              id="gallery-input"
              value={sampleText}
              onChange={(event) => setSampleText(event.target.value)}
              placeholder="Escribe algo..."
            />
          </FormField>
          <FormField id="gallery-textarea" label="Descripción" optional>
            <Textarea id="gallery-textarea" rows={2} placeholder="Campo multilínea..." />
          </FormField>
        </section>

        <section className="component-sample-card">
          <h3>Selección</h3>
          <FormField id="gallery-select" label="Estado">
            <Select
              id="gallery-select"
              value={sampleValue}
              onValueChange={setSampleValue}
              options={sampleOptions}
              aria-labelledby="gallery-select-label"
            />
          </FormField>
          <Checkbox
            id="gallery-checkbox"
            checked={sampleChecked}
            onCheckedChange={setSampleChecked}
            label="Opción activada"
            description="Control basado en Radix Checkbox."
          />
          <Separator />
          <Switch
            id="gallery-switch"
            checked={sampleEnabled}
            onCheckedChange={setSampleEnabled}
            label="Habilitar opción"
            description="Control basado en Radix Switch."
          />
        </section>
      </div>
      <div className="radix-portal-container" ref={setPortalContainer} />
    </section>
  );
}
