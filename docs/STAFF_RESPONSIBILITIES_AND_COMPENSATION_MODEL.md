# ZannyChat staff responsibilities and compensation model

Status: operating-model proposal; not an employment offer or approved payroll schedule.
Last reviewed: 10 December 2026.

## Operating principles

1. Every staff member receives a written role, scope, reporting line, access profile, expected working hours, escalation path and measurable service standards.
2. Access follows least privilege. A job title does not grant access; the platform's staff role and permission registry controls access.
3. Compensation is funded from the operating budget, not from creator earnings, user wallets, Sparks balances or payout reserves.
4. Pay is processed monthly by bank transfer against an approved payroll register and documented payment reference. Contracted shift or project work may be paid on an agreed schedule.
5. No salary amount is promised until the company has approved a funded operating budget and the staff contract is signed.
6. Staff cannot approve their own salary, expense, payout or access change. Finance preparation and payment approval must be separated.
7. Do not use performance bonuses that reward unsafe moderation, unnecessary account restrictions, payout denials or financial approvals.

## Roles and duties

| Platform role | Core duties | Primary measures | Recommended compensation |
| --- | --- | --- | --- |
| `support_agent` | Respond to user cases, explain account and product issues, follow escalation procedures, maintain accurate case notes and protect private user data. | First response time, resolution quality, customer satisfaction, reopened-case rate and policy compliance. | Fixed monthly salary for regular coverage; agreed shift retainer for limited coverage. |
| `content_moderator` | Review reported posts, channels and media; apply published content rules consistently; escalate severe or ambiguous cases; document decisions. | Review turnaround, decision accuracy, appeal reversal rate and policy compliance. Never use ban volume as a target. | Fixed monthly salary or scheduled shift contract. |
| `trust_safety` | Handle high-risk reports, harassment, impersonation, exploitation and urgent safety escalations; coordinate account safeguards and evidence retention. | Time to triage, quality of case handling, escalation completeness and appeal outcomes. | Fixed salary with an on-call allowance only where formally scheduled. |
| `creator_operations` | Onboard creators, explain LIVE rules and revenue statements, help resolve creator workflow issues and coordinate approved creator programmes. | Creator activation, support quality, retention and programme completion. | Base salary; any growth bonus must be documented, capped and tied to verified non-financial outcomes. |
| `platform_operator` | Monitor LIVE availability, queues, room incidents and operational health; coordinate incident response and communicate service status. | Incident response time, uptime contribution, runbook adherence and incident follow-through. | Fixed salary or agreed shift/on-call contract. |
| `finance_analyst` | Reconcile purchases, provider fees, refunds, creator earnings and finance reports; prepare payout batches and exception reports. | Reconciliation accuracy, close timeliness, exception ageing and audit completeness. | Fixed monthly salary. No commission based on payout volume or approval outcomes. |
| `payout_reviewer` | Verify creator payout profiles through the approved external identity process; separately review each reserved creator withdrawal; inspect masked beneficiary details, confirm eligibility and evidence, approve or reject with a documented reason, monitor provider reconciliation and escalate exceptions. | Review accuracy, turnaround, audit completeness, correct rejection/release handling, reconciliation ageing and appeal quality. | Fixed salary or agreed review retainer. Never commission per approval, payout volume or amount released. |
| `security_admin` | Investigate security events, review privileged sessions and access anomalies, coordinate vulnerability response and protect credentials. | Incident response, remediation completion, access review coverage and control effectiveness. | Fixed salary or specialist contract with a defined scope. |
| `super_admin` | Own platform governance, authorize high-impact access and policy changes, oversee incident escalation and approve operational controls. | Governance quality, risk reduction, audit readiness and delivery of approved objectives. | Founder/executive compensation set separately from staff payroll and approved by the company. |


## Payout reviewer operating procedure

The payout reviewer handles two distinct controls. Verifying a creator's identity profile does **not** approve a withdrawal.

1. **Identity verification:** use the approved external verification provider, record only its name and a non-sensitive case/reference ID, and apply a payout hold when evidence is incomplete or inconsistent. Never enter BVN/NIN values, passwords, bank credentials or identity documents into ZannyChat review notes.
2. **Withdrawal review:** open the restricted Creator Withdrawal Approvals queue. Confirm the creator, exact reserved NGN amount, verified profile state and masked beneficiary details (bank, account name and last four digits). Check for duplicate requests, active holds, disputes or risk alerts.
3. **Decision:** every approval or rejection requires a 10–500 character reason. Approval sends the same reserved payout ID and amount to ZannyPay using the idempotent partner contract. Rejection cancels the request and releases the reserved creator earnings. The decision is recorded in an append-only audit trail.
4. **Reconciliation:** monitor pending/processing items and provider reversals. An uncertain provider response must remain pending for reconciliation; never submit a replacement payout or manually mark a transfer paid.
5. **Escalation:** send beneficiary mismatches, sanctions/KYC concerns, duplicate references, insufficient provider float, chargebacks and unexplained ledger differences to Finance/Trust & Safety. A reviewer cannot review their own creator payout, change revenue-share policy, fund the settlement float, edit provider credentials or approve their own staff access.

Payout reviewers do not hold or receive creator funds. Their compensation is fixed salary or an agreed retainer, independent of approval rate, number of cases, payout amount or creator revenue.

## Payment structure

### Regular employees
- Monthly gross salary, stated in the employment agreement and paid on the agreed payroll date.
- Statutory deductions and employer obligations handled according to the applicable Nigerian employment and tax rules.
- Payslip or written pay statement, attendance/leave record and approved expense reimbursement process.
- Salary review on a documented schedule, not informal promises.

### Contractors and shift-based staff
- Written scope, deliverables, coverage hours, rate, invoice requirements, acceptance criteria and termination terms.
- Pay only for approved work or shifts recorded in the roster.
- Do not classify a continuing employee as a contractor merely to avoid employment obligations.

### Bonuses
- Optional, budgeted and written in advance.
- Suitable for verified creator programme growth or product delivery outcomes, subject to quality and conduct gates.
- Not suitable for moderation volume, number of users banned, payout approval volume, refund denials or security incident counts.

## Finance and approval controls

- The finance analyst prepares payroll and supporting reconciliation.
- A separate authorized approver signs off the payroll register before payment.
- Changes to bank details require independent confirmation and an audit record.
- No staff member may approve their own pay, reimbursement or vendor payment.
- Creator revenue-share, creator payout reserves, user balances and staff payroll remain separate ledgers.
- Payout reviewers can verify identity only; they do not initiate transfers unless a separately approved permission and workflow explicitly authorizes that action.

## Hiring and onboarding checklist

- [ ] Approved role, responsibilities and reporting manager.
- [ ] Funded salary/contract budget and signed written agreement.
- [ ] Identity and reference checks appropriate to the role.
- [ ] Staff invitation through Crown Access and independent admin credentials.
- [ ] Least-privilege role and permissions confirmed.
- [ ] Security, privacy, moderation and escalation training completed.
- [ ] Working hours, response expectations and leave/on-call arrangements recorded.
- [ ] Review date and performance measures agreed.

## Current implementation boundary

The platform has Crown Access staff invitations and a role/permission registry. This document defines the operating model only. A payroll ledger, payslip generation, salary approvals, tax calculations and bank-payment automation are not yet implemented. Do not represent them as available in the admin dashboard until they are built, tested and approved.

No salary figures are included because the funded operating budget, staffing locations, employment types and hours have not yet been approved.
