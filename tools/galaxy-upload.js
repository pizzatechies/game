#!/usr/bin/env node
// Upload a signed APK to Samsung Galaxy Store as an update of an EXISTING app, then submit it for review.
// Uses the Galaxy Store Developer API (Content Publish). Zero dependencies, Node 18+.
//
//   GALAXY_SERVICE_ACCOUNT_ID=... GALAXY_PRIVATE_KEY="$(cat key.pem)" GALAXY_CONTENT_ID=000012345678 \
//     node tools/galaxy-upload.js path/to/app-release.apk
//
// Env:
//   GALAXY_SERVICE_ACCOUNT_ID  Seller Portal > Assistance > API Service > service account ID (scope "publishing")
//   GALAXY_PRIVATE_KEY         that service account's private key (PEM text)
//   GALAXY_CONTENT_ID          the app's 12-digit content ID (Seller Portal app page)
//   GALAXY_GMS                 "N" (default; Pizza Stack uses no Google services) or "Y"
//   GALAXY_KEEP_OLD_BINARIES   "true" to keep earlier binaries instead of deleting them after the new one is added
//   GALAXY_DRY_RUN             "true": authenticate and print the app's status only; change nothing
//   GALAXY_API_BASE / GALAXY_UPLOAD_URL  override endpoints (tests only)
//
// Sequence (Samsung's "Submit an Update" guide): access token -> contentInfo -> contentUpdate (opens an update,
// state REGISTERING) -> upload session + file -> add binary -> delete old binaries -> contentSubmit.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const API = (process.env.GALAXY_API_BASE || 'https://devapi.samsungapps.com').replace(/\/$/, '');
const SA = process.env.GALAXY_SERVICE_ACCOUNT_ID, KEY = process.env.GALAXY_PRIVATE_KEY, ID = process.env.GALAXY_CONTENT_ID;
const GMS = (process.env.GALAXY_GMS || 'N').toUpperCase();
const DRY = process.env.GALAXY_DRY_RUN === 'true', KEEP = process.env.GALAXY_KEEP_OLD_BINARIES === 'true';
const apk = process.argv[2];

const die = m => { console.error('Galaxy Store upload failed: ' + m); process.exit(1); };
if (!SA || !KEY || !ID) die('set GALAXY_SERVICE_ACCOUNT_ID, GALAXY_PRIVATE_KEY and GALAXY_CONTENT_ID');
if (!/^\d{12}$/.test(ID)) die('GALAXY_CONTENT_ID must be the 12-digit content ID');
if (!DRY && (!apk || !fs.existsSync(apk))) die('APK not found: ' + apk);

const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const body = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: SA, scopes: ['publishing'], iat: now, exp: now + 1200 }));
  return body + '.' + b64u(crypto.createSign('RSA-SHA256').update(body).sign(KEY.replace(/\\n/g, '\n')));
}

let token = '';
async function call(method, url, { json, form, auth = true, bearerOnly = false } = {}) {
  const headers = {};
  if (auth || bearerOnly) headers.Authorization = 'Bearer ' + token;
  if (auth) headers['service-account-id'] = SA;
  if (json) headers['Content-Type'] = 'application/json';
  const res = await fetch(url.startsWith('http') ? url : API + url, { method, headers, body: json ? JSON.stringify(json) : form });
  const text = await res.text(); let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { /* not JSON */ }
  return { status: res.status, ok: res.ok, data, text };
}
const okResult = r => r.ok && (!r.data || r.data.resultCode === undefined || r.data.resultCode === '0000');
const show = r => `HTTP ${r.status} ${r.text.slice(0, 400)}`;

