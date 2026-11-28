// Consistencia: un solo idioma y un solo estilo (camelCase) para los nombres
const value = 10;
export const finalResult = value * 2;

// Adaptabilidad: los tipos declarados coinciden con los valores asignados
export const message: string = String(value);

// Responsabilidad: cada clase tiene una única responsabilidad
export interface UserData {
  id: string;
  name: string;
}

export class UserRepository {
  private readonly users = new Map<string, UserData>();

  save(user: UserData): void {
    this.users.set(user.id, user);
  }

  getUserData(id: string): UserData | undefined {
    return this.users.get(id);
  }
}

export class EmailService {
  private readonly outbox: string[] = [];

  sendEmail(to: string, subject: string): void {
    this.outbox.push(`${to}: ${subject}`);
  }

  get sentCount(): number {
    return this.outbox.length;
  }
}
