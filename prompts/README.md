# Prompt Management Framework — ANGARAK (अंगारक)

> **Document ID**: `PRM-00-MGT-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Agent Governance & Task Orchestration

---

## 1. Prompt Management Philosophy

Prompts in ANGARAK are treated as **version-controlled operational specifications**. Every task executed by an autonomous agent or human developer must correspond to a structured prompt document stored within its designated phase directory:

```text
prompts/
├── README.md              # Prompt governance rules (this document)
├── phase1/                # Phase 1: Foundation & Architecture Prompts
├── phase2/                # Phase 2: Scientific Data Acquisition Prompts (Pending authorization)
├── phase3/                # Phase 3: 3D Mars Platform & Visualization Prompts (Planned)
├── phase4/                # Phase 4: Mission Intelligence & Route Engine Prompts (Planned)
└── phase5/                # Phase 5: Validation, Audit & Submission Prompts (Planned)
```

---

## 2. Mandatory Prompt Specification Structure

Every future task prompt MUST define the following eight operational sections:

```markdown
# TASK ID: [e.g. P2-T01] — [Task Title]

## 1. Objective
Concise, single-sentence statement of what this prompt accomplishes.

## 2. Permitted Files
Explicit whitelist of directories and files the agent is authorized to create, edit, or delete.

## 3. Forbidden Actions
Explicit blacklist of prohibited actions (e.g. "Do not download datasets >100 MB", "Do not modify AGENTS.md", "Do not advance to Phase 3").

## 4. Prerequisites & Phase Gate Verification
Verification that previous phase gates and prerequisite tasks have been signed off in STATUS.md.

## 5. Execution Steps
Step-by-step technical implementation instructions.

## 6. Verification & Automated Tests
Exact shell commands the agent must execute to verify its work (e.g. pytest commands, syntax checks, schema validations).

## 7. Status Documentation
Instructions to update STATUS.md with task completion evidence, runtime metrics, and blockers.

## 8. Completion Halt Directive
Explicit instruction to stop completely upon completing the task and wait for human review.
```

---

## 3. Strict Boundary Rules

1. **No Premature Authoring**: Do not author or execute prompts for future unauthorized phases.
2. **One Task at a Time**: Prompts must focus on modular, testable units of work.
3. **Traceability**: All agent turns must cite the active prompt ID in commit messages and status logs.

