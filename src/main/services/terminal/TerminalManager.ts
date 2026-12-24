export interface TerminalSession {
  id: string;
  cwd: string;
  history: string[];
  createdAt: number;
  service?: any;
}

export class TerminalManager {
  private sessions: Map<string, TerminalSession> = new Map();

  createSession(cwd: string = process.env.HOME || "/"): TerminalSession {
    const id = `terminal-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const session: TerminalSession = {
      id,
      cwd,
      history: [],
      createdAt: Date.now(),
    };
    this.sessions.set(id, session);
    return session;
  }

  getSession(id: string): TerminalSession | undefined {
    return this.sessions.get(id);
  }

  closeSession(id: string): boolean {
    const session = this.sessions.get(id);
    if (session && session.service) {
      session.service.kill();
    }
    return this.sessions.delete(id);
  }

  listSessions(): TerminalSession[] {
    return Array.from(this.sessions.values());
  }

  getActiveSessions(): TerminalSession[] {
    return Array.from(this.sessions.values()).filter(
      (s) => s.service && !s.service.killed
    );
  }

  getSessionIds(): string[] {
    return Array.from(this.sessions.keys());
  }
}
