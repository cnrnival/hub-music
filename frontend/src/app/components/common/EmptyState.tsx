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

type IconComponent = React.ComponentType<{ className?: string }>;

interface EmptyStateProps {
  /** Elemento de ícone pronto ou o próprio componente (ex.: `Album` ou `<Album />`). */
  icon?: React.ReactNode | IconComponent;
  title: string;
  description?: string;
  /** Ação pronta, por exemplo um `<Button />`. */
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  className?: string;
  illustrationClassName?: string;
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
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
