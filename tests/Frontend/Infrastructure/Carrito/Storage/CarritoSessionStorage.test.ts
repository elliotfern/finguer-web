/** @vitest-environment jsdom */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CarritoSessionStorage } from '../../../../../src/frontend/Infrastructure/Carrito/Storage/CarritoSessionStorage';

describe('CarritoSessionStorage', () => {
    let storage: CarritoSessionStorage;

    beforeEach(() => {
        localStorage.clear();
        storage = new CarritoSessionStorage();
    });

    describe('getOrCreate', () => {
        it('crea una sesión cuando todavía no existe', () => {
            vi.spyOn(Math, 'random').mockReturnValue(0.123456789);

            const session = storage.getOrCreate();

            expect(session).toBe('4fzzzxjy');
            expect(localStorage.getItem('carro_session')).toBe(session);
        });

        it('recupera la sesión existente sin generar otra', () => {
            localStorage.setItem('carro_session', 'session-123');

            const randomSpy = vi.spyOn(Math, 'random');

            const session = storage.getOrCreate();

            expect(session).toBe('session-123');
            expect(randomSpy).not.toHaveBeenCalled();
        });

        it('genera una nueva sesión si la existente tiene menos de seis caracteres', () => {
            localStorage.setItem('carro_session', 'abc');

            vi.spyOn(Math, 'random').mockReturnValue(0.123456789);

            const session = storage.getOrCreate();

            expect(session).toBe('4fzzzxjy');
            expect(localStorage.getItem('carro_session')).toBe(session);
        });

        it('genera una nueva sesión si el almacenamiento está vacío', () => {
            vi.spyOn(Math, 'random').mockReturnValue(0.123456789);

            const session = storage.getOrCreate();

            expect(session).not.toBe('');
            expect(session).toHaveLength(8);
        });
    });

    describe('get', () => {
        it('devuelve la sesión almacenada', () => {
            localStorage.setItem('carro_session', 'session-123');

            expect(storage.get()).toBe('session-123');
        });

        it('devuelve null cuando no existe ninguna sesión', () => {
            expect(storage.get()).toBeNull();
        });
    });

    describe('clear', () => {
        it('elimina la sesión almacenada', () => {
            localStorage.setItem('carro_session', 'session-123');

            storage.clear();

            expect(localStorage.getItem('carro_session')).toBeNull();
            expect(storage.get()).toBeNull();
        });
    });
});
