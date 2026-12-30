// /api/files com a base em memória e um armazenamento falso no lugar do Cloudinary.
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { arrancar, conta, sessao } from './ajuda.js';

const MB = 1024 * 1024;
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(200)]);
const pdf = Buffer.from('%PDF-1.4\nconteúdo de teste\n%%EOF');

// Guarda em memória o que iria para o Cloudinary.
const guardados = new Map();
let contador = 0;
const falso = {
  async carregar(_buffer, { privado }) {
    const publicId = `teste/${(contador += 1)}`;
    guardados.set(publicId, { privado });
    return { publicId };
  },
  async apagar(publicId) {
    guardados.delete(publicId);
  },
  urlAcesso: (publicId, { privado, formato }) => `https://falso/${privado ? 'privado' : 'publico'}/${publicId}.${formato}`,
};

let app;
let parar;
let definirArmazenamento;
let dono;
let outro;
beforeAll(async () => {
  ({ app, parar } = await arrancar());
  // Depois do arrancar(): o env.js tem de ler as variáveis dos testes.
  ({ definirArmazenamento } = await import('#core/files/storage/index.js'));
  definirArmazenamento(falso);
  await mongoose.model('File').init();
  dono = await sessao(app, conta({ email: 'dono@exemplo.cv' }));
  outro = await sessao(app, conta({ email: 'outro@exemplo.cv', papel: 'PROPRIETARIO' }));
}, 180_000);
afterAll(() => parar?.());

const enviar = (agente, finalidade, buffer, nome) =>
  agente.post('/api/files').field('finalidade', finalidade).attach('ficheiro', buffer, nome);

describe('/api/files', () => {
  let foto;
  let cv;

  it('F05 sem sessão dá 401', async () => {
    expect((await request(app).post('/api/files')).status).toBe(401);
  });

  it('F06 carrega a foto de perfil e regista a ação', async () => {
    const res = await enviar(dono, 'FOTO_PERFIL', png, 'foto.png');
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ finalidade: 'FOTO_PERFIL', tipo: 'IMAGEM', mimeType: 'image/png', visibilidade: 'PUBLICO' });
    foto = res.body;
    const doc = await mongoose.connection.collection('files').findOne({ _id: new mongoose.Types.ObjectId(foto.id) });
    expect(guardados.get(doc.publicId)).toEqual({ privado: false });
    const acao = await mongoose.connection.collection('audit_logs').findOne({ acao: 'FICHEIRO_CARREGADO' });
    expect(acao.alvoTipo).toBe('File');
  });

  it('F07 recusa ficheiro com tipo real errado, acima do limite ou sem finalidade válida', async () => {
    const antes = guardados.size;
    const falsoPng = await enviar(dono, 'FOTO_PERFIL', Buffer.from('texto qualquer'), 'foto.png');
    expect(falsoPng.status).toBe(400);
    expect(falsoPng.body.erro).toBe('Só imagens JPG ou PNG até 2 MB');
    const grande = await enviar(dono, 'CV', Buffer.concat([pdf, Buffer.alloc(5 * MB)]), 'cv.pdf');
    expect(grande.body.erro).toBe('Ficheiro acima de 5 MB');
    expect((await enviar(dono, 'OUTRA', png, 'foto.png')).status).toBe(400);
    expect((await dono.post('/api/files').field('finalidade', 'CV')).body.erro).toBe('Falta o ficheiro');
    expect(guardados.size).toBe(antes);
  });

  it('F08 uma nova foto de perfil substitui a antiga', async () => {
    const antiga = await mongoose.connection.collection('files').findOne({ _id: new mongoose.Types.ObjectId(foto.id) });
    const res = await enviar(dono, 'FOTO_PERFIL', png, 'nova.png');
    expect(res.status).toBe(201);
    const fotos = await mongoose.connection.collection('files').countDocuments({ finalidade: 'FOTO_PERFIL' });
    expect(fotos).toBe(1);
    expect(guardados.has(antiga.publicId)).toBe(false);
    foto = res.body;
  });

  it('F09 o CV é privado: só o dono o abre, por URL assinada', async () => {
    const res = await enviar(dono, 'CV', pdf, 'cv.pdf');
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ tipo: 'PDF', visibilidade: 'PRIVADO' });
    cv = res.body;
    const aberto = await dono.get(`/api/files/${cv.id}`);
    expect(aberto.body.url).toMatch(/^https:\/\/falso\/privado\/.+\.pdf$/);
    expect((await outro.get(`/api/files/${cv.id}`)).status).toBe(403);
    expect((await outro.get(`/api/files/${foto.id}`)).body.url).toMatch(/\/publico\/.+\.png$/);
    expect((await dono.get('/api/files/nao-e-um-id')).status).toBe(404);
  });

  it('F10 só o dono elimina, e o ficheiro sai do armazenamento', async () => {
    expect((await outro.delete(`/api/files/${cv.id}`)).status).toBe(403);
    const { publicId } = await mongoose.connection.collection('files').findOne({ _id: new mongoose.Types.ObjectId(cv.id) });
    expect((await dono.delete(`/api/files/${cv.id}`)).status).toBe(204);
    expect((await dono.get(`/api/files/${cv.id}`)).status).toBe(404);
    expect(guardados.has(publicId)).toBe(false);
  });

  it('F11 sem o Cloudinary configurado responde 503', async () => {
    definirArmazenamento(undefined);
    expect((await enviar(dono, 'FOTO_ANUNCIO', png, 'casa.png')).status).toBe(503);
    definirArmazenamento(falso);
  });
});

