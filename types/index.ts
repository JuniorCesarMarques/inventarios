export type Ativo = {
  codigo: string;
  descricao: string;
  comentarios: string;
  categoria: string;
  localizacao: string;
  centroDeCustos: string;
  subdivisao: string;
  dataHoraInventariado: string;
  status: number;
  dataHoraCriacao: string;
  dataHoraAtualizacao: string;
};

export type Inventario = {
  id: string;
  codigo: number;
  descricao: string;
  status: number;
  dataHoraInventariado: string;
  dataHoraCriacao: string;
  dataHoraAtualizacao: string;
};

export type CentrosInventariosType = {
  id: number;
  aplica: number;
  codigo: number;
  centroDeCustos: string;
  subdivisao: string;
};

export type AtivosInventario = {
  codigo_invent: string;
  codigo_ativo: string;
  localizacao: string;
  centroDeCustos: string;
  subdivisao: string;
  dataHoraInventariado: string;
};
