# Test Plan - Account Management System

## Overview
This test plan covers all business logic and operational functionality of the Account Management System. It is designed to validate system behavior against business requirements and will serve as the basis for unit and integration tests in the Node.js migration.

**Application Under Test:** Account Management System (COBOL)  
**Version:** 1.0  
**Test Plan Version:** 1.0  
**Date:** February 11, 2026  
**Purpose:** Validate business logic before migration to Node.js

---

## Test Scope
- Account initialization and balance management
- Credit operations
- Debit operations with funds validation
- Balance inquiry operations
- User interface and menu navigation
- Business rule enforcement
- Data persistence within session
- Boundary and edge case validation

---

## Test Cases

### 1. Account Initialization

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-INIT-001 | Verify initial account balance on first view | Application started for first time | 1. Start application<br>2. Select option 1 (View Balance) | System displays balance of $1,000.00 | | | Initial balance as per business rule |
| TC-INIT-002 | Verify account starts with valid numeric balance | Application started for first time | 1. Start application<br>2. View balance<br>3. Verify format is numeric with 2 decimal places | Balance displayed as 001000.00 (6 digits + 2 decimals) | | | Format: PIC 9(6)V99 |

---

### 2. View Balance Operations

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-VIEW-001 | View balance on fresh account | Account initialized with $1,000.00 | 1. Select option 1 (View Balance) | System displays "Current balance: 001000.00" | | | Read operation from DataProgram |
| TC-VIEW-002 | View balance after credit transaction | Account has been credited $250.00 | 1. Credit $250.00<br>2. Select option 1 (View Balance) | System displays "Current balance: 001250.00" | | | Verify balance reflects previous transaction |
| TC-VIEW-003 | View balance after debit transaction | Account has been debited $100.00 | 1. Debit $100.00<br>2. Select option 1 (View Balance) | System displays current balance minus $100.00 | | | Verify balance reflects previous transaction |
| TC-VIEW-004 | View balance multiple times in succession | Account initialized | 1. View Balance<br>2. View Balance again<br>3. View Balance again | Same balance displayed each time without change | | | No side effects from read operations |

---

### 3. Credit Account Operations

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-CREDIT-001 | Credit account with valid amount | Account balance: $1,000.00 | 1. Select option 2 (Credit Account)<br>2. Enter amount: 500.00 | System displays "Amount credited. New balance: 001500.00" | | | Basic credit operation |
| TC-CREDIT-002 | Credit account with small amount | Account balance: $1,000.00 | 1. Select option 2<br>2. Enter amount: 0.01 | New balance: $1,000.01<br>Success message displayed | | | Minimum valid credit amount |
| TC-CREDIT-003 | Credit account with decimal amount | Account balance: $1,000.00 | 1. Select option 2<br>2. Enter amount: 123.45 | New balance: $1,123.45<br>Success message displayed | | | Verify decimal precision |
| TC-CREDIT-004 | Credit account with large valid amount | Account balance: $1,000.00 | 1. Select option 2<br>2. Enter amount: 998999.99 | New balance: $999,999.99<br>Success message displayed | | | Maximum balance limit |
| TC-CREDIT-005 | Multiple credit transactions in sequence | Account balance: $1,000.00 | 1. Credit $100.00<br>2. Credit $200.00<br>3. Credit $300.00<br>4. View Balance | Final balance: $1,600.00 | | | Balance persists across multiple operations |
| TC-CREDIT-006 | Credit with zero amount | Account balance: $1,000.00 | 1. Select option 2<br>2. Enter amount: 0.00 | Balance remains $1,000.00<br>Success message displayed | | | Edge case: zero credit |
| TC-CREDIT-007 | Credit exceeding maximum balance | Account balance: $999,000.00 | 1. Select option 2<br>2. Enter amount: 1000.00 | System behavior based on implementation (overflow or error) | | | Test boundary condition |
| TC-CREDIT-008 | Credit with amount having more than 2 decimals | Account balance: $1,000.00 | 1. Select option 2<br>2. Enter amount: 100.999 | System truncates or rounds to 2 decimals | | | Verify decimal handling |

---

