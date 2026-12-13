/**
 * Hub Music - Dropdown Menu
 * Menu dropdown acessível (shadcn/ui pattern)
 * Accessible dropdown menu (shadcn/ui pattern)
 *
 * @languages pt-BR / en-US
 */

import {
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  cloneElement,
  ReactNode,
  ReactElement,
  ButtonHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Button } from './button';

interface DropdownMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
  contentRef: React.RefObject<HTMLDivElement>;
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

export function DropdownMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || contentRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    // Posição fixa: rolar ou redimensionar descolaria o menu do botão.
    const close = () => setOpen(false);

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef, contentRef }}>
      {children}
    </DropdownMenuContext.Provider>
  );
}

interface DropdownMenuTriggerProps {
  asChild?: boolean;
  className?: string;
  children: ReactNode;
}

export function DropdownMenuTrigger({ asChild = false, className, children }: DropdownMenuTriggerProps) {
  const context = useContext(DropdownMenuContext);
  const childProps = asChild && isValidElement(children)
    ? (children.props as { onClick?: React.MouseEventHandler })
    : null;

  const triggerProps = {
    ref: context?.triggerRef,
    onClick: (event: React.MouseEvent) => {
      childProps?.onClick?.(event);
      context?.setOpen(!context.open);
    },
    'aria-haspopup': 'menu' as const,
    'aria-expanded': context?.open ?? false,
  };

  if (asChild && isValidElement(children)) {
    return cloneElement(children as ReactElement<any>, triggerProps);
  }

  return (
    <Button variant="ghost" className={className} {...triggerProps}>
      {children}
    </Button>
  );
}

interface DropdownMenuContentProps {
  align?: 'start' | 'end' | 'center';
  className?: string;
  children: ReactNode;
}

export function DropdownMenuContent({ align = 'end', className, children }: DropdownMenuContentProps) {
  const context = useContext(DropdownMenuContext);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!context?.open) {
      setPosition(null);
      return;
    }
    const rect = context.triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left =
      align === 'end' ? rect.right : align === 'center' ? rect.left + rect.width / 2 : rect.left;
    setPosition({ top: rect.bottom + 6, left });
  }, [context?.open, align, context?.triggerRef]);

  if (!context?.open || !position) return null;

  return createPortal(
    <div
      ref={context.contentRef}
      role="menu"
      className={cn(
        'fixed z-[600] min-w-[200px] rounded-md bg-background-tertiary p-1 shadow-xl animate-fade-in-scale',
        className
      )}
      style={{
        top: position.top,
        left: position.left,
        transform:
          align === 'end' ? 'translateX(-100%)' : align === 'center' ? 'translateX(-50%)' : undefined,
      }}
      onClick={() => context.setOpen(false)}
    >
      {children}
    </div>,
    document.body
  );
}

export function DropdownMenuLabel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      role="heading"
      className={cn('px-3 py-1.5 text-xs font-semibold text-text-muted uppercase tracking-wider', className)}
    >
      {children}
    </div>
  );
}

interface DropdownMenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  onSelect?: () => void;
}

export function DropdownMenuItem({ children, onSelect, className, onClick, ...props }: DropdownMenuItemProps) {
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      className={cn(
        'w-full flex items-center gap-2 px-3 py-2 text-sm text-text-primary rounded-sm text-left transition-colors',
        'hover:bg-background-hover focus:outline-none focus:bg-background-hover',
        className
      )}
      onClick={(event) => {
        onClick?.(event);
        onSelect?.();
      }}
    >
      {children}
    </button>
  );
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cn('h-px bg-border my-1', className)} />;
}
