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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      ativos_ar: {
        Row: {
          created_at: string
          id: string
          intervalo_dias: number
          localizacao: string
          status: string
          tecnico: string | null
          tecnico_id: string | null
          ultima_limpeza: string | null
          unidade: Database["public"]["Enums"]["unidade"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          intervalo_dias?: number
          localizacao: string
          status?: string
          tecnico?: string | null
          tecnico_id?: string | null
          ultima_limpeza?: string | null
          unidade: Database["public"]["Enums"]["unidade"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          intervalo_dias?: number
          localizacao?: string
          status?: string
          tecnico?: string | null
          tecnico_id?: string | null
          ultima_limpeza?: string | null
          unidade?: Database["public"]["Enums"]["unidade"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ativos_ar_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      auditorias_almoxarifado: {
        Row: {
          concluido_em: string | null
          created_at: string
          funcionario_id: string
          funcionario_nome: string
          gestor_id: string | null
          gestor_nome: string | null
          id: string
          iniciado_em: string | null
          prazo_ate: string | null
          relatorio_final: string | null
          status: string
          tempo_limite: string
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          created_at?: string
          funcionario_id: string
          funcionario_nome: string
          gestor_id?: string | null
          gestor_nome?: string | null
          id?: string
          iniciado_em?: string | null
          prazo_ate?: string | null
          relatorio_final?: string | null
          status?: string
          tempo_limite: string
          unidade: string
          updated_at?: string
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          funcionario_id?: string
          funcionario_nome?: string
          gestor_id?: string | null
          gestor_nome?: string | null
          id?: string
          iniciado_em?: string | null
          prazo_ate?: string | null
          relatorio_final?: string | null
          status?: string
          tempo_limite?: string
          unidade?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "auditorias_almoxarifado_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      avaliacao_arrumacao_itens: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          nome: string
          ordem: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          ordem?: number
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          ordem?: number
        }
        Relationships: []
      }
      avaliacoes_arrumacao: {
        Row: {
          avaliadora_id: string
          avaliadora_nome: string | null
          camareira_nome: string
          created_at: string
          elogio: string | null
          id: string
          itens: NonNullable<Json>
          nota: number
          observacao: string | null
          property: string
          refazer: boolean
          room_number: string
          servico_concluido_em: string | null
          servico_id: string | null
          tarefa: string | null
        }
        ComputedFields: never
        Insert: {
          avaliadora_id?: string
          avaliadora_nome?: string | null
          camareira_nome: string
          created_at?: string
          elogio?: string | null
          id?: string
          itens?: NonNullable<Json>
          nota: number
          observacao?: string | null
          property: string
          refazer?: boolean
          room_number: string
          servico_concluido_em?: string | null
          servico_id?: string | null
          tarefa?: string | null
        }
        Update: {
          avaliadora_id?: string
          avaliadora_nome?: string | null
          camareira_nome?: string
          created_at?: string
          elogio?: string | null
          id?: string
          itens?: NonNullable<Json>
          nota?: number
          observacao?: string | null
          property?: string
          refazer?: boolean
          room_number?: string
          servico_concluido_em?: string | null
          servico_id?: string | null
          tarefa?: string | null
        }
        Relationships: []
      }
      beverage_catalog: {
        Row: {
          cloudbeds_item_id: string | null
          created_at: string
          current_stock: number
          id: string
          min_stock: number
          name: string
          price: number
          property: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cloudbeds_item_id?: string | null
          created_at?: string
          current_stock?: number
          id?: string
          min_stock?: number
          name: string
          price?: number
          property: string
          updated_at?: string
        }
        Update: {
          cloudbeds_item_id?: string | null
          created_at?: string
          current_stock?: number
          id?: string
          min_stock?: number
          name?: string
          price?: number
          property?: string
          updated_at?: string
        }
        Relationships: []
      }
      beverage_sales: {
        Row: {
          created_at: string
          id: string
          payment_method: string
          product_id: string | null
          product_name: string
          property: string
          quantity: number
          registered_by: string
          room_number: string | null
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          payment_method: string
          product_id?: string | null
          product_name: string
          property: string
          quantity: number
          registered_by: string
          room_number?: string | null
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          payment_method?: string
          product_id?: string | null
          product_name?: string
          property?: string
          quantity?: number
          registered_by?: string
          room_number?: string | null
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "beverage_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "beverage_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      boas_vindas_config: {
        Row: {
          audience: string
          blocks: NonNullable<Json>
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          audience: string
          blocks?: NonNullable<Json>
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          audience?: string
          blocks?: NonNullable<Json>
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      bonificacao_acessos: {
        Row: {
          created_at: string
          liberado_por: string | null
          pode_editar: boolean
          pode_excluir: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          liberado_por?: string | null
          pode_editar?: boolean
          pode_excluir?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          liberado_por?: string | null
          pode_editar?: boolean
          pode_excluir?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bonus_elogios: {
        Row: {
          avaliacao_ref: string | null
          comentario: string | null
          created_at: string
          created_by: string
          data: string
          funcionario_id: string
          id: string
          nome_hospede: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          avaliacao_ref?: string | null
          comentario?: string | null
          created_at?: string
          created_by?: string
          data: string
          funcionario_id: string
          id?: string
          nome_hospede?: string | null
          unidade: string
        }
        Update: {
          avaliacao_ref?: string | null
          comentario?: string | null
          created_at?: string
          created_by?: string
          data?: string
          funcionario_id?: string
          id?: string
          nome_hospede?: string | null
          unidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_elogios_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_meta_config: {
        Row: {
          ativo: boolean
          id: number
          max_atrasos: number
          nota_minima: number
          tolerancia_minutos: number
          updated_at: string
          valor_por_pessoa: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          id?: number
          max_atrasos?: number
          nota_minima?: number
          tolerancia_minutos?: number
          updated_at?: string
          valor_por_pessoa?: number
        }
        Update: {
          ativo?: boolean
          id?: number
          max_atrasos?: number
          nota_minima?: number
          tolerancia_minutos?: number
          updated_at?: string
          valor_por_pessoa?: number
        }
        Relationships: []
      }
      bonus_meta_ocorrencias: {
        Row: {
          data: string
          fonte: string | null
          funcionario_id: string
          hora_entrada: string | null
          hora_prevista: string | null
          id: string
          justificada: boolean
          minutos: number | null
          motivo: string | null
          origem: string
          revisado_por: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data: string
          fonte?: string | null
          funcionario_id: string
          hora_entrada?: string | null
          hora_prevista?: string | null
          id?: string
          justificada?: boolean
          minutos?: number | null
          motivo?: string | null
          origem?: string
          revisado_por?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          data?: string
          fonte?: string | null
          funcionario_id?: string
          hora_entrada?: string | null
          hora_prevista?: string | null
          id?: string
          justificada?: boolean
          minutos?: number | null
          motivo?: string | null
          origem?: string
          revisado_por?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_meta_ocorrencias_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_meta_participantes: {
        Row: {
          ativo: boolean
          colaborador_id: string | null
          created_at: string
          funcionario_id: string
          setor: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          colaborador_id?: string | null
          created_at?: string
          funcionario_id: string
          setor?: string | null
          unidade?: string
        }
        Update: {
          ativo?: boolean
          colaborador_id?: string | null
          created_at?: string
          funcionario_id?: string
          setor?: string | null
          unidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_meta_participantes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bonus_meta_participantes_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: true
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_reviews: {
        Row: {
          cleanliness_score: number | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          overall_score: number
          reference_date: string
          sample_size: number | null
          staff_score: number | null
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cleanliness_score?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          overall_score: number
          reference_date: string
          sample_size?: number | null
          staff_score?: number | null
          unidade: string
          updated_at?: string
        }
        Update: {
          cleanliness_score?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          overall_score?: number
          reference_date?: string
          sample_size?: number | null
          staff_score?: number | null
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      chamados: {
        Row: {
          categoria: string
          concluido_em: string | null
          concluido_por: string | null
          concluido_por_nome: string | null
          created_at: string
          criado_por: string | null
          descricao: string
          foto_antes: string | null
          foto_depois: string | null
          id: string
          midias: NonNullable<Json>
          prazo_avisado_em: string | null
          responsavel_id: string | null
          responsavel_nome: string | null
          status: Database["public"]["Enums"]["chamado_status"]
          unidade: Database["public"]["Enums"]["unidade"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          concluido_em?: string | null
          concluido_por?: string | null
          concluido_por_nome?: string | null
          created_at?: string
          criado_por?: string | null
          descricao: string
          foto_antes?: string | null
          foto_depois?: string | null
          id?: string
          midias?: NonNullable<Json>
          prazo_avisado_em?: string | null
          responsavel_id?: string | null
          responsavel_nome?: string | null
          status?: Database["public"]["Enums"]["chamado_status"]
          unidade: Database["public"]["Enums"]["unidade"]
          updated_at?: string
        }
        Update: {
          categoria?: string
          concluido_em?: string | null
          concluido_por?: string | null
          concluido_por_nome?: string | null
          created_at?: string
          criado_por?: string | null
          descricao?: string
          foto_antes?: string | null
          foto_depois?: string | null
          id?: string
          midias?: NonNullable<Json>
          prazo_avisado_em?: string | null
          responsavel_id?: string | null
          responsavel_nome?: string | null
          status?: Database["public"]["Enums"]["chamado_status"]
          unidade?: Database["public"]["Enums"]["unidade"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chamados_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      cloudbeds_checkout_logs: {
        Row: {
          camareira_id: string | null
          camareira_name: string
          cloudbeds_status: string | null
          conferido_em: string | null
          conferido_nome: string | null
          conferido_por: string | null
          created_at: string
          erro: string | null
          guest_name: string | null
          id: string
          property: string
          reservation_id: string | null
          room_number: string
          status: string
        }
        ComputedFields: never
        Insert: {
          camareira_id?: string | null
          camareira_name: string
          cloudbeds_status?: string | null
          conferido_em?: string | null
          conferido_nome?: string | null
          conferido_por?: string | null
          created_at?: string
          erro?: string | null
          guest_name?: string | null
          id?: string
          property: string
          reservation_id?: string | null
          room_number: string
          status?: string
        }
        Update: {
          camareira_id?: string | null
          camareira_name?: string
          cloudbeds_status?: string | null
          conferido_em?: string | null
          conferido_nome?: string | null
          conferido_por?: string | null
          created_at?: string
          erro?: string | null
          guest_name?: string | null
          id?: string
          property?: string
          reservation_id?: string | null
          room_number?: string
          status?: string
        }
        Relationships: []
      }
      cloudbeds_limpeza_logs: {
        Row: {
          condicao_cloudbeds: string | null
          created_at: string
          erro: string | null
          id: string
          nome: string | null
          origem: string
          property: string
          resultado: string
          room_id: string | null
          room_number: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          condicao_cloudbeds?: string | null
          created_at?: string
          erro?: string | null
          id?: string
          nome?: string | null
          origem: string
          property: string
          resultado: string
          room_id?: string | null
          room_number: string
          user_id?: string | null
        }
        Update: {
          condicao_cloudbeds?: string | null
          created_at?: string
          erro?: string | null
          id?: string
          nome?: string | null
          origem?: string
          property?: string
          resultado?: string
          room_id?: string | null
          room_number?: string
          user_id?: string | null
        }
        Relationships: []
      }
      config_bonificacao: {
        Row: {
          created_at: string
          id: string
          penalidade_1_ruim: number
          penalidade_2_ruins: number
          updated_at: string
          valor_elogio: number
          valor_nota_10: number
          valor_nota_9: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          penalidade_1_ruim?: number
          penalidade_2_ruins?: number
          updated_at?: string
          valor_elogio?: number
          valor_nota_10?: number
          valor_nota_9?: number
        }
        Update: {
          created_at?: string
          id?: string
          penalidade_1_ruim?: number
          penalidade_2_ruins?: number
          updated_at?: string
          valor_elogio?: number
          valor_nota_10?: number
          valor_nota_9?: number
        }
        Relationships: []
      }
      daily_period_status: {
        Row: {
          completed_at: string | null
          completed_by: string | null
          id: string
          is_completed: boolean
          period: string
          property: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          completed_by?: string | null
          id?: string
          is_completed?: boolean
          period: string
          property: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          completed_by?: string | null
          id?: string
          is_completed?: boolean
          period?: string
          property?: string
          updated_at?: string
        }
        Relationships: []
      }
      dash_reserva_noites: {
        Row: {
          atualizado_em: string
          checkin: string | null
          checkout: string | null
          data: string
          id: string
          origem: string | null
          quarto: string
          reservado_em: string | null
          reservation_id: string
          status: string | null
          tipo_quarto: string | null
          unidade: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          checkin?: string | null
          checkout?: string | null
          data: string
          id?: string
          origem?: string | null
          quarto: string
          reservado_em?: string | null
          reservation_id: string
          status?: string | null
          tipo_quarto?: string | null
          unidade: string
          valor?: number
        }
        Update: {
          atualizado_em?: string
          checkin?: string | null
          checkout?: string | null
          data?: string
          id?: string
          origem?: string | null
          quarto?: string
          reservado_em?: string | null
          reservation_id?: string
          status?: string | null
          tipo_quarto?: string | null
          unidade?: string
          valor?: number
        }
        Relationships: []
      }
      dash_sincronizacoes: {
        Row: {
          avisos: string | null
          fonte: string | null
          mes: string
          noites: number
          reservas: number
          sincronizado_em: string
          sincronizado_por: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          avisos?: string | null
          fonte?: string | null
          mes: string
          noites?: number
          reservas?: number
          sincronizado_em?: string
          sincronizado_por?: string | null
          unidade: string
        }
        Update: {
          avisos?: string | null
          fonte?: string | null
          mes?: string
          noites?: number
          reservas?: number
          sincronizado_em?: string
          sincronizado_por?: string | null
          unidade?: string
        }
        Relationships: []
      }
      disc_ciencias: {
        Row: {
          anexo_path: string | null
          assinado_em: string
          comunicado_id: string
          created_at: string
          funcionario_id: string
          id: string
          registrado_por: string | null
          situacao: string
          testemunhas: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anexo_path?: string | null
          assinado_em?: string
          comunicado_id: string
          created_at?: string
          funcionario_id: string
          id?: string
          registrado_por?: string | null
          situacao?: string
          testemunhas?: string | null
          updated_at?: string
        }
        Update: {
          anexo_path?: string | null
          assinado_em?: string
          comunicado_id?: string
          created_at?: string
          funcionario_id?: string
          id?: string
          registrado_por?: string | null
          situacao?: string
          testemunhas?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disc_ciencias_comunicado_id_fkey"
            columns: ["comunicado_id"]
            isOneToOne: false
            referencedRelation: "disc_comunicados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disc_ciencias_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      disc_comunicados: {
        Row: {
          cancelado: boolean
          created_at: string
          criado_por: string | null
          id: string
          texto: string
          titulo: string
          unidade: string
          updated_at: string
          vigencia_desde: string
        }
        ComputedFields: never
        Insert: {
          cancelado?: boolean
          created_at?: string
          criado_por?: string | null
          id?: string
          texto: string
          titulo: string
          unidade?: string
          updated_at?: string
          vigencia_desde?: string
        }
        Update: {
          cancelado?: boolean
          created_at?: string
          criado_por?: string | null
          id?: string
          texto?: string
          titulo?: string
          unidade?: string
          updated_at?: string
          vigencia_desde?: string
        }
        Relationships: []
      }
      disc_historico: {
        Row: {
          acao: string
          antes: Json | null
          depois: Json | null
          em: string
          id: number
          por: string | null
          registro_id: string
          tabela: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          depois?: Json | null
          em?: string
          id?: number
          por?: string | null
          registro_id: string
          tabela: string
        }
        Update: {
          acao?: string
          antes?: Json | null
          depois?: Json | null
          em?: string
          id?: number
          por?: string | null
          registro_id?: string
          tabela?: string
        }
        Relationships: []
      }
      disc_ocorrencias: {
        Row: {
          aconteceu: string
          anexos: string[]
          cancelada: boolean
          ciencia: string
          comunicado_id: string | null
          consequencia: string | null
          created_at: string
          criado_por: string | null
          data_fato: string
          deveria: string
          dias_suspensao: number | null
          entregue_em: string | null
          funcao: string | null
          funcionario_id: string
          id: string
          medida: string
          motivo_cancelamento: string | null
          provas: string | null
          retorno_em: string | null
          suspensao_inicio: string | null
          testemunha1: string | null
          testemunha2: string | null
          turno: string | null
          unidade: string
          updated_at: string
          via_assinada_path: string | null
        }
        ComputedFields: never
        Insert: {
          aconteceu: string
          anexos?: string[]
          cancelada?: boolean
          ciencia?: string
          comunicado_id?: string | null
          consequencia?: string | null
          created_at?: string
          criado_por?: string | null
          data_fato: string
          deveria: string
          dias_suspensao?: number | null
          entregue_em?: string | null
          funcao?: string | null
          funcionario_id: string
          id?: string
          medida?: string
          motivo_cancelamento?: string | null
          provas?: string | null
          retorno_em?: string | null
          suspensao_inicio?: string | null
          testemunha1?: string | null
          testemunha2?: string | null
          turno?: string | null
          unidade: string
          updated_at?: string
          via_assinada_path?: string | null
        }
        Update: {
          aconteceu?: string
          anexos?: string[]
          cancelada?: boolean
          ciencia?: string
          comunicado_id?: string | null
          consequencia?: string | null
          created_at?: string
          criado_por?: string | null
          data_fato?: string
          deveria?: string
          dias_suspensao?: number | null
          entregue_em?: string | null
          funcao?: string | null
          funcionario_id?: string
          id?: string
          medida?: string
          motivo_cancelamento?: string | null
          provas?: string | null
          retorno_em?: string | null
          suspensao_inicio?: string | null
          testemunha1?: string | null
          testemunha2?: string | null
          turno?: string | null
          unidade?: string
          updated_at?: string
          via_assinada_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "disc_ocorrencias_comunicado_id_fkey"
            columns: ["comunicado_id"]
            isOneToOne: false
            referencedRelation: "disc_comunicados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disc_ocorrencias_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_alteracoes: {
        Row: {
          alterado_em: string
          alterado_por: string | null
          antes: NonNullable<Json>
          colaborador_id: string | null
          data: string | null
          depois: NonNullable<Json>
          escala_dia_id: string | null
          id: string
          motivo: string | null
        }
        ComputedFields: never
        Insert: {
          alterado_em?: string
          alterado_por?: string | null
          antes: NonNullable<Json>
          colaborador_id?: string | null
          data?: string | null
          depois: NonNullable<Json>
          escala_dia_id?: string | null
          id?: string
          motivo?: string | null
        }
        Update: {
          alterado_em?: string
          alterado_por?: string | null
          antes?: NonNullable<Json>
          colaborador_id?: string | null
          data?: string | null
          depois?: NonNullable<Json>
          escala_dia_id?: string | null
          id?: string
          motivo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "escala_alteracoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_alteracoes_escala_dia_id_fkey"
            columns: ["escala_dia_id"]
            isOneToOne: false
            referencedRelation: "escala_dias"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_colaboradores: {
        Row: {
          ativo: boolean
          cor: string | null
          cpf: string | null
          created_at: string
          funcionario_id: string | null
          hora_entrada: string | null
          hora_saida: string | null
          id: string
          nome: string
          ponto_habilitado: boolean
          setor: string
          telefone: string | null
          turno_padrao: string | null
          unidade: string
          updated_at: string
          vale_alimentacao: number | null
          vale_transporte_dia: number | null
          vinculo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          cpf?: string | null
          created_at?: string
          funcionario_id?: string | null
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          nome: string
          ponto_habilitado?: boolean
          setor: string
          telefone?: string | null
          turno_padrao?: string | null
          unidade: string
          updated_at?: string
          vale_alimentacao?: number | null
          vale_transporte_dia?: number | null
          vinculo: string
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          cpf?: string | null
          created_at?: string
          funcionario_id?: string | null
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          nome?: string
          ponto_habilitado?: boolean
          setor?: string
          telefone?: string | null
          turno_padrao?: string | null
          unidade?: string
          updated_at?: string
          vale_alimentacao?: number | null
          vale_transporte_dia?: number | null
          vinculo?: string
        }
        Relationships: [
          {
            foreignKeyName: "escala_colaboradores_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_dias: {
        Row: {
          colaborador_id: string
          created_at: string
          data: string
          hora_entrada: string | null
          hora_saida: string | null
          horas_contratadas: number | null
          id: string
          modalidade_id: string | null
          motivo: string | null
          motivo_chamada: string | null
          origem: string
          setor: string
          status: string
          substitui_colaborador_id: string | null
          turno: string
          unidade: string
          updated_at: string
          updated_by: string | null
          valor_combinado: number | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          data: string
          hora_entrada?: string | null
          hora_saida?: string | null
          horas_contratadas?: number | null
          id?: string
          modalidade_id?: string | null
          motivo?: string | null
          motivo_chamada?: string | null
          origem: string
          setor: string
          status: string
          substitui_colaborador_id?: string | null
          turno: string
          unidade: string
          updated_at?: string
          updated_by?: string | null
          valor_combinado?: number | null
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data?: string
          hora_entrada?: string | null
          hora_saida?: string | null
          horas_contratadas?: number | null
          id?: string
          modalidade_id?: string | null
          motivo?: string | null
          motivo_chamada?: string | null
          origem?: string
          setor?: string
          status?: string
          substitui_colaborador_id?: string | null
          turno?: string
          unidade?: string
          updated_at?: string
          updated_by?: string | null
          valor_combinado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "escala_dias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_dias_modalidade_id_fkey"
            columns: ["modalidade_id"]
            isOneToOne: false
            referencedRelation: "escala_freelance_modalidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_dias_substitui_colaborador_id_fkey"
            columns: ["substitui_colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_ferias: {
        Row: {
          colaborador_id: string
          created_at: string
          created_by: string | null
          fim: string
          folgas_extra: boolean
          folgas_hora_entrada: string | null
          folgas_horas: number | null
          folgas_modalidade_id: string | null
          folgas_valor: number | null
          hora_entrada: string | null
          horas_contratadas: number | null
          id: string
          inicio: string
          modalidade_id: string | null
          observacao: string | null
          substituto_id: string | null
          unidade: string
          updated_at: string
          valor_combinado: number | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          created_by?: string | null
          fim: string
          folgas_extra?: boolean
          folgas_hora_entrada?: string | null
          folgas_horas?: number | null
          folgas_modalidade_id?: string | null
          folgas_valor?: number | null
          hora_entrada?: string | null
          horas_contratadas?: number | null
          id?: string
          inicio: string
          modalidade_id?: string | null
          observacao?: string | null
          substituto_id?: string | null
          unidade: string
          updated_at?: string
          valor_combinado?: number | null
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          created_by?: string | null
          fim?: string
          folgas_extra?: boolean
          folgas_hora_entrada?: string | null
          folgas_horas?: number | null
          folgas_modalidade_id?: string | null
          folgas_valor?: number | null
          hora_entrada?: string | null
          horas_contratadas?: number | null
          id?: string
          inicio?: string
          modalidade_id?: string | null
          observacao?: string | null
          substituto_id?: string | null
          unidade?: string
          updated_at?: string
          valor_combinado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "escala_ferias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_ferias_folgas_modalidade_id_fkey"
            columns: ["folgas_modalidade_id"]
            isOneToOne: false
            referencedRelation: "escala_freelance_modalidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_ferias_modalidade_id_fkey"
            columns: ["modalidade_id"]
            isOneToOne: false
            referencedRelation: "escala_freelance_modalidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_ferias_substituto_id_fkey"
            columns: ["substituto_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_freelance_modalidades: {
        Row: {
          ativo: boolean
          horas: number
          id: string
          motivo: string
          nome: string
          ordem: number
          unidade: string
          updated_at: string
          updated_by: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          horas: number
          id?: string
          motivo: string
          nome: string
          ordem?: number
          unidade: string
          updated_at?: string
          updated_by?: string | null
          valor: number
        }
        Update: {
          ativo?: boolean
          horas?: number
          id?: string
          motivo?: string
          nome?: string
          ordem?: number
          unidade?: string
          updated_at?: string
          updated_by?: string | null
          valor?: number
        }
        Relationships: []
      }
      escala_freelance_modalidades_seed_guard: {
        Row: {
          id: number
          seeded_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          seeded_at?: string
        }
        Update: {
          id?: number
          seeded_at?: string
        }
        Relationships: []
      }
      escala_meses: {
        Row: {
          competencia: string
          created_at: string
          id: string
          justificativa_publicacao: string | null
          publicada_em: string | null
          publicada_por: string | null
          setor: string
          status: string
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competencia: string
          created_at?: string
          id?: string
          justificativa_publicacao?: string | null
          publicada_em?: string | null
          publicada_por?: string | null
          setor: string
          status?: string
          unidade: string
          updated_at?: string
        }
        Update: {
          competencia?: string
          created_at?: string
          id?: string
          justificativa_publicacao?: string | null
          publicada_em?: string | null
          publicada_por?: string | null
          setor?: string
          status?: string
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      escala_padroes: {
        Row: {
          colaborador_id: string
          created_at: string
          data_base: string | null
          dias_ipanema: number[] | null
          distribuicao: string | null
          folga_semana_a: number | null
          folga_semana_b: number | null
          folgas_fixas: number[]
          hora_entrada: string | null
          hora_saida: string | null
          id: string
          intervalo_minutos: number | null
          proporcao_botafogo: number | null
          proporcao_ipanema: number | null
          rodizio: boolean
          tipo: string
          vigente_ate: string | null
          vigente_desde: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          data_base?: string | null
          dias_ipanema?: number[] | null
          distribuicao?: string | null
          folga_semana_a?: number | null
          folga_semana_b?: number | null
          folgas_fixas?: number[]
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          intervalo_minutos?: number | null
          proporcao_botafogo?: number | null
          proporcao_ipanema?: number | null
          rodizio?: boolean
          tipo: string
          vigente_ate?: string | null
          vigente_desde?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_base?: string | null
          dias_ipanema?: number[] | null
          distribuicao?: string | null
          folga_semana_a?: number | null
          folga_semana_b?: number | null
          folgas_fixas?: number[]
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          intervalo_minutos?: number | null
          proporcao_botafogo?: number | null
          proporcao_ipanema?: number | null
          rodizio?: boolean
          tipo?: string
          vigente_ate?: string | null
          vigente_desde?: string
        }
        Relationships: [
          {
            foreignKeyName: "escala_padroes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_tasks_directory: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      extra_tasks_logs: {
        Row: {
          camareira_name: string
          completed_tasks: NonNullable<Json>
          created_at: string
          id: string
          property: string
        }
        ComputedFields: never
        Insert: {
          camareira_name: string
          completed_tasks: NonNullable<Json>
          created_at?: string
          id?: string
          property: string
        }
        Update: {
          camareira_name?: string
          completed_tasks?: NonNullable<Json>
          created_at?: string
          id?: string
          property?: string
        }
        Relationships: []
      }
      feriados: {
        Row: {
          abrangencia: string
          created_at: string
          data: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          abrangencia: string
          created_at?: string
          data: string
          id?: string
          nome: string
        }
        Update: {
          abrangencia?: string
          created_at?: string
          data?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      fin_adiantamentos: {
        Row: {
          anexo_path: string | null
          assinado_em: string | null
          assinado_por: string | null
          assinado_valor: number | null
          assinatura_dispositivo: string | null
          assinatura_png: string | null
          created_at: string
          created_by: string
          data_adiantamento: string
          descontado_em: string | null
          descontado_lancamento_id: string | null
          descontar_a_partir: string | null
          forma_pagamento: string
          funcionario_id: string | null
          grupo_id: string | null
          id: string
          observacoes: string | null
          parcela: number
          parcelas: number
          pessoa_nome: string
          status: string
          unidade: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          anexo_path?: string | null
          assinado_em?: string | null
          assinado_por?: string | null
          assinado_valor?: number | null
          assinatura_dispositivo?: string | null
          assinatura_png?: string | null
          created_at?: string
          created_by?: string
          data_adiantamento?: string
          descontado_em?: string | null
          descontado_lancamento_id?: string | null
          descontar_a_partir?: string | null
          forma_pagamento?: string
          funcionario_id?: string | null
          grupo_id?: string | null
          id?: string
          observacoes?: string | null
          parcela?: number
          parcelas?: number
          pessoa_nome: string
          status?: string
          unidade?: string
          updated_at?: string
          valor: number
        }
        Update: {
          anexo_path?: string | null
          assinado_em?: string | null
          assinado_por?: string | null
          assinado_valor?: number | null
          assinatura_dispositivo?: string | null
          assinatura_png?: string | null
          created_at?: string
          created_by?: string
          data_adiantamento?: string
          descontado_em?: string | null
          descontado_lancamento_id?: string | null
          descontar_a_partir?: string | null
          forma_pagamento?: string
          funcionario_id?: string | null
          grupo_id?: string | null
          id?: string
          observacoes?: string | null
          parcela?: number
          parcelas?: number
          pessoa_nome?: string
          status?: string
          unidade?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "fin_adiantamentos_descontado_lancamento_id_fkey"
            columns: ["descontado_lancamento_id"]
            isOneToOne: false
            referencedRelation: "escala_alertas_financeiros"
            referencedColumns: ["lancamento_id"]
          },
          {
            foreignKeyName: "fin_adiantamentos_descontado_lancamento_id_fkey"
            columns: ["descontado_lancamento_id"]
            isOneToOne: false
            referencedRelation: "fin_lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_adiantamentos_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_categorias: {
        Row: {
          ativo: boolean
          created_at: string
          grupo: string
          id: string
          nome: string
          ordem: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          grupo: string
          id?: string
          nome: string
          ordem?: number
          tipo: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          grupo?: string
          id?: string
          nome?: string
          ordem?: number
          tipo?: string
        }
        Relationships: []
      }
      fin_config: {
        Row: {
          id: number
          rateio_botafogo_pct: number
          rateio_ipanema_pct: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          rateio_botafogo_pct?: number
          rateio_ipanema_pct?: number
          updated_at?: string
        }
        Update: {
          id?: number
          rateio_botafogo_pct?: number
          rateio_ipanema_pct?: number
          updated_at?: string
        }
        Relationships: []
      }
      fin_folha_ajustes: {
        Row: {
          colaborador_id: string
          competencia: string
          observacao: string | null
          outros_descontos: number
          outros_proventos: number
          pagar_bonus: boolean | null
          pagar_vr: boolean | null
          pagar_vt: boolean | null
          updated_at: string
          updated_by: string | null
          valores: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          competencia: string
          observacao?: string | null
          outros_descontos?: number
          outros_proventos?: number
          pagar_bonus?: boolean | null
          pagar_vr?: boolean | null
          pagar_vt?: boolean | null
          updated_at?: string
          updated_by?: string | null
          valores?: NonNullable<Json>
        }
        Update: {
          colaborador_id?: string
          competencia?: string
          observacao?: string | null
          outros_descontos?: number
          outros_proventos?: number
          pagar_bonus?: boolean | null
          pagar_vr?: boolean | null
          pagar_vt?: boolean | null
          updated_at?: string
          updated_by?: string | null
          valores?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "fin_folha_ajustes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_folha_config: {
        Row: {
          descontar_debitos: boolean
          dia_pagamento: number
          divisor_padrao: number
          dsr_extras: boolean
          id: number
          tabela_freela: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          descontar_debitos?: boolean
          dia_pagamento?: number
          divisor_padrao?: number
          dsr_extras?: boolean
          id?: number
          tabela_freela?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          descontar_debitos?: boolean
          dia_pagamento?: number
          divisor_padrao?: number
          dsr_extras?: boolean
          id?: number
          tabela_freela?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      fin_folha_meses: {
        Row: {
          competencia: string
          lancado_em: string
          lancado_por: string | null
          resumo: NonNullable<Json>
          total: number
        }
        ComputedFields: never
        Insert: {
          competencia: string
          lancado_em?: string
          lancado_por?: string | null
          resumo?: NonNullable<Json>
          total?: number
        }
        Update: {
          competencia?: string
          lancado_em?: string
          lancado_por?: string | null
          resumo?: NonNullable<Json>
          total?: number
        }
        Relationships: []
      }
      fin_folha_pessoas: {
        Row: {
          colaborador_id: string
          divisor: number | null
          freela_modo: string
          freela_valor_mensal: number | null
          recebe_bonus: boolean | null
          recebe_vr: boolean | null
          recebe_vt: boolean | null
          salario_base: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          divisor?: number | null
          freela_modo?: string
          freela_valor_mensal?: number | null
          recebe_bonus?: boolean | null
          recebe_vr?: boolean | null
          recebe_vt?: boolean | null
          salario_base?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          colaborador_id?: string
          divisor?: number | null
          freela_modo?: string
          freela_valor_mensal?: number | null
          recebe_bonus?: boolean | null
          recebe_vr?: boolean | null
          recebe_vt?: boolean | null
          salario_base?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_folha_pessoas_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: true
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_fornecedores: {
        Row: {
          ativo: boolean
          categoria_padrao_id: string | null
          chave_pix: string | null
          cnpj_cpf: string | null
          contato: string | null
          created_at: string
          id: string
          nome: string
          observacoes: string | null
          telefone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria_padrao_id?: string | null
          chave_pix?: string | null
          cnpj_cpf?: string | null
          contato?: string | null
          created_at?: string
          id?: string
          nome: string
          observacoes?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          categoria_padrao_id?: string | null
          chave_pix?: string | null
          cnpj_cpf?: string | null
          contato?: string | null
          created_at?: string
          id?: string
          nome?: string
          observacoes?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_fornecedores_categoria_padrao_id_fkey"
            columns: ["categoria_padrao_id"]
            isOneToOne: false
            referencedRelation: "fin_categorias"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_indicadores_mes: {
        Row: {
          competencia: string
          created_at: string
          created_by: string
          diarias_vendidas: number
          id: string
          observacoes: string | null
          ocupacao_pct: number
          receita_hospedagem: number
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competencia: string
          created_at?: string
          created_by?: string
          diarias_vendidas?: number
          id?: string
          observacoes?: string | null
          ocupacao_pct?: number
          receita_hospedagem?: number
          unidade: string
          updated_at?: string
        }
        Update: {
          competencia?: string
          created_at?: string
          created_by?: string
          diarias_vendidas?: number
          id?: string
          observacoes?: string | null
          ocupacao_pct?: number
          receita_hospedagem?: number
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      fin_lancamentos: {
        Row: {
          adiantamento_descontado: number
          anexo_path: string | null
          ativo_descricao: string | null
          categoria_id: string
          competencia: string
          consumo_quantidade: number | null
          consumo_unidade: string | null
          created_at: string
          created_by: string
          data_pagamento: string | null
          data_vencimento: string | null
          descricao: string
          forma_pagamento: string | null
          fornecedor_id: string | null
          freelancer_nome: string | null
          funcionario_id: string | null
          id: string
          numero_documento: string | null
          observacoes: string | null
          origem_beneficio: string | null
          origem_escala: string | null
          origem_folha: string | null
          qtd_diarias: number | null
          recorrencia_id: string | null
          recorrencia_modelo_id: string | null
          status: string
          tipo: string
          unidade: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          adiantamento_descontado?: number
          anexo_path?: string | null
          ativo_descricao?: string | null
          categoria_id: string
          competencia: string
          consumo_quantidade?: number | null
          consumo_unidade?: string | null
          created_at?: string
          created_by?: string
          data_pagamento?: string | null
          data_vencimento?: string | null
          descricao: string
          forma_pagamento?: string | null
          fornecedor_id?: string | null
          freelancer_nome?: string | null
          funcionario_id?: string | null
          id?: string
          numero_documento?: string | null
          observacoes?: string | null
          origem_beneficio?: string | null
          origem_escala?: string | null
          origem_folha?: string | null
          qtd_diarias?: number | null
          recorrencia_id?: string | null
          recorrencia_modelo_id?: string | null
          status?: string
          tipo: string
          unidade: string
          updated_at?: string
          valor: number
        }
        Update: {
          adiantamento_descontado?: number
          anexo_path?: string | null
          ativo_descricao?: string | null
          categoria_id?: string
          competencia?: string
          consumo_quantidade?: number | null
          consumo_unidade?: string | null
          created_at?: string
          created_by?: string
          data_pagamento?: string | null
          data_vencimento?: string | null
          descricao?: string
          forma_pagamento?: string | null
          fornecedor_id?: string | null
          freelancer_nome?: string | null
          funcionario_id?: string | null
          id?: string
          numero_documento?: string | null
          observacoes?: string | null
          origem_beneficio?: string | null
          origem_escala?: string | null
          origem_folha?: string | null
          qtd_diarias?: number | null
          recorrencia_id?: string | null
          recorrencia_modelo_id?: string | null
          status?: string
          tipo?: string
          unidade?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "fin_lancamentos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "fin_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_lancamentos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fin_fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_lancamentos_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_lancamentos_recorrencia_id_fkey"
            columns: ["recorrencia_id"]
            isOneToOne: false
            referencedRelation: "escala_alertas_financeiros"
            referencedColumns: ["lancamento_id"]
          },
          {
            foreignKeyName: "fin_lancamentos_recorrencia_id_fkey"
            columns: ["recorrencia_id"]
            isOneToOne: false
            referencedRelation: "fin_lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_lancamentos_recorrencia_modelo_id_fkey"
            columns: ["recorrencia_modelo_id"]
            isOneToOne: false
            referencedRelation: "fin_recorrencias"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_recorrencias: {
        Row: {
          ativo: boolean
          categoria_id: string
          created_at: string
          created_by: string
          descricao: string
          dia_vencimento: number
          forma_pagamento: string | null
          fornecedor_id: string | null
          id: string
          tipo: string
          unidade: string
          updated_at: string
          valor_previsto: number
          valor_variavel: boolean
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria_id: string
          created_at?: string
          created_by?: string
          descricao: string
          dia_vencimento: number
          forma_pagamento?: string | null
          fornecedor_id?: string | null
          id?: string
          tipo: string
          unidade: string
          updated_at?: string
          valor_previsto: number
          valor_variavel?: boolean
        }
        Update: {
          ativo?: boolean
          categoria_id?: string
          created_at?: string
          created_by?: string
          descricao?: string
          dia_vencimento?: number
          forma_pagamento?: string | null
          fornecedor_id?: string | null
          id?: string
          tipo?: string
          unidade?: string
          updated_at?: string
          valor_previsto?: number
          valor_variavel?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "fin_recorrencias_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "fin_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_recorrencias_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fin_fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      funcionarios: {
        Row: {
          categorias: string[]
          cpf: string | null
          created_at: string
          email: string
          id: string
          lider_camareiras: boolean
          nome: string
          pontomais_employee_id: string | null
          telas_permitidas: string[] | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          categorias?: string[]
          cpf?: string | null
          created_at?: string
          email: string
          id?: string
          lider_camareiras?: boolean
          nome: string
          pontomais_employee_id?: string | null
          telas_permitidas?: string[] | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          categorias?: string[]
          cpf?: string | null
          created_at?: string
          email?: string
          id?: string
          lider_camareiras?: boolean
          nome?: string
          pontomais_employee_id?: string | null
          telas_permitidas?: string[] | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      hotel_metrics: {
        Row: {
          available_rooms: number | null
          clean_rooms: number
          created_at: string
          date: string
          dirty_rooms: number
          id: string
          maintenance_rooms: number
          occupancy_percentage: number
          pending_balance: number
          pending_docs_count: number | null
          property: string
          rating: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_rooms?: number | null
          clean_rooms?: number
          created_at?: string
          date: string
          dirty_rooms?: number
          id?: string
          maintenance_rooms?: number
          occupancy_percentage?: number
          pending_balance?: number
          pending_docs_count?: number | null
          property: string
          rating?: number | null
          updated_at?: string
        }
        Update: {
          available_rooms?: number | null
          clean_rooms?: number
          created_at?: string
          date?: string
          dirty_rooms?: number
          id?: string
          maintenance_rooms?: number
          occupancy_percentage?: number
          pending_balance?: number
          pending_docs_count?: number | null
          property?: string
          rating?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      housekeeping_tasks: {
        Row: {
          created_at: string
          data_saida: string | null
          documento_pendente: boolean
          hospede: string | null
          id: string
          pagamento_pendente: boolean
          pax: number | null
          quarto: string
          raw_payload: Json | null
          reservation_id: string | null
          status_limpeza: string
          unidade: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_saida?: string | null
          documento_pendente?: boolean
          hospede?: string | null
          id?: string
          pagamento_pendente?: boolean
          pax?: number | null
          quarto: string
          raw_payload?: Json | null
          reservation_id?: string | null
          status_limpeza?: string
          unidade?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_saida?: string | null
          documento_pendente?: boolean
          hospede?: string | null
          id?: string
          pagamento_pendente?: boolean
          pax?: number | null
          quarto?: string
          raw_payload?: Json | null
          reservation_id?: string | null
          status_limpeza?: string
          unidade?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          created_at: string
          current_stock: number
          id: string
          min_stock: number
          name: string
          property: string
          sector: string
          unit_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_stock?: number
          id?: string
          min_stock?: number
          name: string
          property: string
          sector: string
          unit_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_stock?: number
          id?: string
          min_stock?: number
          name?: string
          property?: string
          sector?: string
          unit_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          created_at: string
          destination: string | null
          id: string
          item_id: string | null
          item_name: string
          movement_type: string
          notes: string | null
          performed_by: string | null
          performed_by_user_id: string | null
          property: string
          quantity: number
          sector: string | null
          source: string | null
          unit_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destination?: string | null
          id?: string
          item_id?: string | null
          item_name: string
          movement_type: string
          notes?: string | null
          performed_by?: string | null
          performed_by_user_id?: string | null
          property: string
          quantity: number
          sector?: string | null
          source?: string | null
          unit_type?: string | null
        }
        Update: {
          created_at?: string
          destination?: string | null
          id?: string
          item_id?: string | null
          item_name?: string
          movement_type?: string
          notes?: string | null
          performed_by?: string | null
          performed_by_user_id?: string | null
          property?: string
          quantity?: number
          sector?: string | null
          source?: string | null
          unit_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_requests: {
        Row: {
          audited_by: string | null
          created_at: string
          id: string
          item_id: string | null
          property: string
          purpose: string | null
          quantity: number
          requested_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audited_by?: string | null
          created_at?: string
          id?: string
          item_id?: string | null
          property: string
          purpose?: string | null
          quantity: number
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          audited_by?: string | null
          created_at?: string
          id?: string
          item_id?: string | null
          property?: string
          purpose?: string | null
          quantity?: number
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_requests_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_sectors: {
        Row: {
          created_at: string
          id: string
          name: string
          property: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          property: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          property?: string
          updated_at?: string
        }
        Relationships: []
      }
      laundry_batches: {
        Row: {
          batch_id: string
          created_at: string
          items_received: Json | null
          items_sent: NonNullable<Json>
          missing_items: Json | null
          notes: string | null
          property: string
          received_at: string | null
          received_by: string | null
          sent_at: string
          sent_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          items_received?: Json | null
          items_sent: NonNullable<Json>
          missing_items?: Json | null
          notes?: string | null
          property: string
          received_at?: string | null
          received_by?: string | null
          sent_at?: string
          sent_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          items_received?: Json | null
          items_sent?: NonNullable<Json>
          missing_items?: Json | null
          notes?: string | null
          property?: string
          received_at?: string | null
          received_by?: string | null
          sent_at?: string
          sent_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      laundry_debt: {
        Row: {
          batch_id: string | null
          created_at: string
          id: string
          item_name: string
          property: string
          quantity_missing: number
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          created_at?: string
          id?: string
          item_name: string
          property: string
          quantity_missing: number
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          batch_id?: string | null
          created_at?: string
          id?: string
          item_name?: string
          property?: string
          quantity_missing?: number
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "laundry_debt_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "laundry_batches"
            referencedColumns: ["batch_id"]
          },
        ]
      }
      laundry_items_directory: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      laundry_logs: {
        Row: {
          camareira_name: string
          created_at: string
          id: string
          items_data: NonNullable<Json>
          property: string
        }
        ComputedFields: never
        Insert: {
          camareira_name: string
          created_at?: string
          id?: string
          items_data: NonNullable<Json>
          property: string
        }
        Update: {
          camareira_name?: string
          created_at?: string
          id?: string
          items_data?: NonNullable<Json>
          property?: string
        }
        Relationships: []
      }
      lav_config: {
        Row: {
          catalogo_versao: number
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          catalogo_versao?: number
          id?: number
          updated_at?: string
        }
        Update: {
          catalogo_versao?: number
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      lav_faturas: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          aprovado_por_nome: string | null
          competencia: string
          created_at: string
          id: string
          obs: string | null
          qtd_fatura: NonNullable<Json>
          status: string
          unidade: string
          updated_at: string
          valor_esperado: number | null
          valor_fatura: number | null
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          aprovado_por_nome?: string | null
          competencia: string
          created_at?: string
          id?: string
          obs?: string | null
          qtd_fatura?: NonNullable<Json>
          status?: string
          unidade: string
          updated_at?: string
          valor_esperado?: number | null
          valor_fatura?: number | null
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          aprovado_por_nome?: string | null
          competencia?: string
          created_at?: string
          id?: string
          obs?: string | null
          qtd_fatura?: NonNullable<Json>
          status?: string
          unidade?: string
          updated_at?: string
          valor_esperado?: number | null
          valor_fatura?: number | null
        }
        Relationships: []
      }
      lav_pecas: {
        Row: {
          ativo: boolean
          created_at: string
          grupo_fatura: string
          id: string
          nome: string
          ordem: number
          preco: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          grupo_fatura: string
          id?: string
          nome: string
          ordem?: number
          preco?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          grupo_fatura?: string
          id?: string
          nome?: string
          ordem?: number
          preco?: number
          updated_at?: string
        }
        Relationships: []
      }
      lav_pecas_unidade: {
        Row: {
          grupo_fatura: string
          peca_id: string
          preco: number
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          grupo_fatura: string
          peca_id: string
          preco?: number
          unidade: string
          updated_at?: string
        }
        Update: {
          grupo_fatura?: string
          peca_id?: string
          preco?: number
          unidade?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lav_pecas_unidade_peca_id_fkey"
            columns: ["peca_id"]
            isOneToOne: false
            referencedRelation: "lav_pecas"
            referencedColumns: ["id"]
          },
        ]
      }
      lav_talao_itens: {
        Row: {
          ent_lav: number | null
          guardado: number | null
          peca_id: string
          relave_hotel: number
          saida_hotel: number
          saida_lav: number | null
          talao_id: string
        }
        ComputedFields: never
        Insert: {
          ent_lav?: number | null
          guardado?: number | null
          peca_id: string
          relave_hotel?: number
          saida_hotel?: number
          saida_lav?: number | null
          talao_id: string
        }
        Update: {
          ent_lav?: number | null
          guardado?: number | null
          peca_id?: string
          relave_hotel?: number
          saida_hotel?: number
          saida_lav?: number | null
          talao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lav_talao_itens_peca_id_fkey"
            columns: ["peca_id"]
            isOneToOne: false
            referencedRelation: "lav_pecas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lav_talao_itens_talao_id_fkey"
            columns: ["talao_id"]
            isOneToOne: false
            referencedRelation: "lav_taloes"
            referencedColumns: ["id"]
          },
        ]
      }
      lav_taloes: {
        Row: {
          coleta_em: string
          coleta_foto: string
          coleta_obs: string | null
          coleta_por: string | null
          coleta_por_nome: string
          created_at: string
          data_coleta: string
          id: string
          numero: string
          retorno_data: string | null
          retorno_em: string | null
          retorno_foto: string | null
          retorno_obs: string | null
          retorno_por: string | null
          retorno_por_nome: string | null
          uber_valor: number | null
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coleta_em?: string
          coleta_foto: string
          coleta_obs?: string | null
          coleta_por?: string | null
          coleta_por_nome: string
          created_at?: string
          data_coleta: string
          id?: string
          numero: string
          retorno_data?: string | null
          retorno_em?: string | null
          retorno_foto?: string | null
          retorno_obs?: string | null
          retorno_por?: string | null
          retorno_por_nome?: string | null
          uber_valor?: number | null
          unidade: string
          updated_at?: string
        }
        Update: {
          coleta_em?: string
          coleta_foto?: string
          coleta_obs?: string | null
          coleta_por?: string | null
          coleta_por_nome?: string
          created_at?: string
          data_coleta?: string
          id?: string
          numero?: string
          retorno_data?: string | null
          retorno_em?: string | null
          retorno_foto?: string | null
          retorno_obs?: string | null
          retorno_por?: string | null
          retorno_por_nome?: string | null
          uber_valor?: number | null
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      mensagens: {
        Row: {
          conteudo: string
          created_at: string
          destinatario_id: string
          id: string
          lida_em: string | null
          remetente_id: string
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          created_at?: string
          destinatario_id: string
          id?: string
          lida_em?: string | null
          remetente_id: string
        }
        Update: {
          conteudo?: string
          created_at?: string
          destinatario_id?: string
          id?: string
          lida_em?: string | null
          remetente_id?: string
        }
        Relationships: []
      }
      period_checklist_logs: {
        Row: {
          camareira_name: string
          completed_items: NonNullable<Json>
          created_at: string
          id: string
          period: string
          property: string
        }
        ComputedFields: never
        Insert: {
          camareira_name: string
          completed_items?: NonNullable<Json>
          created_at?: string
          id?: string
          period: string
          property: string
        }
        Update: {
          camareira_name?: string
          completed_items?: NonNullable<Json>
          created_at?: string
          id?: string
          period?: string
          property?: string
        }
        Relationships: []
      }
      period_items_directory: {
        Row: {
          created_at: string
          id: string
          item_name: string
          period: string
          property: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_name: string
          period: string
          property: string
        }
        Update: {
          created_at?: string
          id?: string
          item_name?: string
          period?: string
          property?: string
        }
        Relationships: []
      }
      ponto_atestados: {
        Row: {
          arquivo_nome: string | null
          arquivo_path: string
          colaborador_id: string
          data_fim: string
          data_inicio: string
          dias_alterados: NonNullable<Json>
          enviado_em: string
          enviado_por: string | null
          id: string
          observacao: string | null
          resposta: string | null
          revisado_em: string | null
          revisado_por: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_path: string
          colaborador_id: string
          data_fim: string
          data_inicio: string
          dias_alterados?: NonNullable<Json>
          enviado_em?: string
          enviado_por?: string | null
          id?: string
          observacao?: string | null
          resposta?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_path?: string
          colaborador_id?: string
          data_fim?: string
          data_inicio?: string
          dias_alterados?: NonNullable<Json>
          enviado_em?: string
          enviado_por?: string | null
          id?: string
          observacao?: string | null
          resposta?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ponto_atestados_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_banco_ajustes: {
        Row: {
          colaborador_id: string
          created_at: string
          criado_por: string | null
          data: string
          id: string
          minutos: number
          motivo: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          criado_por?: string | null
          data: string
          id?: string
          minutos: number
          motivo: string
          tipo: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          criado_por?: string | null
          data?: string
          id?: string
          minutos?: number
          motivo?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ponto_banco_ajustes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_banco_config: {
        Row: {
          colaborador_id: string
          inicio: string
          modo: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          inicio: string
          modo?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          colaborador_id?: string
          inicio?: string
          modo?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ponto_banco_config_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: true
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_batidas: {
        Row: {
          colaborador_id: string
          created_at: string
          data_ref: string
          dentro_raio: boolean | null
          device_id: string | null
          device_ok: boolean | null
          distancia_m: number | null
          face_distancia: number | null
          face_ok: boolean | null
          id: string
          latitude: number | null
          longitude: number | null
          motivos: string[]
          observacao: string | null
          origem: string
          precisao_m: number | null
          registrado_em: string
          registrado_por: string | null
          revisado_em: string | null
          revisado_por: string | null
          selfie_path: string | null
          status: string
          tipo: string
          unidade: string
          vivacidade_ok: boolean | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          created_at?: string
          data_ref: string
          dentro_raio?: boolean | null
          device_id?: string | null
          device_ok?: boolean | null
          distancia_m?: number | null
          face_distancia?: number | null
          face_ok?: boolean | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          motivos?: string[]
          observacao?: string | null
          origem?: string
          precisao_m?: number | null
          registrado_em?: string
          registrado_por?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          selfie_path?: string | null
          status: string
          tipo: string
          unidade: string
          vivacidade_ok?: boolean | null
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_ref?: string
          dentro_raio?: boolean | null
          device_id?: string | null
          device_ok?: boolean | null
          distancia_m?: number | null
          face_distancia?: number | null
          face_ok?: boolean | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          motivos?: string[]
          observacao?: string | null
          origem?: string
          precisao_m?: number | null
          registrado_em?: string
          registrado_por?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          selfie_path?: string | null
          status?: string
          tipo?: string
          unidade?: string
          vivacidade_ok?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "ponto_batidas_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_biometria: {
        Row: {
          cadastrado_por: string | null
          colaborador_id: string
          consentimento_em: string
          consentimento_versao: string
          created_at: string
          descritores: NonNullable<Json>
          device_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cadastrado_por?: string | null
          colaborador_id: string
          consentimento_em: string
          consentimento_versao: string
          created_at?: string
          descritores: NonNullable<Json>
          device_id?: string | null
          updated_at?: string
        }
        Update: {
          cadastrado_por?: string | null
          colaborador_id?: string
          consentimento_em?: string
          consentimento_versao?: string
          created_at?: string
          descritores?: NonNullable<Json>
          device_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ponto_biometria_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: true
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_config: {
        Row: {
          latitude: number | null
          limiar_face: number
          longitude: number | null
          raio_m: number
          tolerancia_min: number
          unidade: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          latitude?: number | null
          limiar_face?: number
          longitude?: number | null
          raio_m?: number
          tolerancia_min?: number
          unidade: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          latitude?: number | null
          limiar_face?: number
          longitude?: number | null
          raio_m?: number
          tolerancia_min?: number
          unidade?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ponto_empregador: {
        Row: {
          cno_caepf: string | null
          desenvolvedor_documento: string | null
          documento: string
          id: number
          inpi_registro: string | null
          oficial_desde: string | null
          razao_social: string
          tipo_doc: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cno_caepf?: string | null
          desenvolvedor_documento?: string | null
          documento: string
          id?: number
          inpi_registro?: string | null
          oficial_desde?: string | null
          razao_social: string
          tipo_doc?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cno_caepf?: string | null
          desenvolvedor_documento?: string | null
          documento?: string
          id?: number
          inpi_registro?: string | null
          oficial_desde?: string | null
          razao_social?: string
          tipo_doc?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ponto_espelho_ciencia: {
        Row: {
          ciente_em: string
          colaborador_id: string
          comentario: string | null
          competencia: string
          totais: NonNullable<Json>
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ciente_em?: string
          colaborador_id: string
          comentario?: string | null
          competencia: string
          totais?: NonNullable<Json>
          user_id?: string | null
        }
        Update: {
          ciente_em?: string
          colaborador_id?: string
          comentario?: string | null
          competencia?: string
          totais?: NonNullable<Json>
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ponto_espelho_ciencia_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_fechamentos: {
        Row: {
          competencia: string
          fechado_em: string
          fechado_por: string | null
          resumo: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          competencia: string
          fechado_em?: string
          fechado_por?: string | null
          resumo?: NonNullable<Json>
        }
        Update: {
          competencia?: string
          fechado_em?: string
          fechado_por?: string | null
          resumo?: NonNullable<Json>
        }
        Relationships: []
      }
      ponto_fechamentos_log: {
        Row: {
          acao: string
          competencia: string
          feito_em: string
          feito_por: string | null
          id: string
          motivo: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          competencia: string
          feito_em?: string
          feito_por?: string | null
          id?: string
          motivo?: string | null
        }
        Update: {
          acao?: string
          competencia?: string
          feito_em?: string
          feito_por?: string | null
          id?: string
          motivo?: string | null
        }
        Relationships: []
      }
      ponto_lembretes: {
        Row: {
          entrada_id: string
          enviado_em: string
        }
        ComputedFields: never
        Insert: {
          entrada_id: string
          enviado_em?: string
        }
        Update: {
          entrada_id?: string
          enviado_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "ponto_lembretes_entrada_id_fkey"
            columns: ["entrada_id"]
            isOneToOne: true
            referencedRelation: "ponto_batidas"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_rep_nsr: {
        Row: {
          estabelecimento: number
          ultimo: number
        }
        ComputedFields: never
        Insert: {
          estabelecimento: number
          ultimo?: number
        }
        Update: {
          estabelecimento?: number
          ultimo?: number
        }
        Relationships: []
      }
      ponto_rep_registros: {
        Row: {
          batida_id: string | null
          cno_caepf: string | null
          colaborador_id: string | null
          coletor: string | null
          cpf: string | null
          documento: string | null
          evento_codigo: string | null
          gravado_em: string
          hash: string | null
          local_prestacao: string | null
          marcacao_em: string | null
          nome: string | null
          nsr: number
          offline: boolean | null
          operacao: string | null
          outros_dados: string | null
          razao_social: string | null
          responsavel_cpf: string | null
          tipo: number
          tipo_doc: number | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          batida_id?: string | null
          cno_caepf?: string | null
          colaborador_id?: string | null
          coletor?: string | null
          cpf?: string | null
          documento?: string | null
          evento_codigo?: string | null
          gravado_em?: string
          hash?: string | null
          local_prestacao?: string | null
          marcacao_em?: string | null
          nome?: string | null
          nsr: number
          offline?: boolean | null
          operacao?: string | null
          outros_dados?: string | null
          razao_social?: string | null
          responsavel_cpf?: string | null
          tipo: number
          tipo_doc?: number | null
          unidade?: string | null
        }
        Update: {
          batida_id?: string | null
          cno_caepf?: string | null
          colaborador_id?: string | null
          coletor?: string | null
          cpf?: string | null
          documento?: string | null
          evento_codigo?: string | null
          gravado_em?: string
          hash?: string | null
          local_prestacao?: string | null
          marcacao_em?: string | null
          nome?: string | null
          nsr?: number
          offline?: boolean | null
          operacao?: string | null
          outros_dados?: string | null
          razao_social?: string | null
          responsavel_cpf?: string | null
          tipo?: number
          tipo_doc?: number | null
          unidade?: string | null
        }
        Relationships: []
      }
      ponto_solicitacoes: {
        Row: {
          abonado: boolean
          batida_id: string | null
          colaborador_id: string
          data: string
          enviado_em: string
          enviado_por: string | null
          horario: string | null
          id: string
          motivo: string
          pede_abono: boolean
          resposta: string | null
          revisado_em: string | null
          revisado_por: string | null
          status: string
          tipo: string
          tipo_batida: string | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          abonado?: boolean
          batida_id?: string | null
          colaborador_id: string
          data: string
          enviado_em?: string
          enviado_por?: string | null
          horario?: string | null
          id?: string
          motivo: string
          pede_abono?: boolean
          resposta?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
          tipo: string
          tipo_batida?: string | null
          unidade?: string | null
        }
        Update: {
          abonado?: boolean
          batida_id?: string | null
          colaborador_id?: string
          data?: string
          enviado_em?: string
          enviado_por?: string | null
          horario?: string | null
          id?: string
          motivo?: string
          pede_abono?: boolean
          resposta?: string | null
          revisado_em?: string | null
          revisado_por?: string | null
          status?: string
          tipo?: string
          tipo_batida?: string | null
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ponto_solicitacoes_batida_id_fkey"
            columns: ["batida_id"]
            isOneToOne: false
            referencedRelation: "ponto_batidas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ponto_solicitacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      preventive_logs: {
        Row: {
          category: string
          completed_at: string
          created_at: string
          frequency_days: number
          id: string
          location_name: string
          midias: NonNullable<Json>
          next_due_date: string | null
          notes: string | null
          property: string
          task_id: string
          technician_name: string
          technician_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          completed_at?: string
          created_at?: string
          frequency_days: number
          id?: string
          location_name: string
          midias?: NonNullable<Json>
          next_due_date?: never
          notes?: string | null
          property: string
          task_id: string
          technician_name: string
          technician_user_id?: string | null
        }
        Update: {
          category?: string
          completed_at?: string
          created_at?: string
          frequency_days?: number
          id?: string
          location_name?: string
          midias?: NonNullable<Json>
          next_due_date?: never
          notes?: string | null
          property?: string
          task_id?: string
          technician_name?: string
          technician_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "preventive_logs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "preventive_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      preventive_tasks: {
        Row: {
          active: boolean
          category: string
          created_at: string
          discipline: string | null
          frequency_days: number
          id: string
          property: string | null
          task_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          created_at?: string
          discipline?: string | null
          frequency_days: number
          id?: string
          property?: string | null
          task_name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          discipline?: string | null
          frequency_days?: number
          id?: string
          property?: string | null
          task_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      previsao_carga: {
        Row: {
          calculado_em: string
          camareiras_escaladas: number
          capacidade_detalhes: NonNullable<Json>
          capacidade_minutos: number
          carga_minutos: number
          chegada_mais_cedo: string | null
          data: string
          detalhes: NonNullable<Json>
          freelancers_escalados: number
          horizonte_dias: number
          id: string
          nivel: string
          ocupacao_carga_pct: number
          qtd_arrumacao: number
          qtd_checkins: number
          qtd_checkouts: number
          qtd_geral: number
          qtd_geral_checkin: number
          qtd_troca_arrumacao: number
          unidade: string
        }
        ComputedFields: never
        Insert: {
          calculado_em?: string
          camareiras_escaladas?: number
          capacidade_detalhes?: NonNullable<Json>
          capacidade_minutos?: number
          carga_minutos?: number
          chegada_mais_cedo?: string | null
          data: string
          detalhes?: NonNullable<Json>
          freelancers_escalados?: number
          horizonte_dias: number
          id?: string
          nivel: string
          ocupacao_carga_pct?: number
          qtd_arrumacao?: number
          qtd_checkins?: number
          qtd_checkouts?: number
          qtd_geral?: number
          qtd_geral_checkin?: number
          qtd_troca_arrumacao?: number
          unidade: string
        }
        Update: {
          calculado_em?: string
          camareiras_escaladas?: number
          capacidade_detalhes?: NonNullable<Json>
          capacidade_minutos?: number
          carga_minutos?: number
          chegada_mais_cedo?: string | null
          data?: string
          detalhes?: NonNullable<Json>
          freelancers_escalados?: number
          horizonte_dias?: number
          id?: string
          nivel?: string
          ocupacao_carga_pct?: number
          qtd_arrumacao?: number
          qtd_checkins?: number
          qtd_checkouts?: number
          qtd_geral?: number
          qtd_geral_checkin?: number
          qtd_troca_arrumacao?: number
          unidade?: string
        }
        Relationships: []
      }
      previsao_carga_acessos: {
        Row: {
          definido_por: string | null
          liberado: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          definido_por?: string | null
          liberado: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          definido_por?: string | null
          liberado?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      previsao_carga_alertas: {
        Row: {
          data: string
          enviado_em: string
          id: string
          nivel: string
          previsao_id: string
          tipo: string
          unidade: string
        }
        ComputedFields: never
        Insert: {
          data: string
          enviado_em?: string
          id?: string
          nivel: string
          previsao_id: string
          tipo: string
          unidade: string
        }
        Update: {
          data?: string
          enviado_em?: string
          id?: string
          nivel?: string
          previsao_id?: string
          tipo?: string
          unidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "previsao_carga_alertas_previsao_id_fkey"
            columns: ["previsao_id"]
            isOneToOne: false
            referencedRelation: "previsao_carga"
            referencedColumns: ["id"]
          },
        ]
      }
      previsao_carga_config: {
        Row: {
          arrumacao_minutos: number
          geral_checkin_minutos: number
          geral_minutos: number
          limite_amarelo_gerais: number
          limite_amarelo_pct: number
          limite_vermelho_gerais: number
          limite_vermelho_pct: number
          margem_pct: number
          troca_arrumacao_minutos: number
          unidade: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          arrumacao_minutos?: number
          geral_checkin_minutos?: number
          geral_minutos?: number
          limite_amarelo_gerais: number
          limite_amarelo_pct?: number
          limite_vermelho_gerais: number
          limite_vermelho_pct?: number
          margem_pct?: number
          troca_arrumacao_minutos?: number
          unidade: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          arrumacao_minutos?: number
          geral_checkin_minutos?: number
          geral_minutos?: number
          limite_amarelo_gerais?: number
          limite_amarelo_pct?: number
          limite_vermelho_gerais?: number
          limite_vermelho_pct?: number
          margem_pct?: number
          troca_arrumacao_minutos?: number
          unidade?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      previsao_reforco_pedidos: {
        Row: {
          data: string
          decidido_em: string | null
          decidido_nome: string | null
          decidido_por: string | null
          escala_dia_id: string | null
          freelancer_nome: string | null
          gerais: number | null
          id: string
          mensagem: string | null
          nivel: string | null
          ocupacao_pct: number | null
          resposta: string | null
          solicitado_em: string
          solicitado_nome: string | null
          solicitado_por: string
          status: string
          unidade: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          data: string
          decidido_em?: string | null
          decidido_nome?: string | null
          decidido_por?: string | null
          escala_dia_id?: string | null
          freelancer_nome?: string | null
          gerais?: number | null
          id?: string
          mensagem?: string | null
          nivel?: string | null
          ocupacao_pct?: number | null
          resposta?: string | null
          solicitado_em?: string
          solicitado_nome?: string | null
          solicitado_por: string
          status?: string
          unidade: string
          valor?: number | null
        }
        Update: {
          data?: string
          decidido_em?: string | null
          decidido_nome?: string | null
          decidido_por?: string | null
          escala_dia_id?: string | null
          freelancer_nome?: string | null
          gerais?: number | null
          id?: string
          mensagem?: string | null
          nivel?: string | null
          ocupacao_pct?: number | null
          resposta?: string | null
          solicitado_em?: string
          solicitado_nome?: string | null
          solicitado_por?: string
          status?: string
          unidade?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "previsao_reforco_pedidos_escala_dia_fk"
            columns: ["escala_dia_id"]
            isOneToOne: false
            referencedRelation: "escala_dias"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          nome: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          nome?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      purchase_requests: {
        Row: {
          category: string | null
          created_at: string
          id: string
          item_name: string
          notes: string | null
          property: string
          quantity: number
          requested_by: string
          requester_role: string
          requester_user_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          unit: string | null
          updated_at: string
          urgency: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          item_name: string
          notes?: string | null
          property: string
          quantity?: number
          requested_by: string
          requester_role: string
          requester_user_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          unit?: string | null
          updated_at?: string
          urgency?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          item_name?: string
          notes?: string | null
          property?: string
          quantity?: number
          requested_by?: string
          requester_role?: string
          requester_user_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          unit?: string | null
          updated_at?: string
          urgency?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      recados_camareiras: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_name: string
          destinatario_nome: string | null
          destinatarios: string[] | null
          direction: string
          id: string
          message: string
          privado: boolean
          property: string
          read_at: string | null
          read_by: string | null
          room_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_name: string
          destinatario_nome?: string | null
          destinatarios?: string[] | null
          direction?: string
          id?: string
          message: string
          privado?: boolean
          property: string
          read_at?: string | null
          read_by?: string | null
          room_number?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string
          destinatario_nome?: string | null
          destinatarios?: string[] | null
          direction?: string
          id?: string
          message?: string
          privado?: boolean
          property?: string
          read_at?: string | null
          read_by?: string | null
          room_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      recados_gestor: {
        Row: {
          alvo: string
          created_at: string
          destinatarios: string[] | null
          destinatarios_nomes: string[] | null
          gestor_id: string | null
          gestor_nome: string
          id: string
          mensagem: string
          midia_tipo: string | null
          midia_url: string | null
          setor: string | null
          setores: string[] | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          alvo?: string
          created_at?: string
          destinatarios?: string[] | null
          destinatarios_nomes?: string[] | null
          gestor_id?: string | null
          gestor_nome: string
          id?: string
          mensagem: string
          midia_tipo?: string | null
          midia_url?: string | null
          setor?: string | null
          setores?: string[] | null
          unidade: string
        }
        Update: {
          alvo?: string
          created_at?: string
          destinatarios?: string[] | null
          destinatarios_nomes?: string[] | null
          gestor_id?: string | null
          gestor_nome?: string
          id?: string
          mensagem?: string
          midia_tipo?: string | null
          midia_url?: string | null
          setor?: string | null
          setores?: string[] | null
          unidade?: string
        }
        Relationships: []
      }
      recados_gestor_leituras: {
        Row: {
          lido_em: string
          nome: string | null
          recado_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          lido_em?: string
          nome?: string | null
          recado_id: string
          user_id?: string
        }
        Update: {
          lido_em?: string
          nome?: string | null
          recado_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recados_gestor_leituras_recado_id_fkey"
            columns: ["recado_id"]
            isOneToOne: false
            referencedRelation: "recados_gestor"
            referencedColumns: ["id"]
          },
        ]
      }
      recepcao_caixa_movimentos: {
        Row: {
          amount: number
          created_at: string
          id: string
          performed_by: string
          property: Database["public"]["Enums"]["unidade"]
          reason: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          performed_by: string
          property: Database["public"]["Enums"]["unidade"]
          reason: string
          type: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          performed_by?: string
          property?: Database["public"]["Enums"]["unidade"]
          reason?: string
          type?: string
        }
        Relationships: []
      }
      rede_dispositivos: {
        Row: {
          ativo: boolean
          atualizado_em: string
          criado_em: string
          id: string
          ip: unknown
          mac: string | null
          nome: string
          observacao: string | null
          tipo: string
          unidade: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          atualizado_em?: string
          criado_em?: string
          id?: string
          ip?: unknown
          mac?: string | null
          nome: string
          observacao?: string | null
          tipo?: string
          unidade: string
        }
        Update: {
          ativo?: boolean
          atualizado_em?: string
          criado_em?: string
          id?: string
          ip?: unknown
          mac?: string | null
          nome?: string
          observacao?: string | null
          tipo?: string
          unidade?: string
        }
        Relationships: []
      }
      rede_link_eventos: {
        Row: {
          de: string | null
          duracao_s: number | null
          em: string
          id: number
          latencia_ms: number | null
          operadora: string
          para: string
          perda_pct: number | null
          porta: string
          unidade: string
        }
        ComputedFields: never
        Insert: {
          de?: string | null
          duracao_s?: number | null
          em?: string
          id?: never
          latencia_ms?: number | null
          operadora: string
          para: string
          perda_pct?: number | null
          porta: string
          unidade: string
        }
        Update: {
          de?: string | null
          duracao_s?: number | null
          em?: string
          id?: never
          latencia_ms?: number | null
          operadora?: string
          para?: string
          perda_pct?: number | null
          porta?: string
          unidade?: string
        }
        Relationships: []
      }
      rede_links_config: {
        Row: {
          atualizado_em: string
          contratada_mbps: number | null
          operadora: string
          porta: string
          unidade: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          contratada_mbps?: number | null
          operadora: string
          porta: string
          unidade: string
        }
        Update: {
          atualizado_em?: string
          contratada_mbps?: number | null
          operadora?: string
          porta?: string
          unidade?: string
        }
        Relationships: []
      }
      rede_links_estado: {
        Row: {
          atualizado_em: string
          desde: string
          operadora: string
          porta: string
          situacao: string
          unidade: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          desde?: string
          operadora: string
          porta: string
          situacao: string
          unidade: string
        }
        Update: {
          atualizado_em?: string
          desde?: string
          operadora?: string
          porta?: string
          situacao?: string
          unidade?: string
        }
        Relationships: []
      }
      registro_ponto_pontomais: {
        Row: {
          almoco_retorno: string | null
          almoco_saida: string | null
          created_at: string
          data: string
          entrada: string | null
          funcionario_id: string
          id: string
          saida: string | null
          ultima_atualizacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          almoco_retorno?: string | null
          almoco_saida?: string | null
          created_at?: string
          data: string
          entrada?: string | null
          funcionario_id: string
          id?: string
          saida?: string | null
          ultima_atualizacao?: string
          updated_at?: string
        }
        Update: {
          almoco_retorno?: string | null
          almoco_saida?: string | null
          created_at?: string
          data?: string
          entrada?: string | null
          funcionario_id?: string
          id?: string
          saida?: string | null
          ultima_atualizacao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registro_ponto_pontomais_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_bonificacao: {
        Row: {
          avaliacao_id: string | null
          created_at: string
          criado_por: string | null
          data: string
          id: string
          nome_hospede: string
          nota_funcionarios: number
          nota_geral: number
          nota_limpeza: number | null
          observacao: string | null
          setor: string
          teve_elogio: boolean
          unidade: string
          updated_at: string
          valor_calculado: number
        }
        ComputedFields: never
        Insert: {
          avaliacao_id?: string | null
          created_at?: string
          criado_por?: string | null
          data?: string
          id?: string
          nome_hospede: string
          nota_funcionarios: number
          nota_geral: number
          nota_limpeza?: number | null
          observacao?: string | null
          setor?: string
          teve_elogio?: boolean
          unidade: string
          updated_at?: string
          valor_calculado?: number
        }
        Update: {
          avaliacao_id?: string | null
          created_at?: string
          criado_por?: string | null
          data?: string
          id?: string
          nome_hospede?: string
          nota_funcionarios?: number
          nota_geral?: number
          nota_limpeza?: number | null
          observacao?: string | null
          setor?: string
          teve_elogio?: boolean
          unidade?: string
          updated_at?: string
          valor_calculado?: number
        }
        Relationships: []
      }
      reservas_acessos: {
        Row: {
          definido_por: string | null
          liberado: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          definido_por?: string | null
          liberado: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          definido_por?: string | null
          liberado?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reservas_cobranca: {
        Row: {
          ativa: boolean
          atualizado_em: string
          checkin: string | null
          checkout: string | null
          cobrado: string | null
          data_reserva: string | null
          entrou_em: string
          hospede: string
          id: string
          marcado_em: string | null
          marcado_nome: string | null
          marcado_por: string | null
          motivo: string | null
          motivo_saida: string | null
          observacao: string | null
          origem: string | null
          plano: string | null
          property_id: string | null
          reservation_id: string
          saiu_em: string | null
          saldo: number
          status_cloudbeds: string | null
          stripe_conferido_em: string | null
          stripe_situacao: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          atualizado_em?: string
          checkin?: string | null
          checkout?: string | null
          cobrado?: string | null
          data_reserva?: string | null
          entrou_em?: string
          hospede?: string
          id?: string
          marcado_em?: string | null
          marcado_nome?: string | null
          marcado_por?: string | null
          motivo?: string | null
          motivo_saida?: string | null
          observacao?: string | null
          origem?: string | null
          plano?: string | null
          property_id?: string | null
          reservation_id: string
          saiu_em?: string | null
          saldo?: number
          status_cloudbeds?: string | null
          stripe_conferido_em?: string | null
          stripe_situacao?: string | null
          unidade: string
        }
        Update: {
          ativa?: boolean
          atualizado_em?: string
          checkin?: string | null
          checkout?: string | null
          cobrado?: string | null
          data_reserva?: string | null
          entrou_em?: string
          hospede?: string
          id?: string
          marcado_em?: string | null
          marcado_nome?: string | null
          marcado_por?: string | null
          motivo?: string | null
          motivo_saida?: string | null
          observacao?: string | null
          origem?: string | null
          plano?: string | null
          property_id?: string | null
          reservation_id?: string
          saiu_em?: string | null
          saldo?: number
          status_cloudbeds?: string | null
          stripe_conferido_em?: string | null
          stripe_situacao?: string | null
          unidade?: string
        }
        Relationships: []
      }
      reservas_cobranca_conferencia: {
        Row: {
          checkin: string | null
          consultado_em: string
          data_reserva: string | null
          entra_em: string | null
          exclusao: string | null
          hospede: string | null
          motivo: string | null
          nr: boolean
          origem: string | null
          planos: string | null
          reservation_id: string
          saldo: number
          status_cloudbeds: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          checkin?: string | null
          consultado_em?: string
          data_reserva?: string | null
          entra_em?: string | null
          exclusao?: string | null
          hospede?: string | null
          motivo?: string | null
          nr?: boolean
          origem?: string | null
          planos?: string | null
          reservation_id: string
          saldo?: number
          status_cloudbeds?: string | null
          unidade: string
        }
        Update: {
          checkin?: string | null
          consultado_em?: string
          data_reserva?: string | null
          entra_em?: string | null
          exclusao?: string | null
          hospede?: string | null
          motivo?: string | null
          nr?: boolean
          origem?: string | null
          planos?: string | null
          reservation_id?: string
          saldo?: number
          status_cloudbeds?: string | null
          unidade?: string
        }
        Relationships: []
      }
      reservas_cobranca_historico: {
        Row: {
          hospede: string
          id: string
          motivo: string | null
          notificado: boolean
          registrado_em: string
          reservation_id: string
          saldo: number
          unidade: string
        }
        ComputedFields: never
        Insert: {
          hospede?: string
          id?: string
          motivo?: string | null
          notificado?: boolean
          registrado_em?: string
          reservation_id: string
          saldo?: number
          unidade: string
        }
        Update: {
          hospede?: string
          id?: string
          motivo?: string | null
          notificado?: boolean
          registrado_em?: string
          reservation_id?: string
          saldo?: number
          unidade?: string
        }
        Relationships: []
      }
      reservas_cobranca_pagamentos: {
        Row: {
          atualizado_em: string
          cartao: string | null
          cloudbeds_nota: string | null
          cloudbeds_pagamento: string | null
          criado_em: string
          email_destino: string | null
          id: string
          link_url: string | null
          mensagem: string | null
          modo: string
          reservation_id: string
          status: string
          stripe_customer_id: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_payment_method_id: string | null
          tipo: string
          unidade: string
          usuario_id: string | null
          usuario_nome: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          cartao?: string | null
          cloudbeds_nota?: string | null
          cloudbeds_pagamento?: string | null
          criado_em?: string
          email_destino?: string | null
          id?: string
          link_url?: string | null
          mensagem?: string | null
          modo?: string
          reservation_id: string
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          tipo: string
          unidade: string
          usuario_id?: string | null
          usuario_nome?: string | null
          valor?: number | null
        }
        Update: {
          atualizado_em?: string
          cartao?: string | null
          cloudbeds_nota?: string | null
          cloudbeds_pagamento?: string | null
          criado_em?: string
          email_destino?: string | null
          id?: string
          link_url?: string | null
          mensagem?: string | null
          modo?: string
          reservation_id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          tipo?: string
          unidade?: string
          usuario_id?: string | null
          usuario_nome?: string | null
          valor?: number | null
        }
        Relationships: []
      }
      reservas_cobranca_sync: {
        Row: {
          consultadas: number | null
          erro: string | null
          ultima_ok: string | null
          ultima_tentativa: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          consultadas?: number | null
          erro?: string | null
          ultima_ok?: string | null
          ultima_tentativa?: string | null
          unidade: string
        }
        Update: {
          consultadas?: number | null
          erro?: string | null
          ultima_ok?: string | null
          ultima_tentativa?: string | null
          unidade?: string
        }
        Relationships: []
      }
      reservas_stripe_indice: {
        Row: {
          erro: string | null
          historico_apos: string | null
          historico_concluido: boolean
          indexados: number
          ultima_execucao: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          erro?: string | null
          historico_apos?: string | null
          historico_concluido?: boolean
          indexados?: number
          ultima_execucao?: string | null
          unidade: string
        }
        Update: {
          erro?: string | null
          historico_apos?: string | null
          historico_concluido?: boolean
          indexados?: number
          ultima_execucao?: string | null
          unidade?: string
        }
        Relationships: []
      }
      reservas_vistas: {
        Row: {
          user_id: string
          visto_em: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
          visto_em?: string
        }
        Update: {
          user_id?: string
          visto_em?: string
        }
        Relationships: []
      }
      reservation_payments: {
        Row: {
          amount: number
          cloudbeds_response: Json | null
          created_at: string
          guest_name: string
          id: string
          payment_method: string
          property: string
          received_by: string
          received_by_user_id: string | null
          reservation_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          cloudbeds_response?: Json | null
          created_at?: string
          guest_name: string
          id?: string
          payment_method: string
          property: string
          received_by: string
          received_by_user_id?: string | null
          reservation_id: string
        }
        Update: {
          amount?: number
          cloudbeds_response?: Json | null
          created_at?: string
          guest_name?: string
          id?: string
          payment_method?: string
          property?: string
          received_by?: string
          received_by_user_id?: string | null
          reservation_id?: string
        }
        Relationships: []
      }
      room_housekeeping: {
        Row: {
          arrival_time: string | null
          assigned_camareira: string | null
          assigned_task: string | null
          blink_troca: boolean
          block_kind: string | null
          block_reason: string | null
          cloudbeds_limpo_em: string | null
          cloudbeds_limpo_erro: string | null
          cloudbeds_limpo_status: string | null
          cloudbeds_limpo_tentativas: number
          cloudbeds_room_id: string | null
          color_code: string | null
          comment_media_type: string | null
          comment_media_url: string | null
          condition: string | null
          departing_guest_name: string | null
          dnd_photo_url: string | null
          eci_time: string | null
          guest_checkin_date: string | null
          guest_checkout_date: string | null
          guest_name: string | null
          has_eci: boolean
          has_lco: boolean
          has_pending_docs: boolean | null
          has_pending_payment: boolean | null
          id: string
          is_dnd: boolean
          lco_time: string | null
          next_arrival_time: string | null
          next_checkout_date: string | null
          next_guest_name: string | null
          next_nights: number | null
          next_pax: number | null
          pax: number | null
          pending_payment_amount: number | null
          property: string
          room_comment: string | null
          room_number: string
          room_type: string | null
          service_ended_at: string | null
          service_started_at: string | null
          service_status: string
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_time?: string | null
          assigned_camareira?: string | null
          assigned_task?: string | null
          blink_troca?: boolean
          block_kind?: string | null
          block_reason?: string | null
          cloudbeds_limpo_em?: string | null
          cloudbeds_limpo_erro?: string | null
          cloudbeds_limpo_status?: string | null
          cloudbeds_limpo_tentativas?: number
          cloudbeds_room_id?: string | null
          color_code?: string | null
          comment_media_type?: string | null
          comment_media_url?: string | null
          condition?: string | null
          departing_guest_name?: string | null
          dnd_photo_url?: string | null
          eci_time?: string | null
          guest_checkin_date?: string | null
          guest_checkout_date?: string | null
          guest_name?: string | null
          has_eci?: boolean
          has_lco?: boolean
          has_pending_docs?: boolean | null
          has_pending_payment?: boolean | null
          id?: string
          is_dnd?: boolean
          lco_time?: string | null
          next_arrival_time?: string | null
          next_checkout_date?: string | null
          next_guest_name?: string | null
          next_nights?: number | null
          next_pax?: number | null
          pax?: number | null
          pending_payment_amount?: number | null
          property: string
          room_comment?: string | null
          room_number: string
          room_type?: string | null
          service_ended_at?: string | null
          service_started_at?: string | null
          service_status?: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          arrival_time?: string | null
          assigned_camareira?: string | null
          assigned_task?: string | null
          blink_troca?: boolean
          block_kind?: string | null
          block_reason?: string | null
          cloudbeds_limpo_em?: string | null
          cloudbeds_limpo_erro?: string | null
          cloudbeds_limpo_status?: string | null
          cloudbeds_limpo_tentativas?: number
          cloudbeds_room_id?: string | null
          color_code?: string | null
          comment_media_type?: string | null
          comment_media_url?: string | null
          condition?: string | null
          departing_guest_name?: string | null
          dnd_photo_url?: string | null
          eci_time?: string | null
          guest_checkin_date?: string | null
          guest_checkout_date?: string | null
          guest_name?: string | null
          has_eci?: boolean
          has_lco?: boolean
          has_pending_docs?: boolean | null
          has_pending_payment?: boolean | null
          id?: string
          is_dnd?: boolean
          lco_time?: string | null
          next_arrival_time?: string | null
          next_checkout_date?: string | null
          next_guest_name?: string | null
          next_nights?: number | null
          next_pax?: number | null
          pax?: number | null
          pending_payment_amount?: number | null
          property?: string
          room_comment?: string | null
          room_number?: string
          room_type?: string | null
          service_ended_at?: string | null
          service_started_at?: string | null
          service_status?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      room_housekeeping_history: {
        Row: {
          action_type: string
          camareira_name: string
          comment: string | null
          created_at: string
          ended_at: string | null
          id: string
          media_type: string | null
          media_url: string | null
          photo_url: string | null
          property: string
          room_number: string
          started_at: string | null
          task_name: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          camareira_name: string
          comment?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          media_type?: string | null
          media_url?: string | null
          photo_url?: string | null
          property: string
          room_number: string
          started_at?: string | null
          task_name: string
        }
        Update: {
          action_type?: string
          camareira_name?: string
          comment?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          media_type?: string | null
          media_url?: string | null
          photo_url?: string | null
          property?: string
          room_number?: string
          started_at?: string | null
          task_name?: string
        }
        Relationships: []
      }
      room_housekeeping_log: {
        Row: {
          antes: Json | null
          changed_at: string
          changed_by: string | null
          changed_by_name: string | null
          changed_by_papel: string | null
          changed_fields: string[]
          depois: NonNullable<Json>
          id: number
          origem: string
          property: string
          room_number: string
        }
        ComputedFields: never
        Insert: {
          antes?: Json | null
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          changed_by_papel?: string | null
          changed_fields?: string[]
          depois: NonNullable<Json>
          id?: number
          origem: string
          property: string
          room_number: string
        }
        Update: {
          antes?: Json | null
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          changed_by_papel?: string | null
          changed_fields?: string[]
          depois?: NonNullable<Json>
          id?: number
          origem?: string
          property?: string
          room_number?: string
        }
        Relationships: []
      }
      room_inspection_issues: {
        Row: {
          chamado_id: string | null
          created_at: string
          description: string
          id: string
          opened_by: string
          opened_by_name: string
          property: string
          recado_id: string | null
          resolved_at: string | null
          resolved_by: string | null
          resolved_by_name: string | null
          responsible_id: string | null
          responsible_name: string
          room_number: string
          status: string
          team: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chamado_id?: string | null
          created_at?: string
          description: string
          id?: string
          opened_by: string
          opened_by_name: string
          property: string
          recado_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          resolved_by_name?: string | null
          responsible_id?: string | null
          responsible_name: string
          room_number: string
          status?: string
          team: string
          updated_at?: string
        }
        Update: {
          chamado_id?: string | null
          created_at?: string
          description?: string
          id?: string
          opened_by?: string
          opened_by_name?: string
          property?: string
          recado_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          resolved_by_name?: string | null
          responsible_id?: string | null
          responsible_name?: string
          room_number?: string
          status?: string
          team?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_inspection_issues_chamado_id_fkey"
            columns: ["chamado_id"]
            isOneToOne: false
            referencedRelation: "chamados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_inspection_issues_recado_id_fkey"
            columns: ["recado_id"]
            isOneToOne: false
            referencedRelation: "recados_camareiras"
            referencedColumns: ["id"]
          },
        ]
      }
      room_inspections: {
        Row: {
          checklist: NonNullable<Json>
          created_at: string
          id: string
          inspector_id: string | null
          inspector_name: string | null
          photo_url: string
          property: string
          room_number: string
        }
        ComputedFields: never
        Insert: {
          checklist: NonNullable<Json>
          created_at?: string
          id?: string
          inspector_id?: string | null
          inspector_name?: string | null
          photo_url: string
          property: string
          room_number: string
        }
        Update: {
          checklist?: NonNullable<Json>
          created_at?: string
          id?: string
          inspector_id?: string | null
          inspector_name?: string | null
          photo_url?: string
          property?: string
          room_number?: string
        }
        Relationships: []
      }
      tarefas_extras_agenda: {
        Row: {
          categoria: string
          definido_em: string
          definido_por: string | null
          proxima_data: string
          unidade: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          definido_em?: string
          definido_por?: string | null
          proxima_data: string
          unidade: string
        }
        Update: {
          categoria?: string
          definido_em?: string
          definido_por?: string | null
          proxima_data?: string
          unidade?: string
        }
        Relationships: []
      }
      totem_avaliacoes: {
        Row: {
          comentario: string | null
          criado_em: string
          hospede: string | null
          id: string
          nota: number
          quarto: string | null
          reservation_id: string
          totem_id: string | null
          unidade: string
        }
        ComputedFields: never
        Insert: {
          comentario?: string | null
          criado_em?: string
          hospede?: string | null
          id?: string
          nota: number
          quarto?: string | null
          reservation_id: string
          totem_id?: string | null
          unidade: string
        }
        Update: {
          comentario?: string | null
          criado_em?: string
          hospede?: string | null
          id?: string
          nota?: number
          quarto?: string | null
          reservation_id?: string
          totem_id?: string | null
          unidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "totem_avaliacoes_totem_id_fkey"
            columns: ["totem_id"]
            isOneToOne: false
            referencedRelation: "totem_dispositivos"
            referencedColumns: ["id"]
          },
        ]
      }
      totem_cobrancas: {
        Row: {
          atualizado_em: string
          autorizacao: string | null
          bandeira: string | null
          cloudbeds_erro: string | null
          cloudbeds_lancado: boolean
          cloudbeds_lancando_em: string | null
          cobranca_id: string | null
          criado_em: string
          detalhe: Json | null
          fluxo: string
          hospede: string | null
          id: string
          metodo: string
          pago_em: string | null
          pedido_id: string | null
          provedor: string
          reservation_id: string
          status: string
          totem_id: string | null
          ultima_consulta: string | null
          unidade: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          autorizacao?: string | null
          bandeira?: string | null
          cloudbeds_erro?: string | null
          cloudbeds_lancado?: boolean
          cloudbeds_lancando_em?: string | null
          cobranca_id?: string | null
          criado_em?: string
          detalhe?: Json | null
          fluxo?: string
          hospede?: string | null
          id?: string
          metodo: string
          pago_em?: string | null
          pedido_id?: string | null
          provedor?: string
          reservation_id: string
          status?: string
          totem_id?: string | null
          ultima_consulta?: string | null
          unidade: string
          valor: number
        }
        Update: {
          atualizado_em?: string
          autorizacao?: string | null
          bandeira?: string | null
          cloudbeds_erro?: string | null
          cloudbeds_lancado?: boolean
          cloudbeds_lancando_em?: string | null
          cobranca_id?: string | null
          criado_em?: string
          detalhe?: Json | null
          fluxo?: string
          hospede?: string | null
          id?: string
          metodo?: string
          pago_em?: string | null
          pedido_id?: string | null
          provedor?: string
          reservation_id?: string
          status?: string
          totem_id?: string | null
          ultima_consulta?: string | null
          unidade?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "totem_cobrancas_totem_id_fkey"
            columns: ["totem_id"]
            isOneToOne: false
            referencedRelation: "totem_dispositivos"
            referencedColumns: ["id"]
          },
        ]
      }
      totem_dispositivos: {
        Row: {
          ativo: boolean
          bloqueia_saldo_aberto: boolean
          campo_cloudbeds_senha: string
          criado_em: string
          criado_por: string | null
          exige_quarto_limpo: boolean
          hora_checkin: string
          hora_checkout: string
          hora_email_codigos: string
          id: string
          impressora: string
          mensagem_comprovante: string | null
          modo: string
          nome: string
          pagamento_habilitado: boolean
          pareado_em: string | null
          pareamento_expira: string | null
          pareamento_hash: string | null
          pede_documentos: boolean
          pos_serial: string | null
          senha_portoes_auto: boolean
          senha_portoes_so_teste: boolean
          senha_provisoria: string | null
          telefone_suporte: string | null
          token_hash: string | null
          ultimo_uso: string | null
          unidade: string
          voz_ativa: boolean
          wifi_rede: string | null
          wifi_senha: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          bloqueia_saldo_aberto?: boolean
          campo_cloudbeds_senha?: string
          criado_em?: string
          criado_por?: string | null
          exige_quarto_limpo?: boolean
          hora_checkin?: string
          hora_checkout?: string
          hora_email_codigos?: string
          id?: string
          impressora?: string
          mensagem_comprovante?: string | null
          modo?: string
          nome: string
          pagamento_habilitado?: boolean
          pareado_em?: string | null
          pareamento_expira?: string | null
          pareamento_hash?: string | null
          pede_documentos?: boolean
          pos_serial?: string | null
          senha_portoes_auto?: boolean
          senha_portoes_so_teste?: boolean
          senha_provisoria?: string | null
          telefone_suporte?: string | null
          token_hash?: string | null
          ultimo_uso?: string | null
          unidade: string
          voz_ativa?: boolean
          wifi_rede?: string | null
          wifi_senha?: string | null
        }
        Update: {
          ativo?: boolean
          bloqueia_saldo_aberto?: boolean
          campo_cloudbeds_senha?: string
          criado_em?: string
          criado_por?: string | null
          exige_quarto_limpo?: boolean
          hora_checkin?: string
          hora_checkout?: string
          hora_email_codigos?: string
          id?: string
          impressora?: string
          mensagem_comprovante?: string | null
          modo?: string
          nome?: string
          pagamento_habilitado?: boolean
          pareado_em?: string | null
          pareamento_expira?: string | null
          pareamento_hash?: string | null
          pede_documentos?: boolean
          pos_serial?: string | null
          senha_portoes_auto?: boolean
          senha_portoes_so_teste?: boolean
          senha_provisoria?: string | null
          telefone_suporte?: string | null
          token_hash?: string | null
          ultimo_uso?: string | null
          unidade?: string
          voz_ativa?: boolean
          wifi_rede?: string | null
          wifi_senha?: string | null
        }
        Relationships: []
      }
      totem_documentos: {
        Row: {
          arquivo_path: string
          cloudbeds_erro: string | null
          cloudbeds_file_id: string | null
          consentimento_em: string
          criado_em: string
          dist_foto_documento: number | null
          dist_mesma_pessoa: number | null
          etapa: string
          hospede_nome: string
          hospede_ordem: number
          id: string
          numero_documento: string | null
          reservation_id: string
          tipo_documento: string
          totem_id: string | null
          unidade: string
          vivacidade: boolean | null
        }
        ComputedFields: never
        Insert: {
          arquivo_path: string
          cloudbeds_erro?: string | null
          cloudbeds_file_id?: string | null
          consentimento_em: string
          criado_em?: string
          dist_foto_documento?: number | null
          dist_mesma_pessoa?: number | null
          etapa: string
          hospede_nome: string
          hospede_ordem?: number
          id?: string
          numero_documento?: string | null
          reservation_id: string
          tipo_documento: string
          totem_id?: string | null
          unidade: string
          vivacidade?: boolean | null
        }
        Update: {
          arquivo_path?: string
          cloudbeds_erro?: string | null
          cloudbeds_file_id?: string | null
          consentimento_em?: string
          criado_em?: string
          dist_foto_documento?: number | null
          dist_mesma_pessoa?: number | null
          etapa?: string
          hospede_nome?: string
          hospede_ordem?: number
          id?: string
          numero_documento?: string | null
          reservation_id?: string
          tipo_documento?: string
          totem_id?: string | null
          unidade?: string
          vivacidade?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "totem_documentos_totem_id_fkey"
            columns: ["totem_id"]
            isOneToOne: false
            referencedRelation: "totem_dispositivos"
            referencedColumns: ["id"]
          },
        ]
      }
      totem_eventos: {
        Row: {
          criado_em: string
          detalhe: string | null
          hospede: string | null
          id: string
          quarto: string | null
          reservation_id: string | null
          tipo: string
          totem_id: string | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          detalhe?: string | null
          hospede?: string | null
          id?: string
          quarto?: string | null
          reservation_id?: string | null
          tipo: string
          totem_id?: string | null
          unidade?: string | null
        }
        Update: {
          criado_em?: string
          detalhe?: string | null
          hospede?: string | null
          id?: string
          quarto?: string | null
          reservation_id?: string | null
          tipo?: string
          totem_id?: string | null
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "totem_eventos_totem_id_fkey"
            columns: ["totem_id"]
            isOneToOne: false
            referencedRelation: "totem_dispositivos"
            referencedColumns: ["id"]
          },
        ]
      }
      trocas_turno: {
        Row: {
          caixa_obs: string | null
          caixa_status: string
          created_at: string
          estoque_obs: string | null
          estoque_status: string
          funcionario_entrada: string
          funcionario_saida: string
          funcionario_saida_user_id: string | null
          gastos_detalhes: string | null
          id: string
          maquina_bebidas: string | null
          observacoes: string | null
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caixa_obs?: string | null
          caixa_status?: string
          created_at?: string
          estoque_obs?: string | null
          estoque_status?: string
          funcionario_entrada: string
          funcionario_saida: string
          funcionario_saida_user_id?: string | null
          gastos_detalhes?: string | null
          id?: string
          maquina_bebidas?: string | null
          observacoes?: string | null
          unidade: string
          updated_at?: string
        }
        Update: {
          caixa_obs?: string | null
          caixa_status?: string
          created_at?: string
          estoque_obs?: string | null
          estoque_status?: string
          funcionario_entrada?: string
          funcionario_saida?: string
          funcionario_saida_user_id?: string | null
          gastos_detalhes?: string | null
          id?: string
          maquina_bebidas?: string | null
          observacoes?: string | null
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      tuya_api_logs: {
        Row: {
          created_at: string
          device_id: string | null
          endpoint: string
          guest_name: string | null
          id: string
          method: string
          request_payload: Json | null
          response_code: number | null
          response_msg: string | null
          response_payload: Json | null
          room_number: string | null
          success: boolean | null
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id?: string | null
          endpoint: string
          guest_name?: string | null
          id?: string
          method: string
          request_payload?: Json | null
          response_code?: number | null
          response_msg?: string | null
          response_payload?: Json | null
          room_number?: string | null
          success?: boolean | null
          unidade?: string | null
        }
        Update: {
          created_at?: string
          device_id?: string | null
          endpoint?: string
          guest_name?: string | null
          id?: string
          method?: string
          request_payload?: Json | null
          response_code?: number | null
          response_msg?: string | null
          response_payload?: Json | null
          room_number?: string | null
          success?: boolean | null
          unidade?: string | null
        }
        Relationships: []
      }
      tuya_devices: {
        Row: {
          ativo: boolean
          created_at: string
          device_id: string
          fornecedor: string
          id: string
          label: string
          room_number: string | null
          senha_fixa: string | null
          tipo: string
          tuya_projeto: number
          unidade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          device_id: string
          fornecedor?: string
          id?: string
          label: string
          room_number?: string | null
          senha_fixa?: string | null
          tipo: string
          tuya_projeto?: number
          unidade: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          device_id?: string
          fornecedor?: string
          id?: string
          label?: string
          room_number?: string | null
          senha_fixa?: string | null
          tipo?: string
          tuya_projeto?: number
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      tuya_password_logs: {
        Row: {
          cloudbeds_campo_em: string | null
          created_at: string
          device_ids: string[]
          entrada: string
          generated_by_name: string | null
          generated_by_user_id: string | null
          guest_name: string
          id: string
          password: string
          provisoria: boolean
          reservation_id: string | null
          revoke_reason: string | null
          revoked_at: string | null
          revoked_by_name: string | null
          room_number: string
          saida: string
          senha_ids: NonNullable<Json>
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          cloudbeds_campo_em?: string | null
          created_at?: string
          device_ids?: string[]
          entrada: string
          generated_by_name?: string | null
          generated_by_user_id?: string | null
          guest_name: string
          id?: string
          password: string
          provisoria?: boolean
          reservation_id?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by_name?: string | null
          room_number: string
          saida: string
          senha_ids?: NonNullable<Json>
          unidade?: string | null
        }
        Update: {
          cloudbeds_campo_em?: string | null
          created_at?: string
          device_ids?: string[]
          entrada?: string
          generated_by_name?: string | null
          generated_by_user_id?: string | null
          guest_name?: string
          id?: string
          password?: string
          provisoria?: boolean
          reservation_id?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by_name?: string | null
          room_number?: string
          saida?: string
          senha_ids?: NonNullable<Json>
          unidade?: string | null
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
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
      vistoria_checklist_items: {
        Row: {
          created_at: string
          id: string
          item_name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      wa_config: {
        Row: {
          atualizado_por: string | null
          conhecimento: NonNullable<Json>
          envio_automatico_teste: boolean
          envio_liberado: boolean
          espera_segundos: number
          id: string
          modelo: string
          numeros_teste: string[]
          pausa_eco_minutos: number
          prompt: string
          updated_at: string
          whatsapp_modo: string
          wifi: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          atualizado_por?: string | null
          conhecimento?: NonNullable<Json>
          envio_automatico_teste?: boolean
          envio_liberado?: boolean
          espera_segundos?: number
          id?: string
          modelo?: string
          numeros_teste?: string[]
          pausa_eco_minutos?: number
          prompt?: string
          updated_at?: string
          whatsapp_modo?: string
          wifi?: NonNullable<Json>
        }
        Update: {
          atualizado_por?: string | null
          conhecimento?: NonNullable<Json>
          envio_automatico_teste?: boolean
          envio_liberado?: boolean
          espera_segundos?: number
          id?: string
          modelo?: string
          numeros_teste?: string[]
          pausa_eco_minutos?: number
          prompt?: string
          updated_at?: string
          whatsapp_modo?: string
          wifi?: NonNullable<Json>
        }
        Relationships: []
      }
      wa_conversas: {
        Row: {
          atendida_ate: string | null
          canal: string
          contato_nome: string | null
          created_at: string
          criado_por: string | null
          etapa: string
          id: string
          modo: string
          pausada_ate: string | null
          processando_ate: string | null
          reserva_id: string | null
          reserva_unidade: string | null
          telefone: string | null
          ultima_msg_cliente_em: string | null
          unidade: string | null
          updated_at: string
          wa_id: string | null
        }
        ComputedFields: never
        Insert: {
          atendida_ate?: string | null
          canal?: string
          contato_nome?: string | null
          created_at?: string
          criado_por?: string | null
          etapa?: string
          id?: string
          modo?: string
          pausada_ate?: string | null
          processando_ate?: string | null
          reserva_id?: string | null
          reserva_unidade?: string | null
          telefone?: string | null
          ultima_msg_cliente_em?: string | null
          unidade?: string | null
          updated_at?: string
          wa_id?: string | null
        }
        Update: {
          atendida_ate?: string | null
          canal?: string
          contato_nome?: string | null
          created_at?: string
          criado_por?: string | null
          etapa?: string
          id?: string
          modo?: string
          pausada_ate?: string | null
          processando_ate?: string | null
          reserva_id?: string | null
          reserva_unidade?: string | null
          telefone?: string | null
          ultima_msg_cliente_em?: string | null
          unidade?: string | null
          updated_at?: string
          wa_id?: string | null
        }
        Relationships: []
      }
      wa_ia_execucoes: {
        Row: {
          bloqueios: NonNullable<Json>
          canal: string
          chamadas_modelo: number
          conversa_id: string | null
          created_at: string
          duracao_ms: number
          erro: string | null
          ferramentas: NonNullable<Json>
          id: string
          licoes_usadas: NonNullable<Json>
          modelo: string
          tokens_entrada: number
          tokens_saida: number
        }
        ComputedFields: never
        Insert: {
          bloqueios?: NonNullable<Json>
          canal?: string
          chamadas_modelo?: number
          conversa_id?: string | null
          created_at?: string
          duracao_ms?: number
          erro?: string | null
          ferramentas?: NonNullable<Json>
          id?: string
          licoes_usadas?: NonNullable<Json>
          modelo?: string
          tokens_entrada?: number
          tokens_saida?: number
        }
        Update: {
          bloqueios?: NonNullable<Json>
          canal?: string
          chamadas_modelo?: number
          conversa_id?: string | null
          created_at?: string
          duracao_ms?: number
          erro?: string | null
          ferramentas?: NonNullable<Json>
          id?: string
          licoes_usadas?: NonNullable<Json>
          modelo?: string
          tokens_entrada?: number
          tokens_saida?: number
        }
        Relationships: [
          {
            foreignKeyName: "wa_ia_execucoes_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "wa_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_licoes: {
        Row: {
          aprovada: boolean
          ativa: boolean
          conversa_id: string | null
          created_at: string
          criado_por: string | null
          id: string
          mensagem_id: string | null
          motivo: string | null
          origem: string
          resposta_certa: string
          resposta_errada: string | null
          situacao: string
          tema: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovada?: boolean
          ativa?: boolean
          conversa_id?: string | null
          created_at?: string
          criado_por?: string | null
          id?: string
          mensagem_id?: string | null
          motivo?: string | null
          origem?: string
          resposta_certa: string
          resposta_errada?: string | null
          situacao: string
          tema?: string | null
          updated_at?: string
        }
        Update: {
          aprovada?: boolean
          ativa?: boolean
          conversa_id?: string | null
          created_at?: string
          criado_por?: string | null
          id?: string
          mensagem_id?: string | null
          motivo?: string | null
          origem?: string
          resposta_certa?: string
          resposta_errada?: string | null
          situacao?: string
          tema?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_licoes_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "wa_conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wa_licoes_mensagem_id_fkey"
            columns: ["mensagem_id"]
            isOneToOne: false
            referencedRelation: "wa_mensagens"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_mensagens: {
        Row: {
          aprovado_por: string | null
          autor: string
          conversa_id: string
          created_at: string
          enviado_em: string | null
          envio: string | null
          erro_envio: string | null
          id: string
          meta: NonNullable<Json>
          texto: string
          tipo: string
          wamid: string | null
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          autor: string
          conversa_id: string
          created_at?: string
          enviado_em?: string | null
          envio?: string | null
          erro_envio?: string | null
          id?: string
          meta?: NonNullable<Json>
          texto?: string
          tipo?: string
          wamid?: string | null
        }
        Update: {
          aprovado_por?: string | null
          autor?: string
          conversa_id?: string
          created_at?: string
          enviado_em?: string | null
          envio?: string | null
          erro_envio?: string | null
          id?: string
          meta?: NonNullable<Json>
          texto?: string
          tipo?: string
          wamid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wa_mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "wa_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_passagens: {
        Row: {
          conversa_id: string
          created_at: string
          id: string
          motivo: string
          resolvido_em: string | null
          resolvido_por: string | null
          urgencia: string
        }
        ComputedFields: never
        Insert: {
          conversa_id: string
          created_at?: string
          id?: string
          motivo?: string
          resolvido_em?: string | null
          resolvido_por?: string | null
          urgencia?: string
        }
        Update: {
          conversa_id?: string
          created_at?: string
          id?: string
          motivo?: string
          resolvido_em?: string | null
          resolvido_por?: string | null
          urgencia?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_passagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "wa_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_testes: {
        Row: {
          aprovado: boolean | null
          cenario_id: string
          conversa_id: string | null
          created_at: string
          criado_por: string | null
          erro: string | null
          falhas: NonNullable<Json>
          id: string
          lote: string | null
          nota: number | null
          resumo: string | null
          status: string
          sugestoes: NonNullable<Json>
          titulo: string
          tokens_entrada: number
          tokens_saida: number
          turnos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado?: boolean | null
          cenario_id: string
          conversa_id?: string | null
          created_at?: string
          criado_por?: string | null
          erro?: string | null
          falhas?: NonNullable<Json>
          id?: string
          lote?: string | null
          nota?: number | null
          resumo?: string | null
          status?: string
          sugestoes?: NonNullable<Json>
          titulo?: string
          tokens_entrada?: number
          tokens_saida?: number
          turnos?: number
          updated_at?: string
        }
        Update: {
          aprovado?: boolean | null
          cenario_id?: string
          conversa_id?: string | null
          created_at?: string
          criado_por?: string | null
          erro?: string | null
          falhas?: NonNullable<Json>
          id?: string
          lote?: string | null
          nota?: number | null
          resumo?: string | null
          status?: string
          sugestoes?: NonNullable<Json>
          titulo?: string
          tokens_entrada?: number
          tokens_saida?: number
          turnos?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_testes_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "wa_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      escala_alertas_financeiros: {
        Row: {
          colaborador_id: string | null
          competencia: string | null
          divergencia_pago: boolean | null
          faltas_descobertas: number | null
          lancamento_id: string | null
          lancamento_status: string | null
          nome: string | null
          qtd: number | null
          sem_valor: number | null
          total: number | null
          unidade: string | null
          valor_lancamento: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "escala_dias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      escala_prevista_dia: {
        Row: {
          colaborador_id: string | null
          data: string | null
          funcionario_id: string | null
          hora_entrada: string | null
          hora_saida: string | null
          status: string | null
          turno: string | null
          unidade: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "escala_colaboradores_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escala_dias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "escala_colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_dia: {
        Row: {
          almoco_saida: string | null
          almoco_sem_volta: boolean | null
          almoco_volta: string | null
          apos_horario_min: number | null
          atraso_min: number | null
          batidas_pendentes: number | null
          colaborador_id: string | null
          data: string | null
          entrada_prevista: string | null
          entrada_real: string | null
          falta_sem_registro: boolean | null
          feriado: boolean | null
          intervalo_curto: boolean | null
          intervalo_min: number | null
          intervalo_previsto_min: number | null
          minutos_previstos: number | null
          minutos_trabalhados: number | null
          nome: string | null
          saida_antecipada_min: number | null
          saida_prevista: string | null
          saida_real: string | null
          sem_intervalo: boolean | null
          sem_saida: boolean | null
          setor: string | null
          status_escala: string | null
          tem_lancamento_manual: boolean | null
          trabalhou_fora_da_escala: boolean | null
          turno: string | null
          unidade: string | null
          vinculo: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      previsao_tempos_medianos: {
        Row: {
          amostras: number | null
          mediana_minutos: number | null
          tarefa: string | null
          unidade: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      adjust_preventive_log_date: {
        Args: { _log_id: string; _new_date: string }
        Returns: {
          completed_at: string
          id: string
          next_due_date: string
        }[]
      }
      avaliacao_arrumacao_preparar: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bonificacao_acessos_listar: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          gestor: boolean
          liberado: boolean
          nome: string
          papeis: string[]
          pode_editar: boolean
          pode_excluir: boolean
          user_id: string
        }[]
      }
      bonificacao_definir_acesso: {
        Args: {
          _liberado: boolean
          _pode_editar: boolean
          _pode_excluir: boolean
          _user_id: string
        }
        Returns: undefined
      }
      bonificacao_definir_elogiados: {
        Args: { _avaliacao_ref: string; _elogiados: string[] }
        Returns: undefined
      }
      bonificacao_elogiados: {
        Args: { _avaliacao_ref: string }
        Returns: string[]
      }
      bonificacao_pessoas_elogio: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nome: string
        }[]
      }
      bonus_meta_apurar: { Args: { _mes?: string }; Returns: number }
      bonus_meta_excluir_ocorrencia: {
        Args: { _ocorrencia_id: string }
        Returns: undefined
      }
      bonus_meta_justificar: {
        Args: { _justificada: boolean; _motivo: string; _ocorrencia_id: string }
        Returns: undefined
      }
      bonus_meta_lancar: {
        Args: {
          _data: string
          _funcionario_id: string
          _minutos: number
          _motivo: string
          _tipo: string
        }
        Returns: undefined
      }
      bonus_meta_preparar: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bonus_meta_remover_participante: {
        Args: { _funcionario_id: string }
        Returns: undefined
      }
      bonus_meta_salvar_config: {
        Args: {
          _ativo: boolean
          _max_atrasos: number
          _nota: number
          _tolerancia: number
          _valor: number
        }
        Returns: undefined
      }
      bonus_meta_salvar_participante: {
        Args: {
          _ativo: boolean
          _funcionario_id: string
          _setor: string
          _unidade: string
        }
        Returns: undefined
      }
      bonus_meta_situacao: { Args: { _mes?: string }; Returns: Json }
      chat_contacts: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nome: string
        }[]
      }
      checkout_log_conferir: { Args: { _id: string }; Returns: undefined }
      cloudbeds_limpeza_registrar: {
        Args: {
          _condicao?: string
          _confirmado: boolean
          _erro?: string
          _property: string
          _room_id: string
          _room_number: string
        }
        Returns: string
      }
      cores_equipe: {
        Args: Record<PropertyKey, never>
        Returns: {
          colaborador_id: string
          cor: string
          cor_propria: boolean
          funcionario_id: string
          nome: string
          user_id: string
        }[]
      }
      dash_gravar_noites: {
        Args: {
          _avisos?: string
          _fonte?: string
          _mes: string
          _noites: Json
          _reservas?: number
          _unidade: string
        }
        Returns: number
      }
      editar_bonificacao_conjunta: {
        Args: {
          _data: string
          _nome_hospede: string
          _nota_funcionarios: number
          _nota_geral: number
          _nota_limpeza: number
          _observacao_limpeza: string
          _observacao_recepcao: string
          _registro_id: string
          _teve_elogio: boolean
          _unidade: string
        }
        Returns: undefined
      }
      escala_lancar_beneficios: {
        Args: { _competencia: string; _itens: Json }
        Returns: Json
      }
      escala_publicar_mes:
        | {
            Args: { _competencia: string; _setor: string; _unidade: string }
            Returns: undefined
          }
        | {
            Args: {
              _competencia: string
              _justificativa?: string
              _setor: string
              _unidade: string
            }
            Returns: undefined
          }
      escala_recepcao_lancar: {
        Args: {
          _colaborador_id: string
          _data: string
          _hora_entrada?: string
          _mensagem?: string
          _modalidade_id: string
          _substitui?: string
          _unidade: string
        }
        Returns: string
      }
      escala_recepcao_opcoes: { Args: { _unidade: string }; Returns: Json }
      escala_recepcao_painel: {
        Args: { _fim: string; _inicio: string }
        Returns: Json
      }
      escala_recepcao_remover: { Args: { _dia_id: string }; Returns: undefined }
      escala_regenerar_mes: {
        Args: {
          _competencia: string
          _dias: Json
          _setor: string
          _unidade: string
        }
        Returns: number
      }
      escala_sincronizar_financeiro: {
        Args: { _competencia: string; _unidade: string }
        Returns: number
      }
      fin_adiantamento_assinar: {
        Args: { _assinatura: string; _dispositivo?: string; _id: string }
        Returns: number
      }
      fin_folha_lancar: {
        Args: {
          _beneficios: Json
          _competencia: string
          _itens: Json
          _plantoes: Json
          _resumo?: Json
          _total?: number
        }
        Returns: Json
      }
      fin_gerar_mes: { Args: { _competencia: string }; Returns: number }
      fin_pagar_com_adiantamentos: {
        Args: {
          _adiantamentos?: string[]
          _data_pagamento: string
          _forma_pagamento: string
          _lancamento_id: string
        }
        Returns: number
      }
      get_camareiras_user_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      get_recepcao_user_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      historico_camareiras_marco_do_dia: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      lav_aprovar_fatura: {
        Args: { p_aprovar?: boolean; p_fatura_id: string }
        Returns: undefined
      }
      lav_definir_uber: {
        Args: { p_talao_id: string; p_valor: number }
        Returns: undefined
      }
      lav_desfazer_retorno: { Args: { p_talao_id: string }; Returns: string }
      lav_excluir_talao: { Args: { p_talao_id: string }; Returns: string[] }
      lav_minha_permissao: { Args: Record<PropertyKey, never>; Returns: Json }
      lav_preparar: { Args: Record<PropertyKey, never>; Returns: undefined }
      lav_registrar_coleta: {
        Args: {
          p_data: string
          p_foto: string
          p_itens: Json
          p_numero: string
          p_obs?: string
          p_talao_id?: string
          p_unidade: string
        }
        Returns: string
      }
      lav_registrar_retorno: {
        Args: {
          p_data: string
          p_foto: string
          p_itens: Json
          p_obs?: string
          p_talao_id: string
        }
        Returns: undefined
      }
      list_camareiras: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nome: string
        }[]
      }
      list_staff_basic: {
        Args: Record<PropertyKey, never>
        Returns: {
          categorias: string[]
          email: string
          id: string
          nome: string
          telas_permitidas: string[]
          user_id: string
        }[]
      }
      list_tecnicos: {
        Args: Record<PropertyKey, never>
        Returns: {
          categorias: string[]
          id: string
          nome: string
        }[]
      }
      minha_escala_publicada: {
        Args: { _fim: string; _inicio: string }
        Returns: {
          data: string
          hora_entrada: string
          hora_saida: string
          id: string
          motivo: string
          publicada_em: string
          setor: string
          status: string
          turno: string
          unidade: string
        }[]
      }
      minha_permissao_bonificacao: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      minha_permissao_escala_recepcao: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      minha_permissao_previsao_carga: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      minha_permissao_reservas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      minha_permissao_whatsapp: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      open_room_inspection_issue: {
        Args: {
          _category?: string
          _description: string
          _property: string
          _responsible_id?: string
          _room_number: string
          _team: string
        }
        Returns: string
      }
      ponto_banco_excluir_ajuste: { Args: { _id: string }; Returns: undefined }
      ponto_banco_lancar_ajuste: {
        Args: {
          _colaborador_id: string
          _data: string
          _minutos: number
          _motivo: string
          _tipo: string
        }
        Returns: string
      }
      ponto_banco_salvar_config: {
        Args: { _colaborador_id: string; _inicio: string; _modo: string }
        Returns: undefined
      }
      ponto_cadastrar_biometria: {
        Args: {
          _colaborador_id: string
          _consentimento: boolean
          _consentimento_versao: string
          _descritores: Json
          _device_id: string
        }
        Returns: undefined
      }
      ponto_cancelar_atestado: {
        Args: { _id: string; _motivo: string }
        Returns: Json
      }
      ponto_dar_ciencia: {
        Args: { _comentario?: string; _competencia: string; _totais: Json }
        Returns: undefined
      }
      ponto_enviar_atestado: {
        Args: {
          _arquivo_nome: string
          _arquivo_path: string
          _data_fim: string
          _data_inicio: string
          _observacao: string
        }
        Returns: string
      }
      ponto_fechar_mes: {
        Args: { _competencia: string; _resumo: Json }
        Returns: undefined
      }
      ponto_freelancers_quiosque: {
        Args: { _unidade: string }
        Returns: {
          cadastro_facial: boolean
          colaborador_id: string
          entrada_aberta: boolean
          nome: string
        }[]
      }
      ponto_hora_servidor: { Args: Record<PropertyKey, never>; Returns: string }
      ponto_lancar_manual: {
        Args: {
          _colaborador_id: string
          _motivo: string
          _registrado_em: string
          _tipo: string
          _unidade: string
        }
        Returns: string
      }
      ponto_meu_espelho: {
        Args: { _fim: string; _inicio: string }
        Returns: Json
      }
      ponto_meu_status: { Args: Record<PropertyKey, never>; Returns: Json }
      ponto_meus_comprovantes: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ponto_quiosque_lista: {
        Args: { _unidade: string }
        Returns: {
          cadastro_facial: boolean
          colaborador_id: string
          entrada_aberta: boolean
          nome: string
          proximos_tipos: string[]
          setor: string
          ultimo_tipo: string
          vinculo: string
        }[]
      }
      ponto_reabrir_mes: {
        Args: { _competencia: string; _motivo: string }
        Returns: undefined
      }
      ponto_registrar: {
        Args: {
          _colaborador_id?: string
          _descritor: Json
          _device_id: string
          _latitude: number
          _longitude: number
          _modo?: string
          _precisao_m: number
          _selfie_path: string
          _tipo?: string
          _vivacidade_ok: boolean
        }
        Returns: Json
      }
      ponto_rep_ativar: { Args: Record<PropertyKey, never>; Returns: Json }
      ponto_revisar: {
        Args: { _aprovar: boolean; _batida_id: string; _observacao?: string }
        Returns: undefined
      }
      ponto_revisar_atestado: {
        Args: { _aprovar: boolean; _id: string; _resposta?: string }
        Returns: Json
      }
      ponto_revisar_solicitacao: {
        Args: {
          _abonar?: boolean
          _aprovar: boolean
          _horario?: string
          _id: string
          _resposta?: string
          _unidade?: string
        }
        Returns: Json
      }
      ponto_salvar_empregador: {
        Args: {
          _cno_caepf?: string
          _desenvolvedor_documento?: string
          _documento: string
          _inpi_registro?: string
          _razao_social: string
          _tipo_doc: number
        }
        Returns: undefined
      }
      ponto_solicitar: {
        Args: {
          _data: string
          _hora: string
          _motivo: string
          _pede_abono?: boolean
          _tipo: string
          _tipo_batida: string
        }
        Returns: string
      }
      ponto_tipos_escala: {
        Args: Record<PropertyKey, never>
        Returns: {
          colaborador_id: string
          tipo: string
        }[]
      }
      ponto_verificar_local: {
        Args: { _latitude: number; _longitude: number; _precisao_m: number }
        Returns: Json
      }
      ponto_vincular_aparelho: {
        Args: { _colaborador_id: string; _device_id: string }
        Returns: undefined
      }
      previsao_acessos_listar: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          gestor: boolean
          nome: string
          origem: string
          papeis: string[]
          user_id: string
          ve: boolean
        }[]
      }
      previsao_cancelar_reforco: { Args: { _id: string }; Returns: undefined }
      previsao_decidir_reforco: {
        Args: { _autorizar: boolean; _id: string; _resposta?: string }
        Returns: undefined
      }
      previsao_definir_acesso: {
        Args: { _liberado: boolean; _user_id: string }
        Returns: undefined
      }
      previsao_excluir_reforco: { Args: { _id: string }; Returns: undefined }
      previsao_lancar_reforco: {
        Args: {
          _colaborador_id: string
          _data: string
          _hora_entrada?: string
          _mensagem?: string
          _novo_nome: string
          _unidade: string
          _valor: number
        }
        Returns: string
      }
      previsao_pedir_reforco: {
        Args: { _data: string; _mensagem?: string; _unidade: string }
        Returns: string
      }
      previsao_reforco_opcoes: { Args: { _unidade: string }; Returns: Json }
      push_registrar_aparelho: {
        Args: {
          _auth: string
          _endpoint: string
          _p256dh: string
          _user_agent?: string
        }
        Returns: undefined
      }
      registrar_bonificacao_com_elogios: {
        Args: {
          _data: string
          _elogiados: string[]
          _nome_hospede: string
          _nota_funcionarios: number
          _nota_geral: number
          _nota_limpeza: number
          _observacao: string
          _teve_elogio: boolean
          _unidade: string
        }
        Returns: string
      }
      registrar_bonificacao_conjunta: {
        Args: {
          _data: string
          _nome_hospede: string
          _nota_funcionarios: number
          _nota_geral: number
          _nota_limpeza: number
          _observacao: string
          _teve_elogio: boolean
          _unidade: string
        }
        Returns: undefined
      }
      reservas_acessos_listar: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          gestor: boolean
          nome: string
          origem: string
          papeis: string[]
          user_id: string
          ve: boolean
        }[]
      }
      reservas_cobranca_marcar: {
        Args: { _cobrado: string; _id: string; _observacao: string }
        Returns: undefined
      }
      reservas_cobranca_notificar: {
        Args: { _payload: Json }
        Returns: undefined
      }
      reservas_definir_acesso: {
        Args: { _liberado: boolean; _user_id: string }
        Returns: undefined
      }
      reservas_destinatarios: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      reservas_marcar_vistas: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reservas_novidades: { Args: Record<PropertyKey, never>; Returns: Json }
      resolve_room_inspection_issue: {
        Args: { _issue_id: string }
        Returns: undefined
      }
      totem_gerar_pareamento: { Args: { p_totem: string }; Returns: Json }
    }
    Enums: {
      app_role:
        | "gestor"
        | "funcionario"
        | "admin"
        | "recepcao"
        | "camareira"
        | "professor"
        | "aluno"
      chamado_status: "Aberto" | "Em Andamento" | "Concluído"
      unidade: "Botafogo" | "Ipanema"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: [
        "gestor",
        "funcionario",
        "admin",
        "recepcao",
        "camareira",
        "professor",
        "aluno",
      ],
      chamado_status: ["Aberto", "Em Andamento", "Concluído"],
      unidade: ["Botafogo", "Ipanema"],
    },
  },
} as const
