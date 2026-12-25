type AnnouncementAudience = 'SCHOOL' | { schoolClass: string };

/** Aviso do Mural de Comunicação (Entrega G) */
export interface Announcement {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  createdAt: string; // ISO datetime
}

/** Mensagem Direta entre Responsável e Instrutor (Entrega G) */
export interface DirectMessage {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  studentId?: string; // opcional: ID do estudante sobre o qual é a dúvida
  body: string;
  createdAt: string; // ISO datetime
  readAt?: string; // ISO datetime
}
