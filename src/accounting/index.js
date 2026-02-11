/**
 * Account Management System - Node.js Implementation
 * Converted from COBOL legacy application
 * 
 * This application preserves the original business logic, data integrity,
 * and menu options from the COBOL system.
 * 
 * Original COBOL files:
 * - main.cob: Menu-driven interface and main program loop
 * - operations.cob: Business logic for account operations
 * - data.cob: Data storage and persistence layer
 */

const readline = require('readline');

/**
 * DataProgram - Data Access Layer
 * Equivalent to data.cob in the COBOL application
 * Manages persistent storage of account balance
 */
class DataProgram {
    constructor() {
        // Initial balance as per business rule: $1,000.00
        this.storageBalance = 1000.00;
    }

    /**
     * READ operation - retrieves current balance
     * @returns {number} Current balance
     */
    read() {
        return this.storageBalance;
    }

    /**
     * WRITE operation - updates stored balance
     * @param {number} balance - New balance value
     */
    write(balance) {
        this.storageBalance = balance;
    }
}

/**
 * Operations - Business Logic Layer
 * Equivalent to operations.cob in the COBOL application
 * Implements core business logic for account operations
 */
class Operations {
    constructor(dataProgram) {
        this.dataProgram = dataProgram;
        this.rl = null;
    }

    /**
     * Set readline interface
     * @param {readline.Interface} rl - Readline interface
     */
    setReadline(rl) {
        this.rl = rl;
    }

    /**
     * View Balance Operation (TOTAL)
     * Displays current account balance
     */
    viewBalance() {
        const balance = this.dataProgram.read();
        console.log(`Current balance: ${this.formatBalance(balance)}`);
    }

    /**
     * Credit Account Operation
     * Adds funds to the account
     * @returns {Promise<void>}
     */
    async creditAccount() {
        return new Promise((resolve) => {
            this.rl.question('Enter credit amount: ', (input) => {
                const amount = parseFloat(input);
                
                if (isNaN(amount)) {
                    console.log('Invalid amount. Please enter a numeric value.');
                    resolve();
                    return;
                }

                // Read current balance
                const currentBalance = this.dataProgram.read();
                
                // Calculate new balance
                const newBalance = currentBalance + amount;
                
                // Check maximum balance limit (999,999.99)
                if (newBalance > 999999.99) {
                    console.log('Transaction would exceed maximum balance limit of $999,999.99');
                    resolve();
                    return;
                }
                
                // Write new balance
                this.dataProgram.write(newBalance);
                
                console.log(`Amount credited. New balance: ${this.formatBalance(newBalance)}`);
                resolve();
            });
        });
    }

    /**
     * Debit Account Operation
     * Withdraws funds from account with insufficient funds validation
     * @returns {Promise<void>}
     */
    async debitAccount() {
        return new Promise((resolve) => {
            this.rl.question('Enter debit amount: ', (input) => {
                const amount = parseFloat(input);
                
                if (isNaN(amount)) {
                    console.log('Invalid amount. Please enter a numeric value.');
                    resolve();
                    return;
                }

                // Read current balance
                const currentBalance = this.dataProgram.read();
                
                // Business Rule: Check for sufficient funds
                if (currentBalance >= amount) {
                    // Calculate new balance
                    const newBalance = currentBalance - amount;
                    
                    // Write new balance
                    this.dataProgram.write(newBalance);
                    
                    console.log(`Amount debited. New balance: ${this.formatBalance(newBalance)}`);
                } else {
                    // Insufficient funds - transaction rejected
                    console.log('Insufficient funds for this debit.');
                }
                
                resolve();
            });
        });
    }

    /**
     * Format balance to match COBOL output format (XXXXXX.XX)
     * @param {number} balance - Balance to format
     * @returns {string} Formatted balance string
     */
    formatBalance(balance) {
        // Format to 2 decimal places, pad to 9 characters total (6 digits + 2 decimals + decimal point)
        const formatted = balance.toFixed(2).padStart(9, '0');
        return formatted;
    }
}

/**
 * MainProgram - User Interface Layer
 * Equivalent to main.cob in the COBOL application
 * Provides menu-driven interface and orchestrates program flow
 */
class MainProgram {
    constructor() {
        this.dataProgram = new DataProgram();
        this.operations = new Operations(this.dataProgram);
        this.continueFlag = true;
        
        // Create readline interface for user input
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        
        this.operations.setReadline(this.rl);
    }

    /**
     * Display main menu
     */
    displayMenu() {
        console.log('--------------------------------');
        console.log('Account Management System');
        console.log('1. View Balance');
        console.log('2. Credit Account');
        console.log('3. Debit Account');
        console.log('4. Exit');
        console.log('--------------------------------');
    }

    /**
     * Process user choice and execute corresponding operation
     * @param {string} choice - User's menu choice
     * @returns {Promise<void>}
     */
    async processChoice(choice) {
        const userChoice = parseInt(choice);

        switch (userChoice) {
            case 1:
                this.operations.viewBalance();
                break;
                
            case 2:
                await this.operations.creditAccount();
                break;
                
            case 3:
                await this.operations.debitAccount();
                break;
                
            case 4:
                this.continueFlag = false;
                break;
                
            default:
                console.log('Invalid choice, please select 1-4.');
                break;
        }
    }

    /**
     * Main program loop
     * Continues until user selects Exit option
     */
    async run() {
        while (this.continueFlag) {
            this.displayMenu();
            
            // Get user choice
            const choice = await new Promise((resolve) => {
                this.rl.question('Enter your choice (1-4): ', resolve);
            });

            await this.processChoice(choice);
        }

        console.log('Exiting the program. Goodbye!');
        this.rl.close();
    }
}

/**
 * Application Entry Point
 * Starts the Account Management System
 */
async function main() {
    const app = new MainProgram();
    await app.run();
}

// Run the application
if (require.main === module) {
    main().catch((error) => {
        console.error('Application error:', error);
        process.exit(1);
    });
}

// Export classes for testing
module.exports = {
    DataProgram,
    Operations,
    MainProgram
};