### 4. Debit Account Operations - Sufficient Funds

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-DEBIT-001 | Debit account with sufficient funds | Account balance: $1,000.00 | 1. Select option 3 (Debit Account)<br>2. Enter amount: 250.00 | System displays "Amount debited. New balance: 000750.00" | | | Basic debit operation |
| TC-DEBIT-002 | Debit exact account balance | Account balance: $1,000.00 | 1. Select option 3<br>2. Enter amount: 1000.00 | New balance: $0.00<br>Success message displayed | | | Boundary: debit entire balance |
| TC-DEBIT-003 | Debit with small amount | Account balance: $1,000.00 | 1. Select option 3<br>2. Enter amount: 0.01 | New balance: $999.99<br>Success message displayed | | | Minimum valid debit amount |
| TC-DEBIT-004 | Debit with decimal amount | Account balance: $1,000.00 | 1. Select option 3<br>2. Enter amount: 123.45 | New balance: $876.55<br>Success message displayed | | | Verify decimal precision |
| TC-DEBIT-005 | Multiple debit transactions in sequence | Account balance: $1,000.00 | 1. Debit $100.00<br>2. Debit $200.00<br>3. Debit $300.00<br>4. View Balance | Final balance: $400.00 | | | Balance persists across multiple operations |
| TC-DEBIT-006 | Debit leaving minimum balance | Account balance: $500.00 | 1. Select option 3<br>2. Enter amount: 500.00 | New balance: $0.00<br>Success message displayed | | | Reduce balance to zero |

---

### 5. Debit Account Operations - Insufficient Funds

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-DEBIT-INSUF-001 | Debit exceeding current balance | Account balance: $1,000.00 | 1. Select option 3 (Debit Account)<br>2. Enter amount: 1500.00 | System displays "Insufficient funds for this debit."<br>Balance remains $1,000.00 | | | Core business rule validation |
| TC-DEBIT-INSUF-002 | Debit from zero balance | Account balance: $0.00 | 1. Select option 3<br>2. Enter amount: 0.01 | System displays "Insufficient funds for this debit."<br>Balance remains $0.00 | | | Prevent negative balance |
| TC-DEBIT-INSUF-003 | Debit one cent over balance | Account balance: $100.00 | 1. Select option 3<br>2. Enter amount: 100.01 | System displays "Insufficient funds for this debit."<br>Balance remains $100.00 | | | Boundary: just over limit |
| TC-DEBIT-INSUF-004 | Multiple insufficient debit attempts | Account balance: $50.00 | 1. Attempt debit $100.00 (fail)<br>2. Attempt debit $75.00 (fail)<br>3. View Balance | Balance remains $50.00<br>Each attempt shows error message | | | Failed debits don't affect balance |
| TC-DEBIT-INSUF-005 | Insufficient funds with large amount | Account balance: $1,000.00 | 1. Select option 3<br>2. Enter amount: 999999.99 | System displays "Insufficient funds for this debit."<br>Balance remains $1,000.00 | | | Large amount validation |

---

### 6. Mixed Transaction Operations

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-MIX-001 | Credit followed by debit (sufficient) | Account balance: $1,000.00 | 1. Credit $500.00<br>2. Debit $300.00<br>3. View Balance | Final balance: $1,200.00 | | | Mixed operations with success |
| TC-MIX-002 | Debit followed by credit | Account balance: $1,000.00 | 1. Debit $200.00<br>2. Credit $150.00<br>3. View Balance | Final balance: $950.00 | | | Verify operation order matters |
| TC-MIX-003 | Credit, debit (insufficient), credit | Account balance: $1,000.00 | 1. Credit $100.00 (balance: $1,100)<br>2. Debit $1,500 (fail, balance: $1,100)<br>3. Credit $200.00<br>4. View Balance | Final balance: $1,300.00<br>Failed debit doesn't affect subsequent operations | | | Failed operations don't break flow |
| TC-MIX-004 | Series of small transactions | Account balance: $1,000.00 | 1. Credit $10.50<br>2. Debit $5.25<br>3. Credit $3.75<br>4. Debit $8.00<br>5. View Balance | Final balance: $1,001.00 | | | Multiple small transactions with decimals |
| TC-MIX-005 | Reduce to zero, then credit, then debit | Account balance: $1,000.00 | 1. Debit $1,000.00 (balance: $0)<br>2. Credit $500.00 (balance: $500)<br>3. Debit $250.00<br>4. View Balance | Final balance: $250.00 | | | Recovery from zero balance |
| TC-MIX-006 | Complex transaction sequence | Account balance: $1,000.00 | 1. View Balance<br>2. Credit $250<br>3. View Balance<br>4. Debit $100<br>5. View Balance<br>6. Credit $50<br>7. View Balance | Balance increases/decreases correctly at each step<br>Final: $1,200.00 | | | Interleaved view operations |

