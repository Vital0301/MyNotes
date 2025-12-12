export interface Nota {
  id?: number;
  titulo: string;
  conteudo?: string;
  favorita?: boolean;
  dataCriacao?: string;
  dataModificacao?: string;
}

export interface NotaRequest {
  titulo: string;
  conteudo: string;
  favorita: boolean;
}
