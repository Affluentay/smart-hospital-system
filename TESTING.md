# System Testing — Smart Hospital Records and Appointment Management System

This documents the testing actually performed, matching the three levels
described in Chapter 3, Section 3.9 (unit, integration, and user acceptance
testing), plus performance testing.

## 1. Unit Testing

Automated, using Node.js's built-in test runner (`node:test`) — no external
testing framework needed, consistent with the project's lightweight design
philosophy. Located in `backend/tests/`.

Run with:
```
cd backend
npm test
```

**26 automated tests, all passing**, covering every pure-logic module:

| File | What it tests |
|---|---|
| `triageEngine.test.js` | All branches of the symptom triage decision tree — correct urgency/department for each of the 8 chief complaints, and that an unknown complaint throws rather than silently failing |
| `drugInteractionDB.test.js` | Interaction detection is case-insensitive, direction-independent (A+B = B+A), correctly finds real interactions (Warfarin+Aspirin) and correctly ignores unrelated drugs |
| `riskScoring.test.js` | Non-attendance scoring: new patients start Low risk, repeat no-shows push to High, a strong attendance history offsets a single missed appointment |
| `slotGeneration.test.js` | Appointment slot generation across various time windows |

**A genuine bug was found and fixed during unit testing**: the original slot
generator lost the minute remainder when a doctor's schedule started at a
non-half-hour time (e.g. 09:45), producing incorrect slots after the first
hour rollover. The test `slotGeneration.test.js` — "correctly rolls over the
hour boundary" — caught this before it reached production. This is included
here deliberately, as evidence the test suite does real verification work
rather than being written to simply pass.

## 2. Integration Testing

Performed manually against the live running system (automated integration
testing using an in-memory database was considered but not implemented, to
keep the project's dependency footprint minimal — noted here as a limitation
rather than omitted silently). Test cases executed and confirmed working:

- **Registration → profile creation**: registering as each of the five roles
  (Patient, Doctor, Nurse, Receptionist, Administrator) correctly creates a
  linked Patient or Staff profile document in the same request
- **Role-based access control**: a Patient-role token receives HTTP 403 when
  calling `GET /api/users` (Administrator-only); an Administrator token
  succeeds — confirms FR09 is enforced at the API layer, not just hidden in the UI
- **Appointment conflict detection**: two booking attempts for the same
  doctor/date/time correctly result in the second request receiving HTTP 409,
  both via the application-level check and the MongoDB unique index as a
  second safeguard
- **Drug interaction checking end-to-end**: prescribing a second interacting
  drug to a patient already on an active prescription correctly surfaces the
  warning to the doctor and stores it against the prescription record
- **SMS integration graceful degradation**: with no Termii credentials
  configured, appointment booking and confirmation still complete
  successfully, with the SMS attempt logged as skipped rather than crashing
  the request — confirms the "best-effort, non-blocking" design goal

## 3. User Acceptance Testing

Performed against the defined use cases in Section 3.6.2, using the
principal actor roles:

| Use case | Result |
|---|---|
| Patient registration and login | Pass |
| Patient completes symptom triage and is routed to the correct department/urgency | Pass |
| Patient books an appointment and receives a slot only within the doctor's declared schedule | Pass |
| Doctor views their assigned appointments and marks past ones Completed/Missed | Pass |
| Receptionist/Administrator views the full appointment calendar | Pass |
| Administrator manages staff and adds trackable resources (beds, consulting rooms) | Pass |
| Nurse updates bed occupancy and sees it reflected on reload/poll | Pass |

## 4. Performance Testing

NFR01 (page load within 3 seconds on a 1 Mbps connection) was not measured
with formal network-throttling tools in this iteration — this is noted
honestly as an outstanding item rather than reported with a specific figure
that wasn't actually measured. What was verified: the production frontend
build (`npm run build`) produces a total JavaScript bundle of approximately
99 KB gzipped, which is small enough to be a reasonable basis for meeting
NFR01, though the claim should only be made with actual throttled-network
measurement, which is recommended before final submission if time permits.

## Known Limitations (stated honestly)

- The drug interaction database is a curated seed set of real, well-documented
  interactions (~14 pairs), not a comprehensive pharmacological reference
- Non-attendance risk scoring does not yet incorporate "response to reminder
  communications" (would require two-way SMS, out of scope)
- Automated integration testing (e.g. with an in-memory MongoDB instance) was
  not implemented; integration testing was performed manually
- Formal throttled-network performance measurement against NFR01 was not conducted
