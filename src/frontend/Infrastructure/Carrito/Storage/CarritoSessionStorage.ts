export class CarritoSessionStorage {
    private static readonly SESSION_KEY = 'carro_session';

    public getOrCreate(): string {
        const existingSession = localStorage.getItem(
            CarritoSessionStorage.SESSION_KEY
        );

        if (existingSession && existingSession.length >= 6) {
            return existingSession;
        }

        const session = Math.random().toString(36).slice(2, 10);

        localStorage.setItem(CarritoSessionStorage.SESSION_KEY, session);

        return session;
    }

    public get(): string | null {
        return localStorage.getItem(CarritoSessionStorage.SESSION_KEY);
    }

    public clear(): void {
        localStorage.removeItem(CarritoSessionStorage.SESSION_KEY);
    }
}
