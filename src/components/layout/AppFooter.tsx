/**
 * AppFooter - Rodapé com links LGPD
 * Conforme PRD PARTE 8 - Transparência
 */

import { Link } from 'react-router-dom';
import { Shield, FileText, Lock } from 'lucide-react';

export function AppFooter() {
  return (
    <footer className="border-t border-[#E0E0E0] bg-white py-4 px-6 mt-auto">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#6C757D]">
          <div className="flex items-center gap-2">
            <span>© 2025 Senior X. Todos os direitos reservados.</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/privacy-policy"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Shield className="h-4 w-4" />
              Política de Privacidade
            </Link>
            <Link
              to="/terms-of-use"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <FileText className="h-4 w-4" />
              Termo de Uso
            </Link>
            <Link
              to="/lgpd/titular"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Lock className="h-4 w-4" />
              Portal do Titular
            </Link>
          </div>

          <div className="text-xs text-[#6C757D]">
            <p>DPO: dpo@empresa.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