---

### 7. Menu Navigation and User Interface

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-UI-001 | Display initial menu | Application started | 1. Start application | Menu displays with options 1-4:<br>1. View Balance<br>2. Credit Account<br>3. Debit Account<br>4. Exit | | | Menu structure validation |
| TC-UI-002 | Select valid menu option 1 | Application running | 1. Enter choice: 1 | System executes View Balance<br>Returns to menu after operation | | | Menu option 1 routing |
| TC-UI-003 | Select valid menu option 2 | Application running | 1. Enter choice: 2 | System executes Credit Account<br>Returns to menu after operation | | | Menu option 2 routing |
| TC-UI-004 | Select valid menu option 3 | Application running | 1. Enter choice: 3 | System executes Debit Account<br>Returns to menu after operation | | | Menu option 3 routing |
| TC-UI-005 | Select valid menu option 4 | Application running | 1. Enter choice: 4 | System displays "Exiting the program. Goodbye!"<br>Application terminates | | | Exit functionality |
| TC-UI-006 | Invalid menu choice - zero | Application running | 1. Enter choice: 0 | System displays "Invalid choice, please select 1-4."<br>Menu redisplays | | | Input validation |
| TC-UI-007 | Invalid menu choice - five | Application running | 1. Enter choice: 5 | System displays "Invalid choice, please select 1-4."<br>Menu redisplays | | | Input validation |
| TC-UI-008 | Invalid menu choice - large number | Application running | 1. Enter choice: 99 | System displays "Invalid choice, please select 1-4."<br>Menu redisplays | | | Input validation |
| TC-UI-009 | Menu redisplays after each operation | Application running | 1. Execute any valid operation<br>2. Observe | Menu automatically redisplays<br>User can select next operation | | | Menu loop functionality |
| TC-UI-010 | Multiple invalid choices before valid | Application running | 1. Enter 0 (invalid)<br>2. Enter 9 (invalid)<br>3. Enter 1 (valid) | Each invalid shows error<br>Valid choice executes correctly | | | System tolerates input errors |

---

### 8. Boundary and Edge Cases

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-BOUND-001 | Maximum balance limit | Account balance: $999,999.99 | 1. View Balance | System displays balance: 999999.99 | | | Upper boundary of PIC 9(6)V99 |
| TC-BOUND-002 | Minimum balance (zero) | Account balance: $1,000.00 | 1. Debit $1,000.00<br>2. View Balance | System displays balance: 000000.00 | | | Lower boundary |
| TC-BOUND-003 | Credit at maximum balance | Account balance: $999,999.99 | 1. Attempt to Credit $0.01 | System behavior (accept/reject based on overflow handling) | | | Test maximum boundary |
| TC-BOUND-004 | Debit with zero amount | Account balance: $1,000.00 | 1. Select Debit<br>2. Enter amount: 0.00 | Balance remains unchanged<br>Operation completes | | | Zero amount edge case |
| TC-BOUND-005 | Credit with zero amount | Account balance: $1,000.00 | 1. Select Credit<br>2. Enter amount: 0.00 | Balance remains unchanged<br>Operation completes | | | Zero amount edge case |
| TC-BOUND-006 | Smallest currency unit operations | Account balance: $0.01 | 1. Debit $0.01 (balance: $0.00)<br>2. Credit $0.01 (balance: $0.01) | System handles smallest currency unit correctly | | | Penny precision |
| TC-BOUND-007 | Maximum single credit transaction | Account balance: $0.00 | 1. Credit $999,999.99 | Balance becomes $999,999.99<br>Success message displayed | | | Maximum single transaction |
| TC-BOUND-008 | Maximum single debit transaction | Account balance: $999,999.99 | 1. Debit $999,999.99 | Balance becomes $0.00<br>Success message displayed | | | Maximum single transaction |

