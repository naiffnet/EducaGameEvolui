import type { DataStore } from './dataStore.ts';
import type { AuditLog, DirectMessage, FamilySurveyResponse, GuardianLink, JournalEntry, User } from '../src/types/index.ts';
import {
  COLLECTION_RULES, canSetPassword, mergeWrite, readCollection, ruleFor, viewerOf, type AccessContext, type Viewer,
} from '../src/engine/AccessRules.ts';
import { findLoginUser, hashPassword } from '../src/engine/AuthUtils.ts';

export interface ApiResponse {
  status: number;
  body: unknown;
}

const SESSION_HOURS = 12;
const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

/** Chave do bloqueio de login: e-mail (ou usuário) digitado + IP */
export const loginFailureKey = (email: string, ip: string) => `${email.trim().toLowerCase()}|${ip}`;

const ok = (body: unknown): ApiResponse => ({ status: 200, body });
const fail = (status: number, error: string, extra: Record<string, unknown> = {}): ApiResponse => ({ status, body: { error, ...extra } });

/**
 * Regras do servidor, sem depender de HTTP (testável direto). Toda leitura e gravação passa por
 * AccessRules: o navegador só recebe o que a pessoa pode ver e só grava o que a regra permite.
 */
export function createApi(store: DataStore, now: () => Date = () => new Date()) {

  const users = () => store.get<User[]>('lms_users') ?? [];
  const contextFor = (viewer: Viewer): AccessContext => ({
    linkedStudentIds: new Set(
      viewer.role === 'GUARDIAN'
        ? (store.get<GuardianLink[]>('lms_guardian_links') ?? []).filter(l => l.guardianUserId === viewer.id).map(l => l.studentUserId)
        : [],
    ),
  });

  const log = (user: Pick<User, 'id' | 'name' | 'role'>, action: string, details: string, status: AuditLog['status'] = 'success') => {
    const logs = store.get<AuditLog[]>('lms_audit_logs') ?? [];
    logs.push({
      id: `log-srv-${now().getTime()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now().toISOString(), userId: user.id, userName: user.name, userRole: user.role, action, details, status,
    });
    store.set('lms_audit_logs', logs);
  };

  const viewerFromToken = (token: string | undefined): { viewer: Viewer; user: User; impersonatedBy: string | null } | null => {
    if (!token) return null;
    const session = store.sessionUser(token);
    if (!session) return null;
    const user = users().find(u => u.id === session.userId);
    if (!user) return null;
    return { viewer: viewerOf(user), user, impersonatedBy: session.impersonatedBy };
  };

  /** Tudo o que esta pessoa pode ver, coleção por coleção */
  const snapshot = (viewer: Viewer) => {
    const ctx = contextFor(viewer);
    const collections: Record<string, unknown> = {};
    for (const rule of COLLECTION_RULES) {
      const stored = store.get<unknown>(rule.key);
      if (stored === undefined) continue;
      const list = rule.singleton ? [stored] : (stored as unknown[]);
      const visible = readCollection(rule, list, viewer, ctx);
      collections[rule.key] = rule.singleton ? visible[0] ?? null : visible;
    }
    return collections;
  };

  /** Exclusão de conta: apaga também o que a pessoa da gestão não enxerga (mensagens, respostas, senha) */
  const cascadeDeletedUsers = (ids: string[]) => {
    if (!ids.length) return;
    const gone = new Set(ids);
    const links = store.get<GuardianLink[]>('lms_guardian_links');
    if (links) store.set('lms_guardian_links', links.filter(l => !gone.has(l.guardianUserId) && !gone.has(l.studentUserId)));
    const messages = store.get<DirectMessage[]>('lms_direct_messages');
    if (messages) store.set('lms_direct_messages', messages.filter(m => !gone.has(m.fromUserId) && !gone.has(m.toUserId)));
    const responses = store.get<FamilySurveyResponse[]>('lms_family_survey_responses');
    if (responses) store.set('lms_family_survey_responses', responses.filter(r => !gone.has(r.guardianId)));
    const journal = store.get<JournalEntry[]>('lms_hero_journal');
    if (journal) store.set('lms_hero_journal', journal.filter(e => !gone.has(e.studentId)));
    for (const id of ids) store.deleteUserSecrets(id);
  };

  return {
    health: (): ApiResponse => ok({ ok: true }),

    login(email: unknown, password: unknown, ip: string): ApiResponse {
      if (typeof email !== 'string' || typeof password !== 'string') return fail(400, 'Informe e-mail e senha.');
      const clean = email.trim().toLowerCase();
      const key = loginFailureKey(clean, ip);
      const f = store.getLoginFailure(key);
      if (f && f.lockedUntil > now().getTime()) return fail(429, `Muitas tentativas. Tente de novo em ${LOCK_MINUTES} minutos.`);

      const user = findLoginUser(users(), clean);
      const good = !!user && store.checkPassword(user.id, hashPassword(password.trim(), user.email));
      if (!user || !good) {
        const count = (f?.count ?? 0) + 1;
        store.setLoginFailure(key, { count, lockedUntil: count >= MAX_FAILURES ? now().getTime() + LOCK_MINUTES * 60_000 : 0 });
        if (user) log(user, 'Falha de Login', `Senha incorreta (tentativa ${count}).`, 'warning');
        // Mesma resposta para e-mail inexistente e senha errada
        return fail(401, user && !store.hasPassword(user.id) ? 'Esta conta ainda não tem senha. Peça à secretaria para definir uma.' : 'E-mail ou senha incorretos.');
      }
      store.clearLoginFailure(key);
      const token = store.createSession(user.id, SESSION_HOURS);
      log(user, 'Login', 'Entrada no sistema.');
      return ok({ token, userId: user.id });
    },

    logout(token: string | undefined): ApiResponse {
      if (token) store.endSession(token);
      return ok({ ok: true });
    },

    sync(token: string | undefined): ApiResponse {
      const s = viewerFromToken(token);
      if (!s) return fail(401, 'Sessão expirada. Entre de novo.');
      return ok({ userId: s.user.id, impersonatedBy: s.impersonatedBy, collections: snapshot(s.viewer) });
    },

    write(token: string | undefined, key: string, payload: unknown): ApiResponse {
      const s = viewerFromToken(token);
      if (!s) return fail(401, 'Sessão expirada. Entre de novo.');
      const rule = ruleFor(key);
      if (!rule) return fail(404, 'Coleção desconhecida.');
      const posted = rule.singleton ? [payload] : payload;
      if (!Array.isArray(posted) || posted.some(i => typeof i !== 'object' || i === null)) return fail(400, 'Formato inválido.');

      const ctx = contextFor(s.viewer);
      const storedRaw = store.get<unknown>(key);
      const stored = storedRaw === undefined ? [] : rule.singleton ? [storedRaw] : (storedRaw as unknown[]);

      // Troca de senha: o app manda o hash no cadastro; o servidor guarda à parte e tira do documento
      const newPasswords: { id: string; hash: string }[] = [];
      if (key === 'lms_users') {
        const all = users();
        for (const item of posted as User[]) {
          if (typeof item.passwordHash !== 'string') continue;
          const target = all.find(u => u.id === item.id) ?? item;
          if (!canSetPassword(target, s.viewer)) return fail(403, 'Sem permissão para trocar esta senha.', { denied: [item.id] });
          newPasswords.push({ id: item.id, hash: item.passwordHash });
          delete item.passwordHash;
        }
      }

      const result = mergeWrite(rule, stored, posted, s.viewer, ctx);
      if (result.denied.length) {
        log(s.user, 'Gravação Recusada', `${key}: sem permissão para ${result.denied.length} item(ns).`, 'error');
        return fail(403, 'Você não tem permissão para esta alteração. Os dados foram recarregados do servidor.', { denied: result.denied });
      }

      store.transaction(() => {
        if (key === 'lms_users') {
          const before = new Set(stored.map(u => (u as User).id));
          const after = new Set(result.items.map(u => (u as User).id));
          cascadeDeletedUsers([...before].filter(id => !after.has(id)));
        }
        store.set(key, rule.singleton ? result.items[0] : result.items);
        for (const p of newPasswords) store.setPassword(p.id, p.hash);
      });
      if (newPasswords.length) log(s.user, 'Senha Definida', `${newPasswords.length} conta(s).`);

      const visible = readCollection(rule, result.items, s.viewer, contextFor(s.viewer));
      return ok({ items: rule.singleton ? visible[0] ?? null : visible });
    },

    /** "Simular acesso" da administração: sessão curta em nome de outra conta, registrada na auditoria */
    impersonate(token: string | undefined, userId: unknown): ApiResponse {
      const s = viewerFromToken(token);
      if (!s) return fail(401, 'Sessão expirada. Entre de novo.');
      if (s.viewer.role !== 'ADMIN' || s.impersonatedBy) return fail(403, 'Só a administração pode simular acesso.');
      const target = users().find(u => u.id === userId);
      // A conta master não aparece para as outras: para elas, ela não existe
      if (!target || (target.isMaster && !s.viewer.master)) return fail(404, 'Conta não encontrada.');
      log(s.user, 'Simulação de Acesso', `Administração entrou como ${target.name} (${target.role}).`, 'warning');
      return ok({ token: store.createSession(target.id, 1, s.user.id), userId: target.id });
    },
  };
}
