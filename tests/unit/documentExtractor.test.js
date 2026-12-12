'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { extractDocumentData } = require('../../server/services/documentExtractor');

test('extracts biomarkers, medication, and provenance from supplied clinical text', async () => {
  const result = await extractDocumentData(
    null,
    'LDL 138 mg/dL, HbA1c 5.8%, Metformin 500mg',
  );
  const ldl = result.extractedEntities.find((entity) => entity.name === 'LDL Cholesterol (Calculated)');
  const hba1c = result.extractedEntities.find((entity) => entity.name === 'Hemoglobin A1c (HbA1c)');

  assert.equal(result.source, 'client-text');
  assert.equal(ldl.value, '138 mg/dL');
  assert.equal(ldl.status, 'Elevated');
  assert.equal(hba1c.status, 'Borderline');
  assert.ok(result.medications.includes('Metformin 500mg'));
  assert.ok(ldl.bbox && ldl.code === 'LOINC 18262-6');
  assert.equal(result.provenanceCount, result.extractedEntities.length);
});

test('returns no invented clinical entities when no text or file is supplied', async () => {
  const result = await extractDocumentData(null, '');

  assert.equal(result.source, 'none');
  assert.equal(result.confidence, 0);
  assert.deepEqual(result.extractedEntities, []);
  assert.deepEqual(result.biomarkers, []);
  assert.equal(result.doctor, '');
  assert.equal(result.diagnosis, '');
});

test('uses supplied text before file-buffer text', async () => {
  const result = await extractDocumentData(
    { originalname: 'synthetic.txt', buffer: Buffer.from('LDL 50 mg/dL') },
    'LDL 121 mg/dL',
  );
  const ldl = result.extractedEntities.find((entity) => entity.name === 'LDL Cholesterol (Calculated)');

  assert.equal(result.source, 'client-text');
  assert.equal(ldl.value, '121 mg/dL');
});

test('detects prescription type and diagnosis from source text', async () => {
  const result = await extractDocumentData(
    { originalname: 'synthetic-rx.txt', buffer: Buffer.from('') },
    'Prescription: Metformin 500mg\nDiagnosis: Type 2 Diabetes',
  );

  assert.equal(result.documentType, 'prescription');
  assert.equal(result.diagnosis, 'Type 2 Diabetes');
  assert.ok(result.medications.includes('Metformin 500mg'));
});