---

### 9. Data Integrity and Persistence

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-DATA-001 | Balance persists across operations | Account balance: $1,000.00 | 1. Credit $100<br>2. View Balance<br>3. Debit $50<br>4. View Balance | Balance correctly reflects: $1,100 then $1,050 | | | Data consistency within session |
| TC-DATA-002 | Failed operation doesn't corrupt balance | Account balance: $500.00 | 1. Attempt Debit $1,000 (fail)<br>2. View Balance<br>3. Credit $100<br>4. View Balance | Balance shows $500, then $600<br>No corruption from failed debit | | | Failed transaction isolation |
| TC-DATA-003 | Balance precision maintained | Account balance: $1,000.00 | 1. Credit $0.33<br>2. Credit $0.33<br>3. Credit $0.34<br>4. View Balance | Balance: $1,001.00<br>No rounding errors | | | Decimal precision validation |
| TC-DATA-004 | READ operation doesn't modify balance | Account balance: $1,000.00 | 1. View Balance (read)<br>2. View Balance (read)<br>3. View Balance (read)<br>4. Credit $1<br>5. View Balance | Balance remains $1,000 through steps 1-3<br>Then becomes $1,001 | | | Read operations are non-destructive |
| TC-DATA-005 | Balance format consistency | Various operations performed | 1. Perform 10 different operations<br>2. View balance after each | Balance always displays in format: XXXXXX.XX (6 digits, 2 decimals) | | | Format validation |

---

### 10. Error Handling and Validation

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-ERROR-001 | Insufficient funds error message | Account balance: $100.00 | 1. Debit $200.00 | Error message: "Insufficient funds for this debit."<br>Menu redisplays | | | Error message validation |
| TC-ERROR-002 | Invalid menu choice error message | Application running | 1. Enter invalid choice (e.g., 7) | Error message: "Invalid choice, please select 1-4."<br>Menu redisplays | | | Error message validation |
| TC-ERROR-003 | Balance unchanged after error | Account balance: $100.00 | 1. Attempt Debit $200 (error)<br>2. View Balance | Balance still shows $100.00 | | | Error doesn't corrupt state |
| TC-ERROR-004 | System continues after error | Account running | 1. Trigger any error<br>2. Perform valid operation | Valid operation executes successfully<br>System not in error state | | | Error recovery |
| TC-ERROR-005 | Multiple errors in succession | Application running | 1. Invalid menu (error)<br>2. Insufficient debit (error)<br>3. Invalid menu (error)<br>4. Valid operation | Each error handled appropriately<br>Valid operation succeeds | | | Multiple error tolerance |

---

### 11. Business Rules Compliance

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|--------------|----------------------|----------------|------------|-----------------|---------------|--------|----------|
| TC-RULE-001 | Initial balance is $1,000.00 | Fresh application start | 1. Start application<br>2. View Balance | Balance displays as $1,000.00 | | | BR-001: Initial balance rule |
| TC-RULE-002 | No negative balances allowed | Account balance: any amount | 1. Attempt debit exceeding balance | Transaction rejected<br>Balance remains non-negative | | | BR-002: No negative balance rule |
| TC-RULE-003 | Insufficient funds blocks transaction | Account balance: $X | 1. Debit amount > $X | Transaction denied<br>Error message displayed<br>Balance unchanged | | | BR-003: Insufficient funds rule |
| TC-RULE-004 | Credit increases balance | Account balance: $X | 1. Credit amount $Y | New balance = $X + $Y | | | BR-004: Credit operation rule |
| TC-RULE-005 | Debit decreases balance (when sufficient) | Account balance: $X (where X >= Y) | 1. Debit amount $Y | New balance = $X - $Y | | | BR-005: Debit operation rule |
| TC-RULE-006 | Balance supports cents (2 decimals) | Account balance: any | 1. Credit $0.01<br>2. View Balance | System maintains penny precision | | | BR-006: Decimal precision rule |
| TC-RULE-007 | Maximum balance limit respected | Account balance: $999,900.00 | 1. Credit $100.00 | Balance cannot exceed $999,999.99<br>(system behavior per implementation) | | | BR-007: Maximum balance rule |

