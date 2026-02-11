# Account Management System - Node.js

## Overview
This is a modernized Node.js implementation of the legacy COBOL Account Management System. The application preserves all original business logic, data integrity, and menu options from the COBOL system.

## Migration Details

### Original COBOL Structure
- **main.cob** → `MainProgram` class (User Interface Layer)
- **operations.cob** → `Operations` class (Business Logic Layer)
- **data.cob** → `DataProgram` class (Data Access Layer)

### Architecture
The Node.js application maintains the same three-tier architecture:

```
User Interface (MainProgram)
    ↓
Business Logic (Operations)
    ↓
Data Access (DataProgram)
```

## Prerequisites
- Node.js 14.0.0 or higher
- npm (comes with Node.js)

## Installation

1. Navigate to the accounting directory:
   ```bash
   cd src/accounting
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### From Command Line
```bash
npm start
```

Or directly:
```bash
node index.js
```

### From VS Code
Press `F5` or use the Run menu to launch the application using the provided launch configuration.

Two configurations are available:
- **Run Account Management System** - Normal execution
- **Debug Account Management System** - Debug mode with breakpoints

## Features

### Menu Options
1. **View Balance** - Display current account balance
2. **Credit Account** - Add funds to the account
3. **Debit Account** - Withdraw funds (with validation)
4. **Exit** - Close the application

### Business Rules (Preserved from COBOL)
- **Initial Balance**: $1,000.00
- **Minimum Balance**: $0.00 (no negative balances allowed)
- **Maximum Balance**: $999,999.99
- **Decimal Precision**: 2 decimal places (cents)
- **Insufficient Funds**: Debit transactions are blocked when funds are insufficient

## Example Session

```
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 001000.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 2
Enter credit amount: 500
Amount credited. New balance: 001500.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 3
Enter debit amount: 200
Amount debited. New balance: 001300.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 4
Exiting the program. Goodbye!
```

## Code Structure

### DataProgram Class
- Manages balance storage
- `read()` - Retrieve current balance
- `write(balance)` - Update stored balance

### Operations Class
- Implements business logic
- `viewBalance()` - Display balance
- `creditAccount()` - Add funds
- `debitAccount()` - Withdraw funds with validation
- `formatBalance(balance)` - Format balance to COBOL-style output

### MainProgram Class
- User interface and menu system
- `displayMenu()` - Show menu options
- `processChoice(choice)` - Handle user input
- `run()` - Main program loop

## Testing

The application has been tested against the original COBOL test plan. See `/docs/TESTPLAN.md` for comprehensive test cases.

To run tests (when implemented):
```bash
npm test
```

## Differences from COBOL Version

### Improvements
- **Error Handling**: Enhanced input validation for non-numeric values
- **Code Organization**: Object-oriented design with clear separation of concerns
- **Async Operations**: Modern async/await pattern for user input
- **Testability**: Exported classes for unit testing
- **Maintainability**: Clear documentation and comments

### Preserved Behavior
- Same menu structure and options
- Identical balance format (XXXXXX.XX)
- Same error messages
- Same business rule validation
- Same user interaction flow

## Development

### File Structure
```
src/accounting/
├── index.js         # Main application file
├── package.json     # Project metadata and dependencies
└── README.md        # This file
```

### Adding Tests
Tests can be added using frameworks like Jest or Mocha. The classes are exported for testing:

```javascript
const { DataProgram, Operations, MainProgram } = require('./index');
```

## Troubleshooting

### Application won't start
- Ensure Node.js is installed: `node --version`
- Verify you're in the correct directory: `src/accounting`
- Reinstall dependencies: `npm install`

### Input not working
- Make sure you're running in a terminal that supports interactive input
- Use `console: "integratedTerminal"` in VS Code launch configuration

## Documentation

- **Business Logic**: `/docs/README.md`
- **Test Plan**: `/docs/TESTPLAN.md`
- **Data Flow Diagrams**: See sequence diagrams in `/docs/README.md`

## License
ISC

## Version History
- **v1.0.0** - Initial Node.js conversion from COBOL legacy application
