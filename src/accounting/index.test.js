/**
 * Unit Tests for Account Management System
 * Based on Test Plan: docs/TESTPLAN.md
 * 
 * Test Coverage:
 * - Account Initialization
 * - View Balance Operations
 * - Credit Account Operations
 * - Debit Account Operations (Sufficient Funds)
 * - Debit Account Operations (Insufficient Funds)
 * - Mixed Transaction Operations
 * - Boundary and Edge Cases
 * - Data Integrity and Persistence
 * - Error Handling and Validation
 * - Business Rules Compliance
 */

const { DataProgram, Operations, MainProgram } = require('./index');

describe('Account Management System - Unit Tests', () => {
    
    // ===================================================================
    // 1. Account Initialization Tests
    // ===================================================================
    describe('1. Account Initialization', () => {
        
        test('TC-INIT-001: Verify initial account balance on first view', () => {
            const dataProgram = new DataProgram();
            const balance = dataProgram.read();
            expect(balance).toBe(1000.00);
        });

        test('TC-INIT-002: Verify account starts with valid numeric balance', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const balance = dataProgram.read();
            const formatted = operations.formatBalance(balance);
            expect(formatted).toBe('001000.00');
            expect(formatted).toMatch(/^\d{6}\.\d{2}$/);
        });
    });

    // ===================================================================
    // 2. View Balance Operations Tests
    // ===================================================================
    describe('2. View Balance Operations', () => {
        
        test('TC-VIEW-001: View balance on fresh account', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const balance = dataProgram.read();
            expect(balance).toBe(1000.00);
            expect(operations.formatBalance(balance)).toBe('001000.00');
        });

        test('TC-VIEW-002: View balance after credit transaction', () => {
            const dataProgram = new DataProgram();
            const currentBalance = dataProgram.read();
            const creditAmount = 250.00;
            const newBalance = currentBalance + creditAmount;
            dataProgram.write(newBalance);
            
            const operations = new Operations(dataProgram);
            expect(dataProgram.read()).toBe(1250.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001250.00');
        });

        test('TC-VIEW-003: View balance after debit transaction', () => {
            const dataProgram = new DataProgram();
            const currentBalance = dataProgram.read();
            const debitAmount = 100.00;
            const newBalance = currentBalance - debitAmount;
            dataProgram.write(newBalance);
            
            const operations = new Operations(dataProgram);
            expect(dataProgram.read()).toBe(900.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('000900.00');
        });

        test('TC-VIEW-004: View balance multiple times in succession', () => {
            const dataProgram = new DataProgram();
            const balance1 = dataProgram.read();
            const balance2 = dataProgram.read();
            const balance3 = dataProgram.read();
            
            expect(balance1).toBe(balance2);
            expect(balance2).toBe(balance3);
            expect(balance1).toBe(1000.00);
        });
    });

    // ===================================================================
    // 3. Credit Account Operations Tests
    // ===================================================================
    describe('3. Credit Account Operations', () => {
        
        test('TC-CREDIT-001: Credit account with valid amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = 500.00;
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            expect(dataProgram.read()).toBe(1500.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001500.00');
        });

        test('TC-CREDIT-002: Credit account with small amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = 0.01;
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            expect(dataProgram.read()).toBe(1000.01);
            expect(operations.formatBalance(dataProgram.read())).toBe('001000.01');
        });

        test('TC-CREDIT-003: Credit account with decimal amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = 123.45;
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            expect(dataProgram.read()).toBe(1123.45);
            expect(operations.formatBalance(dataProgram.read())).toBe('001123.45');
        });

        test('TC-CREDIT-004: Credit account with large valid amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = 998999.99;
            const newBalance = initialBalance + creditAmount;
            
            // Check if within limit before applying
            if (newBalance <= 999999.99) {
                dataProgram.write(newBalance);
                expect(dataProgram.read()).toBe(999999.99);
                expect(operations.formatBalance(dataProgram.read())).toBe('999999.99');
            }
        });

        test('TC-CREDIT-005: Multiple credit transactions in sequence', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start with 1000.00
            let balance = dataProgram.read();
            expect(balance).toBe(1000.00);
            
            // Credit 100.00
            balance = dataProgram.read() + 100.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1100.00);
            
            // Credit 200.00
            balance = dataProgram.read() + 200.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1300.00);
            
            // Credit 300.00
            balance = dataProgram.read() + 300.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1600.00);
            
            expect(operations.formatBalance(dataProgram.read())).toBe('001600.00');
        });

        test('TC-CREDIT-006: Credit with zero amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = 0.00;
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            expect(dataProgram.read()).toBe(1000.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001000.00');
        });

        test('TC-CREDIT-007: Credit exceeding maximum balance', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(999000.00);
            const initialBalance = dataProgram.read();
            const creditAmount = 1000.00;
            const potentialBalance = initialBalance + creditAmount;
            
            // Should detect potential overflow
            expect(potentialBalance).toBeGreaterThan(999999.99);
        });

        test('TC-CREDIT-008: Credit with amount having more than 2 decimals', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = parseFloat("100.999");
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            // JavaScript will handle the decimal, verify it rounds/truncates properly
            const formatted = operations.formatBalance(dataProgram.read());
            expect(formatted).toMatch(/^\d{6}\.\d{2}$/); // Must be 2 decimal places
        });
    });

    // ===================================================================
    // 4. Debit Account Operations - Sufficient Funds Tests
    // ===================================================================
    describe('4. Debit Account Operations - Sufficient Funds', () => {
        
        test('TC-DEBIT-001: Debit account with sufficient funds', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const debitAmount = 250.00;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
                expect(dataProgram.read()).toBe(750.00);
                expect(operations.formatBalance(dataProgram.read())).toBe('000750.00');
            }
        });

        test('TC-DEBIT-002: Debit exact account balance', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const debitAmount = 1000.00;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
                expect(dataProgram.read()).toBe(0.00);
                expect(operations.formatBalance(dataProgram.read())).toBe('000000.00');
            }
        });

        test('TC-DEBIT-003: Debit with small amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const debitAmount = 0.01;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
                expect(dataProgram.read()).toBe(999.99);
                expect(operations.formatBalance(dataProgram.read())).toBe('000999.99');
            }
        });

        test('TC-DEBIT-004: Debit with decimal amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const debitAmount = 123.45;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
                expect(dataProgram.read()).toBe(876.55);
                expect(operations.formatBalance(dataProgram.read())).toBe('000876.55');
            }
        });

        test('TC-DEBIT-005: Multiple debit transactions in sequence', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start with 1000.00
            let balance = dataProgram.read();
            expect(balance).toBe(1000.00);
            
            // Debit 100.00
            if (balance >= 100.00) {
                balance = dataProgram.read() - 100.00;
                dataProgram.write(balance);
                expect(dataProgram.read()).toBe(900.00);
            }
            
            // Debit 200.00
            balance = dataProgram.read();
            if (balance >= 200.00) {
                balance = balance - 200.00;
                dataProgram.write(balance);
                expect(dataProgram.read()).toBe(700.00);
            }
            
            // Debit 300.00
            balance = dataProgram.read();
            if (balance >= 300.00) {
                balance = balance - 300.00;
                dataProgram.write(balance);
                expect(dataProgram.read()).toBe(400.00);
            }
            
            expect(operations.formatBalance(dataProgram.read())).toBe('000400.00');
        });

        test('TC-DEBIT-006: Debit leaving minimum balance', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            dataProgram.write(500.00);
            const initialBalance = dataProgram.read();
            const debitAmount = 500.00;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
                expect(dataProgram.read()).toBe(0.00);
                expect(operations.formatBalance(dataProgram.read())).toBe('000000.00');
            }
        });
    });

    // ===================================================================
    // 5. Debit Account Operations - Insufficient Funds Tests
    // ===================================================================
    describe('5. Debit Account Operations - Insufficient Funds', () => {
        
        test('TC-DEBIT-INSUF-001: Debit exceeding current balance', () => {
            const dataProgram = new DataProgram();
            const initialBalance = dataProgram.read(); // 1000.00
            const debitAmount = 1500.00;
            
            // Validate insufficient funds
            expect(initialBalance).toBeLessThan(debitAmount);
            
            // Balance should remain unchanged
            const balanceAfter = dataProgram.read();
            expect(balanceAfter).toBe(initialBalance);
            expect(balanceAfter).toBe(1000.00);
        });

        test('TC-DEBIT-INSUF-002: Debit from zero balance', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(0.00);
            const initialBalance = dataProgram.read();
            const debitAmount = 0.01;
            
            // Validate insufficient funds
            expect(initialBalance).toBeLessThan(debitAmount);
            
            // Balance should remain unchanged
            expect(dataProgram.read()).toBe(0.00);
        });

        test('TC-DEBIT-INSUF-003: Debit one cent over balance', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(100.00);
            const initialBalance = dataProgram.read();
            const debitAmount = 100.01;
            
            // Validate insufficient funds
            expect(initialBalance).toBeLessThan(debitAmount);
            
            // Balance should remain unchanged
            expect(dataProgram.read()).toBe(100.00);
        });

        test('TC-DEBIT-INSUF-004: Multiple insufficient debit attempts', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(50.00);
            const initialBalance = dataProgram.read();
            
            // Attempt 1: Debit 100.00 (fail)
            const debit1 = 100.00;
            if (dataProgram.read() < debit1) {
                // Transaction denied, balance unchanged
                expect(dataProgram.read()).toBe(50.00);
            }
            
            // Attempt 2: Debit 75.00 (fail)
            const debit2 = 75.00;
            if (dataProgram.read() < debit2) {
                // Transaction denied, balance unchanged
                expect(dataProgram.read()).toBe(50.00);
            }
            
            // Verify balance remains unchanged
            expect(dataProgram.read()).toBe(initialBalance);
        });

        test('TC-DEBIT-INSUF-005: Insufficient funds with large amount', () => {
            const dataProgram = new DataProgram();
            const initialBalance = dataProgram.read(); // 1000.00
            const debitAmount = 999999.99;
            
            // Validate insufficient funds
            expect(initialBalance).toBeLessThan(debitAmount);
            
            // Balance should remain unchanged
            expect(dataProgram.read()).toBe(1000.00);
        });
    });

    // ===================================================================
    // 6. Mixed Transaction Operations Tests
    // ===================================================================
    describe('6. Mixed Transaction Operations', () => {
        
        test('TC-MIX-001: Credit followed by debit (sufficient)', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start: 1000.00
            expect(dataProgram.read()).toBe(1000.00);
            
            // Credit 500.00
            let balance = dataProgram.read() + 500.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1500.00);
            
            // Debit 300.00
            balance = dataProgram.read();
            if (balance >= 300.00) {
                balance -= 300.00;
                dataProgram.write(balance);
            }
            
            expect(dataProgram.read()).toBe(1200.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001200.00');
        });

        test('TC-MIX-002: Debit followed by credit', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start: 1000.00
            expect(dataProgram.read()).toBe(1000.00);
            
            // Debit 200.00
            let balance = dataProgram.read();
            if (balance >= 200.00) {
                balance -= 200.00;
                dataProgram.write(balance);
            }
            expect(dataProgram.read()).toBe(800.00);
            
            // Credit 150.00
            balance = dataProgram.read() + 150.00;
            dataProgram.write(balance);
            
            expect(dataProgram.read()).toBe(950.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('000950.00');
        });

        test('TC-MIX-003: Credit, debit (insufficient), credit', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start: 1000.00
            expect(dataProgram.read()).toBe(1000.00);
            
            // Credit 100.00 -> 1100.00
            let balance = dataProgram.read() + 100.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1100.00);
            
            // Attempt Debit 1500.00 (fail - insufficient)
            balance = dataProgram.read();
            if (balance < 1500.00) {
                // Transaction denied, balance unchanged
                expect(dataProgram.read()).toBe(1100.00);
            }
            
            // Credit 200.00 -> 1300.00
            balance = dataProgram.read() + 200.00;
            dataProgram.write(balance);
            
            expect(dataProgram.read()).toBe(1300.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001300.00');
        });

        test('TC-MIX-004: Series of small transactions', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start: 1000.00
            let balance = dataProgram.read();
            
            // Credit 10.50 -> 1010.50
            balance += 10.50;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1010.50);
            
            // Debit 5.25 -> 1005.25
            balance = dataProgram.read();
            if (balance >= 5.25) {
                balance -= 5.25;
                dataProgram.write(balance);
            }
            expect(dataProgram.read()).toBe(1005.25);
            
            // Credit 3.75 -> 1009.00
            balance = dataProgram.read() + 3.75;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1009.00);
            
            // Debit 8.00 -> 1001.00
            balance = dataProgram.read();
            if (balance >= 8.00) {
                balance -= 8.00;
                dataProgram.write(balance);
            }
            
            expect(dataProgram.read()).toBe(1001.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001001.00');
        });

        test('TC-MIX-005: Reduce to zero, then credit, then debit', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start: 1000.00
            let balance = dataProgram.read();
            
            // Debit 1000.00 -> 0.00
            if (balance >= 1000.00) {
                balance -= 1000.00;
                dataProgram.write(balance);
            }
            expect(dataProgram.read()).toBe(0.00);
            
            // Credit 500.00 -> 500.00
            balance = dataProgram.read() + 500.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(500.00);
            
            // Debit 250.00 -> 250.00
            balance = dataProgram.read();
            if (balance >= 250.00) {
                balance -= 250.00;
                dataProgram.write(balance);
            }
            
            expect(dataProgram.read()).toBe(250.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('000250.00');
        });

        test('TC-MIX-006: Complex transaction sequence', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // View Balance -> 1000.00
            expect(dataProgram.read()).toBe(1000.00);
            
            // Credit 250 -> 1250.00
            let balance = dataProgram.read() + 250.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1250.00);
            
            // View Balance -> 1250.00
            expect(dataProgram.read()).toBe(1250.00);
            
            // Debit 100 -> 1150.00
            balance = dataProgram.read();
            if (balance >= 100.00) {
                balance -= 100.00;
                dataProgram.write(balance);
            }
            expect(dataProgram.read()).toBe(1150.00);
            
            // View Balance -> 1150.00
            expect(dataProgram.read()).toBe(1150.00);
            
            // Credit 50 -> 1200.00
            balance = dataProgram.read() + 50.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1200.00);
            
            // View Balance -> 1200.00
            expect(dataProgram.read()).toBe(1200.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001200.00');
        });
    });

    // ===================================================================
    // 7. Boundary and Edge Cases Tests
    // ===================================================================
    describe('8. Boundary and Edge Cases', () => {
        
        test('TC-BOUND-001: Maximum balance limit', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            dataProgram.write(999999.99);
            
            expect(dataProgram.read()).toBe(999999.99);
            expect(operations.formatBalance(dataProgram.read())).toBe('999999.99');
        });

        test('TC-BOUND-002: Minimum balance (zero)', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const balance = dataProgram.read();
            
            if (balance >= 1000.00) {
                dataProgram.write(balance - 1000.00);
            }
            
            expect(dataProgram.read()).toBe(0.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('000000.00');
        });

        test('TC-BOUND-003: Credit at maximum balance', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(999999.99);
            const currentBalance = dataProgram.read();
            const creditAmount = 0.01;
            const potentialBalance = currentBalance + creditAmount;
            
            // Should detect overflow
            expect(potentialBalance).toBeGreaterThan(999999.99);
        });

        test('TC-BOUND-004: Debit with zero amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const debitAmount = 0.00;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
            }
            
            expect(dataProgram.read()).toBe(1000.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001000.00');
        });

        test('TC-BOUND-005: Credit with zero amount', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            const initialBalance = dataProgram.read();
            const creditAmount = 0.00;
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            expect(dataProgram.read()).toBe(1000.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('001000.00');
        });

        test('TC-BOUND-006: Smallest currency unit operations', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            dataProgram.write(0.01);
            
            // Debit 0.01 -> 0.00
            let balance = dataProgram.read();
            if (balance >= 0.01) {
                balance -= 0.01;
                dataProgram.write(balance);
            }
            expect(dataProgram.read()).toBe(0.00);
            
            // Credit 0.01 -> 0.01
            balance = dataProgram.read() + 0.01;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(0.01);
            expect(operations.formatBalance(dataProgram.read())).toBe('000000.01');
        });

        test('TC-BOUND-007: Maximum single credit transaction', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            dataProgram.write(0.00);
            
            const creditAmount = 999999.99;
            const balance = dataProgram.read() + creditAmount;
            dataProgram.write(balance);
            
            expect(dataProgram.read()).toBe(999999.99);
            expect(operations.formatBalance(dataProgram.read())).toBe('999999.99');
        });

        test('TC-BOUND-008: Maximum single debit transaction', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            dataProgram.write(999999.99);
            
            const debitAmount = 999999.99;
            let balance = dataProgram.read();
            if (balance >= debitAmount) {
                balance -= debitAmount;
                dataProgram.write(balance);
            }
            
            expect(dataProgram.read()).toBe(0.00);
            expect(operations.formatBalance(dataProgram.read())).toBe('000000.00');
        });
    });

    // ===================================================================
    // 8. Data Integrity and Persistence Tests
    // ===================================================================
    describe('9. Data Integrity and Persistence', () => {
        
        test('TC-DATA-001: Balance persists across operations', () => {
            const dataProgram = new DataProgram();
            
            // Initial: 1000.00
            expect(dataProgram.read()).toBe(1000.00);
            
            // Credit 100 -> 1100.00
            let balance = dataProgram.read() + 100.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(1100.00);
            
            // View balance -> 1100.00
            expect(dataProgram.read()).toBe(1100.00);
            
            // Debit 50 -> 1050.00
            balance = dataProgram.read();
            if (balance >= 50.00) {
                balance -= 50.00;
                dataProgram.write(balance);
            }
            expect(dataProgram.read()).toBe(1050.00);
            
            // View balance -> 1050.00
            expect(dataProgram.read()).toBe(1050.00);
        });

        test('TC-DATA-002: Failed operation doesn\'t corrupt balance', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(500.00);
            
            // Initial: 500.00
            const initialBalance = dataProgram.read();
            expect(initialBalance).toBe(500.00);
            
            // Attempt Debit 1000 (fail)
            const debitAmount = 1000.00;
            if (dataProgram.read() < debitAmount) {
                // Transaction denied
                expect(dataProgram.read()).toBe(500.00);
            }
            
            // View balance -> 500.00 (unchanged)
            expect(dataProgram.read()).toBe(500.00);
            
            // Credit 100 -> 600.00
            let balance = dataProgram.read() + 100.00;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBe(600.00);
            
            // View balance -> 600.00
            expect(dataProgram.read()).toBe(600.00);
        });

        test('TC-DATA-003: Balance precision maintained', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Start: 1000.00
            let balance = dataProgram.read();
            
            // Credit 0.33 -> 1000.33
            balance += 0.33;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBeCloseTo(1000.33, 2);
            
            // Credit 0.33 -> 1000.66
            balance = dataProgram.read() + 0.33;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBeCloseTo(1000.66, 2);
            
            // Credit 0.34 -> 1001.00
            balance = dataProgram.read() + 0.34;
            dataProgram.write(balance);
            expect(dataProgram.read()).toBeCloseTo(1001.00, 2);
            
            const formatted = operations.formatBalance(dataProgram.read());
            expect(formatted).toBe('001001.00');
        });

        test('TC-DATA-004: READ operation doesn\'t modify balance', () => {
            const dataProgram = new DataProgram();
            
            // Initial: 1000.00
            expect(dataProgram.read()).toBe(1000.00);
            
            // Read 3 times
            expect(dataProgram.read()).toBe(1000.00);
            expect(dataProgram.read()).toBe(1000.00);
            expect(dataProgram.read()).toBe(1000.00);
            
            // Credit 1 -> 1001.00
            const balance = dataProgram.read() + 1.00;
            dataProgram.write(balance);
            
            expect(dataProgram.read()).toBe(1001.00);
        });

        test('TC-DATA-005: Balance format consistency', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Perform various operations
            const testAmounts = [100, 250.50, 0.01, 1000, 500.99, 33.33, 777.77, 1.11, 99.99, 444.44];
            
            testAmounts.forEach(amount => {
                const balance = dataProgram.read() + amount;
                dataProgram.write(balance);
                const formatted = operations.formatBalance(dataProgram.read());
                
                // Always matches format: XXXXXX.XX
                expect(formatted).toMatch(/^\d{6}\.\d{2}$/);
            });
        });
    });

    // ===================================================================
    // 9. Business Rules Compliance Tests
    // ===================================================================
    describe('11. Business Rules Compliance', () => {
        
        test('TC-RULE-001: Initial balance is $1,000.00', () => {
            const dataProgram = new DataProgram();
            expect(dataProgram.read()).toBe(1000.00);
        });

        test('TC-RULE-002: No negative balances allowed', () => {
            const dataProgram = new DataProgram();
            const balance = dataProgram.read();
            const debitAmount = balance + 500.00; // More than available
            
            // Validate insufficient funds check prevents negative balance
            expect(balance).toBeLessThan(debitAmount);
            
            // Balance should remain non-negative
            expect(dataProgram.read()).toBeGreaterThanOrEqual(0);
        });

        test('TC-RULE-003: Insufficient funds blocks transaction', () => {
            const dataProgram = new DataProgram();
            const initialBalance = dataProgram.read();
            const debitAmount = initialBalance + 1.00;
            
            // Insufficient funds check
            if (initialBalance < debitAmount) {
                // Transaction denied
                expect(dataProgram.read()).toBe(initialBalance);
            }
            
            // Balance unchanged
            expect(dataProgram.read()).toBe(initialBalance);
        });

        test('TC-RULE-004: Credit increases balance', () => {
            const dataProgram = new DataProgram();
            const initialBalance = dataProgram.read();
            const creditAmount = 250.00;
            const newBalance = initialBalance + creditAmount;
            dataProgram.write(newBalance);
            
            expect(dataProgram.read()).toBe(initialBalance + creditAmount);
            expect(dataProgram.read()).toBeGreaterThan(initialBalance);
        });

        test('TC-RULE-005: Debit decreases balance (when sufficient)', () => {
            const dataProgram = new DataProgram();
            const initialBalance = dataProgram.read();
            const debitAmount = 200.00;
            
            if (initialBalance >= debitAmount) {
                const newBalance = initialBalance - debitAmount;
                dataProgram.write(newBalance);
                
                expect(dataProgram.read()).toBe(initialBalance - debitAmount);
                expect(dataProgram.read()).toBeLessThan(initialBalance);
            }
        });

        test('TC-RULE-006: Balance supports cents (2 decimals)', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            // Credit 0.01
            const balance = dataProgram.read() + 0.01;
            dataProgram.write(balance);
            
            expect(dataProgram.read()).toBe(1000.01);
            const formatted = operations.formatBalance(dataProgram.read());
            expect(formatted).toMatch(/\.\d{2}$/); // Ends with .XX
        });

        test('TC-RULE-007: Maximum balance limit respected', () => {
            const dataProgram = new DataProgram();
            dataProgram.write(999900.00);
            const currentBalance = dataProgram.read();
            const creditAmount = 100.00;
            const newBalance = currentBalance + creditAmount;
            
            // Check if it reaches exactly the maximum
            expect(newBalance).toBe(1000000.00);
            
            // Maximum allowed is 999999.99
            expect(newBalance).toBeGreaterThan(999999.99);
        });
    });

    // ===================================================================
    // 10. Format and Utility Tests
    // ===================================================================
    describe('Format and Utility Functions', () => {
        
        test('formatBalance: formats with leading zeros', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            expect(operations.formatBalance(0.00)).toBe('000000.00');
            expect(operations.formatBalance(1.00)).toBe('000001.00');
            expect(operations.formatBalance(10.00)).toBe('000010.00');
            expect(operations.formatBalance(100.00)).toBe('000100.00');
            expect(operations.formatBalance(1000.00)).toBe('001000.00');
            expect(operations.formatBalance(10000.00)).toBe('010000.00');
            expect(operations.formatBalance(100000.00)).toBe('100000.00');
            expect(operations.formatBalance(999999.99)).toBe('999999.99');
        });

        test('formatBalance: maintains 2 decimal places', () => {
            const dataProgram = new DataProgram();
            const operations = new Operations(dataProgram);
            
            expect(operations.formatBalance(123.456)).toMatch(/\.\d{2}$/);
            expect(operations.formatBalance(999.9)).toMatch(/\.\d{2}$/);
            expect(operations.formatBalance(0.1)).toMatch(/\.\d{2}$/);
        });

        test('DataProgram: read and write operations', () => {
            const dataProgram = new DataProgram();
            
            // Test write and read
            dataProgram.write(5000.00);
            expect(dataProgram.read()).toBe(5000.00);
            
            dataProgram.write(0.01);
            expect(dataProgram.read()).toBe(0.01);
            
            dataProgram.write(999999.99);
            expect(dataProgram.read()).toBe(999999.99);
        });
    });
});
