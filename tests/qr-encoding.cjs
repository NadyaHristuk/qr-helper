const assert = require('node:assert/strict');
const { test } = require('node:test');
const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const QRCode = require('qrcode');
const { NextRequest } = require('next/server');

// Compile actual TS handlers and helpers with isolated in-memory persistence.
function loader(mocks = {}) {
  const cache = new Map();
  const root = path.resolve(__dirname, '..');
  function compile(filename) {
    const absolute = path.resolve(root, filename);
    if (cache.has(absolute)) return cache.get(absolute).exports;
    const mod = new Module(absolute, module);
    mod.filename = absolute;
    mod.paths = Module._nodeModulePaths(path.dirname(absolute));
    cache.set(absolute, mod);
    const nativeRequire = mod.require.bind(mod);
    mod.require = name => {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      const local = name.startsWith('@/') ? path.resolve(root, name.slice(2)) :
        name.startsWith('.') ? path.resolve(path.dirname(absolute), name) : null;
      if (local) {
        const candidate = [local, local + '.ts'].find(p => fs.existsSync(p) && fs.statSync(p).isFile());
        if (candidate?.endsWith('.ts')) return compile(candidate);
      }
      return nativeRequire(name);
    };
    mod._compile(ts.transpileModule(fs.readFileSync(absolute, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText, absolute);
    return mod.exports;
  }
  return compile;
}
const load = loader();
const payloads = load('lib/qr/payloads.ts');
const { inspectQr, QrEncodingError, QR_RENDER_OPTIONS } = load('lib/qr/encoding.ts');

test('preflight preserves valid URL, Unicode Wi-Fi, SMS, vCard and numeric payloads and reports actual module count', () => {
  for (const [type, value] of [
    ['site', 'example.com/menu'],
    ['wifi', {ssid: 'Гості;Cafe', password: 'a:b'}],
    ['sms', {phone: '+380501234567', message: 'Привіт!'}],
    ['vcard', {name: 'Олена', company: 'Приклад'}],
    ['promo', '1'.repeat(2000)],
  ]) {
    const checked = inspectQr(type, value);
    assert.equal(checked.payload, payloads.buildPayload(type, value));
    assert.equal(checked.moduleCount, QRCode.create(checked.payload, {errorCorrectionLevel:'M'}).modules.size);
    assert.ok(checked.moduleCount >= 21 && checked.moduleCount <= 177);
  }
});
test('valid format but unencodable URL and structured content fail with safe validation errors', () => {
  for (const [type, value] of [
    ['site', 'https://example.com/' + 'я'.repeat(1000)],
    ['vcard', {name: 'Example', notes: '😀'.repeat(1000)}],
    ['sms', {phone: '+380501234567', message: 'я'.repeat(2000)}],
    ['promo', '1'.repeat(2001)],
  ]) {
    assert.ok(payloads.buildPayload(type, value));
    assert.throws(() => inspectQr(type, value), err => err instanceof QrEncodingError &&
      err instanceof payloads.PayloadError && !err.message.includes('example.com'));
  }
});
test('invalid and disabled payload formats remain PayloadError', () => {
  for (const [type, value] of [['site','javascript:alert(1)'],['wifi',{ssid:''}],['privat24','example']]) {
    assert.throws(() => inspectQr(type, value), err => err instanceof payloads.PayloadError && !(err instanceof QrEncodingError));
  }
});
test('PNG dimensions include a four-module quiet zone at the shared correction level', async () => {
  const {payload, moduleCount} = inspectQr('site', 'https://example.com/');
  const scale = 8;
  const png = await QRCode.toBuffer(payload, {...QR_RENDER_OPTIONS, scale});
  assert.equal(png.readUInt32BE(16), (moduleCount + 8) * scale);
  assert.equal(png.readUInt32BE(20), (moduleCount + 8) * scale);
});

const post = (route, body) => new NextRequest('http://localhost' + route, {
  method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body),
});
test('QR endpoint returns 400 for unencodable content and uncached PNG for valid content', async () => {
  const {POST} = loader()('app/api/qr/route.ts');
  const rejected = await POST(post('/api/qr', {type:'vcard',value:{name:'Example',notes:'😀'.repeat(1000)}}));
  assert.equal(rejected.status, 400);
  assert.equal(rejected.headers.get('cache-control'), 'no-store');
  assert.doesNotMatch(await rejected.text(), /Example|😀/);
  const valid = await POST(post('/api/qr',{type:'site',value:'https://example.com/',scale:8}));
  assert.equal(valid.status, 200);
  assert.equal(valid.headers.get('content-type'),'image/png');
  const png = Buffer.from(await valid.arrayBuffer());
  assert.equal(png.readUInt32BE(16), (inspectQr('site','https://example.com/').moduleCount + 8) * 8);
});
test('order endpoint rejects impossible QR before persistence and accepts valid order unchanged', async () => {
  let creates = 0;
  const {POST} = loader({'@/lib/db':{prisma:{order:{create:async ({data})=>{
    creates++; return {id:'demo-order',status:data.status,priceKop:data.priceKop};
  }}}}})('app/api/orders/route.ts');
  const base = {customer:{name:'Demo',phone:'+380501234567',city:'Demo'},template:'standard',deliveryMethod:'pickup'};
  const invalid = await POST(post('/api/orders',{...base,items:[
    {type:'site',value:'https://example.com/'},
    {type:'vcard',value:{name:'Demo',notes:'😀'.repeat(1000)}},
  ]}));
  assert.equal(invalid.status,400);
  assert.equal(creates,0);
  const valid = await POST(post('/api/orders',{...base,items:[{type:'site',value:'https://example.com/'}]}));
  assert.equal(valid.status,201);
  assert.equal(creates,1);
  assert.deepEqual(await valid.json(), {id:'demo-order',priceKop:100,status:'created'});
});
