import assert from "node:assert/strict";
import test from "node:test";
import { canAccessClinicSection, isAllowedClinicMembership } from "./role-policy.ts";

test("platform super admin does not inherit clinic access", () => {
  assert.equal(canAccessClinicSection("super_admin", "dashboard"), false);
  assert.equal(canAccessClinicSection("super_admin", "invoices"), false);
});

test("clinic administrators can reach clinic modules", () => {
  for (const role of ["org_owner", "org_admin", "clinic_admin"]) {
    assert.equal(canAccessClinicSection(role, "invoices"), true);
    assert.equal(canAccessClinicSection(role, "employees"), true);
  }
});

test("doctors and receptionists have narrower clinic sections", () => {
  assert.equal(canAccessClinicSection("doctor", "patients"), true);
  assert.equal(canAccessClinicSection("doctor", "prescriptions"), true);
  assert.equal(canAccessClinicSection("doctor", "invoices"), false);
  assert.equal(canAccessClinicSection("receptionist", "appointments"), true);
  assert.equal(canAccessClinicSection("receptionist", "laboratory"), false);
  assert.equal(canAccessClinicSection("receptionist", "invoices"), false);
});

test("patients cannot enter clinic modules", () => {
  assert.equal(canAccessClinicSection("patient", "dashboard"), false);
  assert.equal(canAccessClinicSection("patient", "patients"), false);
});

test("clinic membership must match the authenticated role", () => {
  assert.equal(isAllowedClinicMembership("doctor", "org_owner", ["doctor", "org_owner"]), false);
  assert.equal(isAllowedClinicMembership("org_owner", "doctor", ["doctor", "org_owner"]), false);
  assert.equal(isAllowedClinicMembership("doctor", "doctor", ["doctor"]), true);
  assert.equal(isAllowedClinicMembership("super_admin", "super_admin", ["super_admin"]), false);
});
