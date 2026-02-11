# COBOL Account Management System Documentation

## Overview
This COBOL-based Account Management System provides basic banking operations for student accounts. The system follows a modular architecture with separate programs for user interface, business logic, and data management.

---

## System Architecture

The application consists of three interconnected COBOL programs:

```
MainProgram (main.cob)
    ↓
Operations (operations.cob)
    ↓
DataProgram (data.cob)
```

---

## File Descriptions

### 1. main.cob - Main Entry Point
**Program ID:** `MainProgram`

**Purpose:**
- Serves as the primary entry point and user interface for the Account Management System
- Provides a menu-driven interface for users to interact with student accounts
- Orchestrates program flow and delegates operations to the Operations module

**Key Functions:**
- **MAIN-LOGIC:** Main program loop that displays the menu and processes user choices
  - Displays a text-based menu with 4 options
  - Accepts user input (1-4)
  - Routes requests to the Operations program based on user selection
  - Manages program termination

**Menu Options:**
1. **View Balance** - Calls Operations with 'TOTAL ' parameter
2. **Credit Account** - Calls Operations with 'CREDIT' parameter
3. **Debit Account** - Calls Operations with 'DEBIT ' parameter
4. **Exit** - Terminates the program

**Data Elements:**
- `USER-CHOICE` (PIC 9): Stores the user's menu selection
- `CONTINUE-FLAG` (PIC X(3)): Controls the main program loop

---

### 2. operations.cob - Business Logic Layer
**Program ID:** `Operations`

**Purpose:**
- Implements the core business logic for all account operations
- Acts as an intermediary between the user interface and data layer
- Enforces business rules (e.g., insufficient funds validation)
- Performs calculations and balance updates

**Key Functions:**

1. **View Balance (TOTAL)**
   - Calls DataProgram to read current balance
   - Displays the current account balance to the user

2. **Credit Account (CREDIT)**
   - Prompts user for credit amount
   - Retrieves current balance from DataProgram
   - Adds credit amount to balance
   - Saves updated balance via DataProgram
   - Displays new balance confirmation

3. **Debit Account (DEBIT)**
   - Prompts user for debit amount
   - Retrieves current balance from DataProgram
   - Validates sufficient funds are available
   - If funds sufficient: subtracts amount and updates balance
   - If funds insufficient: displays error message and prevents transaction
   - Displays transaction result

**Data Elements:**
- `OPERATION-TYPE` (PIC X(6)): Stores the operation type passed from MainProgram
- `AMOUNT` (PIC 9(6)V99): Stores transaction amount (up to 999,999.99)
- `FINAL-BALANCE` (PIC 9(6)V99): Working storage for balance calculations

---

### 3. data.cob - Data Access Layer
**Program ID:** `DataProgram`

**Purpose:**
- Manages persistent storage of account balance
- Provides abstraction layer for data access operations
- Implements READ and WRITE operations for balance data

**Key Functions:**

1. **READ Operation**
   - Retrieves the current stored balance
   - Returns balance value to calling program

2. **WRITE Operation**
   - Accepts a balance value from calling program
   - Updates the stored balance with new value

**Data Elements:**
- `STORAGE-BALANCE` (PIC 9(6)V99): Persistent storage for account balance (initialized to 1000.00)
- `OPERATION-TYPE` (PIC X(6)): Determines whether to READ or WRITE
- `PASSED-OPERATION` (PIC X(6)): Linkage parameter for operation type
- `BALANCE` (PIC 9(6)V99): Linkage parameter for balance value transfer

---

## Business Rules for Student Accounts

### 1. Initial Balance
- **Rule:** All new accounts start with an initial balance of $1,000.00
- **Implementation:** Set in `STORAGE-BALANCE` initialization in data.cob

### 2. Balance Limits
- **Minimum Balance:** $0.00 (enforced through insufficient funds check)
- **Maximum Balance:** $999,999.99 (defined by PIC 9(6)V99 data type)
- **Decimal Precision:** 2 decimal places (cents)

