/**
 * Hub Music - EpisodesTab
 * Aba de episódios de podcast da biblioteca
 * Library podcast episodes tab
 *
 * O backend ainda não tem modelos de podcast, então a aba mostra um estado vazio.
 * The backend has no podcast models yet, so this tab shows an empty state.
 *
 * @languages pt-BR / en-US
 */

import { Mic, Search } from 'lucide-react';
import { EmptyState } from '@/common/EmptyState';
import { Button } from '@/ui/button';

export function EpisodesTab() {
  return (
    <EmptyState
      icon={Mic}
      title="Nenhum episódio salvo ainda"
      description="Episódios de podcast ainda não fazem parte do catálogo."
      action={
        <Button variant="ghost" onClick={() => (window.location.href = '/search')}>
          <Search className="w-4 h-4 mr-2" />
          Buscar no catálogo
        </Button>
      }
    />
  );
}
