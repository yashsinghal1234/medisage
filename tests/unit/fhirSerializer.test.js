'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildPatientBundle } = require('../../server/services/fhirSerializer');

const makeUser = (overrides = {}) => ({
  _id: 'patient-123',
  name: 'Test Patient',
  email: 'patient@example.test',
  dateOfBirth: '1990-01-02',
  bloodGroup: 'A-',
  allergies: ['Penicillin'],
  ...overrides,
});

test('builds a patient resource with demographics and blood-group extension', () => {
  const bundle = buildPatientBundle({ user: makeUser() });
  const patient = bundle.entry[0].resource;

  assert.equal(bundle.resourceType, 'Bundle');
  assert.equal(bundle.type, 'document');
  assert.equal(patient.resourceType, 'Patient');
  assert.equal(patient.birthDate, '1990-01-02');
  assert.equal(patient.extension[0].valueCodeableConcept.coding[0].code, 'A');
  assert.equal(patient.extension[0].valueCodeableConcept.coding[1].code, 'negative');
});

test('maps supported biomarkers and omits empty or unmapped observations', () => {
  const bundle = buildPatientBundle({
    user: makeUser({ allergies: [] }),
    documents: [{
      documentDate: new Date('2025-01-01T00:00:00.000Z'),
      metadata: {
        biomarkers: [
          { name: 'Hemoglobin A1c (HbA1c)', value: '5.8 %' },
          { name: 'Not mapped', value: '123' },
          { name: 'LDL Cholesterol (Calculated)', value: '' },
        ],
      },
    }],
  });
  const observations = bundle.entry
    .map((entry) => entry.resource)
    .filter((resource) => resource.resourceType === 'Observation');

  assert.equal(observations.length, 1);
  assert.equal(observations[0].code.coding[0].code, '4548-4');
  assert.equal(observations[0].valueString, '5.8 %');
});

test('deduplicates medications and maps known drugs to RxNorm', () => {
  const bundle = buildPatientBundle({
    user: makeUser({ allergies: [] }),
    documents: [{ metadata: { medications: ['Atorvastatin'] } }],
    activeMedications: ['Atorvastatin', 'Unknown medicine'],
  });
  const medications = bundle.entry
    .map((entry) => entry.resource)
    .filter((resource) => resource.resourceType === 'MedicationStatement');

  assert.equal(medications.length, 2);
  assert.equal(
    medications.find((medication) => medication.medicationCodeableConcept.text === 'Atorvastatin')
      .medicationCodeableConcept.coding[0].code,
    '246527',
  );
  assert.equal(
    Object.hasOwn(
      medications.find((medication) => medication.medicationCodeableConcept.text === 'Unknown medicine')
        .medicationCodeableConcept,
      'coding',
    ),
    false,
  );
});

test('links every non-patient resource to the exported patient', () => {
  const bundle = buildPatientBundle({ user: makeUser() });
  const patientId = bundle.entry[0].resource.id;

  for (const { resource } of bundle.entry.slice(1)) {
    const reference = resource.patient || resource.subject;
    assert.equal(reference.reference, `Patient/${patientId}`);
  }
});