### 3. Credit Transactions
- **Rule:** Any positive amount can be credited to an account
- **Validation:** Amount must fit within balance limits
- **Process:**
  1. User enters credit amount
  2. Amount is added to current balance
  3. New balance is saved
  4. Confirmation is displayed

### 4. Debit Transactions
- **Rule:** Debits are only allowed if sufficient funds exist
- **Validation:** Current balance must be greater than or equal to debit amount
- **Insufficient Funds Handling:**
  - Transaction is blocked
  - Error message displayed: "Insufficient funds for this debit."
  - Balance remains unchanged
- **Process (when funds sufficient):**
  1. User enters debit amount
  2. System verifies sufficient funds
  3. Amount is subtracted from balance
  4. New balance is saved
  5. Confirmation is displayed

### 5. Data Integrity
- **Rule:** Balance persistence is maintained across operations
- **Implementation:** DataProgram maintains balance state between calls
- **Concurrency:** Single-user system (no concurrent transaction handling)

### 6. Input Validation
- **Menu Choices:** Must be 1-4; invalid choices display error message
- **Amounts:** Must be numeric and fit within PIC 9(6)V99 format
- **Operation Codes:** Must match exact 6-character format (padded with spaces)

---

## Program Flow Example

### Example: Debit Transaction with Sufficient Funds

```
1. MainProgram displays menu
2. User selects option 3 (Debit Account)
3. MainProgram calls Operations with 'DEBIT '
4. Operations prompts for amount
5. User enters 250.00
6. Operations calls DataProgram with 'READ'
7. DataProgram returns current balance (e.g., 1000.00)
8. Operations checks: 1000.00 >= 250.00 (valid)
9. Operations calculates: 1000.00 - 250.00 = 750.00
10. Operations calls DataProgram with 'WRITE' and 750.00
11. DataProgram stores new balance
12. Operations displays: "Amount debited. New balance: 750.00"
13. Control returns to MainProgram menu
```

---

## Technical Specifications

### Data Types
- **Balance/Amount Fields:** PIC 9(6)V99
  - Supports values from 0.00 to 999,999.99
  - 2 decimal places for cents
  
### Operation Codes
All operation codes are 6 characters (space-padded):
- `'TOTAL '` - View balance
- `'CREDIT'` - Add funds
- `'DEBIT '` - Remove funds
- `'READ  '` - Read balance from storage
- `'WRITE '` - Write balance to storage

### Program Dependencies
- MainProgram → Operations (via CALL)
- Operations → DataProgram (via CALL)
- No external file I/O or database connections

---

## Future Considerations

### Potential Enhancements
1. **Transaction History:** Add logging of all transactions
2. **Multiple Accounts:** Support for multiple student accounts with account IDs
3. **Transaction Limits:** Daily debit/credit limits for security
4. **Interest Calculation:** Automated interest on balances
5. **Overdraft Protection:** Configurable overdraft limits
6. **File Persistence:** Save balance data to external files
7. **Date/Time Stamps:** Track when transactions occur
8. **User Authentication:** Password protection for accounts

### Modernization Opportunities
- Convert to object-oriented programming language
- Implement database backend for scalability
- Add web or mobile interface
- Introduce microservices architecture
- Add real-time notifications
- Implement audit trail and compliance features

---

## Maintenance Notes

### Known Limitations
1. Balance is stored in memory only (resets when program terminates)
2. No transaction history or audit trail
3. Single account system (no multi-user support)
4. No rollback mechanism for failed transactions
5. Limited error handling for invalid numeric input

### Testing Recommendations
- Test boundary conditions (0.00, 999,999.99)
- Test insufficient funds scenario
- Validate decimal precision in calculations
- Test invalid menu choices
- Verify balance persistence across multiple operations in single session

---

## Sequence Diagrams

