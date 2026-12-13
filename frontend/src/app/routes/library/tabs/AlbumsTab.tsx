/**
 * Hub Music - AlbumsTab
 * Aba de álbuns da biblioteca
 * Library albums tab
 *
 * O backend ainda não tem modelo de álbum, então a aba mostra um estado vazio.
 * The backend has no album model yet, so this tab shows an empty state.
 *
 * @languages pt-BR / en-US
 */

import { Album, Plus } from 'lucide-react';
import { EmptyState } from '@/common/EmptyState';
import { Button } from '@/ui/button';

export function AlbumsTab() {
  return (
    <EmptyState
      icon={Album}
      title="Nenhum álbum salvo ainda"
      description="Salvar álbuns na biblioteca ainda não está disponível."
      action={
        <Button variant="ghost" onClick={() => (window.location.href = '/search')}>
          <Plus className="w-4 h-4 mr-2" />
          Explorar catálogo
        </Button>
      }
    />
  );
}
