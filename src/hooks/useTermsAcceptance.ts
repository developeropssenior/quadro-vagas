/**
 * Hook para verificar aceite de Termos de Uso
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export function useTermsAcceptance() {
  const { user } = useAuth();
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAcceptance = async () => {
      if (!user?.id) {
        setAccepted(null);
        setLoading(false);
        return;
      }

      try {
        // Verificar fallback no localStorage primeiro (para desenvolvimento)
        const localStorageKey = `terms_accepted_${user.id}`;
        const localStorageAccepted = localStorage.getItem(localStorageKey);
        if (localStorageAccepted === 'true') {
          console.log('Aceite encontrado no localStorage (fallback)');
          setAccepted(true);
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('user_terms_acceptance')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle(); // Usar maybeSingle ao invés de single para evitar erro se não existir

        if (error) {
          // Se erro for de tabela não encontrada
          if (error.code === 'PGRST205' || error.message?.includes('not found') || error.message?.includes('Could not find')) {
            console.warn('Tabela user_terms_acceptance não encontrada no PostgREST. Verificando localStorage...');
            
            // Verificar localStorage como fallback
            if (localStorage.getItem(localStorageKey) === 'true') {
              setAccepted(true);
            } else {
              setAccepted(false);
            }
          } else {
            console.error('Erro ao verificar aceite de termos:', error);
            setAccepted(false);
          }
        } else {
          setAccepted(!!data);
          // Se encontrou no banco, garantir que localStorage está sincronizado
          if (data) {
            localStorage.setItem(localStorageKey, 'true');
          } else {
            localStorage.removeItem(localStorageKey);
          }
        }
      } catch (error) {
        // Se tabela não existir ainda, verificar localStorage
        console.warn('Erro ao verificar aceite de termos:', error);
        const localStorageKey = `terms_accepted_${user.id}`;
        const localStorageAccepted = localStorage.getItem(localStorageKey);
        setAccepted(localStorageAccepted === 'true');
      } finally {
        setLoading(false);
      }
    };

    checkAcceptance();
  }, [user?.id]);

  return { accepted, loading };
}

