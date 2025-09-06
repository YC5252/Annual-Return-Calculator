// Real Estate Annual Return Calculator
class RealEstateCalculator {
    constructor() {
        this.initializeEventListeners();
        this.initializeThemeToggle();
    }

    initializeEventListeners() {
        const calculateBtn = document.getElementById('calculateBtn');
        calculateBtn.addEventListener('click', () => this.calculateReturns());
        
        const downloadBtn = document.getElementById('downloadBtn');
        downloadBtn.addEventListener('click', () => this.downloadSpreadsheet());
        
        // Auto-calculate when inputs change
        const inputs = document.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.addEventListener('input', () => this.calculateReturns());
        });
    }

    initializeThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');
        
        // Check for saved theme preference or default to light mode
        const currentTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        
        // Update icon based on current theme
        this.updateThemeIcon(currentTheme);
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            this.updateThemeIcon(newTheme);
        });
    }

    updateThemeIcon(theme) {
        const themeIcon = document.getElementById('themeIcon');
        if (theme === 'dark') {
            // Sun icon for light mode
            themeIcon.innerHTML = '<path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM18.894 6.166a.75.75 0 0 0-1.06-1.06l-1.591 1.59a.75.75 0 1 0 1.06 1.061l1.591-1.59ZM21.75 12a.75.75 0 0 1-.75.75h-2.25a.75.75 0 0 1 0-1.5H21a.75.75 0 0 1 .75.75ZM17.834 18.894a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 1 0-1.061 1.06l1.59 1.591ZM12 18a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-2.25A.75.75 0 0 1 12 18ZM7.758 17.303a.75.75 0 0 0-1.061-1.06l-1.591 1.59a.75.75 0 0 0 1.06 1.061l1.591-1.59ZM6 12a.75.75 0 0 1-.75.75H3a.75.75 0 0 1 0-1.5h2.25A.75.75 0 0 1 6 12ZM6.697 7.757a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 0 0-1.061 1.06l1.59 1.591Z"/>';
        } else {
            // Moon icon for dark mode
            themeIcon.innerHTML = '<path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -6.56 -3.409A7.5 7.5 0 0 0 12 3Z"/>';
        }
    }

    getInputValue(id) {
        const element = document.getElementById(id);
        return element ? parseFloat(element.value) || 0 : 0;
    }

    calculateMortgagePayment(principal, annualRate, years) {
        const monthlyRate = annualRate / 100 / 12;
        const numberOfPayments = years * 12;
        
        if (monthlyRate === 0) {
            return principal / numberOfPayments;
        }
        
        const monthlyPayment = principal * 
            (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
            (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
        
        return monthlyPayment;
    }

    calculateReturns() {
        try {
            // Get all input values
            const purchasePrice = this.getInputValue('purchasePrice');
            const propertyValue = this.getInputValue('propertyValue') || purchasePrice;
            const downPayment = this.getInputValue('downPayment');
            const loanAmount = this.getInputValue('loanAmount') || (purchasePrice - downPayment);
            const interestRate = this.getInputValue('interestRate');
            const loanTerm = this.getInputValue('loanTerm');
            
            const monthlyRent = this.getInputValue('monthlyRent');
            const vacancyRate = this.getInputValue('vacancyRate');
            
            const propertyTax = this.getInputValue('propertyTax');
            const insurance = this.getInputValue('insurance');
            const maintenance = this.getInputValue('maintenance');
            const propertyManagementRate = this.getInputValue('propertyManagement');
            const utilities = this.getInputValue('utilities');
            const otherExpenses = this.getInputValue('otherExpenses');
            
            const closingCosts = this.getInputValue('closingCosts');
            const renovationCosts = this.getInputValue('renovationCosts');
            const appreciationRate = this.getInputValue('appreciationRate');

            // Validate required inputs
            if (purchasePrice <= 0 || monthlyRent <= 0) {
                this.hideResults();
                return;
            }

            // Calculate monthly mortgage payment
            const monthlyMortgagePayment = this.calculateMortgagePayment(loanAmount, interestRate, loanTerm);
            const annualMortgagePayment = monthlyMortgagePayment * 12;

            // Calculate rental income
            const grossAnnualRent = monthlyRent * 12;
            const vacancyLoss = grossAnnualRent * (vacancyRate / 100);
            const effectiveGrossIncome = grossAnnualRent - vacancyLoss;

            // Calculate operating expenses
            const propertyManagementFee = effectiveGrossIncome * (propertyManagementRate / 100);
            const totalMonthlyOperatingExpenses = propertyTax + insurance + maintenance + 
                (propertyManagementFee / 12) + utilities + otherExpenses;
            const totalOperatingExpenses = totalMonthlyOperatingExpenses * 12;

            // Calculate Net Operating Income (NOI)
            const netOperatingIncome = effectiveGrossIncome - totalOperatingExpenses;

            // Calculate cash flow
            const monthlyCashFlow = monthlyRent - (monthlyMortgagePayment + totalMonthlyOperatingExpenses);
            const annualCashFlow = monthlyCashFlow * 12;

            // Calculate total cash invested
            const totalCashInvested = downPayment + closingCosts + renovationCosts;

            // Calculate returns
            const cashOnCashReturn = totalCashInvested > 0 ? (annualCashFlow / totalCashInvested) * 100 : 0;
            const capRate = propertyValue > 0 ? (netOperatingIncome / propertyValue) * 100 : 0;
            
            // Calculate appreciation
            const annualAppreciation = propertyValue * (appreciationRate / 100);
            const totalROI = totalCashInvested > 0 ? 
                ((annualCashFlow + annualAppreciation) / totalCashInvested) * 100 : 0;

            // Display results
            this.displayResults({
                monthlyCashFlow,
                annualCashFlow,
                cashOnCashReturn,
                capRate,
                totalROI,
                annualAppreciation,
                grossAnnualRent,
                vacancyLoss,
                effectiveGrossIncome,
                totalOperatingExpenses,
                netOperatingIncome,
                annualMortgagePayment,
                totalCashInvested
            });

        } catch (error) {
            console.error('Error calculating returns:', error);
            this.hideResults();
        }
    }

    displayResults(results) {
        const resultsSection = document.getElementById('results');
        const downloadBtn = document.getElementById('downloadBtn');
        resultsSection.style.display = 'block';
        downloadBtn.style.display = 'inline-block';

        // Store results for download
        this.currentResults = results;

        // Format currency
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount);
        };

        // Format percentage
        const formatPercentage = (rate) => {
            return `${rate.toFixed(2)}%`;
        };

        // Update result cards
        document.getElementById('monthlyCashFlow').textContent = formatCurrency(results.monthlyCashFlow);
        document.getElementById('monthlyCashFlow').className = `result-value ${results.monthlyCashFlow >= 0 ? 'positive' : 'negative'}`;
        
        document.getElementById('annualCashFlow').textContent = formatCurrency(results.annualCashFlow);
        document.getElementById('annualCashFlow').className = `result-value ${results.annualCashFlow >= 0 ? 'positive' : 'negative'}`;
        
        document.getElementById('cashOnCashReturn').textContent = formatPercentage(results.cashOnCashReturn);
        document.getElementById('cashOnCashReturn').className = `result-value ${results.cashOnCashReturn >= 0 ? 'positive' : 'negative'}`;
        
        document.getElementById('capRate').textContent = formatPercentage(results.capRate);
        document.getElementById('totalROI').textContent = formatPercentage(results.totalROI);
        document.getElementById('totalROI').className = `result-value ${results.totalROI >= 0 ? 'positive' : 'negative'}`;
        
        document.getElementById('annualAppreciation').textContent = formatCurrency(results.annualAppreciation);
        document.getElementById('annualAppreciation').className = `result-value ${results.annualAppreciation >= 0 ? 'positive' : 'negative'}`;

        // Update detailed breakdown
        document.getElementById('grossAnnualRent').textContent = formatCurrency(results.grossAnnualRent);
        document.getElementById('vacancyLoss').textContent = formatCurrency(results.vacancyLoss);
        document.getElementById('effectiveGrossIncome').textContent = formatCurrency(results.effectiveGrossIncome);
        document.getElementById('totalOperatingExpenses').textContent = formatCurrency(results.totalOperatingExpenses);
        document.getElementById('netOperatingIncome').textContent = formatCurrency(results.netOperatingIncome);
        document.getElementById('annualMortgagePayment').textContent = formatCurrency(results.annualMortgagePayment);
        document.getElementById('totalCashInvested').textContent = formatCurrency(results.totalCashInvested);
    }

    hideResults() {
        const resultsSection = document.getElementById('results');
        const downloadBtn = document.getElementById('downloadBtn');
        resultsSection.style.display = 'none';
        downloadBtn.style.display = 'none';
    }

    downloadSpreadsheet() {
        if (!this.currentResults) {
            alert('No data to download. Please calculate returns first.');
            return;
        }

        // Get all input values
        const inputData = this.getAllInputData();
        
        // Create CSV content
        const csvContent = this.createCSVContent(inputData, this.currentResults);
        
        // Create and download file with BOM for better Excel compatibility
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `real_estate_analysis_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    getAllInputData() {
        return {
            purchasePrice: this.getInputValue('purchasePrice'),
            propertyValue: this.getInputValue('propertyValue'),
            downPayment: this.getInputValue('downPayment'),
            loanAmount: this.getInputValue('loanAmount'),
            interestRate: this.getInputValue('interestRate'),
            loanTerm: this.getInputValue('loanTerm'),
            monthlyRent: this.getInputValue('monthlyRent'),
            vacancyRate: this.getInputValue('vacancyRate'),
            appreciationRate: this.getInputValue('appreciationRate'),
            closingCosts: this.getInputValue('closingCosts'),
            renovationCosts: this.getInputValue('renovationCosts'),
            propertyTax: this.getInputValue('propertyTax'),
            insurance: this.getInputValue('insurance'),
            maintenance: this.getInputValue('maintenance'),
            propertyManagement: this.getInputValue('propertyManagement'),
            utilities: this.getInputValue('utilities'),
            otherExpenses: this.getInputValue('otherExpenses')
        };
    }

    createCSVContent(inputData, results) {
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount);
        };

        const formatPercentage = (rate) => {
            return `${rate.toFixed(2)}%`;
        };

        let csv = 'Real Estate Investment Analysis Report\n';
        csv += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
        
        // Property Information Section
        csv += 'PROPERTY INFORMATION\n';
        csv += 'Field,Value\n';
        csv += `Purchase Price,${formatCurrency(inputData.purchasePrice)}\n`;
        csv += `Current Property Value,${formatCurrency(inputData.propertyValue)}\n`;
        csv += `Down Payment,${formatCurrency(inputData.downPayment)}\n`;
        csv += `Loan Amount,${formatCurrency(inputData.loanAmount)}\n`;
        csv += `Interest Rate,${formatPercentage(inputData.interestRate)}\n`;
        csv += `Loan Term,${inputData.loanTerm} years\n\n`;
        
        // Rental Income Section
        csv += 'RENTAL INCOME & REVENUE\n';
        csv += 'Field,Value\n';
        csv += `Monthly Rent,${formatCurrency(inputData.monthlyRent)}\n`;
        csv += `Vacancy Rate,${formatPercentage(inputData.vacancyRate)}\n`;
        csv += `Expected Annual Appreciation,${formatPercentage(inputData.appreciationRate)}\n`;
        csv += `Closing Costs,${formatCurrency(inputData.closingCosts)}\n`;
        csv += `Renovation/Improvement Costs,${formatCurrency(inputData.renovationCosts)}\n\n`;
        
        // Operating Expenses Section
        csv += 'OPERATING EXPENSES (Monthly)\n';
        csv += 'Field,Value\n';
        csv += `Property Tax,${formatCurrency(inputData.propertyTax)}\n`;
        csv += `Insurance,${formatCurrency(inputData.insurance)}\n`;
        csv += `Maintenance & Repairs,${formatCurrency(inputData.maintenance)}\n`;
        csv += `Property Management,${formatPercentage(inputData.propertyManagement)}\n`;
        csv += `Utilities,${formatCurrency(inputData.utilities)}\n`;
        csv += `Other Expenses,${formatCurrency(inputData.otherExpenses)}\n\n`;
        
        // Investment Analysis Results
        csv += 'INVESTMENT ANALYSIS RESULTS\n';
        csv += 'Metric,Value\n';
        csv += `Monthly Cash Flow,${formatCurrency(results.monthlyCashFlow)}\n`;
        csv += `Annual Cash Flow,${formatCurrency(results.annualCashFlow)}\n`;
        csv += `Cash on Cash Return,${formatPercentage(results.cashOnCashReturn)}\n`;
        csv += `Cap Rate,${formatPercentage(results.capRate)}\n`;
        csv += `Total ROI,${formatPercentage(results.totalROI)}\n`;
        csv += `Annual Appreciation,${formatCurrency(results.annualAppreciation)}\n\n`;
        
        // Detailed Breakdown
        csv += 'DETAILED BREAKDOWN\n';
        csv += 'Item,Value\n';
        csv += `Gross Annual Rent,${formatCurrency(results.grossAnnualRent)}\n`;
        csv += `Vacancy Loss,${formatCurrency(results.vacancyLoss)}\n`;
        csv += `Effective Gross Income,${formatCurrency(results.effectiveGrossIncome)}\n`;
        csv += `Total Operating Expenses,${formatCurrency(results.totalOperatingExpenses)}\n`;
        csv += `Net Operating Income (NOI),${formatCurrency(results.netOperatingIncome)}\n`;
        csv += `Annual Mortgage Payment,${formatCurrency(results.annualMortgagePayment)}\n`;
        csv += `Total Cash Invested,${formatCurrency(results.totalCashInvested)}\n`;

        return csv;
    }

    // Auto-calculate loan amount when purchase price or down payment changes
    updateLoanAmount() {
        const purchasePrice = this.getInputValue('purchasePrice');
        const downPayment = this.getInputValue('downPayment');
        const loanAmountField = document.getElementById('loanAmount');
        
        if (purchasePrice > 0 && downPayment >= 0) {
            loanAmountField.value = Math.max(0, purchasePrice - downPayment);
        }
    }
}

// Initialize the calculator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new RealEstateCalculator();
    
    // Auto-update loan amount when purchase price or down payment changes
    const purchasePriceField = document.getElementById('purchasePrice');
    const downPaymentField = document.getElementById('downPayment');
    
    purchasePriceField.addEventListener('input', () => calculator.updateLoanAmount());
    downPaymentField.addEventListener('input', () => calculator.updateLoanAmount());
    
    // Set some default values for demonstration
    purchasePriceField.value = 300000;
    downPaymentField.value = 60000;
    document.getElementById('loanAmount').value = 240000;
    document.getElementById('interestRate').value = 6.5;
    document.getElementById('loanTerm').value = 30;
    document.getElementById('monthlyRent').value = 2500;
    document.getElementById('vacancyRate').value = 5;
    document.getElementById('propertyTax').value = 300;
    document.getElementById('insurance').value = 150;
    document.getElementById('maintenance').value = 200;
    document.getElementById('propertyManagement').value = 8;
    document.getElementById('utilities').value = 100;
    document.getElementById('otherExpenses').value = 50;
    document.getElementById('closingCosts').value = 6000;
    document.getElementById('renovationCosts').value = 10000;
    document.getElementById('appreciationRate').value = 3;
    
    // Calculate with default values
    calculator.calculateReturns();
});

// Add input validation
document.addEventListener('DOMContentLoaded', () => {
    const numberInputs = document.querySelectorAll('input[type="number"]');
    
    numberInputs.forEach(input => {
        input.addEventListener('blur', () => {
            const value = parseFloat(input.value);
            const min = parseFloat(input.min);
            const max = parseFloat(input.max);
            
            if (input.value && (value < min || value > max)) {
                input.style.borderColor = '#e74c3c';
                input.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
            } else {
                input.style.borderColor = '#e1e8ed';
                input.style.boxShadow = 'none';
            }
        });
        
        input.addEventListener('input', () => {
            input.style.borderColor = '#e1e8ed';
            input.style.boxShadow = 'none';
        });
    });
});