describe('/api/files: Administrador e falhas', () => {
  const ficheiros = () => mongoose.connection.collection('files');
  const donoDe = async (agente) => new mongoose.Types.ObjectId((await agente.get('/api/me')).body.id);

  // Para as falhas esperadas: apanha o erro que o errorHandler escreve no log.
  async function semLog(fn) {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      return await fn();
    } finally {
      log.mockRestore();
    }
  }

  it('F12 o Administrador abre e elimina um ficheiro privado de outra conta', async () => {
    // O Administrador não se regista: a conta é criada na instalação.
    const admin = await sessao(app, conta({ email: 'admin@exemplo.cv' }));
    await mongoose.connection.collection('users').updateOne({ email: 'admin@exemplo.cv' }, { $set: { papel: 'ADMINISTRADOR' } });
    const { body: cv } = await enviar(dono, 'CV', pdf, 'cv.pdf');

    expect((await admin.get(`/api/files/${cv.id}`)).body.url).toMatch(/\/privado\//);
    expect((await admin.delete(`/api/files/${cv.id}`)).status).toBe(204);
    const acao = await mongoose.connection.collection('audit_logs').findOne({ acao: 'FICHEIRO_ELIMINADO', alvoId: new mongoose.Types.ObjectId(cv.id) });
    expect(acao.atorId).toEqual(await donoDe(admin));
  });

  it('F13 se o armazenamento falhar dá 500 e não guarda metadados', async () => {
    const antes = await ficheiros().countDocuments();
    vi.spyOn(falso, 'carregar').mockRejectedValueOnce(new Error('Cloudinary em baixo'));
    const res = await semLog(() => enviar(dono, 'CV', pdf, 'cv.pdf'));
    expect(res.status).toBe(500);
    expect(await ficheiros().countDocuments()).toBe(antes);
  });

  it('F14 se os metadados falharem, o ficheiro não fica perdido no armazenamento', async () => {
    const antes = guardados.size;
    vi.spyOn(mongoose.model('File'), 'create').mockRejectedValueOnce(new Error('base em baixo'));
    const res = await semLog(() => enviar(dono, 'CV', pdf, 'cv.pdf'));
    expect(res.status).toBe(500);
    expect(guardados.size).toBe(antes);
  });
});
