import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with Ugandan demo data...');

  // Clean existing data (development only)
  if (process.env.NODE_ENV !== 'production') {
    console.log('🧹 Cleaning existing data...');
    await prisma.auditLog.deleteMany();
    await prisma.journalEntry.deleteMany();
    await prisma.loanRepayment.deleteMany();
    await prisma.loanSchedule.deleteMany();
    await prisma.guarantor.deleteMany();
    await prisma.collateral.deleteMany();
    await prisma.loan.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.account.deleteMany();
    await prisma.productFee.deleteMany();
    await prisma.product.deleteMany();
    await prisma.groupMember.deleteMany();
    await prisma.group.deleteMany();
    await prisma.memberDocument.deleteMany();
    await prisma.member.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();
    await prisma.branch.deleteMany();
    await prisma.currency.deleteMany();
    await prisma.chartOfAccounts.deleteMany();
    await prisma.paymentProvider.deleteMany();
  }

  // 1. Create Currencies
  console.log('💰 Creating currencies...');
  const ugx = await prisma.currency.create({
    data: {
      code: 'UGX',
      name: 'Ugandan Shilling',
      symbol: 'UGX',
      decimalPlaces: 0,
      isActive: true,
      exchangeRate: 1.0,
    },
  });

  const usd = await prisma.currency.create({
    data: {
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      decimalPlaces: 2,
      isActive: true,
      exchangeRate: 0.00027, // 1 UGX = 0.00027 USD (approximate)
    },
  });

  const eur = await prisma.currency.create({
    data: {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      decimalPlaces: 2,
      isActive: true,
      exchangeRate: 0.00025, // 1 UGX = 0.00025 EUR (approximate)
    },
  });

  // 2. Create Branches (Ugandan cities)
  console.log('🏢 Creating branches...');
  const kampala = await prisma.branch.create({
    data: {
      code: 'KLA001',
      name: 'Kampala Main Branch',
      address: 'Plot 123, Kampala Road',
      phone: '+256700000001',
      email: 'kampala@microfinance-uganda.com',
      district: 'Kampala',
      region: 'Central',
      latitude: 0.3476,
      longitude: 32.5825,
      isActive: true,
    },
  });

  const entebbe = await prisma.branch.create({
    data: {
      code: 'ENT001',
      name: 'Entebbe Branch',
      address: 'Plot 45, Church Road',
      phone: '+256700000002',
      email: 'entebbe@microfinance-uganda.com',
      district: 'Wakiso',
      region: 'Central',
      latitude: 0.0522,
      longitude: 32.4435,
      isActive: true,
    },
  });

  const mbale = await prisma.branch.create({
    data: {
      code: 'MBA001',
      name: 'Mbale Branch',
      address: 'Plot 78, Republic Street',
      phone: '+256700000003',
      email: 'mbale@microfinance-uganda.com',
      district: 'Mbale',
      region: 'Eastern',
      latitude: 1.0644,
      longitude: 34.1753,
      isActive: true,
    },
  });

  const gulu = await prisma.branch.create({
    data: {
      code: 'GUL001',
      name: 'Gulu Branch',
      address: 'Plot 12, Main Street',
      phone: '+256700000004',
      email: 'gulu@microfinance-uganda.com',
      district: 'Gulu',
      region: 'Northern',
      latitude: 2.7747,
      longitude: 32.2989,
      isActive: true,
    },
  });

  const mbarara = await prisma.branch.create({
    data: {
      code: 'MBR001',
      name: 'Mbarara Branch',
      address: 'Plot 56, High Street',
      phone: '+256700000005',
      email: 'mbarara@microfinance-uganda.com',
      district: 'Mbarara',
      region: 'Western',
      latitude: -0.6069,
      longitude: 30.6589,
      isActive: true,
    },
  });

  // 3. Create Users
  console.log('👥 Creating users...');
  const hashedPassword = await bcrypt.hash('Admin@123456', 12);

  const superadmin = await prisma.user.create({
    data: {
      email: 'admin@microfinance-uganda.com',
      passwordHash: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      phone: '+256700000010',
      role: 'SUPERADMIN',
      branchId: kampala.id,
      isActive: true,
    },
  });

  const branchAdmin = await prisma.user.create({
    data: {
      email: 'kampala@microfinance-uganda.com',
      passwordHash: await bcrypt.hash('Branch@123456', 12),
      firstName: 'John',
      lastName: 'Mugisha',
      phone: '+256700000011',
      role: 'BRANCH_ADMIN',
      branchId: kampala.id,
      isActive: true,
    },
  });

  const teller = await prisma.user.create({
    data: {
      email: 'teller@microfinance-uganda.com',
      passwordHash: await bcrypt.hash('Teller@123456', 12),
      firstName: 'Sarah',
      lastName: 'Nakato',
      phone: '+256700000012',
      role: 'TELLER',
      branchId: kampala.id,
      isActive: true,
    },
  });

  const fieldAgent = await prisma.user.create({
    data: {
      email: 'agent@microfinance-uganda.com',
      passwordHash: await bcrypt.hash('Agent@123456', 12),
      firstName: 'David',
      lastName: 'Okello',
      phone: '+256700000013',
      role: 'FIELD_AGENT',
      branchId: kampala.id,
      isActive: true,
    },
  });

  // 4. Create Payment Providers
  console.log('📱 Creating payment providers...');
  const mtnMomo = await prisma.paymentProvider.create({
    data: {
      code: 'MTN_MOMO_UG',
      name: 'MTN Mobile Money Uganda',
      providerType: 'MOBILE_MONEY',
      configuration: {
        environment: 'sandbox',
        apiUrl: 'https://sandbox.momodeveloper.mtn.com',
        callbackUrl: 'http://localhost:3000/api/v1/webhooks/mtn',
      },
      isActive: true,
      isMock: true,
    },
  });

  const airtelMoney = await prisma.paymentProvider.create({
    data: {
      code: 'AIRTEL_MONEY_UG',
      name: 'Airtel Money Uganda',
      providerType: 'MOBILE_MONEY',
      configuration: {
        environment: 'sandbox',
        apiUrl: 'https://openapiuat.airtel.africa',
        callbackUrl: 'http://localhost:3000/api/v1/webhooks/airtel',
      },
      isActive: true,
      isMock: true,
    },
  });

  // 5. Create Products
  console.log('📦 Creating financial products...');
  
  // Savings Product
  const savingsProduct = await prisma.product.create({
    data: {
      code: 'SAV001',
      name: 'Regular Savings Account',
      productType: 'SAVINGS',
      description: 'Standard savings account with monthly interest',
      currencyId: ugx.id,
      minAmount: 10000,
      maxAmount: null,
      interestRate: 5.0,
      interestMethod: 'COMPOUND',
      isActive: true,
    },
  });

  // Personal Loan Product
  const personalLoan = await prisma.product.create({
    data: {
      code: 'LOAN001',
      name: 'Personal Loan',
      productType: 'LOAN',
      description: 'Short-term personal loan for salaried individuals',
      currencyId: ugx.id,
      minAmount: 500000,
      maxAmount: 10000000,
      interestRate: 15.0,
      interestMethod: 'DECLINING_BALANCE',
      minTermMonths: 3,
      maxTermMonths: 24,
      processingFeePercent: 2.0,
      penaltyRate: 5.0,
      gracePeriodDays: 7,
      requiresCollateral: false,
      requiresGuarantor: true,
      minGuarantors: 1,
      isActive: true,
    },
  });

  // Business Loan Product
  const businessLoan = await prisma.product.create({
    data: {
      code: 'LOAN002',
      name: 'Business Loan',
      productType: 'LOAN',
      description: 'Business expansion and working capital loan',
      currencyId: ugx.id,
      minAmount: 1000000,
      maxAmount: 50000000,
      interestRate: 18.0,
      interestMethod: 'DECLINING_BALANCE',
      minTermMonths: 6,
      maxTermMonths: 60,
      processingFeePercent: 3.0,
      penaltyRate: 5.0,
      gracePeriodDays: 14,
      requiresCollateral: true,
      requiresGuarantor: true,
      minGuarantors: 2,
      isActive: true,
    },
  });

  // Group Loan Product
  const groupLoan = await prisma.product.create({
    data: {
      code: 'LOAN003',
      name: 'Group Loan',
      productType: 'LOAN',
      description: 'Solidarity group lending for women groups',
      currencyId: ugx.id,
      minAmount: 500000,
      maxAmount: 20000000,
      interestRate: 12.0,
      interestMethod: 'FLAT',
      minTermMonths: 3,
      maxTermMonths: 12,
      processingFeePercent: 1.5,
      penaltyRate: 3.0,
      gracePeriodDays: 7,
      requiresCollateral: false,
      requiresGuarantor: false,
      minGuarantors: 0,
      isActive: true,
    },
  });

  // 6. Create Members (Ugandan names and locations)
  console.log('👤 Creating members...');
  
  const member1 = await prisma.member.create({
    data: {
      memberNumber: 'MEM001',
      firstName: 'Grace',
      lastName: 'Namukasa',
      dateOfBirth: new Date('1985-03-15'),
      gender: 'FEMALE',
      nationalId: 'CM85015ABCD123',
      phone: '+256772123456',
      email: 'grace.namukasa@example.com',
      address: 'Plot 45, Ntinda',
      village: 'Ntinda',
      parish: 'Ntinda Parish',
      subCounty: 'Nakawa',
      district: 'Kampala',
      occupation: 'Teacher',
      employer: 'Kampala Primary School',
      monthlyIncome: 1500000,
      maritalStatus: 'MARRIED',
      nextOfKinName: 'Peter Namukasa',
      nextOfKinPhone: '+256772123457',
      nextOfKinRelationship: 'Spouse',
      branchId: kampala.id,
      status: 'ACTIVE',
      kycVerifiedAt: new Date(),
      kycVerifiedBy: superadmin.id,
    },
  });

  const member2 = await prisma.member.create({
    data: {
      memberNumber: 'MEM002',
      firstName: 'Moses',
      lastName: 'Okello',
      dateOfBirth: new Date('1990-07-22'),
      gender: 'MALE',
      nationalId: 'CM90022EFGH456',
      phone: '+256782234567',
      email: 'moses.okello@example.com',
      address: 'Plot 12, Wandegeya',
      village: 'Wandegeya',
      parish: 'Makerere Parish',
      subCounty: 'Kawempe',
      district: 'Kampala',
      occupation: 'Businessman',
      employer: 'Self Employed',
      monthlyIncome: 2500000,
      maritalStatus: 'SINGLE',
      nextOfKinName: 'Jane Okello',
      nextOfKinPhone: '+256782234568',
      nextOfKinRelationship: 'Sister',
      branchId: kampala.id,
      status: 'ACTIVE',
      kycVerifiedAt: new Date(),
      kycVerifiedBy: superadmin.id,
    },
  });

  const member3 = await prisma.member.create({
    data: {
      memberNumber: 'MEM003',
      firstName: 'Rebecca',
      lastName: 'Nabirye',
      dateOfBirth: new Date('1988-11-10'),
      gender: 'FEMALE',
      nationalId: 'CM88310IJKL789',
      phone: '+256752345678',
      email: 'rebecca.nabirye@example.com',
      address: 'Plot 67, Nansana',
      village: 'Nansana',
      parish: 'Nansana Parish',
      subCounty: 'Nansana',
      district: 'Wakiso',
      occupation: 'Farmer',
      employer: 'Self Employed',
      monthlyIncome: 800000,
      maritalStatus: 'MARRIED',
      nextOfKinName: 'James Nabirye',
      nextOfKinPhone: '+256752345679',
      nextOfKinRelationship: 'Spouse',
      branchId: entebbe.id,
      status: 'ACTIVE',
      kycVerifiedAt: new Date(),
      kycVerifiedBy: superadmin.id,
    },
  });

  // 7. Create a Solidarity Group
  console.log('👥 Creating solidarity group...');
  const group1 = await prisma.group.create({
    data: {
      groupNumber: 'GRP001',
      name: 'Ntinda Women Savings Group',
      type: 'SAVINGS',
      description: 'Women empowerment and savings group',
      meetingFrequency: 'WEEKLY',
      formationDate: new Date('2023-01-15'),
      meetingDay: 'Monday',
      meetingTime: '14:00',
      meetingLocation: 'Ntinda Community Center',
      minMembers: 5,
      maxMembers: 30,
      registrationFee: 10000,
      monthlyContribution: 50000,
      village: 'Ntinda',
      parish: 'Ntinda Parish',
      subCounty: 'Nakawa',
      district: 'Kampala',
      branchId: kampala.id,
      status: 'ACTIVE',
    },
  });

  // Add members to group
  await prisma.groupMember.create({
    data: {
      groupId: group1.id,
      memberId: member1.id,
      role: 'CHAIRPERSON',
      joinedDate: new Date('2023-01-15'),
      isActive: true,
    },
  });

  await prisma.groupMember.create({
    data: {
      groupId: group1.id,
      memberId: member3.id,
      role: 'TREASURER',
      joinedDate: new Date('2023-01-15'),
      isActive: true,
    },
  });

  // 8. Create Accounts
  console.log('💳 Creating accounts...');
  
  const account1 = await prisma.account.create({
    data: {
      accountNumber: 'ACC001',
      memberId: member1.id,
      productId: savingsProduct.id,
      currencyId: ugx.id,
      branchId: kampala.id,
      accountType: 'SAVINGS',
      balance: 500000,
      availableBalance: 500000,
      minimumBalance: 10000,
      interestRate: 5.0,
      status: 'ACTIVE',
      openedDate: new Date('2023-06-01'),
    },
  });

  const account2 = await prisma.account.create({
    data: {
      accountNumber: 'ACC002',
      memberId: member2.id,
      productId: savingsProduct.id,
      currencyId: ugx.id,
      branchId: kampala.id,
      accountType: 'SAVINGS',
      balance: 1200000,
      availableBalance: 1200000,
      minimumBalance: 10000,
      interestRate: 5.0,
      status: 'ACTIVE',
      openedDate: new Date('2023-06-15'),
    },
  });

  const groupAccount = await prisma.account.create({
    data: {
      accountNumber: 'ACC003',
      groupId: group1.id,
      productId: savingsProduct.id,
      currencyId: ugx.id,
      branchId: kampala.id,
      accountType: 'GROUP',
      balance: 2500000,
      availableBalance: 2500000,
      minimumBalance: 50000,
      interestRate: 5.0,
      status: 'ACTIVE',
      openedDate: new Date('2023-01-20'),
    },
  });

  // 9. Create Sample Transactions
  console.log('💸 Creating transactions...');
  
  await prisma.transaction.create({
    data: {
      transactionNumber: 'TXN001',
      accountId: account1.id,
      memberId: member1.id,
      branchId: kampala.id,
      currencyId: ugx.id,
      transactionType: 'DEPOSIT',
      amount: 500000,
      balanceBefore: 0,
      balanceAfter: 500000,
      description: 'Initial deposit',
      paymentMethod: 'CASH',
      processedBy: teller.id,
      transactionDate: new Date('2023-06-01'),
      status: 'COMPLETED',
    },
  });

  await prisma.transaction.create({
    data: {
      transactionNumber: 'TXN002',
      accountId: account2.id,
      memberId: member2.id,
      branchId: kampala.id,
      currencyId: ugx.id,
      transactionType: 'DEPOSIT',
      amount: 1200000,
      balanceBefore: 0,
      balanceAfter: 1200000,
      description: 'Initial deposit via MTN Mobile Money',
      paymentMethod: 'MOBILE_MONEY',
      paymentProviderId: mtnMomo.id,
      externalReference: 'MTN123456789',
      processedBy: teller.id,
      transactionDate: new Date('2023-06-15'),
      status: 'COMPLETED',
    },
  });

  // 10. Create Sample Loan
  console.log('💰 Creating sample loan...');
  
  const loan1 = await prisma.loan.create({
    data: {
      loanNumber: 'LOAN001',
      memberId: member2.id,
      productId: personalLoan.id,
      currencyId: ugx.id,
      branchId: kampala.id,
      loanType: 'PERSONAL',
      principalAmount: 5000000,
      interestRate: 15.0,
      interestMethod: 'DECLINING_BALANCE',
      termMonths: 12,
      processingFee: 100000,
      totalAmount: 5900000,
      outstandingBalance: 5900000,
      outstandingPrincipal: 5000000,
      outstandingInterest: 900000,
      status: 'APPROVED',
      applicationDate: new Date('2023-07-01'),
      approvalDate: new Date('2023-07-05'),
      approvedBy: branchAdmin.id,
      purpose: 'Business expansion - retail shop',
      notes: 'Good credit history, approved',
    },
  });

  // 11. Create Chart of Accounts
  console.log('📊 Creating chart of accounts...');
  
  // Assets
  const assets = await prisma.chartOfAccounts.create({
    data: {
      accountCode: '1000',
      accountName: 'Assets',
      accountType: 'ASSET',
      description: 'All assets',
      isActive: true,
    },
  });

  await prisma.chartOfAccounts.create({
    data: {
      accountCode: '1100',
      accountName: 'Cash and Bank',
      accountType: 'ASSET',
      parentId: assets.id,
      description: 'Cash and bank balances',
      isActive: true,
    },
  });

  await prisma.chartOfAccounts.create({
    data: {
      accountCode: '1200',
      accountName: 'Loans Receivable',
      accountType: 'ASSET',
      parentId: assets.id,
      description: 'Outstanding loans',
      isActive: true,
    },
  });

  // Liabilities
  const liabilities = await prisma.chartOfAccounts.create({
    data: {
      accountCode: '2000',
      accountName: 'Liabilities',
      accountType: 'LIABILITY',
      description: 'All liabilities',
      isActive: true,
    },
  });

  await prisma.chartOfAccounts.create({
    data: {
      accountCode: '2100',
      accountName: 'Member Deposits',
      accountType: 'LIABILITY',
      parentId: liabilities.id,
      description: 'Member savings deposits',
      isActive: true,
    },
  });

  // Revenue
  const revenue = await prisma.chartOfAccounts.create({
    data: {
      accountCode: '4000',
      accountName: 'Revenue',
      accountType: 'REVENUE',
      description: 'All revenue',
      isActive: true,
    },
  });

  await prisma.chartOfAccounts.create({
    data: {
      accountCode: '4100',
      accountName: 'Interest Income',
      accountType: 'REVENUE',
      parentId: revenue.id,
      description: 'Interest earned on loans',
      isActive: true,
    },
  });

  console.log('✅ Seeding completed successfully!');
  console.log('');
  console.log('📊 Summary:');
  console.log(`   - Currencies: 3 (UGX, USD, EUR)`);
  console.log(`   - Branches: 5 (Kampala, Entebbe, Mbale, Gulu, Mbarara)`);
  console.log(`   - Users: 4 (Superadmin, Branch Admin, Teller, Field Agent)`);
  console.log(`   - Payment Providers: 2 (MTN MoMo, Airtel Money)`);
  console.log(`   - Products: 4 (Savings, Personal Loan, Business Loan, Group Loan)`);
  console.log(`   - Members: 3`);
  console.log(`   - Groups: 1 (Ntinda Women Savings Group)`);
  console.log(`   - Accounts: 3`);
  console.log(`   - Transactions: 2`);
  console.log(`   - Loans: 1`);
  console.log(`   - Chart of Accounts: 7 accounts`);
  console.log('');
  console.log('🔑 Default Credentials:');
  console.log('   Superadmin: admin@microfinance-uganda.com / Admin@123456');
  console.log('   Branch Admin: kampala@microfinance-uganda.com / Branch@123456');
  console.log('   Teller: teller@microfinance-uganda.com / Teller@123456');
  console.log('   Field Agent: agent@microfinance-uganda.com / Agent@123456');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });