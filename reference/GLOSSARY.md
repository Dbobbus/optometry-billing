# Optometry Billing & Coding Glossary

Canonical terminology for this workspace. Terms are added here once mastered in practice.

## Claim Structure & Modifiers

**CPT / HCPCS Code**:
A five-character procedure code in Box 24D stating *what* service, exam, or test you performed.
_Avoid_: Diagnosis code, billing reason

**ICD-10-CM Code**:
A diagnosis code in Box 21 (slots A–L) stating *why* the patient needed care today.
_Avoid_: Procedure code, CPT

**Diagnosis Pointer (Box 24E)**:
The letter(s) `A`–`L` attached to a CPT line linking that specific service to the exact ICD-10-CM code(s) that justify it.
_Avoid_: Defaulting everything to A

**Refraction (`92015`)**:
A distinct procedure code for determining refractive state, statutorily excluded by Traditional Medicare (0.00 Work RVU) and billed separately from the medical exam.
_Avoid_: Bundled exam check, free glasses check

**Modifier `-GY`**:
A two-character flag telling Medicare a service (such as `92015`) is statutorily excluded by law so Medicare issues an official denial for a secondary payer.
_Avoid_: `-GA` (for ABN medical-necessity denials), `-25`

**`Z01.00` / `Z01.01` (Routine Eye Exam Codes)**:
ICD-10-CM encounter codes used *only* when a patient presents for a routine wellness check (`Z01.00` normal; `Z01.01` with incidental/refractive findings). Never use on medical insurance claims.
_Avoid_: Primary diagnosis for cataracts, glaucoma, or diabetes visits
