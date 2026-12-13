/**
 * Hub Music - LibraryLoginPrompt
 * Aviso mostrado nas abas da biblioteca quando o visitante não fez login
 * Notice shown in library tabs when the visitor is not logged in
 *
 * @languages pt-BR / en-US
 */

import { Music } from 'lucide-react';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';

export function LibraryLoginPrompt() {
  return (
    <Card className="p-8 space-y-6 text-center">
      <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary/20 to-primary-light/20 flex items-center justify-center">
        <Music className="w-10 h-10 text-primary" />
      </div>
      <h2 className="text-heading-md font-bold">Entre para ver sua biblioteca</h2>
      <p className="text-text-secondary">
        Você pode ouvir músicas sem conta. Para guardar faixas, playlists e artistas, entre ou crie uma conta.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Button size="lg" onClick={() => (window.location.href = '/login')}>
          Entrar
        </Button>
        <Button variant="secondary" size="lg" onClick={() => (window.location.href = '/register')}>
          Criar conta
        </Button>
      </div>
    </Card>
  );
}
