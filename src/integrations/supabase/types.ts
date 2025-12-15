export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      auditoria: {
        Row: {
          acao: string
          created_at: string
          dados_anteriores: Json | null
          dados_novos: Json | null
          id: string
          ip_address: string | null
          motivo: string | null
          registro_id: string
          tabela: string
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          acao: string
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_address?: string | null
          motivo?: string | null
          registro_id: string
          tabela: string
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_address?: string | null
          motivo?: string | null
          registro_id?: string
          tabela?: string
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      cargos: {
        Row: {
          ativo: boolean
          cbo: string | null
          codigo: string
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nivel: string | null
          nome: string
          salario_base: number | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          cbo?: string | null
          codigo: string
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nivel?: string | null
          nome: string
          salario_base?: number | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cbo?: string | null
          codigo?: string
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nivel?: string | null
          nome?: string
          salario_base?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cargos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      centros_custo: {
        Row: {
          ativo: boolean
          codigo: string
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          responsavel_id: string | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          codigo: string
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          responsavel_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          codigo?: string
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          responsavel_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "centros_custo_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          ativo: boolean
          cnpj: string
          codigo: string
          created_at: string
          id: string
          nome_fantasia: string | null
          razao_social: string
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          cnpj: string
          codigo: string
          created_at?: string
          id?: string
          nome_fantasia?: string | null
          razao_social: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string
          codigo?: string
          created_at?: string
          id?: string
          nome_fantasia?: string | null
          razao_social?: string
          updated_at?: string
        }
        Relationships: []
      }
      filiais: {
        Row: {
          ativo: boolean
          cep: string | null
          cidade: string | null
          codigo: string
          created_at: string
          empresa_id: string
          endereco: string | null
          estado: string | null
          id: string
          matriz: boolean
          nome: string
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          cep?: string | null
          cidade?: string | null
          codigo: string
          created_at?: string
          empresa_id: string
          endereco?: string | null
          estado?: string | null
          id?: string
          matriz?: boolean
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cep?: string | null
          cidade?: string | null
          codigo?: string
          created_at?: string
          empresa_id?: string
          endereco?: string | null
          estado?: string | null
          id?: string
          matriz?: boolean
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "filiais_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_vagas: {
        Row: {
          codigo: string
          created_at: string
          created_by: string
          data_fim: string
          data_inicio: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          status: Database["public"]["Enums"]["status_plano"]
          updated_at: string
        }
        Insert: {
          codigo: string
          created_at?: string
          created_by: string
          data_fim: string
          data_inicio: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          status?: Database["public"]["Enums"]["status_plano"]
          updated_at?: string
        }
        Update: {
          codigo?: string
          created_at?: string
          created_by?: string
          data_fim?: string
          data_inicio?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          status?: Database["public"]["Enums"]["status_plano"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "planos_vagas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      postos_trabalho: {
        Row: {
          ativo: boolean
          cargo_id: string
          centro_custo_id: string
          codigo: string
          created_at: string
          empresa_id: string
          escala: string | null
          filial_id: string
          id: string
          local: string | null
          nome: string
          pcd_exclusivo: boolean
          projeto: string | null
          sindicato: string | null
          tipo_colaborador: Database["public"]["Enums"]["tipo_colaborador"]
          turno: Database["public"]["Enums"]["turno_tipo"] | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          cargo_id: string
          centro_custo_id: string
          codigo: string
          created_at?: string
          empresa_id: string
          escala?: string | null
          filial_id: string
          id?: string
          local?: string | null
          nome: string
          pcd_exclusivo?: boolean
          projeto?: string | null
          sindicato?: string | null
          tipo_colaborador?: Database["public"]["Enums"]["tipo_colaborador"]
          turno?: Database["public"]["Enums"]["turno_tipo"] | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cargo_id?: string
          centro_custo_id?: string
          codigo?: string
          created_at?: string
          empresa_id?: string
          escala?: string | null
          filial_id?: string
          id?: string
          local?: string | null
          nome?: string
          pcd_exclusivo?: boolean
          projeto?: string | null
          sindicato?: string | null
          tipo_colaborador?: Database["public"]["Enums"]["tipo_colaborador"]
          turno?: Database["public"]["Enums"]["turno_tipo"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "postos_trabalho_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "postos_trabalho_centro_custo_id_fkey"
            columns: ["centro_custo_id"]
            isOneToOne: false
            referencedRelation: "centros_custo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "postos_trabalho_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "postos_trabalho_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "filiais"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          id: string
          nome_completo: string
          telefone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          id?: string
          nome_completo: string
          telefone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          nome_completo?: string
          telefone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vagas_efetivas: {
        Row: {
          colaborador_matricula: string
          colaborador_nome: string
          colaborador_pcd: boolean
          created_at: string
          data_admissao: string
          data_desligamento: string | null
          id: string
          posto_trabalho_id: string
          status: Database["public"]["Enums"]["status_vaga"]
          updated_at: string
        }
        Insert: {
          colaborador_matricula: string
          colaborador_nome: string
          colaborador_pcd?: boolean
          created_at?: string
          data_admissao: string
          data_desligamento?: string | null
          id?: string
          posto_trabalho_id: string
          status?: Database["public"]["Enums"]["status_vaga"]
          updated_at?: string
        }
        Update: {
          colaborador_matricula?: string
          colaborador_nome?: string
          colaborador_pcd?: boolean
          created_at?: string
          data_admissao?: string
          data_desligamento?: string | null
          id?: string
          posto_trabalho_id?: string
          status?: Database["public"]["Enums"]["status_vaga"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_efetivas_posto_trabalho_id_fkey"
            columns: ["posto_trabalho_id"]
            isOneToOne: false
            referencedRelation: "postos_trabalho"
            referencedColumns: ["id"]
          },
        ]
      }
      vagas_previstas: {
        Row: {
          created_at: string
          created_by: string
          id: string
          justificativa: string | null
          plano_id: string
          posto_trabalho_id: string
          quantidade: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          justificativa?: string | null
          plano_id: string
          posto_trabalho_id: string
          quantidade?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          justificativa?: string | null
          plano_id?: string
          posto_trabalho_id?: string
          quantidade?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_previstas_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_vagas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vagas_previstas_posto_trabalho_id_fkey"
            columns: ["posto_trabalho_id"]
            isOneToOne: false
            referencedRelation: "postos_trabalho"
            referencedColumns: ["id"]
          },
        ]
      }
      vagas_reservadas: {
        Row: {
          created_at: string
          data_expiracao: string | null
          data_reserva: string
          id: string
          motivo: string
          posto_trabalho_id: string
          quantidade: number
          reservado_por: string
          status: Database["public"]["Enums"]["status_vaga"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_expiracao?: string | null
          data_reserva?: string
          id?: string
          motivo: string
          posto_trabalho_id: string
          quantidade?: number
          reservado_por: string
          status?: Database["public"]["Enums"]["status_vaga"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_expiracao?: string | null
          data_reserva?: string
          id?: string
          motivo?: string
          posto_trabalho_id?: string
          quantidade?: number
          reservado_por?: string
          status?: Database["public"]["Enums"]["status_vaga"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_reservadas_posto_trabalho_id_fkey"
            columns: ["posto_trabalho_id"]
            isOneToOne: false
            referencedRelation: "postos_trabalho"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_rh_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "rh_admin" | "gerente" | "coordenador" | "analista_rh"
      status_plano: "ativo" | "inativo" | "encerrado"
      status_vaga: "aberta" | "ocupada" | "reservada" | "bloqueada"
      tipo_colaborador:
        | "clt"
        | "pj"
        | "estagiario"
        | "temporario"
        | "terceirizado"
      turno_tipo: "diurno" | "noturno" | "misto" | "flexivel"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["rh_admin", "gerente", "coordenador", "analista_rh"],
      status_plano: ["ativo", "inativo", "encerrado"],
      status_vaga: ["aberta", "ocupada", "reservada", "bloqueada"],
      tipo_colaborador: [
        "clt",
        "pj",
        "estagiario",
        "temporario",
        "terceirizado",
      ],
      turno_tipo: ["diurno", "noturno", "misto", "flexivel"],
    },
  },
} as const
