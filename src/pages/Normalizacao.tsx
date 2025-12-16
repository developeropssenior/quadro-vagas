import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PrevistoTab } from '@/components/normalizacao/PrevistoTab';
import { EfetivoTab } from '@/components/normalizacao/EfetivoTab';
import { HistoricoTab } from '@/components/normalizacao/HistoricoTab';

export default function Normalizacao() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-foreground">Normalização</h1>
        <p className="text-muted-foreground mt-1">
          Sincronização do Quadro Efetivo com o Quadro Previsto
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="previsto" className="space-y-6">
        <TabsList>
          <TabsTrigger value="previsto">Quadro Previsto</TabsTrigger>
          <TabsTrigger value="efetivo">Quadro Efetivo</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="previsto" className="space-y-6">
          <PrevistoTab />
        </TabsContent>

        <TabsContent value="efetivo" className="space-y-6">
          <EfetivoTab />
        </TabsContent>

        <TabsContent value="historico" className="space-y-6">
          <HistoricoTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

