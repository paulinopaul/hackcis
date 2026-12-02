import { describe, expect, it } from 'vitest';
import type { ChatMessage } from './schemas';
import { sanitizarHistorial, sanitizarMensajeEstudiante } from './privacy';

describe('sanitizarMensajeEstudiante', () => {
  it('redacta nombre, DNI, celular y correo del mismo mensaje', () => {
    const r = sanitizarMensajeEstudiante(
      'Me llamo Lucas, DNI 71234567, cel 987654321, lucas@mail.com'
    );
    expect(r.texto).not.toMatch(/Lucas|71234567|987654321|lucas@mail\.com/);
    expect(r.texto).toContain('[NOMBRE]');
    expect(r.texto).toContain('[DNI]');
    expect(r.texto).toContain('[TELÉFONO]');
    expect(r.texto).toContain('[CORREO]');
    expect(r.piiDetectada).toBe(true);
    expect(r.categorias).toEqual(expect.arrayContaining(['nombre', 'dni', 'telefono', 'email']));
  });

  it('redacta teléfonos con prefijo +51 y separadores', () => {
    const r = sanitizarMensajeEstudiante('mi celular es +51 987-654-321');
    expect(r.texto).toContain('[TELÉFONO]');
    expect(r.texto).not.toMatch(/987|654|321/);
  });

  it('redacta URL y usuario de red social', () => {
    const r = sanitizarMensajeEstudiante('mira https://worky.pe/perfil y escríbeme a @lucas_17');
    expect(r.texto).toContain('[ENLACE]');
    expect(r.texto).toContain('[USUARIO]');
    expect(r.texto).not.toMatch(/worky\.pe|lucas_17/);
  });

  it('redacta dirección y colegio declarados', () => {
    const r = sanitizarMensajeEstudiante('vivo en Calle Los Álamos 456, estudio en el colegio San José');
    expect(r.texto).toContain('[DIRECCIÓN]');
    expect(r.texto).toContain('[COLEGIO]');
    expect(r.texto).not.toMatch(/Álamos|San José/);
  });

  it('no toca montos ni años', () => {
    const r = sanitizarMensajeEstudiante('La pensión cuesta S/ 1500 y quiero terminar en 3 años con S/ 800');
    expect(r.texto).toContain('S/ 1500');
    expect(r.texto).toContain('3 años');
    expect(r.texto).toContain('S/ 800');
    expect(r.piiDetectada).toBe(false);
  });

  it('es idempotente sobre texto ya saneado', () => {
    const una = sanitizarMensajeEstudiante(
      'Me llamo Lucas, DNI 71234567, cel 987654321, lucas@mail.com'
    );
    const dos = sanitizarMensajeEstudiante(una.texto);
    expect(dos.texto).toBe(una.texto);
  });
});

describe('sanitizarHistorial', () => {
  it('sanea todos los mensajes y agrega las categorías', () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: 'Mi DNI es 71234567' },
      { role: 'assistant', content: 'Gracias, ¿qué te interesa?' },
      { role: 'user', content: 'Escríbeme a lucas@mail.com' },
    ];
    const r = sanitizarHistorial(messages);
    expect(r.piiDetectada).toBe(true);
    expect(r.categorias).toEqual(expect.arrayContaining(['dni', 'email']));
    expect(r.messages.map((m) => m.content).join(' ')).not.toMatch(/71234567|lucas@mail\.com/);
    expect(r.messages[1].content).toBe('Gracias, ¿qué te interesa?');
  });
});
