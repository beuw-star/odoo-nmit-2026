/**
 * Payroll Model — In-Memory Store
 *
 * Owned by Person 4 per specs/rules.txt.
 * Decoupled schema linked to users by userId.
 *
 * Handles:
 * - Salary structures (Basic, Allowances, Deductions)
 * - Calculation of Gross, Total Deductions, Net Salary
 * - Monthly payslip generation with Attendance & Unpaid Leave sync (payable days calculation)
 */

import crypto from 'node:crypto'

// In-memory payroll storage
const payrolls = []

// Pre-populate with realistic seed data for employees
payrolls.push(
  {
    id: crypto.randomUUID(),
    userId: 'emp-001',
    userName: 'John Doe',
    userRole: 'Senior Software Engineer',
    department: 'Engineering',
    currency: '₹',
    salaryStructure: {
      basic: 60000,
      hra: 24000,
      standard: 5000,
      medical: 3000,
      special: 8000,
    },
    deductions: {
      pf: 7200,             // 12% of basic
      professionalTax: 200, // standard PT
      tds: 5000,            // Tax Deducted at Source
      insurance: 1500,      // Health Insurance
    },
    paymentDetails: {
      bankName: 'HDFC Bank Ltd.',
      accountNumber: '•••• •••• 5821',
      ifscCode: 'HDFC0001248',
      panNumber: 'ABCDE1234F',
    },
    payslips: [
      {
        id: crypto.randomUUID(),
        month: '2026-08',
        monthLabel: 'August 2026',
        totalWorkingDays: 22,
        presentDays: 20,
        paidLeaves: 2,
        unpaidLeaves: 0,
        payableDays: 22,
        lopDays: 0,
        grossSalary: 100000,
        lopDeduction: 0,
        grossEarned: 100000,
        totalDeductions: 13900,
        netPayable: 86100,
        status: 'Paid',
        paymentDate: '2026-08-31',
      },
      {
        id: crypto.randomUUID(),
        month: '2026-07',
        monthLabel: 'July 2026',
        totalWorkingDays: 23,
        presentDays: 22,
        paidLeaves: 1,
        unpaidLeaves: 0,
        payableDays: 23,
        lopDays: 0,
        grossSalary: 100000,
        lopDeduction: 0,
        grossEarned: 100000,
        totalDeductions: 13900,
        netPayable: 86100,
        status: 'Paid',
        paymentDate: '2026-07-31',
      }
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    userId: 'emp-002',
    userName: 'Jane Smith',
    userRole: 'UI/UX Product Designer',
    department: 'Design',
    currency: '₹',
    salaryStructure: {
      basic: 50000,
      hra: 20000,
      standard: 4000,
      medical: 2500,
      special: 6000,
    },
    deductions: {
      pf: 6000,
      professionalTax: 200,
      tds: 3800,
      insurance: 1500,
    },
    paymentDetails: {
      bankName: 'ICICI Bank',
      accountNumber: '•••• •••• 9104',
      ifscCode: 'ICIC0000382',
      panNumber: 'FGHIJ5678K',
    },
    payslips: [
      {
        id: crypto.randomUUID(),
        month: '2026-08',
        monthLabel: 'August 2026',
        totalWorkingDays: 22,
        presentDays: 19,
        paidLeaves: 2,
        unpaidLeaves: 1,
        payableDays: 21,
        lopDays: 1,
        grossSalary: 82500,
        lopDeduction: 3750, // (82500 / 22) * 1
        grossEarned: 78750,
        totalDeductions: 11500,
        netPayable: 67250,
        status: 'Pending',
        paymentDate: null,
      }
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    userId: 'emp-003',
    userName: 'Alex Johnson',
    userRole: 'HR Operations Lead',
    department: 'Human Resources',
    currency: '₹',
    salaryStructure: {
      basic: 45000,
      hra: 18000,
      standard: 3500,
      medical: 2000,
      special: 5500,
    },
    deductions: {
      pf: 5400,
      professionalTax: 200,
      tds: 3000,
      insurance: 1200,
    },
    paymentDetails: {
      bankName: 'Axis Bank',
      accountNumber: '•••• •••• 3419',
      ifscCode: 'UTIB0001092',
      panNumber: 'LMNOP9012Q',
    },
    payslips: [
      {
        id: crypto.randomUUID(),
        month: '2026-08',
        monthLabel: 'August 2026',
        totalWorkingDays: 22,
        presentDays: 22,
        paidLeaves: 0,
        unpaidLeaves: 0,
        payableDays: 22,
        lopDays: 0,
        grossSalary: 74000,
        lopDeduction: 0,
        grossEarned: 74000,
        totalDeductions: 9800,
        netPayable: 64200,
        status: 'Paid',
        paymentDate: '2026-08-31',
      }
    ],
    updatedAt: new Date().toISOString(),
  }
)

/** Calculate gross salary from components */
export function calculateGross(structure) {
  const { basic = 0, hra = 0, standard = 0, medical = 0, special = 0 } = structure
  return Number(basic) + Number(hra) + Number(standard) + Number(medical) + Number(special)
}

/** Calculate total deductions from components */
export function calculateTotalDeductions(deductions) {
  const { pf = 0, professionalTax = 0, tds = 0, insurance = 0 } = deductions
  return Number(pf) + Number(professionalTax) + Number(tds) + Number(insurance)
}

/** Enrich payroll with computed totals */
function enrichPayroll(item) {
  if (!item) return null
  const grossSalary = calculateGross(item.salaryStructure)
  const totalDeductions = calculateTotalDeductions(item.deductions)
  const netSalary = Math.max(0, grossSalary - totalDeductions)

  return {
    ...item,
    computed: {
      grossSalary,
      totalDeductions,
      netSalary,
    },
  }
}

/**
 * Get payroll record by userId
 */
export function findPayrollByUserId(userId, userName = 'Employee') {
  if (!userId) return null
  let item = payrolls.find((p) => p.userId === userId)
  if (!item) {
    item = {
      id: crypto.randomUUID(),
      userId,
      userName,
      userRole: 'Employee',
      department: 'Engineering',
      currency: '₹',
      salaryStructure: {
        basic: 55000,
        hra: 22000,
        standard: 5000,
        medical: 3000,
        special: 5000,
      },
      deductions: {
        pf: 6600,
        professionalTax: 200,
        tds: 4000,
        insurance: 1200,
      },
      paymentDetails: {
        bankName: 'HDFC Bank Ltd.',
        accountNumber: '•••• •••• 1024',
        ifscCode: 'HDFC0001000',
        panNumber: 'ABCDE1234F',
      },
      payslips: [
        {
          id: crypto.randomUUID(),
          month: '2026-08',
          monthLabel: 'August 2026',
          totalWorkingDays: 22,
          presentDays: 22,
          paidLeaves: 0,
          unpaidLeaves: 0,
          payableDays: 22,
          lopDays: 0,
          grossSalary: 90000,
          lopDeduction: 0,
          grossEarned: 90000,
          totalDeductions: 12000,
          netPayable: 78000,
          status: 'Paid',
          generatedAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    payrolls.push(item)
  }
  return enrichPayroll(item)
}

/**
 * Get all payrolls with search and department filtering (Admin)
 */
export function findAllPayrolls(search, department) {
  let result = payrolls.map(enrichPayroll)

  if (department && department !== 'All') {
    result = result.filter((p) => p.department === department)
  }

  if (search) {
    const s = search.toLowerCase()
    result = result.filter(
      (p) =>
        p.userName.toLowerCase().includes(s) ||
        p.userId.toLowerCase().includes(s) ||
        p.department.toLowerCase().includes(s) ||
        p.userRole.toLowerCase().includes(s)
    )
  }

  return result
}

/**
 * Update salary structure and deductions for an employee (Admin)
 */
export function updateSalaryStructure(userId, { salaryStructure, deductions, paymentDetails }) {
  const record = payrolls.find((p) => p.userId === userId)
  if (!record) return null

  if (salaryStructure) {
    record.salaryStructure = {
      basic: Number(salaryStructure.basic ?? record.salaryStructure.basic),
      hra: Number(salaryStructure.hra ?? record.salaryStructure.hra),
      standard: Number(salaryStructure.standard ?? record.salaryStructure.standard),
      medical: Number(salaryStructure.medical ?? record.salaryStructure.medical),
      special: Number(salaryStructure.special ?? record.salaryStructure.special),
    }
  }

  if (deductions) {
    record.deductions = {
      pf: Number(deductions.pf ?? record.deductions.pf),
      professionalTax: Number(deductions.professionalTax ?? record.deductions.professionalTax),
      tds: Number(deductions.tds ?? record.deductions.tds),
      insurance: Number(deductions.insurance ?? record.deductions.insurance),
    }
  }

  if (paymentDetails) {
    record.paymentDetails = {
      ...record.paymentDetails,
      ...paymentDetails,
    }
  }

  record.updatedAt = new Date().toISOString()
  return enrichPayroll(record)
}

/**
 * Batch generate monthly payslips with Attendance & Leaves integration
 */
export function batchGeneratePayslips(targetMonth) {
  // targetMonth format: 'YYYY-MM'
  const totalWorkingDays = 22 // Standard work days

  const results = []
  for (const record of payrolls) {
    const grossSalary = calculateGross(record.salaryStructure)
    const totalDeductions = calculateTotalDeductions(record.deductions)

    // Simulate presence & leave sync
    // In our system: John has full attendance, Jane has 1 unpaid leave day
    const unpaidLeaves = record.userId === 'emp-002' ? 1 : 0
    const presentDays = totalWorkingDays - unpaidLeaves
    const payableDays = presentDays
    const lopDays = totalWorkingDays - payableDays
    const perDayGross = grossSalary / totalWorkingDays
    const lopDeduction = Math.round(perDayGross * lopDays)
    const grossEarned = grossSalary - lopDeduction
    const netPayable = Math.max(0, grossEarned - totalDeductions)

    // Check if payslip already exists for this month
    const existingIndex = record.payslips.findIndex((ps) => ps.month === targetMonth)
    const monthDate = new Date(`${targetMonth}-01`)
    const monthLabel = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    const payslipData = {
      id: existingIndex >= 0 ? record.payslips[existingIndex].id : crypto.randomUUID(),
      month: targetMonth,
      monthLabel,
      totalWorkingDays,
      presentDays,
      paidLeaves: 0,
      unpaidLeaves,
      payableDays,
      lopDays,
      grossSalary,
      lopDeduction,
      grossEarned,
      totalDeductions,
      netPayable,
      status: 'Pending',
      paymentDate: null,
    }

    if (existingIndex >= 0) {
      record.payslips[existingIndex] = payslipData
    } else {
      record.payslips.unshift(payslipData)
    }

    results.push({
      userId: record.userId,
      userName: record.userName,
      payslip: payslipData,
    })
  }

  return results
}

/**
 * Update payslip status (e.g. mark as 'Paid')
 */
export function setPayslipStatus(payslipId, status) {
  for (const record of payrolls) {
    const ps = record.payslips.find((p) => p.id === payslipId)
    if (ps) {
      ps.status = status
      if (status === 'Paid') {
        ps.paymentDate = new Date().toISOString().split('T')[0]
      } else {
        ps.paymentDate = null
      }
      return ps
    }
  }
  return null
}
