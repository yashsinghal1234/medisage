'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  classifyMedications,
  evaluateInteractionProfile,
} = require('../../server/services/interactionEngine');

test('classifies normalized trade names and reports unknown medications', () => {
  const classified = classifyMedications(['  Telma40 ', 'unlisted medicine']);

  assert.deepEqual(classified[0].classes, ['arb']);
  assert.equal(classified[0].normalizedName, 'telma40');
  assert.equal(classified[1].unclassified, true);
});

test('detects an NSAID and ARB interaction regardless of medication order', () => {
  for (const medications of [
    ['Telmisartan', 'Ibuprofen'],
    ['Ibuprofen', 'Telmisartan'],
  ]) {
    const result = evaluateInteractionProfile({ medications });
    const alerts = result.alerts.filter((alert) => alert.id === 'INT-002');

    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].severity, 'critical');
    assert.match(result.summary.overallRisk, /HIGH RISK/);
  }
});

test('applies the metformin renal rule at the correct eGFR boundary', () => {
  const belowBoundary = evaluateInteractionProfile({
    medications: ['metformin'],
    egfr: 44,
  });
  const atBoundary = evaluateInteractionProfile({
    medications: ['metformin'],
    egfr: 45,
  });

  assert.ok(belowBoundary.alerts.some((alert) => alert.id === 'COND-002'));
  assert.ok(!atBoundary.alerts.some((alert) => alert.id === 'COND-002'));
});

test('flags a medication in a known allergy class', () => {
  const result = evaluateInteractionProfile({
    medications: ['amoxicillin'],
    allergies: ['penicillin'],
  });

  assert.ok(result.alerts.some((alert) => alert.id === 'ALR-001'));
});

test('reports duplicate and unclassified medications without dropping either', () => {
  const result = evaluateInteractionProfile({
    medications: ['unlisted medicine', 'Atorvastatin', 'ATORVASTATIN'],
  });

  assert.deepEqual(result.summary.unclassified, ['unlisted medicine']);
  assert.ok(result.alerts.some((alert) => alert.type === 'duplicate'));
  assert.equal(result.summary.totalMedications, 3);
});