---

## Test Execution Guidelines

### Prerequisites
1. COBOL compiler (GnuCOBOL) installed and configured
2. Application compiled successfully from source files
3. Clean environment for each test case (restart application)
4. Test data prepared according to pre-conditions

### Test Execution Process
1. **Setup**: Start application with specified pre-conditions
2. **Execute**: Follow test steps exactly as documented
3. **Validate**: Compare actual result with expected result
4. **Record**: Document actual result and status (Pass/Fail)
5. **Comments**: Add any observations, deviations, or notes
6. **Cleanup**: Restart application for next test case

### Test Environment
- **Platform**: Linux (Ubuntu 22.04.5 LTS) in Dev Container
- **Compiler**: GnuCOBOL (cobc)
- **Executable**: accountsystem
- **Compilation**: `cobc -x src/cobol/main.cob src/cobol/operations.cob src/cobol/data.cob -o accountsystem`
- **Execution**: `./accountsystem`

### Success Criteria
- All test cases pass (100% pass rate)
- All business rules validated
- No data corruption or system crashes
- Error messages clear and appropriate
- User interface responsive and intuitive

### Risk Areas (High Priority for Testing)
1. **Balance validation** - Insufficient funds checking
2. **Decimal precision** - Penny-accurate calculations
3. **Boundary conditions** - Maximum/minimum values
4. **Data persistence** - Balance maintained across operations
5. **Error recovery** - System continues after errors

---

## Test Coverage Summary

| Category | Number of Test Cases | Priority |
|----------|---------------------|----------|
| Account Initialization | 2 | High |
| View Balance Operations | 4 | Medium |
| Credit Account Operations | 8 | High |
| Debit Account - Sufficient Funds | 6 | High |
| Debit Account - Insufficient Funds | 5 | High |
| Mixed Transaction Operations | 6 | High |
| Menu Navigation and UI | 10 | Medium |
| Boundary and Edge Cases | 8 | High |
| Data Integrity and Persistence | 5 | High |
| Error Handling and Validation | 5 | Medium |
| Business Rules Compliance | 7 | High |
| **TOTAL** | **66** | |

---

## Mapping to Node.js Testing

### Unit Tests (to be created)
- Individual function testing for:
  - `viewBalance()` - TC-VIEW series
  - `creditAccount(amount)` - TC-CREDIT series
  - `debitAccount(amount)` - TC-DEBIT series
  - `validateSufficientFunds(balance, amount)` - TC-DEBIT-INSUF series
  - `formatBalance(amount)` - TC-DATA-005
  - `validateMenuChoice(choice)` - TC-UI-006 through TC-UI-008

### Integration Tests (to be created)
- End-to-end scenarios:
  - Complete transaction flows - TC-MIX series
  - Multi-operation sequences - TC-MIX-006
  - Data persistence across operations - TC-DATA series
  - Error handling and recovery - TC-ERROR series

### API Tests (if REST API implemented)
- Endpoint testing for:
  - `GET /balance` - TC-VIEW series
  - `POST /credit` - TC-CREDIT series
  - `POST /debit` - TC-DEBIT series
  - Error responses - TC-ERROR series

---

## Notes for Business Stakeholders

### Review Focus Areas
1. **Business Rules** (Section 11): Confirm these rules match business requirements
2. **Insufficient Funds Handling** (Section 5): Validate error handling approach
3. **Initial Balance** (Section 1): Confirm $1,000 starting balance is correct
4. **Maximum Balance** (Section 8): Confirm $999,999.99 limit is acceptable
5. **Decimal Precision** (Throughout): Confirm 2 decimal places is sufficient

### Questions for Stakeholders
1. Should the system allow credits that would exceed the maximum balance?
2. Is the $999,999.99 maximum balance appropriate for student accounts?
3. Should zero-amount transactions be allowed or rejected?
4. Are there any transaction limits (daily, weekly) to implement?
5. Should the system maintain a transaction history?
6. Are there any compliance or audit requirements?

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | February 11, 2026 | System | Initial test plan creation |

---

*This test plan will be updated as the application migrates to Node.js*
