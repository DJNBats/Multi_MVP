// Sem base de dados: regras de tipo e tamanho e URLs geradas pelo SDK do Cloudinary (sem rede).
import { describe, it, expect } from 'vitest';
import { detetarFormato, validar } from '#core/files/files.service.js';
import { criarCloudinaryStorage } from '#core/files/storage/cloudinary.js';
import { armazenamento } from '#core/files/storage/index.js';

const MB = 1024 * 1024;
const comCabecalho = (bytes, tamanho = 100) => Buffer.concat([Buffer.from(bytes), Buffer.alloc(tamanho)]);
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPG = [0xff, 0xd8, 0xff, 0xe0];
const PDF = [...Buffer.from('%PDF-1.7')];

const erroDe = (fn) => {
  try {
    fn();
  } catch (e) {
    return { status: e.status, mensagem: e.message };
  }
  return null;
};

describe('files.service: validar', () => {
  it('F01 reconhece JPG, PNG e PDF pela assinatura', () => {
    expect(detetarFormato(comCabecalho(JPG)).mimeType).toBe('image/jpeg');
    expect(detetarFormato(comCabecalho(PNG)).mimeType).toBe('image/png');
    expect(detetarFormato(comCabecalho(PDF)).mimeType).toBe('application/pdf');
    expect(detetarFormato(Buffer.from('não sou uma imagem'))).toBeUndefined();
  });

  it('F02 aplica o tipo, o tamanho e a visibilidade de cada finalidade', () => {
    expect(validar({ buffer: comCabecalho(PDF) }, 'CV').visibilidade).toBe('PRIVADO');
    expect(validar({ buffer: comCabecalho(JPG) }, 'FOTO_ANUNCIO').visibilidade).toBe('PUBLICO');
    expect(validar({ buffer: comCabecalho(PNG) }, 'DOCUMENTO').visibilidade).toBe('PRIVADO');
    expect(erroDe(() => validar({ buffer: comCabecalho(PNG) }, 'CV'))).toEqual({ status: 400, mensagem: 'Só PDF até 5 MB' });
    expect(erroDe(() => validar({ buffer: comCabecalho(PDF) }, 'FOTO_PERFIL')).status).toBe(400);
    expect(erroDe(() => validar({ buffer: comCabecalho(PNG, 2 * MB) }, 'FOTO_PERFIL')).status).toBe(400);
    expect(erroDe(() => validar({ buffer: comCabecalho(PDF, 5 * MB) }, 'CV')).status).toBe(400);
    expect(erroDe(() => validar(undefined, 'CV'))).toEqual({ status: 400, mensagem: 'Falta o ficheiro' });
  });
});

describe('storage', () => {
  it('F03 sem as variáveis do Cloudinary responde 503', () => {
    expect(erroDe(() => armazenamento()).status).toBe(503);
  });

  it('F04 gera a URL pública e a URL assinada dos privados', () => {
    const storage = criarCloudinaryStorage({ cloudName: 'demo', apiKey: '123', apiSecret: 'abc', pasta: 'gp4ano' });
    expect(storage.urlAcesso('gp4ano/foto', { privado: false, formato: 'png' }))
      .toMatch(/^https:\/\/res\.cloudinary\.com\/demo\/image\/upload\/(v1\/)?gp4ano\/foto\.png/);
    const privada = new URL(storage.urlAcesso('gp4ano/cv', { privado: true, formato: 'pdf' }));
    expect(privada.origin + privada.pathname).toBe('https://api.cloudinary.com/v1_1/demo/image/download');
    expect(privada.searchParams.get('type')).toBe('authenticated');
    expect(privada.searchParams.get('signature')).toBeTruthy();
    const validade = Number(privada.searchParams.get('expires_at')) - Date.now() / 1000;
    expect(validade).toBeGreaterThan(290);
    expect(validade).toBeLessThanOrEqual(300);
  });
});
