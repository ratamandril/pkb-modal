import { useId, useState, type FormEvent } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { ModalFooter } from '../../components/layout/ModalFooter';
import { ModalHeader } from '../../components/layout/ModalHeader';
import {
  Button,
  Checkbox,
  FormField,
  Input,
  Popover,
  Select,
  Textarea,
} from '../../components/ui';
import type { ActivityModalResult, ModalPreviewProps } from '../../types/modal';

const categories = [
  { value: 'event', label: 'Evento' },
  { value: 'food', label: 'Actividad gastronómica' },
  { value: 'other', label: 'Otra actividad' },
] as const;

export function ActivityModal({ onConfirm, onCancel, portalContainer }: ModalPreviewProps) {
  const nameId = useId();
  const categoryId = useId();
  const notesId = useId();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ActivityModalResult['category']>('event');
  const [isPublic, setIsPublic] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();

    if (!normalizedName) {
      setError('Escribe un nombre para la actividad.');
      return;
    }

    const result: ActivityModalResult = {
      name: normalizedName,
      category,
      isPublic,
      notes: notes.trim(),
    };

    onConfirm(result);
  }

  function handleNameChange(value: string) {
    setName(value);
    if (error && value.trim()) setError('');
  }

  const infoTrigger = (
    <Button
      variant="ghost"
      size="icon"
      className="icon-button"
      aria-label="Acerca de este formulario"
    >
      <Info aria-hidden="true" />
    </Button>
  );

  return (
    <form className="activity-form" onSubmit={handleSubmit} noValidate>
      <ModalHeader
        eyebrow="EJEMPLO DE INTERFAZ"
        title="Nueva actividad"
        titleId="activity-modal-title"
        description="Define los datos principales. Este formulario solo devuelve un objeto de prueba."
        action={(
          <Popover trigger={infoTrigger} portalContainer={portalContainer}>
            <strong>Modal de demostración</strong>
            <p>La interfaz se comparte entre el laboratorio y el adaptador de Obsidian. En esta etapa aún no escribe en notas.</p>
          </Popover>
        )}
      />

      <FormField id={nameId} label="Nombre de la actividad" required error={error}>
        <Input
          id={nameId}
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="Ej. Noche de karaoke"
          invalid={Boolean(error)}
          aria-describedby={error ? `${nameId}-error` : undefined}
          autoFocus
        />
      </FormField>

      <FormField id={categoryId} label="Tipo de actividad">
        <Select
          id={categoryId}
          value={category}
          onValueChange={(value) => setCategory(value as ActivityModalResult['category'])}
          options={[...categories]}
          aria-labelledby={`${categoryId}-label`}
          portalContainer={portalContainer}
        />
      </FormField>

      <FormField id={notesId} label="Notas" optional>
        <Textarea
          id={notesId}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Información adicional..."
          rows={3}
        />
      </FormField>

      <Checkbox
        id="activity-public"
        checked={isPublic}
        onCheckedChange={setIsPublic}
        label="Actividad pública"
        description="Puede mostrarse en el sitio público."
      />

      <ModalFooter>
        <Button onClick={onCancel}>Cancelar</Button>
        <Button
          variant="primary"
          type="submit"
          trailingIcon={<ArrowRight aria-hidden="true" />}
        >
          Confirmar
        </Button>
      </ModalFooter>
    </form>
  );
}
