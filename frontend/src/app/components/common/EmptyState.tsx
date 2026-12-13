/**
 * Hub Music - EmptyState
 * Estado vazio com ilustração, mensagem e ação
 * Empty state with illustration, message, and action
 *
 * @languages pt-BR / en-US
 */

import React from 'react';
import { Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/button';

type IconComponent = React.ComponentType<{ className?: string }>;

interface EmptyStateProps {
  /** Elemento de ícone pronto ou o próprio componente (ex.: `Album` ou `<Album />`). */
  icon?: React.ReactNode | IconComponent;
  title: string;
  description?: string;
  /** Elemento de ação pronto (ex.: `<Button />`) ou o formato antigo com rótulo. */
  action?: React.ReactNode | {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'outline' | 'ghost';
  };
  secondaryAction?: React.ReactNode | {
    label: string;
    onClick: () => void;
  };
  className?: string;
  illustrationClassName?: string;
}

function isLegacyAction(
  value: EmptyStateProps['action']
): value is { label: string; onClick: () => void; variant?: 'primary' | 'outline' | 'ghost' } {
  return !!value && !React.isValidElement(value) && typeof value === 'object' && 'label' in value;
}

function isLegacyActionLink(
  value: EmptyStateProps['secondaryAction']
): value is { label: string; onClick: () => void } {
  return !!value && !React.isValidElement(value) && typeof value === 'object' && 'label' in value;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  illustrationClassName,
}: EmptyStateProps) {
  const iconNode = React.isValidElement(icon)
    ? icon
    : icon
      ? React.createElement(icon as IconComponent, { className: 'w-12 h-12 text-text-muted' })
      : <Music className="w-12 h-12 text-text-muted" />;

  return (
    <div className={cn('flex flex-col items-center justify-center text-center py-12 px-4', className)}>
      <div
        className={cn(
          'w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center bg-background-tertiary',
          illustrationClassName
        )}
      >
        {iconNode}
      </div>

      <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>

      {description && <p className="text-text-secondary max-w-sm mb-6">{description}</p>}

      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
          {isLegacyAction(action) ? (
            <Button
              variant={action.variant || 'primary'}
              onClick={action.onClick}
              className="w-full sm:w-auto gap-2"
            >
              {action.label}
            </Button>
          ) : (
            action
          )}
          {isLegacyActionLink(secondaryAction) ? (
            <Button variant="ghost" onClick={secondaryAction.onClick} className="w-full sm:w-auto">
              {secondaryAction.label}
            </Button>
          ) : (
            secondaryAction
          )}
        </div>
      )}
    </div>
  );
}