(async () => {
  // 1. access token (the JWT is single-use and valid 20 min; the token itself does not expire)
  token = jwt();   // the token request authenticates with the JWT (Authorization: Bearer <jwt>), without service-account-id
  let r = await call('POST', '/auth/accessToken', { json: {}, auth: false, bearerOnly: true });
  token = r.data && r.data.createdItem && r.data.createdItem.accessToken;
  if (!token) die('could not get an access token: ' + show(r) + '\nCheck the service account ID, that the private key matches it, and that it has the "publishing" scope.');
  console.log('authenticated as service account', SA);

  // 2. current app state
  r = await call('GET', '/seller/contentInfo?contentId=' + ID);
  const info = Array.isArray(r.data) ? r.data[0] : r.data;
  if (!r.ok || !info) die('could not read app ' + ID + ': ' + show(r));
  const status = info.contentStatus || info.appStatus;
  const before = (info.binaryList || []).map(b => ({ seq: String(b.binarySeq), versionCode: b.versionCode, versionName: b.versionName }));
  console.log(`app ${ID} "${info.appTitle || ''}" status ${status}; binaries:`, JSON.stringify(before));
  if (DRY) { console.log('dry run: nothing changed'); return; }

  // 3. open an update unless one is already open (REGISTERING = "Updating" in Seller Portal)
  if (status !== 'REGISTERING') {
    const body = { contentId: ID };
    for (const k of ['defaultLanguageCode', 'paid', 'publicationType', 'appTitle']) if (info[k] !== undefined) body[k] = info[k];
    r = await call('POST', '/seller/contentUpdate', { json: body });
    if (!r.ok || (r.data && r.data.errorCode)) die('could not open an update (contentUpdate): ' + show(r) + '\nIf the app is under review, wait for the review to finish.');
    console.log('opened an update:', (r.data && r.data.contentStatus) || 'ok');
  }

  // 4. upload the APK
  r = await call('POST', '/seller/createUploadSessionId');
  if (!r.ok || !r.data || !r.data.sessionId) die('could not create an upload session: ' + show(r));
  const form = new FormData();
  form.append('sessionId', r.data.sessionId);
  form.append('file', new Blob([fs.readFileSync(apk)], { type: 'application/vnd.android.package-archive' }), path.basename(apk));
  r = await call('POST', process.env.GALAXY_UPLOAD_URL || r.data.url || 'https://seller.samsungapps.com/galaxyapi/fileUpload', { form });
  const fileKey = r.data && r.data.fileKey;
  if (!r.ok || !fileKey) die('file upload failed: ' + show(r));
  console.log(`uploaded ${path.basename(apk)} (${r.data.fileSize || fs.statSync(apk).size} bytes)`);

  // 5. register it as a binary, copying device settings from the newest existing binary
  const last = before[before.length - 1];
  const add = { contentId: ID, gms: GMS, filekey: fileKey };
  if (last) add.binarySeqForDeviceInfo = last.seq;
  r = await call('POST', '/seller/v2/content/binary', { json: add });
  if (!okResult(r)) {   // Samsung's user guide shows the same call with query parameters; try that form too
    const q = new URLSearchParams(add).toString();
    const r2 = await call('POST', '/seller/v2/content/binary?' + q);
    if (!okResult(r2)) die('could not add the binary: ' + show(r) + ' / ' + show(r2));
    r = r2;
  }
  const newSeq = r.data && r.data.data && r.data.data.binarySeq;
  console.log('added binary', newSeq || '(seq not returned)');

  // 6. remove the previous binaries so only the new version is offered
  if (!KEEP) for (const b of before) {
    if (newSeq && b.seq === String(newSeq)) continue;
    const d = await call('DELETE', `/seller/v2/content/binary?contentId=${ID}&binarySeq=${b.seq}`);
    console.log(okResult(d) ? `removed old binary ${b.seq} (versionCode ${b.versionCode})` : `warning: could not remove old binary ${b.seq}: ${show(d)}`);
  }

  // 7. submit for review
  r = await call('POST', '/seller/contentSubmit', { json: { contentId: ID } });
  if (!r.ok) die('submit failed: ' + show(r));
  console.log('submitted for review. Samsung e-mails you when the review finishes.');
})().catch(e => die(e.stack || e.message));
