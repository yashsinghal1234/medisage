'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = process.env.API_URL || 'http://localhost:5000';
const UPLOADS_DIR = path.resolve(__dirname, '../../server/uploads');
const testUser = {
  name: 'Integration Test User',
  email: `integration-${Date.now()}-${crypto.randomBytes(4).toString('hex')}@example.test`,
  password: 'IntegrationTest123!',
};

async function request(path, { method = 'GET', token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: form || (body ? JSON.stringify(body) : undefined),
  });
  let json = null;
  try {
    json = await response.json();
  } catch {
    // File responses and empty responses are validated separately.
  }
  return { response, json };
}

test('Non-AI API integration cases', async (t) => {
  let token = '';
  let documentId = '';
  let familyId = '';

  t.after(async () => {
    if (familyId && token) {
      await request(`/api/family/${familyId}`, { method: 'DELETE', token });
    }
    if (documentId && token) {
      await request(`/api/documents/${documentId}`, { method: 'DELETE', token });
    }
  });

  await t.test('IT-01 health endpoint reports the backend online', async () => {
    const { response, json } = await request('/api/health');
    assert.equal(response.status, 200);
    assert.equal(json.status, 'online');
    assert.equal(json.name, 'MediSage Clinical API');
  });

  await t.test('IT-02 registration rejects invalid input', async () => {
    const { response } = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'x', email: 'not-an-email', password: '123' },
    });
    assert.equal(response.status, 400);
  });

  await t.test('IT-03 registration creates a patient account', async () => {
    const { response, json } = await request('/api/auth/register', {
      method: 'POST',
      body: testUser,
    });
    assert.equal(response.status, 201);
    assert.ok(json.token);
    assert.equal(json.user.role, 'patient');
    token = json.token;
  });

  await t.test('IT-04 login and authenticated profile work', async () => {
    const login = await request('/api/auth/login', {
      method: 'POST',
      body: { email: testUser.email, password: testUser.password },
    });
    assert.equal(login.response.status, 200);
    assert.ok(login.json.token);
    token = login.json.token;

    const profile = await request('/api/auth/profile', { token });
    assert.equal(profile.response.status, 200);
    assert.equal(profile.json.email, testUser.email);
  });

  await t.test('IT-05 protected document listing rejects anonymous access', async () => {
    const { response } = await request('/api/documents');
    assert.equal(response.status, 401);
  });

  await t.test('IT-06 authorized document extraction returns clinical entities', async () => {
    const { response, json } = await request('/api/documents/extract', {
      method: 'POST',
      token,
      body: { textContent: 'LDL 138 mg/dL, HbA1c 5.8%, Serum Creatinine 1.1 mg/dL' },
    });
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(json.extractedEntities));
    assert.ok(json.extractedEntities.length > 0);
  });

  await t.test('IT-07 supported synthetic document uploads and is encrypted', async () => {
    const uploadsBefore = new Set(fs.readdirSync(UPLOADS_DIR));
    const form = new FormData();
    form.append('title', 'Synthetic Integration Lab');
    form.append('documentType', 'lab-report');
    form.append('medications', JSON.stringify(['Atorvastatin']));
    form.append('textContent', 'LDL 138 mg/dL, HbA1c 5.8%, Total Cholesterol 215 mg/dL');
    form.append(
      'file',
      new Blob(['synthetic integration lab report'], { type: 'text/plain' }),
      'integration-report.txt',
    );

    const { response, json } = await request('/api/documents/upload', {
      method: 'POST',
      token,
      form,
    });
    assert.equal(response.status, 201);
    assert.ok(json.document._id);
    assert.equal(json.document.filePath, undefined);
    documentId = json.document._id;

    const storedFiles = fs.readdirSync(UPLOADS_DIR).filter((file) => !uploadsBefore.has(file));
    assert.ok(storedFiles.length > 0);
    const storedBytes = fs.readFileSync(path.join(UPLOADS_DIR, storedFiles[0]));
    assert.equal(storedBytes.subarray(0, 4).toString('ascii'), 'MSV1');
    assert.equal(storedBytes.includes(Buffer.from('synthetic integration lab report')), false);
  });

  await t.test('IT-08 unsupported document upload is rejected', async () => {
    const form = new FormData();
    form.append(
      'file',
      new Blob(['not an executable'], { type: 'application/x-msdownload' }),
      'invalid.exe',
    );
    const { response } = await request('/api/documents/upload', { method: 'POST', token, form });
    assert.equal(response.status, 400);
  });

  await t.test('IT-09 document list and authorized file download work', async () => {
    const list = await request('/api/documents', { token });
    assert.equal(list.response.status, 200);
    assert.ok(list.json.some((document) => document._id === documentId));

    const file = await fetch(`${BASE_URL}/api/documents/${documentId}/file`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(file.status, 200);
    assert.match(await file.text(), /synthetic integration lab report/);

    const anonymousFile = await fetch(`${BASE_URL}/api/documents/${documentId}/file`);
    assert.equal(anonymousFile.status, 401);
  });

  await t.test('IT-10 clinical sandbox flags a known drug interaction', async () => {
    const { response, json } = await request('/api/clinical/sandbox', {
      method: 'POST',
      token,
      body: { medications: ['Telmisartan', 'Ibuprofen'] },
    });
    assert.equal(response.status, 200);
    assert.ok(json.alerts.some((alert) => alert.id === 'INT-002'));
  });

  await t.test('IT-11 dashboard stats and trends return expected structures', async () => {
    const stats = await request('/api/dashboard/stats', { token });
    assert.equal(stats.response.status, 200);
    assert.ok(stats.json.totals);
    assert.ok(Array.isArray(stats.json.latestBiomarkers));

    const trends = await request('/api/dashboard/trends?range=all', { token });
    assert.equal(trends.response.status, 200);
    assert.ok(Array.isArray(trends.json.series));
  });

  await t.test('IT-12 family vault supports create, read, update, and delete', async () => {
    const created = await request('/api/family', {
      method: 'POST',
      token,
      body: { name: 'Synthetic Dependent', relationship: 'child', bloodGroup: 'B-' },
    });
    assert.equal(created.response.status, 201);
    familyId = created.json.member._id;

    const listed = await request('/api/family', { token });
    assert.ok(listed.json.some((member) => member._id === familyId));

    const updated = await request(`/api/family/${familyId}`, {
      method: 'PUT',
      token,
      body: { bloodGroup: 'B+ Positive' },
    });
    assert.equal(updated.response.status, 200);

    const deleted = await request(`/api/family/${familyId}`, { method: 'DELETE', token });
    assert.equal(deleted.response.status, 200);
    familyId = '';
  });

  await t.test('IT-13 FHIR export contains linked patient and clinical resources', async () => {
    const { response, json } = await request('/api/fhir/bundle', { token });
    assert.equal(response.status, 200);
    assert.equal(json.resourceType, 'Bundle');
    assert.equal(json.type, 'document');
    const resourceTypes = new Set((json.entry || []).map((entry) => entry.resource.resourceType));
    assert.ok(resourceTypes.has('Patient'));
    assert.ok(resourceTypes.has('Observation'));
    assert.ok(resourceTypes.has('MedicationStatement'));
  });

  await t.test('IT-14 audit trail records actions and restricts admin verification', async () => {
    const audit = await request('/api/audit/me', { token });
    assert.equal(audit.response.status, 200);
    assert.ok(Array.isArray(audit.json.entries));
    assert.ok(audit.json.entries.length > 0);
    assert.ok(audit.json.entries.every((entry) => typeof entry.hash === 'string'));

    const verify = await request('/api/audit/verify', { token });
    assert.equal(verify.response.status, 403);
  });

  await t.test('IT-15 patient role cannot access the admin console', async () => {
    const { response } = await request('/api/admin/users', { token });
    assert.equal(response.status, 403);
  });

  await t.test('IT-16 CORS, security headers, and unknown-route response work', async () => {
    const dashboard = await fetch(`${BASE_URL}/api/dashboard/stats`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Origin: 'http://localhost:3000',
      },
    });
    assert.equal(dashboard.headers.get('access-control-allow-origin'), 'http://localhost:3000');
    assert.ok(dashboard.headers.get('x-frame-options') || dashboard.headers.get('content-security-policy'));

    const unknown = await request('/api/not-a-route');
    assert.equal(unknown.response.status, 404);
    assert.ok(unknown.json.error);
  });
});
