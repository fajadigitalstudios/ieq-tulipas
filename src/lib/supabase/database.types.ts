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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      convites_equipe: {
        Row: { aceito_em: string | null; aceito_por: string | null; cancelado_em: string | null; criado_em: string; criado_por: string; id: string; nome: string; papel: Database["public"]["Enums"]["papel"]; token: string; vence_em: string }
        Insert: { criado_por: string; nome: string }
        Update: { nome?: string }
        Relationships: []
      }
      favoritos: {
        Row: { caminho: string; criado_em: string; titulo: string; user_id: string }
        Insert: { caminho: string; criado_em?: string; titulo: string; user_id?: string }
        Update: { caminho?: string; criado_em?: string; titulo?: string; user_id?: string }
        Relationships: []
      }
      louvores: {
        Row: { artista: string | null; autorizacao: string | null; cifra: string | null; cifra_url: string | null; cifra_video: string | null; criado_em: string; genius_id: number | null; id: string; letra_url: string | null; ordem: number; slug: string; status: Database["public"]["Enums"]["status_publicacao"]; titulo: string; tom: string | null; youtube_id: string | null }
        Insert: { artista?: string | null; autorizacao?: string | null; cifra?: string | null; cifra_url?: string | null; cifra_video?: string | null; criado_em?: string; genius_id?: number | null; id?: string; letra_url?: string | null; ordem?: number; slug: string; status?: Database["public"]["Enums"]["status_publicacao"]; titulo: string; tom?: string | null; youtube_id?: string | null }
        Update: { artista?: string | null; autorizacao?: string | null; cifra?: string | null; cifra_url?: string | null; cifra_video?: string | null; criado_em?: string; genius_id?: number | null; id?: string; letra_url?: string | null; ordem?: number; slug?: string; status?: Database["public"]["Enums"]["status_publicacao"]; titulo?: string; tom?: string | null; youtube_id?: string | null }
        Relationships: []
      }
      karaoke_musicas: {
        Row: { artista: string | null; criado_em: string; estilo: string; id: string; ordem: number; status: Database["public"]["Enums"]["status_publicacao"]; titulo: string; youtube_id: string }
        Insert: { artista?: string | null; criado_em?: string; estilo: string; id?: string; ordem?: number; status?: Database["public"]["Enums"]["status_publicacao"]; titulo: string; youtube_id: string }
        Update: { artista?: string | null; criado_em?: string; estilo?: string; id?: string; ordem?: number; status?: Database["public"]["Enums"]["status_publicacao"]; titulo?: string; youtube_id?: string }
        Relationships: []
      }
      repertorios: {
        Row: { codigo: string; criado_em: string; criado_por: string | null; data: string | null; id: string; itens: Json; titulo: string }
        Insert: { codigo?: string; criado_em?: string; criado_por?: string | null; data?: string | null; id?: string; itens?: Json; titulo: string }
        Update: { codigo?: string; criado_em?: string; criado_por?: string | null; data?: string | null; id?: string; itens?: Json; titulo?: string }
        Relationships: []
      }
      gs_jogos: {
        Row: { atualizado_em: string; criado_em: string; dono_id: string; id: string; perguntas: Json; titulo: string }
        Insert: { atualizado_em?: string; criado_em?: string; dono_id?: string; id?: string; perguntas?: Json; titulo: string }
        Update: { atualizado_em?: string; criado_em?: string; dono_id?: string; id?: string; perguntas?: Json; titulo?: string }
        Relationships: []
      }
      escalas: {
        Row: { atualizado_em: string; criado_por: string | null; data: string; grupo_id: string; hora: string | null; id: string; materiais: Json; observacao: string | null; titulo: string }
        Insert: { atualizado_em?: string; criado_por?: string | null; data: string; grupo_id: string; hora?: string | null; id?: string; observacao?: string | null; titulo: string }
        Update: { atualizado_em?: string; criado_por?: string | null; data?: string; grupo_id?: string; hora?: string | null; id?: string; observacao?: string | null; titulo?: string }
        Relationships: [{ foreignKeyName: "escalas_grupo_id_fkey"; columns: ["grupo_id"]; isOneToOne: false; referencedRelation: "grupos"; referencedColumns: ["id"] }]
      }
      visitantes: {
        Row: { atendido: boolean; criado_em: string; id: string; nome: string; proximo: string | null; quer: string; responsavel: string | null; telefone: string }
        Insert: { nome: string; quer: string; telefone: string }
        Update: { atendido?: boolean; proximo?: string | null; responsavel?: string | null }
        Relationships: []
      }
      roteiros: {
        Row: { atualizado_em: string; evento_id: string; itens: Json }
        Insert: { evento_id: string; itens: Json }
        Update: { itens?: Json }
        Relationships: []
      }
      ajudas: {
        Row: { criado_em: string; id: string; situacao: string; telefone: string; texto: string; tipo: string; user_id: string }
        Insert: never
        Update: { situacao?: string; texto?: string }
        Relationships: []
      }
      aniversarios: {
        Row: { dia: number; mes: number; user_id: string }
        Insert: { dia: number; mes: number; user_id?: string }
        Update: { dia?: number; mes?: number }
        Relationships: []
      }
      telao_itens: {
        Row: { criado_em: string; id: string; mostrar: boolean; texto: string; imagem: string | null; tipo: string }
        Insert: { texto: string; imagem?: string; tipo: string }
        Update: { mostrar?: boolean; texto?: string }
        Relationships: []
      }
      perguntas_pastor: {
        Row: { criado_em: string; id: string; resposta: string | null; texto: string; user_id: string }
        Insert: never
        Update: never
        Relationships: []
      }
      musicas_pedidas: {
        Row: { artista: string | null; criado_em: string; id: string; item_id: string | null; titulo: string; user_id: string }
        Insert: never
        Update: never
        Relationships: []
      }
      escala_ausencias: {
        Row: { ate: string; de: string; id: string; user_id: string }
        Insert: { ate: string; de: string }
        Update: never
        Relationships: []
      }
      escala_itens: {
        Row: { escala_id: string; funcao: string; id: string; nome: string; ordem: number; user_id: string | null }
        Insert: { escala_id: string; funcao?: string; id?: string; nome?: string; ordem: number; user_id?: string | null }
        Update: { escala_id?: string; funcao?: string; id?: string; nome?: string; ordem?: number; user_id?: string | null }
        Relationships: [{ foreignKeyName: "escala_itens_escala_id_fkey"; columns: ["escala_id"]; isOneToOne: false; referencedRelation: "escalas"; referencedColumns: ["id"] }]
      }
      escala_respostas: {
        Row: { escala_id: string; respondido_em: string; user_id: string; vai: boolean }
        Insert: { escala_id: string; respondido_em?: string; user_id: string; vai: boolean }
        Update: { escala_id?: string; respondido_em?: string; user_id?: string; vai?: boolean }
        Relationships: [{ foreignKeyName: "escala_respostas_escala_id_fkey"; columns: ["escala_id"]; isOneToOne: false; referencedRelation: "escalas"; referencedColumns: ["id"] }]
      }
      aparelhos: {
        Row: { auth: string; criado_em: string; endpoint: string; p256dh: string; ultima_novidade: number; user_id: string | null }
        Insert: { auth: string; criado_em?: string; endpoint: string; p256dh: string; ultima_novidade?: number; user_id?: string | null }
        Update: { auth?: string; criado_em?: string; endpoint?: string; p256dh?: string; ultima_novidade?: number; user_id?: string | null }
        Relationships: []
      }
      chave_avisos: {
        Row: { id: boolean; publica: string | null }
        Insert: { id?: boolean; publica?: string | null }
        Update: { id?: boolean; publica?: string | null }
        Relationships: []
      }
      lembretes: {
        Row: { cultos: boolean; cultos_minutos: number; devocional: boolean; devocional_hora: string; escalas: boolean; token: string; user_id: string }
        Insert: { cultos?: boolean; cultos_minutos?: number; devocional?: boolean; devocional_hora?: string; escalas?: boolean; user_id?: string }
        Update: { cultos?: boolean; cultos_minutos?: number; devocional?: boolean; devocional_hora?: string; escalas?: boolean; user_id?: string }
        Relationships: []
      }
      avisos: {
        Row: { criado_em: string; escala_id: string | null; evento_id: string | null; id: string; link: string | null; lido_em: string | null; texto: string | null; titulo: string; user_id: string }
        Insert: { criado_em?: string; escala_id?: string | null; evento_id?: string | null; id?: string; link?: string | null; lido_em?: string | null; texto?: string | null; titulo: string; user_id: string }
        Update: { criado_em?: string; escala_id?: string | null; evento_id?: string | null; id?: string; link?: string | null; lido_em?: string | null; texto?: string | null; titulo?: string; user_id?: string }
        Relationships: []
      }
      auditoria: {
        Row: {
          acao: string
          ator: string | null
          criado_em: string
          detalhes: Json | null
          entidade: string
          entidade_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          acao: string
          ator?: string | null
          criado_em?: string
          detalhes?: Json | null
          entidade: string
          entidade_id?: string | null
          id?: never
        }
        Update: {
          acao?: string
          ator?: string | null
          criado_em?: string
          detalhes?: Json | null
          entidade?: string
          entidade_id?: string | null
          id?: never
        }
        Relationships: []
      }
      aulas: {
        Row: {
          aberta: boolean
          atividade: string | null
          curso_id: string
          duracao_seg: number | null
          id: string
          materiais: NonNullable<Json>
          midia_id: string | null
          midia_provedor: string | null
          midia_url: string | null
          modulo_id: string
          ordem: number
          referencias: string[]
          slug: string
          texto: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          aberta?: boolean
          atividade?: string | null
          curso_id: string
          duracao_seg?: number | null
          id?: string
          materiais?: NonNullable<Json>
          midia_id?: string | null
          midia_provedor?: string | null
          midia_url?: string | null
          modulo_id: string
          ordem?: number
          referencias?: string[]
          slug: string
          texto?: string | null
          titulo: string
        }
        Update: {
          aberta?: boolean
          atividade?: string | null
          curso_id?: string
          duracao_seg?: number | null
          id?: string
          materiais?: NonNullable<Json>
          midia_id?: string | null
          midia_provedor?: string | null
          midia_url?: string | null
          modulo_id?: string
          ordem?: number
          referencias?: string[]
          slug?: string
          texto?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aulas_modulo_id_fkey"
            columns: ["modulo_id"]
            isOneToOne: false
            referencedRelation: "modulos"
            referencedColumns: ["id"]
          },
        ]
      }
      biblia_favoritos: {
        Row: {
          cor: string | null
          criado_em: string
          id: string
          nota: string | null
          referencia: string
          user_id: string
          versao: string | null
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          criado_em?: string
          id?: string
          nota?: string | null
          referencia: string
          user_id?: string
          versao?: string | null
        }
        Update: {
          cor?: string | null
          criado_em?: string
          id?: string
          nota?: string | null
          referencia?: string
          user_id?: string
          versao?: string | null
        }
        Relationships: []
      }
      biblia_versoes: {
        Row: {
          ativa: boolean
          atribuicao: string | null
          fornecedor: string | null
          fornecedor_id: string | null
          idioma: string
          licenca_status: string
          nome: string
          ordem: number
          restricoes: string | null
          sigla: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          atribuicao?: string | null
          fornecedor?: string | null
          fornecedor_id?: string | null
          idioma?: string
          licenca_status?: string
          nome: string
          ordem?: number
          restricoes?: string | null
          sigla: string
        }
        Update: {
          ativa?: boolean
          atribuicao?: string | null
          fornecedor?: string | null
          fornecedor_id?: string | null
          idioma?: string
          licenca_status?: string
          nome?: string
          ordem?: number
          restricoes?: string | null
          sigla?: string
        }
        Relationships: []
      }
      certificados: {
        Row: {
          codigo: string
          curso_id: string
          emitido_em: string
          id: string
          nome: string
          nota: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          codigo?: string
          curso_id: string
          emitido_em?: string
          id?: string
          nome: string
          nota: number
          user_id: string
        }
        Update: {
          codigo?: string
          curso_id?: string
          emitido_em?: string
          id?: string
          nome?: string
          nota?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificados_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
        ]
      }
      conversa_mensagens: {
        Row: {
          autor: string | null
          conversa_id: string
          criado_em: string
          da_igreja: boolean
          id: string
          texto: string
        }
        Insert: {
          autor?: string | null
          conversa_id: string
          criado_em?: string
          da_igreja?: boolean
          id?: string
          texto: string
        }
        Update: {
          autor?: string | null
          conversa_id?: string
          criado_em?: string
          da_igreja?: boolean
          id?: string
          texto?: string
        }
        Relationships: []
      }
      conversas: {
        Row: {
          assunto: string
          atualizado_em: string
          criado_em: string
          grupo_id: string | null
          id: string
          nova_para_igreja: boolean
          nova_para_pessoa: boolean
          status: string
          tipo: string
          user_id: string
        }
        Insert: {
          assunto: string
          atualizado_em?: string
          criado_em?: string
          grupo_id?: string | null
          id?: string
          nova_para_igreja?: boolean
          nova_para_pessoa?: boolean
          status?: string
          tipo: string
          user_id?: string
        }
        Update: {
          assunto?: string
          atualizado_em?: string
          criado_em?: string
          grupo_id?: string | null
          id?: string
          nova_para_igreja?: boolean
          nova_para_pessoa?: boolean
          status?: string
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversas_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          chave: string
          demo: boolean
          publico: boolean
          valor: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          chave: string
          demo?: boolean
          publico?: boolean
          valor: NonNullable<Json>
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          chave?: string
          demo?: boolean
          publico?: boolean
          valor?: NonNullable<Json>
        }
        Relationships: []
      }
      devocionais: {
        Row: {
          atualizado_em: string
          capa_url: string | null
          criado_em: string
          data: string
          demo: boolean
          frase: string
          frase_autor: string | null
          id: string
          oracao: string
          passagem: string
          pregacao_id: string | null
          publicar_em: string | null
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          texto: string
          titulo: string
        }
        Insert: {
          atualizado_em?: string
          capa_url?: string | null
          criado_em?: string
          data: string
          demo?: boolean
          frase: string
          frase_autor?: string | null
          id?: string
          oracao: string
          passagem: string
          pregacao_id?: string | null
          publicar_em?: string | null
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          texto: string
          titulo: string
        }
        Update: {
          atualizado_em?: string
          capa_url?: string | null
          criado_em?: string
          data?: string
          demo?: boolean
          frase?: string
          frase_autor?: string | null
          id?: string
          oracao?: string
          passagem?: string
          pregacao_id?: string | null
          publicar_em?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          texto?: string
          titulo?: string
        }
        Relationships: []
      }
      devocional_progresso: {
        Row: {
          criado_em: string
          devocional_id: string
          dia: string
          passo: string
          user_id: string
        }
        Insert: {
          criado_em?: string
          devocional_id: string
          dia: string
          passo: string
          user_id?: string
        }
        Update: {
          criado_em?: string
          devocional_id?: string
          dia?: string
          passo?: string
          user_id?: string
        }
        Relationships: []
      }
      devocional_feito: {
        Row: { criado_em: string; data: string; dia: string; passo: string; user_id: string }
        Insert: { criado_em?: string; data: string; dia?: string; passo: string; user_id?: string }
        Update: { criado_em?: string; data?: string; dia?: string; passo?: string; user_id?: string }
        Relationships: []
      }
      plano_tema_lido: {
        Row: { concluido_em: string; dia: number; plano_slug: string; user_id: string }
        Insert: { concluido_em?: string; dia: number; plano_slug: string; user_id?: string }
        Update: { concluido_em?: string; dia?: number; plano_slug?: string; user_id?: string }
        Relationships: []
      }
      cursos: {
        Row: {
          para_quem: string
          atualizado_em: string
          capa_url: string | null
          carga_horaria_min: number | null
          categoria_comunidade: string | null
          criterio_conclusao: string
          demo: boolean
          descricao: string | null
          destaque_home: boolean
          emite_comprovante: boolean
          fonte_nome: string | null
          fonte_url: string | null
          formato: string
          id: string
          instrutor_nome: string | null
          materiais: NonNullable<Json>
          nota_minima: number
          ordem: number
          playlist_url: string | null
          pre_requisito_ids: string[]
          pre_requisitos: string | null
          publicar_em: string | null
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          subtitulo: string | null
          titulo: string
          trilha_id: string | null
        }
        ComputedFields: never
        Insert: {
          para_quem?: string
          atualizado_em?: string
          capa_url?: string | null
          carga_horaria_min?: number | null
          categoria_comunidade?: string | null
          criterio_conclusao?: string
          demo?: boolean
          descricao?: string | null
          destaque_home?: boolean
          emite_comprovante?: boolean
          fonte_nome?: string | null
          fonte_url?: string | null
          formato?: string
          id?: string
          instrutor_nome?: string | null
          materiais?: NonNullable<Json>
          nota_minima?: number
          ordem?: number
          playlist_url?: string | null
          pre_requisito_ids?: string[]
          pre_requisitos?: string | null
          publicar_em?: string | null
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          subtitulo?: string | null
          titulo: string
          trilha_id?: string | null
        }
        Update: {
          para_quem?: string
          atualizado_em?: string
          capa_url?: string | null
          carga_horaria_min?: number | null
          categoria_comunidade?: string | null
          criterio_conclusao?: string
          demo?: boolean
          descricao?: string | null
          destaque_home?: boolean
          emite_comprovante?: boolean
          fonte_nome?: string | null
          fonte_url?: string | null
          formato?: string
          id?: string
          instrutor_nome?: string | null
          materiais?: NonNullable<Json>
          nota_minima?: number
          ordem?: number
          playlist_url?: string | null
          pre_requisito_ids?: string[]
          pre_requisitos?: string | null
          publicar_em?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          subtitulo?: string | null
          titulo?: string
          trilha_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cursos_trilha_id_fkey"
            columns: ["trilha_id"]
            isOneToOne: false
            referencedRelation: "trilhas"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos: {
        Row: {
          atualizado_em: string
          conteudo: NonNullable<Json>
          criado_em: string
          id: string
          modelo: string | null
          pregacao_id: string | null
          tipo: string
          titulo: string
          user_id: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          conteudo?: NonNullable<Json>
          criado_em?: string
          id?: string
          modelo?: string | null
          pregacao_id?: string | null
          tipo: string
          titulo?: string
          user_id?: string
          versao?: number
        }
        Update: {
          atualizado_em?: string
          conteudo?: NonNullable<Json>
          criado_em?: string
          id?: string
          modelo?: string | null
          pregacao_id?: string | null
          tipo?: string
          titulo?: string
          user_id?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "documentos_pregacao_id_fkey"
            columns: ["pregacao_id"]
            isOneToOne: false
            referencedRelation: "pregacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          aprovado_por: string | null
          atualizado_em: string
          autorizo: boolean
          bairro: string | null
          cidade: string
          criado_em: string
          descricao: string | null
          destaque: boolean
          id: string
          instagram: string | null
          logo_url: string | null
          nome: string
          origem_publica: boolean
          ramo: string
          selo_comunidade: boolean
          site: string | null
          status: string
          telefone: string | null
          user_id: string
          whatsapp: string | null
        }
        Insert: {
          aprovado_por?: string | null
          atualizado_em?: string
          autorizo: boolean
          bairro?: string | null
          cidade?: string
          criado_em?: string
          descricao?: string | null
          destaque?: boolean
          id?: string
          instagram?: string | null
          logo_url?: string | null
          nome: string
          origem_publica?: boolean
          ramo: string
          selo_comunidade?: boolean
          site?: string | null
          status?: string
          telefone?: string | null
          user_id?: string
          whatsapp?: string | null
        }
        Update: {
          aprovado_por?: string | null
          atualizado_em?: string
          autorizo?: boolean
          bairro?: string | null
          cidade?: string
          criado_em?: string
          descricao?: string | null
          destaque?: boolean
          id?: string
          instagram?: string | null
          logo_url?: string | null
          nome?: string
          origem_publica?: boolean
          ramo?: string
          selo_comunidade?: boolean
          site?: string | null
          status?: string
          telefone?: string | null
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      eventos: {
        Row: {
          grupos_visiveis: string[]
          visibilidade: string
          ao_vivo_url: string | null
          arte_url: string | null
          instagram_url: string | null
          atualizado_em: string
          aguardando_aprovacao: boolean
          aprovado_por: string | null
          pedido_por: string | null
          demo: boolean
          descricao: string | null
          destaque: boolean
          endereco: string | null
          fim: string | null
          fuso: string
          gravacao_url: string | null
          grupo_id: string | null
          id: string
          imagem_url: string | null
          inicio: string
          inscricao_aberta: boolean
          link_online: string | null
          local: string | null
          publicar_em: string | null
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          tipo: string
          titulo: string
          vagas: number | null
        }
        ComputedFields: never
        Insert: {
          grupos_visiveis?: string[]
          visibilidade?: string
          ao_vivo_url?: string | null
          arte_url?: string | null
          instagram_url?: string | null
          atualizado_em?: string
          aguardando_aprovacao?: boolean
          aprovado_por?: string | null
          pedido_por?: string | null
          demo?: boolean
          descricao?: string | null
          destaque?: boolean
          endereco?: string | null
          fim?: string | null
          fuso?: string
          gravacao_url?: string | null
          grupo_id?: string | null
          id?: string
          imagem_url?: string | null
          inicio: string
          inscricao_aberta?: boolean
          link_online?: string | null
          local?: string | null
          publicar_em?: string | null
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tipo?: string
          titulo: string
          vagas?: number | null
        }
        Update: {
          grupos_visiveis?: string[]
          visibilidade?: string
          ao_vivo_url?: string | null
          arte_url?: string | null
          instagram_url?: string | null
          atualizado_em?: string
          aguardando_aprovacao?: boolean
          aprovado_por?: string | null
          pedido_por?: string | null
          demo?: boolean
          descricao?: string | null
          destaque?: boolean
          endereco?: string | null
          fim?: string | null
          fuso?: string
          gravacao_url?: string | null
          grupo_id?: string | null
          id?: string
          imagem_url?: string | null
          inicio?: string
          inscricao_aberta?: boolean
          link_online?: string | null
          local?: string | null
          publicar_em?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tipo?: string
          titulo?: string
          vagas?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "eventos_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      galeria_fotos: {
        Row: {
          altura: number | null
          criado_em: string
          galeria_id: string
          id: string
          largura: number | null
          legenda: string | null
          ordem: number
          url: string
        }
        ComputedFields: never
        Insert: {
          altura?: number | null
          criado_em?: string
          galeria_id: string
          id?: string
          largura?: number | null
          legenda?: string | null
          ordem?: number
          url: string
        }
        Update: {
          altura?: number | null
          criado_em?: string
          galeria_id?: string
          id?: string
          largura?: number | null
          legenda?: string | null
          ordem?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "galeria_fotos_galeria_id_fkey"
            columns: ["galeria_id"]
            isOneToOne: false
            referencedRelation: "galerias"
            referencedColumns: ["id"]
          },
        ]
      }
      galerias: {
        Row: {
          grupo_id: string | null
          video_url: string | null
          album_url: string | null
          capa_url: string | null
          criado_em: string
          data: string | null
          demo: boolean
          drive_pasta_url: string | null
          descricao: string | null
          evento_id: string | null
          id: string
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          grupo_id?: string | null
          video_url?: string | null
          album_url?: string | null
          capa_url?: string | null
          criado_em?: string
          data?: string | null
          demo?: boolean
          drive_pasta_url?: string | null
          descricao?: string | null
          evento_id?: string | null
          id?: string
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        Update: {
          grupo_id?: string | null
          video_url?: string | null
          album_url?: string | null
          capa_url?: string | null
          criado_em?: string
          data?: string | null
          demo?: boolean
          drive_pasta_url?: string | null
          descricao?: string | null
          evento_id?: string | null
          id?: string
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "galerias_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      game_show_jogadores: {
        Row: {
          apelido: string
          id: string
          pontos: number
          sala_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          apelido: string
          id?: string
          pontos?: number
          sala_id: string
          user_id?: string
        }
        Update: {
          apelido?: string
          id?: string
          pontos?: number
          sala_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_show_jogadores_sala_id_fkey"
            columns: ["sala_id"]
            isOneToOne: false
            referencedRelation: "game_show_salas"
            referencedColumns: ["id"]
          },
        ]
      }
      game_show_respostas: {
        Row: {
          correta: boolean
          criado_em: string
          jogador_id: string
          opcao: number
          pergunta: number
          sala_id: string
        }
        ComputedFields: never
        Insert: {
          correta: boolean
          criado_em?: string
          jogador_id: string
          opcao: number
          pergunta: number
          sala_id: string
        }
        Update: {
          correta?: boolean
          criado_em?: string
          jogador_id?: string
          opcao?: number
          pergunta?: number
          sala_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_show_respostas_jogador_id_fkey"
            columns: ["jogador_id"]
            isOneToOne: false
            referencedRelation: "game_show_jogadores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_show_respostas_sala_id_fkey"
            columns: ["sala_id"]
            isOneToOne: false
            referencedRelation: "game_show_salas"
            referencedColumns: ["id"]
          },
        ]
      }
      game_show_salas: {
        Row: {
          anfitriao_id: string
          codigo: string
          criado_em: string
          estado: string
          id: string
          pergunta_atual: number
          pergunta_inicio: string | null
          quiz_id: string
        }
        ComputedFields: never
        Insert: {
          anfitriao_id?: string
          codigo?: string
          criado_em?: string
          estado?: string
          id?: string
          pergunta_atual?: number
          pergunta_inicio?: string | null
          quiz_id: string
        }
        Update: {
          anfitriao_id?: string
          codigo?: string
          criado_em?: string
          estado?: string
          id?: string
          pergunta_atual?: number
          pergunta_inicio?: string | null
          quiz_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_show_salas_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      grupo_enderecos: {
        Row: { endereco: string; grupo_id: string }
        Insert: { endereco: string; grupo_id: string }
        Update: { endereco?: string; grupo_id?: string }
        Relationships: []
      }
      grupo_interesses: {
        Row: {
          atendido: boolean
          contato: string | null
          criado_em: string
          grupo_id: string
          id: string
          mensagem: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atendido?: boolean
          contato?: string | null
          criado_em?: string
          grupo_id: string
          id?: string
          mensagem?: string | null
          user_id?: string
        }
        Update: {
          atendido?: boolean
          contato?: string | null
          criado_em?: string
          grupo_id?: string
          id?: string
          mensagem?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grupo_interesses_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      grupo_lideres: {
        Row: {
          papel: string
          bio: string | null
          instagram: string | null
          autorizado: boolean
          foto_url: string | null
          funcao: string | null
          grupo_id: string
          id: string
          nome: string
          ordem: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          papel?: string
          bio?: string | null
          instagram?: string | null
          autorizado?: boolean
          foto_url?: string | null
          funcao?: string | null
          grupo_id: string
          id?: string
          nome: string
          ordem?: number
          user_id?: string | null
        }
        Update: {
          papel?: string
          bio?: string | null
          instagram?: string | null
          autorizado?: boolean
          foto_url?: string | null
          funcao?: string | null
          grupo_id?: string
          id?: string
          nome?: string
          ordem?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "grupo_lideres_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      areas_ensino: {
        Row: {
          curso_id: string | null
          grupo_id: string | null
          id: string
          nome: string
          ordem: number
        }
        ComputedFields: never
        Insert: {
          curso_id?: string | null
          grupo_id?: string | null
          id?: string
          nome: string
          ordem?: number
        }
        Update: {
          curso_id?: string | null
          grupo_id?: string | null
          id?: string
          nome?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "areas_ensino_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "areas_ensino_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      atividades_area: {
        Row: {
          arquivo_url: string | null
          atualizado_em: string
          criado_em: string
          criado_por: string | null
          area_id: string
          id: string
          idade: string | null
          materiais: string | null
          passagem: string | null
          roteiro: string | null
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          arquivo_url?: string | null
          atualizado_em?: string
          criado_em?: string
          criado_por?: string | null
          area_id: string
          id?: string
          idade?: string | null
          materiais?: string | null
          passagem?: string | null
          roteiro?: string | null
          tipo?: string
          titulo: string
        }
        Update: {
          arquivo_url?: string | null
          atualizado_em?: string
          criado_em?: string
          criado_por?: string | null
          area_id?: string
          id?: string
          idade?: string | null
          materiais?: string | null
          passagem?: string | null
          roteiro?: string | null
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "atividades_area_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas_ensino"
            referencedColumns: ["id"]
          },
        ]
      }
      professores_area: {
        Row: {
          criado_em: string
          area_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          area_id: string
          user_id: string
        }
        Update: {
          criado_em?: string
          area_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professores_area_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas_ensino"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professores_area_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      grupo_membros: {
        Row: {
          bio_autorizada: boolean
          criado_em: string
          funcao: string
          grupo_id: string
          historia: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio_autorizada?: boolean
          criado_em?: string
          funcao?: string
          grupo_id: string
          historia?: string | null
          status?: string
          user_id: string
        }
        Update: {
          bio_autorizada?: boolean
          criado_em?: string
          funcao?: string
          grupo_id?: string
          historia?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grupo_membros_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      grupo_midias: {
        Row: {
          aprovado_por: string | null
          status: string
          criado_em: string
          criado_por: string | null
          grupo_id: string
          id: string
          ordem: number
          texto: string | null
          tipo: string
          titulo: string | null
          url: string | null
        }
        Insert: {
          aprovado_por?: string | null
          status?: string
          criado_em?: string
          criado_por?: string | null
          grupo_id: string
          id?: string
          ordem?: number
          texto?: string | null
          tipo: string
          titulo?: string | null
          url?: string | null
        }
        Update: {
          aprovado_por?: string | null
          status?: string
          criado_em?: string
          criado_por?: string | null
          grupo_id?: string
          id?: string
          ordem?: number
          texto?: string | null
          tipo?: string
          titulo?: string | null
          url?: string | null
        }
        Relationships: []
      }
      grupos: {
        Row: {
          atividades: string[]
          atualizado_em: string
          celula_de: string | null
          demo: boolean
          dia_semana: number | null
          foto_url: string | null
          cor: string | null
          icone: string | null
          instagram: string | null
          galeria: NonNullable<Json>
          historia: string | null
          horario: string | null
          id: string
          interesses: string[]
          local: string | null
          nome: string
          ordem: number
          proposito: string | null
          publico: string[]
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          tipo: string
        }
        ComputedFields: never
        Insert: {
          atividades?: string[]
          atualizado_em?: string
          celula_de?: string | null
          demo?: boolean
          dia_semana?: number | null
          foto_url?: string | null
          cor?: string | null
          icone?: string | null
          instagram?: string | null
          galeria?: NonNullable<Json>
          historia?: string | null
          horario?: string | null
          id?: string
          interesses?: string[]
          local?: string | null
          nome: string
          ordem?: number
          proposito?: string | null
          publico?: string[]
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tipo?: string
        }
        Update: {
          atividades?: string[]
          atualizado_em?: string
          celula_de?: string | null
          demo?: boolean
          dia_semana?: number | null
          foto_url?: string | null
          cor?: string | null
          icone?: string | null
          instagram?: string | null
          galeria?: NonNullable<Json>
          historia?: string | null
          horario?: string | null
          id?: string
          interesses?: string[]
          local?: string | null
          nome?: string
          ordem?: number
          proposito?: string | null
          publico?: string[]
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tipo?: string
        }
        Relationships: []
      }
      historia_marcos: {
        Row: {
          ano: number | null
          data_texto: string | null
          fonte: string | null
          foto_url: string | null
          id: string
          nivel: Database["public"]["Enums"]["nivel_historia"]
          ordem: number
          texto: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          ano?: number | null
          data_texto?: string | null
          fonte?: string | null
          foto_url?: string | null
          id?: string
          nivel: Database["public"]["Enums"]["nivel_historia"]
          ordem?: number
          texto?: string | null
          titulo: string
        }
        Update: {
          ano?: number | null
          data_texto?: string | null
          fonte?: string | null
          foto_url?: string | null
          id?: string
          nivel?: Database["public"]["Enums"]["nivel_historia"]
          ordem?: number
          texto?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "historia_marcos_nivel_fkey"
            columns: ["nivel"]
            isOneToOne: false
            referencedRelation: "historia_niveis"
            referencedColumns: ["nivel"]
          },
        ]
      }
      historia_niveis: {
        Row: {
          atualizado_em: string
          capa_url: string | null
          demo: boolean
          fontes: NonNullable<Json>
          introducao: string | null
          nivel: Database["public"]["Enums"]["nivel_historia"]
          ordem: number
          status: Database["public"]["Enums"]["status_publicacao"]
          subtitulo: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          capa_url?: string | null
          demo?: boolean
          fontes?: NonNullable<Json>
          introducao?: string | null
          nivel: Database["public"]["Enums"]["nivel_historia"]
          ordem: number
          status?: Database["public"]["Enums"]["status_publicacao"]
          subtitulo?: string | null
          titulo: string
        }
        Update: {
          atualizado_em?: string
          capa_url?: string | null
          demo?: boolean
          fontes?: NonNullable<Json>
          introducao?: string | null
          nivel?: Database["public"]["Enums"]["nivel_historia"]
          ordem?: number
          status?: Database["public"]["Enums"]["status_publicacao"]
          subtitulo?: string | null
          titulo?: string
        }
        Relationships: []
      }
      inscricoes: {
        Row: {
          atualizado_em: string
          chave_idempotencia: string | null
          criado_em: string
          evento_id: string | null
          id: string
          presente: boolean | null
          status: Database["public"]["Enums"]["status_inscricao"]
          turma_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          chave_idempotencia?: string | null
          criado_em?: string
          evento_id?: string | null
          id?: string
          presente?: boolean | null
          status: Database["public"]["Enums"]["status_inscricao"]
          turma_id?: string | null
          user_id: string
        }
        Update: {
          atualizado_em?: string
          chave_idempotencia?: string | null
          criado_em?: string
          evento_id?: string | null
          id?: string
          presente?: boolean | null
          status?: Database["public"]["Enums"]["status_inscricao"]
          turma_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inscricoes_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inscricoes_turma_fk"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      jogos_placar: {
        Row: {
          criado_em: string
          id: string
          jogo: string
          no_ranking: boolean
          pontos: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: string
          jogo: string
          no_ranking?: boolean
          pontos: number
          user_id: string
        }
        Update: {
          criado_em?: string
          id?: string
          jogo?: string
          no_ranking?: boolean
          pontos?: number
          user_id?: string
        }
        Relationships: []
      }
      kids_conteudos: {
        Row: {
          capa_url: string | null
          demo: boolean
          descricao: string | null
          id: string
          midia_id: string | null
          midia_provedor: string | null
          midia_url: string | null
          ordem: number
          status: Database["public"]["Enums"]["status_publicacao"]
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          capa_url?: string | null
          demo?: boolean
          descricao?: string | null
          id?: string
          midia_id?: string | null
          midia_provedor?: string | null
          midia_url?: string | null
          ordem?: number
          status?: Database["public"]["Enums"]["status_publicacao"]
          tipo: string
          titulo: string
        }
        Update: {
          capa_url?: string | null
          demo?: boolean
          descricao?: string | null
          id?: string
          midia_id?: string | null
          midia_provedor?: string | null
          midia_url?: string | null
          ordem?: number
          status?: Database["public"]["Enums"]["status_publicacao"]
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      materiais_apoio: {
        Row: { atualizado_em: string; criado_em: string; criado_por: string | null; descricao: string | null; id: string; ordem: number; publico: string[]; titulo: string; url: string | null }
        Insert: { atualizado_em?: string; criado_em?: string; criado_por?: string | null; descricao?: string | null; id?: string; ordem?: number; publico?: string[]; titulo: string; url?: string | null }
        Update: { atualizado_em?: string; criado_em?: string; criado_por?: string | null; descricao?: string | null; id?: string; ordem?: number; publico?: string[]; titulo?: string; url?: string | null }
        Relationships: []
      }
      matriculas: {
        Row: {
          concluido_em: string | null
          criado_em: string
          curso_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          criado_em?: string
          curso_id: string
          user_id?: string
        }
        Update: {
          concluido_em?: string | null
          criado_em?: string
          curso_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matriculas_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
        ]
      }
      moderacao_log: {
        Row: {
          acao: Database["public"]["Enums"]["status_moderacao"]
          ator: string | null
          criado_em: string
          entidade: string
          entidade_id: string
          id: number
          nota: string | null
        }
        ComputedFields: never
        Insert: {
          acao: Database["public"]["Enums"]["status_moderacao"]
          ator?: string | null
          criado_em?: string
          entidade: string
          entidade_id: string
          id?: never
          nota?: string | null
        }
        Update: {
          acao?: Database["public"]["Enums"]["status_moderacao"]
          ator?: string | null
          criado_em?: string
          entidade?: string
          entidade_id?: string
          id?: never
          nota?: string | null
        }
        Relationships: []
      }
      modulos: {
        Row: {
          curso_id: string
          id: string
          ordem: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          curso_id: string
          id?: string
          ordem?: number
          titulo: string
        }
        Update: {
          curso_id?: string
          id?: string
          ordem?: number
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "modulos_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
        ]
      }
      noticias: {
        Row: { atualizado_em: string; aprovado_por: string | null; autor_id: string | null; autor_nome: string | null; capa_credito: string | null; capa_url: string | null; categoria: string; corpo: string; criado_em: string; destaque: boolean; id: string; linha_fina: string | null; motivo_recusa: string | null; publicado_em: string | null; slug: string; status: string; titulo: string }
        Insert: { atualizado_em?: string; aprovado_por?: string | null; autor_id?: string | null; autor_nome?: string | null; capa_credito?: string | null; capa_url?: string | null; categoria?: string; corpo?: string; criado_em?: string; destaque?: boolean; id?: string; linha_fina?: string | null; motivo_recusa?: string | null; publicado_em?: string | null; slug: string; status?: string; titulo: string }
        Update: { atualizado_em?: string; aprovado_por?: string | null; autor_id?: string | null; autor_nome?: string | null; capa_credito?: string | null; capa_url?: string | null; categoria?: string; corpo?: string; criado_em?: string; destaque?: boolean; id?: string; linha_fina?: string | null; motivo_recusa?: string | null; publicado_em?: string | null; slug?: string; status?: string; titulo?: string }
        Relationships: []
      }
      oracao_oramos: {
        Row: {
          atualizado_em: string
          criado_em: string
          estado: string
          oracao_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          criado_em?: string
          estado?: string
          oracao_id: string
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          criado_em?: string
          estado?: string
          oracao_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oracao_oramos_oracao_id_fkey"
            columns: ["oracao_id"]
            isOneToOne: false
            referencedRelation: "oracoes"
            referencedColumns: ["id"]
          },
        ]
      }
      musicas_curtidas: {
        Row: {
          artista: string | null
          criado_em: string
          id: string
          midia_id: string
          provedor: string
          titulo: string
          user_id: string
        }
        Insert: {
          artista?: string | null
          criado_em?: string
          id?: string
          midia_id: string
          provedor: string
          titulo: string
          user_id?: string
        }
        Update: {
          artista?: string | null
          criado_em?: string
          id?: string
          midia_id?: string
          provedor?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      oracoes: {
        Row: {
          anonimo: boolean
          atualizado_em: string
          autor_id: string | null
          criado_em: string
          id: string
          nome_exibicao: string | null
          nota_moderacao: string | null
          oramos: number
          orando: number
          status: Database["public"]["Enums"]["status_moderacao"]
          texto: string
          visibilidade: string
        }
        ComputedFields: never
        Insert: {
          anonimo?: boolean
          atualizado_em?: string
          autor_id?: string | null
          criado_em?: string
          id?: string
          nome_exibicao?: string | null
          nota_moderacao?: string | null
          oramos?: number
          orando?: number
          status?: Database["public"]["Enums"]["status_moderacao"]
          texto: string
          visibilidade?: string
        }
        Update: {
          anonimo?: boolean
          atualizado_em?: string
          autor_id?: string | null
          criado_em?: string
          id?: string
          nome_exibicao?: string | null
          nota_moderacao?: string | null
          oramos?: number
          orando?: number
          status?: Database["public"]["Enums"]["status_moderacao"]
          texto?: string
          visibilidade?: string
        }
        Relationships: []
      }
      paginas: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          blocos: NonNullable<Json>
          corpo: string | null
          demo: boolean
          id: string
          publicar_em: string | null
          resumo: string | null
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          blocos?: NonNullable<Json>
          corpo?: string | null
          demo?: boolean
          id?: string
          publicar_em?: string | null
          resumo?: string | null
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          blocos?: NonNullable<Json>
          corpo?: string | null
          demo?: boolean
          id?: string
          publicar_em?: string | null
          resumo?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo?: string
        }
        Relationships: []
      }
      papeis_usuarios: {
        Row: {
          concedido_por: string | null
          criado_em: string
          papel: Database["public"]["Enums"]["papel"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concedido_por?: string | null
          criado_em?: string
          papel: Database["public"]["Enums"]["papel"]
          user_id: string
        }
        Update: {
          concedido_por?: string | null
          criado_em?: string
          papel?: Database["public"]["Enums"]["papel"]
          user_id?: string
        }
        Relationships: []
      }
      anuario: {
        Row: { atualizado_em: string; cargos: string[]; foto_url: string | null; frase: string | null; id: string; nome: string; ordem: number; status: Database["public"]["Enums"]["status_publicacao"] }
        ComputedFields: never
        Insert: { atualizado_em?: string; cargos?: string[]; foto_url?: string | null; frase?: string | null; id?: string; nome: string; ordem?: number; status?: Database["public"]["Enums"]["status_publicacao"] }
        Update: { atualizado_em?: string; cargos?: string[]; foto_url?: string | null; frase?: string | null; id?: string; nome?: string; ordem?: number; status?: Database["public"]["Enums"]["status_publicacao"] }
        Relationships: []
      }
      pastores: {
        Row: {
          atualizado_em: string
          bio: string | null
          demo: boolean
          foto_url: string | null
          funcao: string
          id: string
          instagram: string | null
          nome: string
          ordem: number
          status: Database["public"]["Enums"]["status_publicacao"]
          trajetoria: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          bio?: string | null
          demo?: boolean
          foto_url?: string | null
          funcao: string
          id?: string
          instagram?: string | null
          nome: string
          ordem?: number
          status?: Database["public"]["Enums"]["status_publicacao"]
          trajetoria?: string | null
        }
        Update: {
          atualizado_em?: string
          bio?: string | null
          demo?: boolean
          foto_url?: string | null
          funcao?: string
          id?: string
          instagram?: string | null
          nome?: string
          ordem?: number
          status?: Database["public"]["Enums"]["status_publicacao"]
          trajetoria?: string | null
        }
        Relationships: []
      }
      perfis: {
        Row: {
          apelido: string | null
          atualizado_em: string
          avatar_url: string | null
          boas_vindas_em: string | null
          criado_em: string
          id: string
          idioma: string
          nome: string | null
        }
        ComputedFields: never
        Insert: {
          apelido?: string | null
          atualizado_em?: string
          avatar_url?: string | null
          boas_vindas_em?: string | null
          criado_em?: string
          id: string
          idioma?: string
          nome?: string | null
        }
        Update: {
          apelido?: string | null
          atualizado_em?: string
          avatar_url?: string | null
          boas_vindas_em?: string | null
          criado_em?: string
          id?: string
          idioma?: string
          nome?: string | null
        }
        Relationships: []
      }
      plano_dias: {
        Row: {
          dia: number
          leituras: string[]
          plano_id: string
          reflexao: string | null
        }
        ComputedFields: never
        Insert: {
          dia: number
          leituras: string[]
          plano_id: string
          reflexao?: string | null
        }
        Update: {
          dia?: number
          leituras?: string[]
          plano_id?: string
          reflexao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "plano_dias_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_leitura"
            referencedColumns: ["id"]
          },
        ]
      }
      plano_inscricoes: {
        Row: {
          iniciado_em: string
          lembrete: boolean
          lembrete_hora: string | null
          plano_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          iniciado_em?: string
          lembrete?: boolean
          lembrete_hora?: string | null
          plano_id: string
          user_id?: string
        }
        Update: {
          iniciado_em?: string
          lembrete?: boolean
          lembrete_hora?: string | null
          plano_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plano_inscricoes_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_leitura"
            referencedColumns: ["id"]
          },
        ]
      }
      plano_progresso: {
        Row: {
          concluido_em: string
          dia: number
          plano_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string
          dia: number
          plano_id: string
          user_id?: string
        }
        Update: {
          concluido_em?: string
          dia?: number
          plano_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plano_progresso_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_leitura"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_leitura: {
        Row: {
          capa_url: string | null
          demo: boolean
          descricao: string | null
          dias: number
          id: string
          livro: string | null
          ordem: number
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          tema: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          capa_url?: string | null
          demo?: boolean
          descricao?: string | null
          dias: number
          id?: string
          livro?: string | null
          ordem?: number
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tema?: string | null
          titulo: string
        }
        Update: {
          capa_url?: string | null
          demo?: boolean
          descricao?: string | null
          dias?: number
          id?: string
          livro?: string | null
          ordem?: number
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tema?: string | null
          titulo?: string
        }
        Relationships: []
      }
      playlist_itens: {
        Row: {
          artista: string | null
          duracao_seg: number | null
          id: string
          midia_id: string | null
          ordem: number
          playlist_id: string
          provedor: string
          titulo: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          artista?: string | null
          duracao_seg?: number | null
          id?: string
          midia_id?: string | null
          ordem?: number
          playlist_id: string
          provedor: string
          titulo: string
          url?: string | null
        }
        Update: {
          artista?: string | null
          duracao_seg?: number | null
          id?: string
          midia_id?: string | null
          ordem?: number
          playlist_id?: string
          provedor?: string
          titulo?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "playlist_itens_playlist_id_fkey"
            columns: ["playlist_id"]
            isOneToOne: false
            referencedRelation: "playlists"
            referencedColumns: ["id"]
          },
        ]
      }
      playlists: {
        Row: {
          area: string
          capa_url: string | null
          cliques: number
          cor_fundo: string | null
          curador: string | null
          destaque: boolean
          fonte_url: string | null
          cor: string | null
          icone: string | null
          demo: boolean
          descricao: string | null
          id: string
          ordem: number
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          tema: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          capa_url?: string | null
          cliques?: number
          cor_fundo?: string | null
          curador?: string | null
          destaque?: boolean
          fonte_url?: string | null
          cor?: string | null
          icone?: string | null
          demo?: boolean
          descricao?: string | null
          id?: string
          ordem?: number
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tema?: string | null
          titulo: string
        }
        Update: {
          area?: string
          capa_url?: string | null
          cliques?: number
          cor_fundo?: string | null
          curador?: string | null
          destaque?: boolean
          fonte_url?: string | null
          cor?: string | null
          icone?: string | null
          demo?: boolean
          descricao?: string | null
          id?: string
          ordem?: number
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          tema?: string | null
          titulo?: string
        }
        Relationships: []
      }
      pregacao_perguntas: {
        Row: {
          id: string
          ordem: number
          pergunta: string
          pregacao_id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ordem?: number
          pergunta: string
          pregacao_id: string
          tipo?: string
        }
        Update: {
          id?: string
          ordem?: number
          pergunta?: string
          pregacao_id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pregacao_perguntas_pregacao_id_fkey"
            columns: ["pregacao_id"]
            isOneToOne: false
            referencedRelation: "pregacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      pregacao_referencias: {
        Row: {
          frase: string | null
          id: string
          minuto_seg: number | null
          ordem: number
          pregacao_id: string
          referencia: string
          revisada: boolean
          sugerida: boolean
        }
        ComputedFields: never
        Insert: {
          frase?: string | null
          id?: string
          minuto_seg?: number | null
          ordem?: number
          pregacao_id: string
          referencia: string
          revisada?: boolean
          sugerida?: boolean
        }
        Update: {
          frase?: string | null
          id?: string
          minuto_seg?: number | null
          ordem?: number
          pregacao_id?: string
          referencia?: string
          revisada?: boolean
          sugerida?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "pregacao_referencias_pregacao_id_fkey"
            columns: ["pregacao_id"]
            isOneToOne: false
            referencedRelation: "pregacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      pregacoes: {
        Row: {
          atualizado_em: string
          capa_url: string | null
          data: string
          demo: boolean
          duracao_seg: number | null
          estilo: string | null
          id: string
          midia_id: string | null
          midia_provedor: string | null
          midia_url: string | null
          grupo_id: string | null
          orientacao: string
          passagem_principal: string | null
          pontos: string[]
          pregador: string
          publicar_em: string | null
          resumo: string | null
          serie_id: string | null
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          temas: string[]
          titulo: string
          transcricao: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          capa_url?: string | null
          data: string
          demo?: boolean
          duracao_seg?: number | null
          estilo?: string | null
          id?: string
          midia_id?: string | null
          midia_provedor?: string | null
          midia_url?: string | null
          grupo_id?: string | null
          orientacao?: string
          passagem_principal?: string | null
          pontos?: string[]
          pregador: string
          publicar_em?: string | null
          resumo?: string | null
          serie_id?: string | null
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          temas?: string[]
          titulo: string
          transcricao?: string | null
        }
        Update: {
          atualizado_em?: string
          capa_url?: string | null
          data?: string
          demo?: boolean
          duracao_seg?: number | null
          estilo?: string | null
          id?: string
          midia_id?: string | null
          midia_provedor?: string | null
          midia_url?: string | null
          grupo_id?: string | null
          orientacao?: string
          passagem_principal?: string | null
          pontos?: string[]
          pregador?: string
          publicar_em?: string | null
          resumo?: string | null
          serie_id?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          temas?: string[]
          titulo?: string
          transcricao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pregacoes_serie_id_fkey"
            columns: ["serie_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      presencas: {
        Row: {
          data: string
          presente: boolean
          registrado_por: string | null
          turma_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data: string
          presente?: boolean
          registrado_por?: string | null
          turma_id: string
          user_id: string
        }
        Update: {
          data?: string
          presente?: boolean
          registrado_por?: string | null
          turma_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "presencas_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      progresso_aulas: {
        Row: {
          atualizado_em: string
          aula_id: string
          concluida: boolean
          curso_id: string
          posicao_seg: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          aula_id: string
          concluida?: boolean
          curso_id: string
          posicao_seg?: number
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          aula_id?: string
          concluida?: boolean
          curso_id?: string
          posicao_seg?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progresso_aulas_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progresso_aulas_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_perguntas: {
        Row: {
          correta: number
          enunciado: string
          explicacao: string | null
          id: string
          opcoes: NonNullable<Json>
          ordem: number
          quiz_id: string
          referencia: string | null
        }
        ComputedFields: never
        Insert: {
          correta: number
          enunciado: string
          explicacao?: string | null
          id?: string
          opcoes: NonNullable<Json>
          ordem?: number
          quiz_id: string
          referencia?: string | null
        }
        Update: {
          correta?: number
          enunciado?: string
          explicacao?: string | null
          id?: string
          opcoes?: NonNullable<Json>
          ordem?: number
          quiz_id?: string
          referencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_perguntas_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_tentativas: {
        Row: {
          acertos: number
          criado_em: string
          id: string
          quiz_id: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acertos: number
          criado_em?: string
          id?: string
          quiz_id: string
          total: number
          user_id: string
        }
        Update: {
          acertos?: number
          criado_em?: string
          id?: string
          quiz_id?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_tentativas_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          aula_id: string | null
          curso_id: string | null
          demo: boolean
          descricao: string | null
          id: string
          pregacao_id: string | null
          semana: string | null
          status: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          aula_id?: string | null
          curso_id?: string | null
          demo?: boolean
          descricao?: string | null
          id?: string
          pregacao_id?: string | null
          semana?: string | null
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        Update: {
          aula_id?: string | null
          curso_id?: string | null
          demo?: boolean
          descricao?: string | null
          id?: string
          pregacao_id?: string | null
          semana?: string | null
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quizzes_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quizzes_pregacao_id_fkey"
            columns: ["pregacao_id"]
            isOneToOne: false
            referencedRelation: "pregacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      series: {
        Row: {
          capa_url: string | null
          criado_em: string
          demo: boolean
          descricao: string | null
          id: string
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          capa_url?: string | null
          criado_em?: string
          demo?: boolean
          descricao?: string | null
          id?: string
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        Update: {
          capa_url?: string | null
          criado_em?: string
          demo?: boolean
          descricao?: string | null
          id?: string
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo?: string
        }
        Relationships: []
      }
      testemunhos: {
        Row: {
          anonimo: boolean
          atualizado_em: string
          autor_id: string | null
          criado_em: string
          id: string
          nome_exibicao: string | null
          nota_moderacao: string | null
          pedido_retirada: boolean
          status: Database["public"]["Enums"]["status_moderacao"]
          texto: string
          titulo: string | null
        }
        ComputedFields: never
        Insert: {
          anonimo?: boolean
          atualizado_em?: string
          autor_id?: string | null
          criado_em?: string
          id?: string
          nome_exibicao?: string | null
          nota_moderacao?: string | null
          pedido_retirada?: boolean
          status?: Database["public"]["Enums"]["status_moderacao"]
          texto: string
          titulo?: string | null
        }
        Update: {
          anonimo?: boolean
          atualizado_em?: string
          autor_id?: string | null
          criado_em?: string
          id?: string
          nome_exibicao?: string | null
          nota_moderacao?: string | null
          pedido_retirada?: boolean
          status?: Database["public"]["Enums"]["status_moderacao"]
          texto?: string
          titulo?: string | null
        }
        Relationships: []
      }
      traducoes: {
        Row: {
          atualizado_em: string
          campo: string
          entidade: string
          entidade_id: string
          id: string
          idioma: string
          origem: string
          revisado: boolean
          texto: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          campo: string
          entidade: string
          entidade_id: string
          id?: string
          idioma: string
          origem?: string
          revisado?: boolean
          texto: string
        }
        Update: {
          atualizado_em?: string
          campo?: string
          entidade?: string
          entidade_id?: string
          id?: string
          idioma?: string
          origem?: string
          revisado?: boolean
          texto?: string
        }
        Relationships: []
      }
      trilhas: {
        Row: {
          capa_url: string | null
          categoria: string
          demo: boolean
          descricao: string | null
          grupo_id: string | null
          id: string
          nivel: string | null
          ordem: number
          slug: string
          status: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          capa_url?: string | null
          categoria: string
          demo?: boolean
          descricao?: string | null
          grupo_id?: string | null
          id?: string
          nivel?: string | null
          ordem?: number
          slug: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo: string
        }
        Update: {
          capa_url?: string | null
          categoria?: string
          demo?: boolean
          descricao?: string | null
          grupo_id?: string | null
          id?: string
          nivel?: string | null
          ordem?: number
          slug?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "trilhas_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      turmas: {
        Row: {
          curso_id: string
          demo: boolean
          encontros: NonNullable<Json>
          fim: string | null
          formato: string
          id: string
          inicio: string | null
          inscricao_aberta: boolean
          instrutor_id: string | null
          local: string | null
          nome: string
          status: Database["public"]["Enums"]["status_publicacao"]
          vagas: number | null
        }
        ComputedFields: never
        Insert: {
          curso_id: string
          demo?: boolean
          encontros?: NonNullable<Json>
          fim?: string | null
          formato?: string
          id?: string
          inicio?: string | null
          inscricao_aberta?: boolean
          instrutor_id?: string | null
          local?: string | null
          nome: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          vagas?: number | null
        }
        Update: {
          curso_id?: string
          demo?: boolean
          encontros?: NonNullable<Json>
          fim?: string | null
          formato?: string
          id?: string
          inicio?: string | null
          inscricao_aberta?: boolean
          instrutor_id?: string | null
          local?: string | null
          nome?: string
          status?: Database["public"]["Enums"]["status_publicacao"]
          vagas?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "turmas_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      escalas_da_agenda: { Args: { p_token: string }; Returns: Json }
      novidades_do_sino: { Args: never; Returns: { criado_em: string; id: number; link: string; texto: string; tipo: string; titulo: string }[] }
      calar_novidades: { Args: { p_calados: string[]; p_endpoint: string }; Returns: undefined }
      tirar_aparelho: { Args: { p_endpoint: string }; Returns: undefined }
      salvar_aparelho: { Args: { p_auth: string; p_endpoint: string; p_p256dh: string }; Returns: undefined }
      monta_repertorio: { Args: never; Returns: boolean }
      ver_repertorio: { Args: { p_codigo: string }; Returns: Json }
      painel_paginas: { Args: { p_aparelho?: string; p_dias?: number; p_secao?: string }; Returns: Json }
      painel_visitas: { Args: { p_aparelho?: string; p_dias?: number; p_secao?: string }; Returns: Json }
      painel_cursos: { Args: { p_aparelho?: string; p_dias?: number }; Returns: Json }
      painel_acessos: { Args: { p_aparelho?: string; p_dias?: number; p_secao?: string }; Returns: Json }
      cursos_mais_vistos: { Args: never; Returns: { slug: string; posicao: number; muito_visto: boolean }[] }
      contar_clique_playlist: { Args: { p_slug: string }; Returns: undefined }
      alternar_oracao: { Args: { p_oracao: string }; Returns: string }
      buscar_pessoas: {
        Args: { p_busca: string }
        Returns: {
          apelido: string
          criado_em: string
          email: string
          id: string
          colabora: Json
          lidera: Json
          nome: string
          papeis: Database["public"]["Enums"]["papel"][]
        }[]
      }
      cancelar_inscricao: { Args: { p_id: string }; Returns: undefined }
      criar_convite: { Args: { p_nome: string }; Returns: string }
      cancelar_convite: { Args: { p_id: string }; Returns: undefined }
      ver_convite: { Args: { p_token: string }; Returns: Json }
      aceitar_convite: { Args: { p_token: string }; Returns: string }
      historico_acessos: {
        Args: { p_alvo: string }
        Returns: {
          acao: string
          criado_em: string
          grupo: string
          papel: string
          por: string
        }[]
      }
      conteudo_aula: {
        Args: { p_aula: string }
        Returns: {
          atividade: string
          duracao_seg: number
          id: string
          materiais: Json
          midia_id: string
          midia_provedor: string
          midia_url: string
          referencias: string[]
          texto: string
          titulo: string
        }[]
      }
      corrigir_quiz: {
        Args: { p_quiz: string; p_respostas: Json }
        Returns: {
          acertou: boolean
          correta: number
          explicacao: string
          pergunta_id: string
          referencia: string
        }[]
      }
      ranking_jogo: {
        Args: { p_jogo: string; p_limite?: number }
        Returns: { nome: string; pontos: number; quando: string }[]
      }
      salvar_recorde: { Args: { p_jogo: string; p_nome: string; p_pontos: number }; Returns: undefined }
      gs_criar: { Args: { p_titulo: string; p_total: number }; Returns: Json }
      gs_entrar: { Args: { p_codigo: string; p_nome: string }; Returns: Json }
      gs_estado: { Args: { p_jogador: string; p_sala: string; p_token: string }; Returns: Json }
      gs_responder: { Args: { p_jogador: string; p_opcao: number; p_sala: string; p_token: string }; Returns: undefined }
      gs_perguntar: { Args: { p_enunciado: string; p_opcoes: Json; p_sala: string; p_segundos: number }; Returns: undefined }
      gs_revelar: { Args: { p_correta: number; p_referencia: string; p_sala: string }; Returns: undefined }
      gs_mudar: { Args: { p_estado: string; p_sala: string }; Returns: undefined }
      gs_painel: { Args: { p_sala: string }; Returns: Json }
      membros_do_grupo: {
        Args: { p_grupo: string }
        Returns: { funcao: string; nome: string; user_id: string }[]
      }
      definir_colaborador: {
        Args: { p_alvo: string; p_conceder: boolean; p_grupo: string }
        Returns: undefined
      }
      definir_vice_lider: {
        Args: { p_alvo: string; p_conceder: boolean; p_grupo: string }
        Returns: undefined
      }
      destacar_evento: { Args: { p_destacar: boolean; p_evento: string }; Returns: undefined }
      convite_do_grupo: { Args: { p_grupo: string; p_novo: boolean }; Returns: string | null }
      ver_convite_grupo: { Args: { p_token: string }; Returns: { grupo: string; ja_esta: boolean }[] }
      aceitar_convite_grupo: { Args: { p_token: string }; Returns: boolean }
      meus_pedidos_de_oracao: { Args: never; Returns: { criado_em: string; id: string; nota_moderacao: string | null; oramos: number; status: Database["public"]["Enums"]["status_moderacao"]; texto: string; visibilidade: string }[] }
      pedir_ajuda: { Args: { p_telefone: string; p_texto: string; p_tipo: string }; Returns: undefined }
      mural_de_ajuda: { Args: never; Returns: { id: string; ja_ofereci: boolean; minha: boolean; texto: string; tipo: string }[] }
      oferecer_ajuda: { Args: { p_id: string; p_telefone: string }; Returns: undefined }
      ajudas_da_equipe: { Args: never; Returns: { criado_em: string; id: string; nome: string; ofertas: Json; situacao: string; telefone: string; texto: string; tipo: string }[] }
      aniversariantes: { Args: { p_mes: number }; Returns: { dia: number; nome: string }[] }
      perguntar_ao_pastor: { Args: { p_texto: string }; Returns: undefined }
      perguntas_para_o_pastor: { Args: never; Returns: { criado_em: string; id: string; respondida: boolean; resposta: string | null; texto: string }[] }
      responder_pergunta: { Args: { p_id: string; p_resposta: string }; Returns: undefined }
      tirar_pergunta: { Args: { p_id: string }; Returns: undefined }
      musicas_a_colocar: { Args: never; Returns: { artista: string | null; id: string; titulo: string }[] }
      pedir_musica: { Args: { p_artista: string; p_titulo: string }; Returns: undefined }
      colocar_na_playlist: { Args: { p_artista: string; p_ids: string[]; p_titulo: string; p_video: string }; Returns: undefined }
      tirar_pedidos_de_musica: { Args: { p_ids: string[] }; Returns: undefined }
      deixar_cartao: { Args: { p_nome: string; p_quer: string; p_telao?: boolean; p_telefone: string }; Returns: undefined }
      ocupacao_das_pessoas: { Args: { p_grupo: string }; Returns: { ate: string; de: string; escala_id: string | null; grupo: string | null; hora: string | null; user_id: string }[] }
      nomes_de_quem_procurou: { Args: never; Returns: { nome: string; user_id: string }[] }
      pedir_grupo: { Args: { p_grupo: string }; Returns: undefined }
      sair_do_grupo: { Args: { p_grupo: string }; Returns: undefined }
      pedidos_do_grupo: { Args: { p_grupo: string }; Returns: { nome: string; user_id: string }[] }
      responder_escala: { Args: { p_escala: string; p_vai: boolean }; Returns: undefined }
      responder_pedido_grupo: { Args: { p_aceitar: boolean; p_grupo: string; p_pessoa: string }; Returns: undefined }
      tirar_do_grupo: { Args: { p_grupo: string; p_pessoa: string }; Returns: undefined }
      pessoas_da_escala: { Args: { p_grupo: string }; Returns: { nome: string; user_id: string }[] }
      salvar_escala: {
        Args: { p_data: string; p_grupo: string; p_hora: string | null; p_id: string | null; p_itens: Json; p_materiais?: Json; p_observacao: string | null; p_titulo: string }
        Returns: Json
      }
      definir_lider: {
        Args: { p_alvo: string; p_conceder: boolean; p_grupo: string }
        Returns: undefined
      }
      definir_professor_area: {
        Args: { p_alvo: string; p_area: string; p_conceder: boolean }
        Returns: undefined
      }
      definir_papel: {
        Args: {
          p_alvo: string
          p_conceder: boolean
          p_papel: Database["public"]["Enums"]["papel"]
        }
        Returns: undefined
      }
      e_equipe: { Args: Record<PropertyKey, never>; Returns: boolean }
      e_instrutor_da_turma: { Args: { p_turma: string }; Returns: boolean }
      e_lider: { Args: Record<PropertyKey, never>; Returns: boolean }
      cuida_do_guia: { Args: Record<PropertyKey, never>; Returns: boolean }
      e_lider_do_grupo: { Args: { p_grupo: string }; Returns: boolean }
      e_so_secretaria: { Args: Record<PropertyKey, never>; Returns: boolean }
      aprovar_evento: { Args: { p_evento: string; p_aprovar: boolean }; Returns: undefined }
      marcar_conversa_lida: { Args: { p_conversa: string }; Returns: undefined }
      pode_atender: { Args: { p_tipo: string }; Returns: boolean }
      e_lider_da_trilha: { Args: { p_trilha: string }; Returns: boolean }
      e_lider_do_curso: { Args: { p_curso: string }; Returns: boolean }
      e_membro_do_grupo: { Args: { p_grupo: string }; Returns: boolean }
      emitir_certificado: { Args: { p_curso: string }; Returns: string }
      entrar_na_sala: {
        Args: { p_apelido: string; p_codigo: string }
        Returns: string
      }
      fila_moderacao: {
        Args: Record<PropertyKey, never>
        Returns: {
          autor_id: string
          criado_em: string
          entidade: string
          id: string
          nome_exibicao: string
          pedido_retirada: boolean
          status: Database["public"]["Enums"]["status_moderacao"]
          texto: string
          titulo: string
          visibilidade: string
        }[]
      }
      inscrever: {
        Args: { p_chave?: string; p_evento?: string; p_turma?: string }
        Returns: {
          atualizado_em: string
          chave_idempotencia: string | null
          criado_em: string
          evento_id: string | null
          id: string
          presente: boolean | null
          status: Database["public"]["Enums"]["status_inscricao"]
          turma_id: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "inscricoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      matriculado: { Args: { p_curso: string }; Returns: boolean }
      moderar: {
        Args: {
          p_acao: Database["public"]["Enums"]["status_moderacao"]
          p_entidade: string
          p_id: string
          p_nota?: string
        }
        Returns: undefined
      }
      na_sala: { Args: { p_sala: string }; Returns: boolean }
      pedir_retirada_testemunho: { Args: { p_id: string }; Returns: undefined }
      quiz_perguntas_equipe: {
        Args: { p_quiz: string }
        Returns: {
          correta: number
          enunciado: string
          explicacao: string | null
          id: string
          opcoes: NonNullable<Json>
          ordem: number
          quiz_id: string
          referencia: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "quiz_perguntas"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ranking: {
        Args: { p_jogo: string; p_limite?: number }
        Returns: {
          apelido: string
          recorde: number
        }[]
      }
      registrar_auditoria: {
        Args: {
          p_acao: string
          p_detalhes?: Json
          p_entidade: string
          p_id: string
        }
        Returns: undefined
      }
      registrar_pontuacao: {
        Args: { p_jogo: string; p_pontos: number; p_ranking?: boolean }
        Returns: undefined
      }
      responder_game_show: {
        Args: { p_opcao: number; p_sala: string }
        Returns: boolean
      }
      salvar_posicao: {
        Args: { p_aula: string; p_seg: number }
        Returns: undefined
      }
      tem_papel: {
        Args: { p: Database["public"]["Enums"]["papel"] }
        Returns: boolean
      }
      verificar_certificado: {
        Args: { p_codigo: string }
        Returns: {
          carga_horaria_min: number
          codigo: string
          curso: string
          emitido_em: string
          fonte_nome: string
          nome: string
          nota: number
        }[]
      }
      visivel: {
        Args: {
          p_publicar_em: string
          p_status: Database["public"]["Enums"]["status_publicacao"]
        }
        Returns: boolean
      }
    }
    Enums: {
      nivel_historia: "local" | "regional" | "estadual" | "nacional" | "mundial"
      papel:
        | "admin"
        | "editor"
        | "moderador"
        | "instrutor"
        | "lider"
        | "secretaria"
        | "blog"
      status_inscricao: "confirmada" | "espera" | "cancelada"
      status_moderacao:
        | "pendente"
        | "aprovado"
        | "devolvido"
        | "rejeitado"
        | "retirado"
        | "arquivado"
      status_publicacao: "rascunho" | "agendado" | "publicado" | "arquivado"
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
      nivel_historia: ["local", "regional", "estadual", "nacional", "mundial"],
      papel: [
        "admin",
        "editor",
        "moderador",
        "instrutor",
        "lider",
        "secretaria", "blog",
      ],
      status_inscricao: ["confirmada", "espera", "cancelada"],
      status_moderacao: [
        "pendente",
        "aprovado",
        "devolvido",
        "rejeitado",
        "retirado",
        "arquivado",
      ],
      status_publicacao: ["rascunho", "agendado", "publicado", "arquivado"],
    },
  },
} as const