### View Balance Operation

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram
    
    User->>MainProgram: Select option 1 (View Balance)
    MainProgram->>Operations: CALL 'Operations' USING 'TOTAL '
    activate Operations
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    activate DataProgram
    DataProgram-->>Operations: Return FINAL-BALANCE
    deactivate DataProgram
    Operations->>User: DISPLAY "Current balance: " + FINAL-BALANCE
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>User: Display menu
```

### Credit Account Operation

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram
    
    User->>MainProgram: Select option 2 (Credit Account)
    MainProgram->>Operations: CALL 'Operations' USING 'CREDIT'
    activate Operations
    Operations->>User: DISPLAY "Enter credit amount: "
    User->>Operations: Input AMOUNT
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    activate DataProgram
    DataProgram-->>Operations: Return current FINAL-BALANCE
    deactivate DataProgram
    Operations->>Operations: ADD AMOUNT TO FINAL-BALANCE
    Operations->>DataProgram: CALL 'DataProgram' USING 'WRITE'
    activate DataProgram
    DataProgram->>DataProgram: Update STORAGE-BALANCE
    DataProgram-->>Operations: GOBACK
    deactivate DataProgram
    Operations->>User: DISPLAY "Amount credited. New balance: " + FINAL-BALANCE
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>User: Display menu
```

### Debit Account Operation (Sufficient Funds)

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram
    
    User->>MainProgram: Select option 3 (Debit Account)
    MainProgram->>Operations: CALL 'Operations' USING 'DEBIT '
    activate Operations
    Operations->>User: DISPLAY "Enter debit amount: "
    User->>Operations: Input AMOUNT
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    activate DataProgram
    DataProgram-->>Operations: Return current FINAL-BALANCE
    deactivate DataProgram
    Operations->>Operations: Check IF FINAL-BALANCE >= AMOUNT
    alt Sufficient Funds
        Operations->>Operations: SUBTRACT AMOUNT FROM FINAL-BALANCE
        Operations->>DataProgram: CALL 'DataProgram' USING 'WRITE'
        activate DataProgram
        DataProgram->>DataProgram: Update STORAGE-BALANCE
        DataProgram-->>Operations: GOBACK
        deactivate DataProgram
        Operations->>User: DISPLAY "Amount debited. New balance: " + FINAL-BALANCE
    else Insufficient Funds
        Operations->>User: DISPLAY "Insufficient funds for this debit."
    end
    Operations-->>MainProgram: GOBACK
    deactivate Operations
    MainProgram->>User: Display menu
```

### Complete Application Flow

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram
    
    MainProgram->>MainProgram: Initialize CONTINUE-FLAG = 'YES'
    
    loop Until CONTINUE-FLAG = 'NO'
        MainProgram->>User: Display menu (options 1-4)
        User->>MainProgram: Enter choice
        
        alt Choice 1: View Balance
            MainProgram->>Operations: CALL with 'TOTAL '
            Operations->>DataProgram: READ balance
            DataProgram-->>Operations: Return balance
            Operations->>User: Display balance
            Operations-->>MainProgram: GOBACK
            
        else Choice 2: Credit Account
            MainProgram->>Operations: CALL with 'CREDIT'
            Operations->>User: Request amount
            User->>Operations: Enter amount
            Operations->>DataProgram: READ balance
            DataProgram-->>Operations: Return balance
            Operations->>Operations: Calculate new balance
            Operations->>DataProgram: WRITE new balance
            DataProgram-->>Operations: Confirm
            Operations->>User: Display success
            Operations-->>MainProgram: GOBACK
            
        else Choice 3: Debit Account
            MainProgram->>Operations: CALL with 'DEBIT '
            Operations->>User: Request amount
            User->>Operations: Enter amount
            Operations->>DataProgram: READ balance
            DataProgram-->>Operations: Return balance
            Operations->>Operations: Validate funds
            alt Sufficient
                Operations->>DataProgram: WRITE new balance
                DataProgram-->>Operations: Confirm
                Operations->>User: Display success
            else Insufficient
                Operations->>User: Display error
            end
            Operations-->>MainProgram: GOBACK
            
        else Choice 4: Exit
            MainProgram->>MainProgram: Set CONTINUE-FLAG = 'NO'
            
        else Invalid Choice
            MainProgram->>User: Display error message
        end
    end
    
    MainProgram->>User: Display "Exiting the program. Goodbye!"
    MainProgram->>MainProgram: STOP RUN
```

---

*Last Updated: February 2026*
