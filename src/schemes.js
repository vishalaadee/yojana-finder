/* Yojana Finder: central scheme data. Rules and amounts checked 20 Nov 2026. */
(function (root) {
  'use strict';
  const Y = root.YF;
  const R = Y.R, hasWork = Y.hasWork, poor = Y.poor, cultivator = Y.cultivator, or = Y.or, not = Y.not,
    known = Y.known, inrShort = Y.inrShort, scst = Y.scst, POST = Y.POST_MATRIC;

  const CHECKED = '20 Nov 2026';

  const SECTORS = [
    { id: 'green', label: 'Green energy' },
    { id: 'agri', label: 'Agriculture' },
    { id: 'edu', label: 'Education' },
    { id: 'jobs', label: 'Jobs & skills' },
    { id: 'biz', label: 'Business & loans' },
    { id: 'housing', label: 'Housing' },
    { id: 'health', label: 'Health' },
    { id: 'pension', label: 'Insurance & pension' },
    { id: 'women', label: 'Women & children' },
    { id: 'social', label: 'Social support' }
  ];

  const STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
    'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
    'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Keralam (Kerala)', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
    'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  // Janani Suraksha Yojana "low performing states"
  const LPS = ['Uttar Pradesh', 'Uttarakhand', 'Bihar', 'Jharkhand', 'Madhya Pradesh', 'Chhattisgarh', 'Assam', 'Rajasthan', 'Odisha', 'Jammu and Kashmir'];
  // North-east and hill states (higher PMAY-G assistance, PMEGP special category)
  const HILLY = ['Arunachal Pradesh', 'Assam', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura',
    'Himachal Pradesh', 'Uttarakhand', 'Jammu and Kashmir', 'Ladakh'];

  // ---------- shared rules ----------
  const notTaxpayer = R.custom('Not an income-tax payer', p => known(p.taxpayer) ? !p.taxpayer : null,
    { no: () => 'You pay income tax.', ask: 'whether you pay income tax' });
  const notFormal = R.custom('Not a member of EPF, ESIC or NPS', p => known(p.formal) ? !p.formal : null,
    { no: () => 'You are already covered by EPF, ESIC or NPS.', ask: 'whether you are in EPF, ESIC or NPS' });
  const noGovtFamily = R.custom('No regular government employee in the family', p => known(p.govtFamily) ? !p.govtFamily : null,
    { no: () => 'Someone in your family has a regular government job.', ask: 'whether anyone in your family has a government job' });
  const notGovtJob = R.custom('Not in a regular government job', p => not(hasWork(p, ['salaried_govt'])),
    { no: () => 'You have a government job.', ask: 'what you do for work' });
  const bpl = R.custom('Poor household (BPL, Antyodaya or priority ration card)', p => poor(p),
    { no: () => 'Your household has no BPL, Antyodaya or priority ration card.', ask: 'your ration card type' });
  const landOwner = R.custom('Family owns agricultural land', p => known(p.land) ? p.land !== 'none' : null,
    { no: () => 'Your family has no agricultural land.', ask: 'whether your family owns farmland' });
  const farms = R.custom('Farms land (as owner or tenant)', p => cultivator(p),
    { no: () => 'You do not farm land.', ask: 'whether you farm or own farmland' });
  const noPucca = R.custom('Family has no pucca house anywhere in India', p => known(p.house) ? p.house !== 'own_pucca' : null,
    { no: () => 'Your family already owns a pucca house.', ask: 'what kind of home you have' });
  const disab = R.custom('Disability of 40% or more (certificate)', p => known(p.disability) ? p.disability !== 'none' : null,
    { no: () => 'No disability in your profile.', ask: 'your disability status' });
  const female = R.female();
  const rural = R.rural();
  const urban = R.urban();
  const adult = R.age(18);
  const newBiz = R.custom('Setting up a new business', p => known(p.biz) ? p.biz === 'new' : null,
    { no: () => 'Only for new businesses.', ask: 'your business plans' });
  const anyBiz = R.custom('Runs or is starting a small business', p => {
    const w = hasWork(p, ['self_employed', 'artisan', 'vendor', 'livestock', 'fisher']);
    if (w === true || p.biz === 'new' || p.biz === 'expand') return true;
    if (p.biz === 'no' && w === false) return false;
    return null;
  }, { no: () => 'For people who run or are starting a business.', ask: 'whether you run or plan a business' });
  const edu10 = R.custom('Passed Class 10', p => known(p.edu) ? ['below8', '8'].indexOf(p.edu) === -1 : null,
    { no: () => 'You have not passed Class 10.', ask: 'your education' });
  const ownRoof = R.custom('Own house with a usable roof and an electricity connection', p => {
    if (!known(p.house)) return null;
    if (p.house === 'none') return false;
    return known(p.roof) ? p.roof : null;
  }, {
    no: p => p.house === 'none' ? 'You do not own a house with a roof.' : 'Your house has no usable roof or electricity connection.',
    ask: 'whether your house has a roof and an electricity connection'
  });
  const pregnant = R.yes('pregnant', 'Pregnant, or mother of a baby under 1', 'You are not pregnant or a new mother.', 'whether you are pregnant or a new mother');
  const shg = R.yes('shg', 'Member of a women’s Self-Help Group', 'You are not in a Self-Help Group.', 'whether you are in a Self-Help Group');

  const SCHEMES = [
    // ================= GREEN ENERGY =================
    {
      id: 'surya-ghar', pri: 1, sectors: ['green', 'housing'],
      name: 'PM Surya Ghar: Muft Bijli Yojana', short: 'Rooftop solar subsidy',
      ministry: 'Ministry of New and Renewable Energy',
      headline: 'Up to ₹78,000 subsidy for rooftop solar and up to 300 free units a month',
      benefits: [
        '₹30,000 per kW for the first 2 kW and ₹18,000 for the 3rd kW: ₹30,000 (1 kW), ₹60,000 (2 kW), ₹78,000 (3 kW or more).',
        'Up to 300 units of electricity a month from your own panels; extra power goes to the grid through a net meter.',
        'Collateral-free bank loans at a concessional, repo-linked rate for systems up to 3 kW.',
        'Housing societies (RWAs) get ₹18,000 per kW for common areas, up to 500 kW.'
      ],
      rules: [ownRoof],
      confirm: ['The electricity connection is in your or your family’s name.', 'You have not taken any other rooftop-solar subsidy before.', 'A vendor registered on the portal does the installation.'],
      docs: ['Aadhaar', 'Latest electricity bill', 'Bank account details or cancelled cheque', 'House ownership proof, if asked'],
      apply: ['Register on pmsuryaghar.gov.in with your state, electricity company (DISCOM) and consumer number.', 'Get the feasibility approval, pick a registered vendor and install the panels.', 'After the net meter is fitted and inspected, submit bank details. The subsidy reaches your account by DBT. Helpline: 15555.'],
      link: 'https://pmsuryaghar.gov.in'
    },
    {
      id: 'pm-kusum', pri: 2, sectors: ['green', 'agri'],
      name: 'PM-KUSUM (solar pumps for farmers)', short: 'Solar irrigation pumps',
      ministry: 'Ministry of New and Renewable Energy',
      headline: 'Solar pumps with up to 60% subsidy, plus income from solar power',
      note: 'Phase 1 closed to new applications in March 2026. PM-KUSUM 2.0 is being finalised; watch your state renewable-energy agency for new calls.',
      benefits: [
        'Standalone solar pump: in Phase 1 the Centre paid 30% and the state at least 30%; the farmer paid about 10% and could take a bank loan for the rest.',
        'Solarise an existing grid-connected pump and sell surplus power to the electricity company.',
        'Farmers or groups can set up 0.5–2 MW solar plants on barren land and earn from selling power.',
        'Higher central share in north-east and hill states.'
      ],
      rules: [landOwner],
      confirm: ['Your name is in the land records.', 'Your state has an open call for applications.'],
      docs: ['Aadhaar', 'Land records (khatauni / 7-12 / jamabandi)', 'Bank passbook', 'Photo', 'Electricity connection details (for grid pumps)'],
      apply: ['Check your state renewable-energy or agriculture department portal for open calls.', 'Apply online with land and bank documents and pay your share once selected.', 'An empanelled vendor installs the pump; the subsidy is adjusted in the cost.'],
      link: 'https://pmkusum.mnre.gov.in'
    },
    {
      id: 'pm-e-drive', pri: 2, sectors: ['green'],
      name: 'PM E-DRIVE (electric two-wheeler subsidy)', short: 'EV purchase subsidy',
      ministry: 'Ministry of Heavy Industries',
      headline: 'Up to ₹5,000 off an electric scooter or bike, till March 2028',
      benefits: [
        '₹2,500 per kWh of battery, up to ₹5,000 per electric two-wheeler (vehicles registered April 2025 to March 2028).',
        'Only for models with an ex-factory price up to ₹1.5 lakh; the incentive is also capped at 15% of that price.',
        'The discount is given upfront by the dealer through an Aadhaar-authenticated e-voucher.',
        'E-rickshaws and e-carts also get incentives under the scheme.'
      ],
      rules: [adult],
      confirm: ['You buy an approved model from an authorised dealer.'],
      docs: ['Aadhaar', 'Mobile number linked to Aadhaar'],
      apply: ['Choose an eligible model at an authorised dealer.', 'The dealer generates an e-voucher; you sign it with Aadhaar authentication.', 'The subsidy is deducted from your invoice price.'],
      link: 'https://heavyindustries.gov.in'
    },

    // ================= AGRICULTURE =================
    {
      id: 'pm-kisan', pri: 1, sectors: ['agri'],
      name: 'PM-KISAN Samman Nidhi', short: 'Income support for farmers',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: '₹6,000 a year in three instalments, straight to your bank account',
      note: 'Continued till 2030-31. The 24th instalment was paid on 30 Oct 2026.',
      benefits: ['₹2,000 every four months (₹6,000 a year) by DBT to landholding farmer families.', 'Can also be used to pay PM Kisan Maandhan pension contributions.'],
      rules: [landOwner, notTaxpayer, notGovtJob],
      confirm: ['The land is in your name in state land records.', 'You are not a professional (doctor, engineer, lawyer, CA, architect), constitutional post holder, or pensioner getting ₹10,000+ a month.'],
      docs: ['Aadhaar', 'Land records', 'Bank account seeded with Aadhaar'],
      apply: ['Register at pmkisan.gov.in (New Farmer Registration) or at a CSC.', 'Complete e-KYC by OTP, face authentication in the PM-KISAN app, or biometrics at a CSC.', 'The state verifies your land records; instalments then start.'],
      link: 'https://pmkisan.gov.in'
    },
    {
      id: 'pmfby', pri: 1, sectors: ['agri', 'pension'],
      name: 'PM Fasal Bima Yojana', short: 'Crop insurance',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: 'Insure your crop for just 2% (Kharif) or 1.5% (Rabi) premium',
      benefits: ['You pay 2% of the sum insured for Kharif crops, 1.5% for Rabi and 5% for commercial or horticulture crops; the government pays the rest.', 'Covers crop loss from drought, flood, pests and disease, plus prevented sowing, local calamities and post-harvest losses.', 'Tenant farmers and sharecroppers can also enrol.'],
      rules: [farms],
      confirm: ['You enrol before the season’s cut-off date.'],
      docs: ['Aadhaar', 'Bank passbook', 'Land records or tenancy / sowing certificate', 'Sowing declaration'],
      apply: ['Enrol through your bank, a CSC, the insurance company, or pmfby.gov.in / the Crop Insurance app.', 'Report crop loss within 72 hours through the app or helpline 14447.'],
      link: 'https://pmfby.gov.in'
    },
    {
      id: 'kcc', pri: 1, sectors: ['agri', 'biz'],
      name: 'Kisan Credit Card (KCC)', short: 'Cheap farm loans',
      ministry: 'Department of Financial Services / Ministry of Agriculture',
      headline: 'Crop loans at 7%, effectively 4% if you repay on time',
      benefits: ['Short-term crop loans at 7% interest; a 3% prompt-repayment incentive brings it down to 4%.', 'The interest-subvention loan limit has been raised from ₹3 lakh to ₹5 lakh.', 'Collateral-free up to ₹2 lakh.', 'Also covers working capital for dairy, poultry and fisheries.'],
      rules: [R.custom('Farmer, tenant farmer, or dairy or fish farmer', p => or(cultivator(p), hasWork(p, ['livestock', 'fisher'])),
        { no: () => 'KCC is for farmers, livestock and fish farmers.', ask: 'whether you farm, keep livestock or fish' })],
      docs: ['Aadhaar', 'Land records or tenancy proof', 'Photo', 'Bank account'],
      apply: ['Apply at any bank, regional rural bank or cooperative bank.', 'PM-KISAN beneficiaries can use the one-page KCC form on the PM-KISAN portal.'],
      link: 'https://pmkisan.gov.in'
    },
    {
      id: 'pm-kmy', pri: 2, sectors: ['agri', 'pension'],
      name: 'PM Kisan Maandhan Yojana', short: 'Pension for small farmers',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: '₹3,000 a month pension after 60 for small and marginal farmers',
      benefits: ['Fixed pension of ₹3,000 a month from age 60.', 'You pay ₹55 to ₹200 a month depending on joining age; the government adds the same amount.', 'Contributions can be paid from your PM-KISAN money.'],
      rules: [R.age(18, 40), R.custom('Small or marginal farmer (up to 2 hectares)', p => known(p.land) ? p.land === 'small' : null,
        { no: p => p.land === 'large' ? 'You have more than 2 hectares.' : 'Your family has no farmland.', ask: 'how much farmland your family has' }), notFormal, notTaxpayer],
      confirm: ['The land is recorded in your name.'],
      docs: ['Aadhaar', 'Savings bank account / IFSC', 'Land records'],
      apply: ['Enrol at a CSC or self-enrol on maandhan.in.', 'Sign the auto-debit mandate; contributions are deducted monthly.'],
      link: 'https://maandhan.in'
    },
    {
      id: 'soil-health', pri: 3, sectors: ['agri'],
      name: 'Soil Health Card', short: 'Free soil testing',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: 'Free soil test with fertiliser advice for your field',
      benefits: ['Your soil is tested for 12 parameters, including nutrients and pH.', 'You get a card with crop-wise fertiliser and micronutrient advice, which cuts input costs.'],
      rules: [farms],
      docs: ['Aadhaar', 'Land / plot details'],
      apply: ['Contact your village agriculture officer, Krishi Vigyan Kendra or a soil-testing lab.', 'Track your card on soilhealth.dac.gov.in.'],
      link: 'https://soilhealth.dac.gov.in'
    },
    {
      id: 'pmksy', pri: 2, sectors: ['agri', 'green'],
      name: 'PM Krishi Sinchayee Yojana: Per Drop More Crop', short: 'Drip and sprinkler subsidy',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: '55% subsidy on drip and sprinkler irrigation for small farmers',
      benefits: ['55% of the cost of drip or sprinkler systems for small and marginal farmers, 45% for others.', 'Many states add a top-up, so the farmer’s share can be lower.', 'Saves water and power, and usually raises yields.'],
      rules: [farms],
      you: p => p.land === 'small' ? 'As a small or marginal farmer you get the higher 55% rate.' : (p.land === 'large' ? 'With more than 2 hectares you get the 45% rate.' : null),
      docs: ['Aadhaar', 'Land records', 'Bank passbook', 'Quotation from a registered vendor'],
      apply: ['Apply on your state agriculture or horticulture department portal.', 'A registered micro-irrigation company installs the system after approval.'],
      link: 'https://pmksy.gov.in'
    },
    {
      id: 'smam', pri: 3, sectors: ['agri'],
      name: 'Farm machinery subsidy (SMAM)', short: 'Tractor and equipment subsidy',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: '40–50% subsidy on tractors, tillers and farm machines',
      benefits: ['40% to 50% subsidy on power tillers, seed drills, rotavators, sprayers and similar machines; the higher rate goes to SC/ST, women, small and marginal farmers, and north-east states.', 'Support for Custom Hiring Centres, so you can rent machines in your village.'],
      rules: [farms],
      docs: ['Aadhaar', 'Land records', 'Bank passbook', 'Caste certificate if SC/ST'],
      apply: ['Apply on the state DBT agriculture portal or agrimachinery.nic.in.', 'Buy from a listed dealer after approval; the subsidy goes to your account.'],
      link: 'https://agrimachinery.nic.in'
    },
    {
      id: 'aif', pri: 3, sectors: ['agri', 'biz'],
      name: 'Agriculture Infrastructure Fund', short: 'Loans for storage and processing',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: '3% interest subsidy on loans up to ₹2 crore for farm infrastructure',
      benefits: ['3% interest subvention for 7 years on loans up to ₹2 crore.', 'Credit guarantee on loans up to ₹2 crore.', 'Covers warehouses, cold storage, sorting and grading units, primary processing and similar projects.'],
      rules: [R.custom('Farmer, SHG member or agri-entrepreneur', p => {
        const c = cultivator(p), w = hasWork(p, ['livestock', 'fisher']);
        if (c === true || w === true || p.shg === true) return true;
        if (c === false && w === false && p.biz === 'no') return false;
        return null;
      }, { no: () => 'For farmers, farmer groups and agri-entrepreneurs.', ask: 'whether you farm or plan an agri business' })],
      docs: ['Project report', 'Aadhaar and PAN', 'Land or lease papers', 'Bank account'],
      apply: ['Register on agriinfra.dac.gov.in and submit your project.', 'Choose a lending bank; the interest subvention is applied to your loan.'],
      link: 'https://agriinfra.dac.gov.in'
    },
    {
      id: 'nlm', pri: 2, sectors: ['agri', 'biz'],
      name: 'National Livestock Mission: Entrepreneurship', short: 'Poultry, goat and dairy-feed units',
      ministry: 'Ministry of Fisheries, Animal Husbandry and Dairying',
      headline: '50% capital subsidy for poultry, goat, sheep, pig and fodder units',
      note: 'Budget 2026-27 announced new credit-linked support for livestock entrepreneurs. Check the portal for the current terms.',
      benefits: ['50% capital subsidy: up to ₹25 lakh for poultry and up to ₹50 lakh for sheep and goat, piggery, and feed or fodder units.', 'Subsidy is credit-linked and paid in two instalments through the bank.'],
      rules: [adult, R.custom('Keeps livestock or plans a livestock business', p => {
        const w = hasWork(p, ['livestock', 'farmer']);
        if (w === true) return true;
        if (w === false && p.biz === 'no') return false;
        return null;
      }, { no: () => 'For livestock farmers and entrepreneurs.', ask: 'whether you keep livestock or plan a livestock business' })],
      docs: ['Project report', 'Aadhaar and PAN', 'Land documents', 'Bank loan sanction', 'Training certificate, if any'],
      apply: ['Apply on nlm.udyamimitra.in with a project report.', 'The state agency and the bank appraise it; subsidy is released through the bank.'],
      link: 'https://nlm.udyamimitra.in'
    },
    {
      id: 'pmmsy', pri: 2, sectors: ['agri', 'biz'],
      name: 'PM Matsya Sampada Yojana', short: 'Fisheries subsidy',
      ministry: 'Ministry of Fisheries, Animal Husbandry and Dairying',
      headline: '40% subsidy on fisheries projects, 60% for women and SC/ST',
      note: 'Check the portal for the current phase and open calls.',
      benefits: ['40% of project cost as subsidy for general category; 60% for women, SC and ST.', 'Covers ponds, cages, RAS and biofloc units, boats and nets, cold chain, fish kiosks and more.', 'Insurance and livelihood support for fishers.'],
      rules: [R.custom('Fisher, fish farmer or planning a fisheries business', p => {
        const w = hasWork(p, ['fisher']);
        if (w === true) return true;
        if (w === false && p.biz === 'no') return false;
        return null;
      }, { no: () => 'For fishers and fish farmers.', ask: 'whether you fish or plan a fisheries business' })],
      you: p => (p.gender === 'female' || scst(p)) ? 'You qualify for the higher 60% subsidy.' : (known(p.gender) && known(p.category) ? 'Your subsidy rate would be 40%.' : null),
      docs: ['Aadhaar', 'Project report', 'Land or lease papers', 'Bank account', 'Caste certificate if SC/ST'],
      apply: ['Apply through your district fisheries office or the state fisheries portal.', 'Projects are approved by the state and funded with bank or own money.'],
      link: 'https://pmmsy.dof.gov.in'
    },
    {
      id: 'pmfme', pri: 2, sectors: ['biz', 'agri'],
      name: 'PM Formalisation of Micro Food Processing (PMFME)', short: 'Food processing units',
      ministry: 'Ministry of Food Processing Industries',
      headline: '35% subsidy, up to ₹10 lakh, for small food-processing units',
      note: 'An extension for 2026–31 has been proposed. Check the portal for open applications.',
      benefits: ['35% credit-linked capital subsidy, up to ₹10 lakh per unit (pickles, papad, flour mills, bakery, spices and similar).', 'Seed capital of ₹40,000 per SHG member for working capital and small tools.', 'Help with branding, packaging, FSSAI and Udyam registration.'],
      rules: [adult, R.custom('Runs or plans a food-processing unit', p => {
        if (p.shg === true) return true;
        const w = hasWork(p, ['self_employed', 'farmer']);
        if (w === true || p.biz === 'new' || p.biz === 'expand') return null;
        if (w === false && p.biz === 'no') return false;
        return null;
      }, { no: () => 'For people running or starting a food-processing unit.', ask: 'whether your business is in food processing' })],
      docs: ['Aadhaar and PAN', 'Bank statements', 'Project report', 'Business proof'],
      apply: ['Apply on pmfme.mofpi.gov.in; a district resource person helps prepare the project report.', 'The bank sanctions the loan and the subsidy is credited to the loan account.'],
      link: 'https://pmfme.mofpi.gov.in'
    },
    {
      id: 'drone-didi', pri: 3, sectors: ['agri', 'women'],
      name: 'Namo Drone Didi', short: 'Drones for women SHGs',
      ministry: 'Ministry of Agriculture and Farmers Welfare',
      headline: '80% of drone cost (up to ₹8 lakh) for women’s Self-Help Groups',
      benefits: ['Central assistance of 80% of the drone package cost, up to ₹8 lakh.', 'A loan for the rest under the Agriculture Infrastructure Fund at 3% interest subvention.', 'Free drone-pilot training; earn by renting spraying services to farmers.'],
      rules: [female, shg],
      confirm: ['SHGs are selected through the state and lead fertiliser companies.'],
      docs: ['SHG registration', 'Aadhaar of members', 'SHG bank account'],
      apply: ['Ask your block mission manager (NRLM) or agriculture office about selection.', 'A chosen member takes the drone-pilot training.'],
      link: 'https://agriwelfare.gov.in'
    },

    // ================= EDUCATION =================
    {
      id: 'csss', pri: 1, sectors: ['edu'],
      name: 'Central Sector Scholarship for College Students', short: 'Merit scholarship',
      ministry: 'Ministry of Education',
      headline: '₹12,000 a year in graduation, ₹20,000 in post-graduation',
      benefits: ['₹12,000 a year for the first three years of graduation.', '₹20,000 a year in post-graduation (and the 4th and 5th year of professional courses).'],
      rules: [R.studying(['ug', 'pg'], 'In a regular college degree (UG or PG)'), R.incomeMax(450000),
        R.custom('Above the 80th percentile in your Class 12 board', p => {
          if (!known(p.marks12)) return null;
          if (p.marks12 >= 80) return true;
          if (p.marks12 < 60) return false;
          return null;
        }, { no: p => 'Class 12 marks of ' + p.marks12 + '% are likely below the cut-off.', ask: 'your Class 12 marks and your board’s cut-off' })],
      confirm: ['You are not taking another scholarship at the same time.'],
      docs: ['Class 12 marksheet', 'Income certificate', 'Admission / fee receipt', 'Aadhaar-seeded bank account'],
      apply: ['Register on the National Scholarship Portal (One-Time Registration).', 'Apply in the open window (usually June to October); the college and state verify.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'pms-sc', pri: 1, sectors: ['edu'],
      name: 'Post-Matric Scholarship for SC Students', short: 'SC scholarship (Class 11 onwards)',
      ministry: 'Ministry of Social Justice and Empowerment',
      headline: 'Full course fees plus a yearly allowance, Class 11 to PhD',
      note: 'The ₹2.5 lakh income limit is being revised upward (₹4.5 lakh has been proposed). Check the portal for the current limit.',
      benefits: ['Compulsory non-refundable fees paid in full.', 'Yearly academic allowance that depends on the course.'],
      rules: [R.cats(['sc'], 'Scheduled Caste'), R.studying(POST, 'Studying in Class 11 or above'), R.incomeMax(250000)],
      docs: ['Caste certificate', 'Income certificate', 'Previous marksheet', 'Fee receipt', 'Aadhaar-seeded bank account'],
      apply: ['Apply on the National Scholarship Portal or your state scholarship portal.', 'The institute and the state welfare department verify and pay by DBT.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'pms-st', pri: 1, sectors: ['edu'],
      name: 'Post-Matric Scholarship for ST Students', short: 'ST scholarship (Class 11 onwards)',
      ministry: 'Ministry of Tribal Affairs',
      headline: 'Course fees plus a yearly allowance, Class 11 to PhD',
      note: 'A higher income limit is under consideration. Check the portal for the current limit.',
      benefits: ['Compulsory non-refundable fees reimbursed.', 'Maintenance allowance that depends on the course and on whether you stay in a hostel.'],
      rules: [R.cats(['st'], 'Scheduled Tribe'), R.studying(POST, 'Studying in Class 11 or above'), R.incomeMax(250000)],
      docs: ['ST certificate', 'Income certificate', 'Previous marksheet', 'Fee receipt', 'Aadhaar-seeded bank account'],
      apply: ['Apply on your state ST scholarship portal or the National Scholarship Portal.', 'The institute verifies and the state pays by DBT.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'pms-obc', pri: 1, sectors: ['edu'],
      name: 'PM YASASVI Post-Matric Scholarship (OBC, EBC, DNT)', short: 'OBC scholarship',
      ministry: 'Ministry of Social Justice and Empowerment',
      headline: 'Fees and maintenance allowance for OBC, EBC and DNT students',
      note: 'Income limits are under review for the 2026–31 cycle. Check the portal for the current limit.',
      benefits: ['Course fees and a maintenance allowance, at rates set by your state.'],
      rules: [R.cats(['obc'], 'OBC, EBC or DNT'), R.studying(POST, 'Studying in Class 11 or above'), R.incomeMax(250000)],
      docs: ['OBC certificate', 'Income certificate', 'Previous marksheet', 'Fee receipt', 'Aadhaar-seeded bank account'],
      apply: ['Apply on your state scholarship portal or the National Scholarship Portal.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'pms-minority', pri: 2, sectors: ['edu'],
      name: 'Post-Matric Scholarship for Minorities', short: 'Minority scholarship',
      ministry: 'Ministry of Minority Affairs',
      headline: 'Fees and maintenance allowance for minority students, Class 11 to PhD',
      benefits: ['Admission and tuition fees plus a monthly maintenance allowance, depending on the course.'],
      rules: [R.yes('minority', 'From a notified minority community', 'You are not from a notified minority community.', 'whether you are from a notified minority community'),
        R.studying(POST, 'Studying in Class 11 or above'), R.incomeMax(200000)],
      confirm: ['At least 50% marks in your last final exam.'],
      docs: ['Community declaration', 'Income certificate', 'Previous marksheet', 'Fee receipt', 'Aadhaar-seeded bank account'],
      apply: ['Apply on the National Scholarship Portal during the open window.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'nmmss', pri: 2, sectors: ['edu'],
      name: 'National Means-cum-Merit Scholarship', short: 'Class 9–12 scholarship',
      ministry: 'Ministry of Education',
      headline: '₹12,000 a year from Class 9 to Class 12',
      benefits: ['₹12,000 a year for four years (Class 9 to 12).'],
      rules: [R.studying(['school8', 'school9_10', 'school11_12'], 'In Class 8 to 12'), R.incomeMax(350000)],
      confirm: ['You study in a government, aided or local-body school.', 'You clear the state NMMS exam in Class 8 (55% in Class 7; 50% for SC/ST).'],
      docs: ['NMMS exam result', 'Income certificate', 'School certificate', 'Bank account'],
      apply: ['Sit the NMMS exam in Class 8 through your school.', 'Selected students apply and renew on the National Scholarship Portal.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'pragati', pri: 2, sectors: ['edu', 'women'],
      name: 'AICTE Pragati Scholarship for Girls', short: 'Technical education for girls',
      ministry: 'AICTE, Ministry of Education',
      headline: '₹50,000 a year for girls in engineering and other technical courses',
      benefits: ['₹50,000 a year: up to 4 years for a degree, 3 years for a diploma.'],
      rules: [female, R.studying(['diploma', 'ug'], 'In a degree or diploma course'),
        R.yes('techCourse', 'AICTE-approved technical course', 'Your course is not an AICTE-approved technical course.', 'whether your course is AICTE-approved'), R.incomeMax(800000)],
      confirm: ['You are in the 1st year (or 2nd year by lateral entry).', 'No more than two girls per family.'],
      docs: ['Admission letter', 'Income certificate', 'Class 10/12 marksheets', 'Aadhaar-seeded bank account'],
      apply: ['Apply on the National Scholarship Portal under AICTE Pragati.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'saksham', pri: 2, sectors: ['edu', 'social'],
      name: 'AICTE Saksham Scholarship', short: 'Technical education for students with disabilities',
      ministry: 'AICTE, Ministry of Education',
      headline: '₹50,000 a year for students with disabilities in technical courses',
      benefits: ['₹50,000 a year for the length of the degree or diploma.'],
      rules: [disab, R.studying(['diploma', 'ug'], 'In a degree or diploma course'),
        R.yes('techCourse', 'AICTE-approved technical course', 'Your course is not an AICTE-approved technical course.', 'whether your course is AICTE-approved'), R.incomeMax(800000)],
      docs: ['Disability certificate / UDID', 'Admission letter', 'Income certificate', 'Bank account'],
      apply: ['Apply on the National Scholarship Portal under AICTE Saksham.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'pwd-scholarship', pri: 2, sectors: ['edu', 'social'],
      name: 'Scholarships for Students with Disabilities', short: 'Pre-matric, post-matric and top-class',
      ministry: 'Department of Empowerment of Persons with Disabilities',
      headline: 'Allowances, book grants and fees from Class 9 to post-graduation',
      benefits: ['Pre-matric (Class 9–10) and post-matric (Class 11 to PG) scholarships with maintenance, disability and book allowances, for family income up to ₹2.5 lakh.', 'Top Class scholarship for degree or diploma courses at notified institutions, for family income up to ₹8 lakh, with full fees, living costs, and a computer and aids grant.'],
      rules: [disab, R.studying(['school9_10', 'school11_12', 'diploma', 'ug', 'pg'], 'In Class 9 or above'), R.incomeMax(800000)],
      you: p => known(p.income) && p.income > 250000 ? 'At your income, only the Top Class scholarship (₹8 lakh limit) applies.' : null,
      docs: ['Disability certificate / UDID', 'Income certificate', 'Previous marksheet', 'Bank account'],
      apply: ['Apply on the National Scholarship Portal.'],
      link: 'https://scholarships.gov.in'
    },
    {
      id: 'vidyalaxmi', pri: 1, sectors: ['edu'],
      name: 'PM Vidyalaxmi (education loans)', short: 'Collateral-free education loans',
      ministry: 'Ministry of Education',
      headline: 'Education loans with no collateral or guarantor for top institutions',
      benefits: ['Collateral-free, guarantor-free loans for students admitted to about 860 top-ranked institutions.', '3% interest subvention during the moratorium on loans up to ₹10 lakh if family income is up to ₹8 lakh.', 'Full interest subsidy during the moratorium if family income is up to ₹4.5 lakh (CSIS).', '75% credit guarantee on loans up to ₹7.5 lakh.'],
      rules: [R.studying(['diploma', 'ug', 'pg', 'phd'], 'Admitted to a higher-education course'),
        R.yes('topInst', 'Admitted to a top-ranked (NIRF-listed) institution', 'Only for students admitted to top-ranked institutions.', 'whether your institution is top-ranked')],
      you: p => {
        if (!known(p.income)) return null;
        if (p.income <= 450000) return 'At your income, interest is fully paid during the course plus one year.';
        if (p.income <= 800000) return 'At your income, you get a 3% interest subvention on up to ₹10 lakh.';
        return 'At your income there is no interest subvention, but the loan is still collateral-free.';
      },
      docs: ['Admission letter', 'Fee structure', 'Income certificate', 'Aadhaar and PAN of student and parent'],
      apply: ['Apply on the PM-Vidyalaxmi portal; one form reaches several banks.', 'Track the loan and the interest subvention on the same portal.'],
      link: 'https://pmvidyalaxmi.co.in'
    },
    {
      id: 'inspire-she', pri: 3, sectors: ['edu'],
      name: 'INSPIRE Scholarship (SHE)', short: 'Science scholarship',
      ministry: 'Department of Science and Technology',
      headline: '₹80,000 a year for top students taking up pure sciences',
      benefits: ['₹80,000 a year (₹60,000 scholarship plus ₹20,000 for a summer research project) for B.Sc, BS or integrated M.Sc in natural and basic sciences.'],
      rules: [R.studying(['ug', 'pg'], 'In a B.Sc, BS or integrated M.Sc course'),
        R.custom('Top 1% in your Class 12 board, or JEE/NEET rank within 10,000', p => {
          if (!known(p.marks12)) return null;
          if (p.marks12 < 85) return false;
          return null;
        }, { no: p => 'Class 12 marks of ' + p.marks12 + '% are usually below the top-1% cut-off.', ask: 'whether you are in your board’s top 1%' })],
      docs: ['Class 12 marksheet', 'Top-1% eligibility note from your board', 'College admission proof', 'Bank account'],
      apply: ['Apply on online-inspire.gov.in when the call opens (usually in the second half of the year).'],
      link: 'https://online-inspire.gov.in'
    },
    {
      id: 'topclass-sc', pri: 3, sectors: ['edu'],
      name: 'Top Class Education for SC Students', short: 'Premier institution scholarship',
      ministry: 'Ministry of Social Justice and Empowerment',
      headline: 'Full fees and living costs at IITs, IIMs, AIIMS, NITs and other notified institutions',
      benefits: ['Full tuition and non-refundable fees.', 'Living expenses, books and a one-time computer grant.'],
      rules: [R.cats(['sc'], 'Scheduled Caste'), R.studying(['diploma', 'ug', 'pg'], 'In a degree or diploma course'),
        R.yes('topInst', 'At a notified top institution', 'Only for notified top institutions.', 'whether your institution is notified'), R.incomeMax(800000)],
      docs: ['Caste certificate', 'Income certificate', 'Admission letter', 'Bank account'],
      apply: ['Apply on the National Scholarship Portal.'],
      link: 'https://scholarships.gov.in'
    },

    // ================= JOBS & SKILLS =================
    {
      id: 'pm-internship', pri: 1, sectors: ['jobs'],
      name: 'PM Internship Scheme', short: 'Paid internships in top companies',
      ministry: 'Ministry of Corporate Affairs',
      headline: '₹9,000 a month stipend for an internship in a top company',
      note: '2026 changes: the stipend went up to ₹9,000 a month, and final-year students aged 18 to 25 can now apply.',
      benefits: ['Monthly stipend of ₹9,000 (raised in 2026).', 'Real work experience in one of India’s top companies, for up to 12 months.', 'A certificate from the company at the end.'],
      rules: [
        R.custom('Age 21 to 24 (18 to 25 if in your final year)', p => {
          if (!known(p.age)) return null;
          if (p.age >= 21 && p.age <= 24) return true;
          if (p.age >= 18 && p.age <= 25) {
            const st = hasWork(p, ['student']);
            if (st === true && p.finalYear === true) return true;
            if (st === true && !known(p.finalYear)) return null;
            if (st === null) return null;
            return false;
          }
          return false;
        }, { no: p => (p.age >= 18 && p.age <= 25) ? 'At ' + p.age + ', you can apply only as a final-year student.' : 'You are ' + p.age + '.', ask: 'your age and whether you are in your final year' }),
        R.custom('Not in a full-time job', p => not(hasWork(p, ['salaried_pvt', 'salaried_govt'])),
          { no: () => 'You have a full-time job.', ask: 'what you do for work' }),
        edu10, R.incomeMax(800000, true), noGovtFamily
      ],
      confirm: ['You are not a graduate of an IIT, IIM or IISER, and do not hold a professional qualification such as CA, CMA, CS, MBBS or MBA.', 'Final-year students need an NOC from their institution.'],
      docs: ['Aadhaar', 'Education certificates', 'Bank account seeded with Aadhaar', 'Institution NOC (final-year students)'],
      apply: ['Register on pminternship.mca.gov.in and build your profile.', 'Apply to up to five internships; companies shortlist and send offers.'],
      link: 'https://pminternship.mca.gov.in'
    },
    {
      id: 'pmkvy', pri: 1, sectors: ['jobs'],
      name: 'PM Kaushal Vikas Yojana 4.0', short: 'Free skill training',
      ministry: 'Ministry of Skill Development and Entrepreneurship',
      headline: 'Free certified skill training, including AI, drones and EV repair',
      note: 'PMKVY 4.0 runs through 2026; a new version (5.0) is being planned.',
      benefits: ['Free short-term courses (usually 300–600 hours) in hundreds of job roles, including AI, drones, solar, EV servicing and healthcare.', 'Free assessment and a nationally recognised certificate.', 'Placement and apprenticeship support.'],
      rules: [R.age(15, 59)],
      docs: ['Aadhaar', 'Education certificate', 'Bank account', 'Mobile number'],
      apply: ['Sign up on the Skill India Digital Hub and pick a course and centre near you.', 'Or walk into a PMKVY training centre or ITI.'],
      link: 'https://www.skillindiadigital.gov.in'
    },
    {
      id: 'ddugky', pri: 2, sectors: ['jobs'],
      name: 'Deen Dayal Upadhyaya Grameen Kaushalya Yojana', short: 'Training plus job placement for rural youth',
      ministry: 'Ministry of Rural Development',
      headline: 'Free residential training with job placement for rural youth',
      benefits: ['Free training (3–12 months) with boarding, food, uniform and study material.', 'Placement in a job after training, plus post-placement support.'],
      rules: [rural, R.custom('Age 15 to 35 (up to 45 for women, SC/ST and persons with disabilities)', p => {
        if (!known(p.age)) return null;
        if (p.age < 15) return false;
        if (p.age <= 35) return true;
        if (p.age <= 45) return or(known(p.gender) ? p.gender === 'female' : null, scst(p), known(p.disability) ? p.disability !== 'none' : null);
        return false;
      }, { no: p => 'You are ' + p.age + '.', ask: 'your age' }),
        R.custom('From a poor rural family (ration card, job card or SHG household)', p => {
          if (poor(p) === true || p.shg === true) return true;
          return null;
        }, { ask: 'whether your family has a BPL card, job card or SHG membership' })],
      docs: ['Aadhaar', 'BPL / ration card or job card', 'Age proof', 'Photo'],
      apply: ['Contact your block or district rural livelihood mission office, or a DDU-GKY training centre.'],
      link: 'https://ddugky.gov.in'
    },
    {
      id: 'vb-g-ram-g', pri: 1, sectors: ['jobs', 'social'],
      name: 'VB-G RAM G: rural job guarantee (replaced MGNREGA)', short: '125 days of guaranteed work',
      ministry: 'Ministry of Rural Development',
      headline: 'Legal guarantee of 125 days of paid work a year for rural households',
      note: 'Replaced MGNREGA on 1 July 2026. Old MGNREGA job cards stay valid until the new cards are issued.',
      benefits: ['125 days of wage employment per household every financial year (up from 100 under MGNREGA).', 'Wages paid directly to your bank or post-office account.', 'Work on local assets such as water conservation, roads and farm works.'],
      rules: [rural, adult],
      confirm: ['You are willing to do unskilled manual work.'],
      docs: ['Aadhaar', 'Bank or post-office account', 'Photo'],
      apply: ['Register your household at the Gram Panchayat to get a job card.', 'Ask for work in writing; the Panchayat must provide it.'],
      link: 'https://rural.gov.in'
    },
    {
      id: 'pm-vbry', pri: 1, sectors: ['jobs'],
      name: 'PM Viksit Bharat Rozgar Yojana', short: '₹15,000 for your first job',
      ministry: 'Ministry of Labour and Employment (EPFO)',
      headline: 'Up to ₹15,000 when you start your first EPF-registered job',
      benefits: ['One month’s EPF wage, up to ₹15,000, paid in two instalments (after 6 and 12 months of service).', 'Part of the second instalment goes into a savings instrument.'],
      rules: [R.custom('Has or is starting a private-sector job with EPF', p => {
        if (hasWork(p, ['salaried_pvt']) === true) return true;
        if (hasWork(p, ['salaried_govt']) === true) return false;
        if (hasWork(p, ['unemployed', 'student']) === true) return null;
        return hasWork(p, ['salaried_pvt']);
      }, {
        no: p => hasWork(p, ['salaried_govt']) === true ? 'Government employees are not covered.' : 'Only for people starting a private-sector job with PF.',
        ask: 'whether you are about to start a private job with PF'
      }),
        R.custom('Salary up to ₹1 lakh a month', p => known(p.ownIncome) ? p.ownIncome <= 100000 : null,
          { no: p => 'The limit is ₹1 lakh a month; you earn ' + inrShort(p.ownIncome) + '.', ask: 'your monthly income' })],
      confirm: ['This is your first job registered with EPFO.', 'The job started between 1 Aug 2025 and 31 Jul 2027.', 'You complete the online financial-literacy course before the second instalment.'],
      docs: ['UAN activated with face authentication', 'Aadhaar-linked bank account'],
      apply: ['Your employer registers on the EPFO portal and files monthly returns.', 'Activate your UAN; payments come automatically by DBT.'],
      link: 'https://www.epfindia.gov.in'
    },
    {
      id: 'ncs', pri: 3, sectors: ['jobs'],
      name: 'National Career Service', short: 'Free government job portal',
      ministry: 'Ministry of Labour and Employment',
      headline: 'Free job listings, job fairs and career counselling',
      benefits: ['Lakhs of private and government job listings in one place.', 'Free career counselling, job fairs and online courses.'],
      rules: [R.age(15)],
      docs: ['Mobile number or email', 'Aadhaar (optional)'],
      apply: ['Register on ncs.gov.in as a job seeker and upload your profile.'],
      link: 'https://www.ncs.gov.in'
    },

    // ================= BUSINESS & LOANS =================
    {
      id: 'mudra', pri: 1, sectors: ['biz'],
      name: 'PM Mudra Yojana', short: 'Business loans up to ₹20 lakh',
      ministry: 'Department of Financial Services',
      headline: 'Collateral-free business loans from ₹50,000 to ₹20 lakh',
      benefits: ['Shishu: up to ₹50,000. Kishore: ₹50,000 to ₹5 lakh. Tarun: ₹5 to ₹10 lakh.', 'Tarun Plus: ₹10 to ₹20 lakh for those who have repaid a Tarun loan.', 'No collateral; loans are covered by a government credit guarantee (extended to 2031).'],
      rules: [adult, anyBiz],
      confirm: ['The business is a non-farm or farm-allied income-generating activity (shop, workshop, transport, food, services, dairy, poultry and similar).'],
      docs: ['Aadhaar and PAN', 'Business plan or quotation', 'Address proof', 'Bank statements', 'Udyam registration, if any'],
      apply: ['Apply at any bank, small finance bank, NBFC or MFI.', 'Or apply online on the JanSamarth portal.'],
      link: 'https://www.jansamarth.in'
    },
    {
      id: 'pmegp', pri: 1, sectors: ['biz', 'jobs'],
      name: 'PMEGP: subsidy to start a new micro-enterprise', short: 'Up to 35% subsidy on a new business',
      ministry: 'Ministry of MSME (KVIC)',
      headline: '15–35% of project cost as subsidy for a new business',
      note: 'Continuation after March 2026 was under review; ₹1,000 crore of subsidy was released in Oct 2026. Check the portal before applying.',
      benefits: ['Subsidy of 15% (urban) or 25% (rural) of project cost for general category.', '25% (urban) or 35% (rural) for special category: SC/ST/OBC, minorities, women, ex-servicemen, persons with disabilities, transgender persons, and NE/hill/border/aspirational districts.', 'Projects up to ₹50 lakh (manufacturing) or ₹20 lakh (services); your own share is 10% (general) or 5% (special).'],
      rules: [adult, newBiz],
      you: p => {
        if (!known(p.area)) return null;
        const special = or(known(p.gender) ? p.gender !== 'male' : null, known(p.category) ? p.category !== 'gen' : null,
          known(p.minority) ? p.minority : null, known(p.disability) ? p.disability !== 'none' : null, known(p.state) ? HILLY.indexOf(p.state) !== -1 : null);
        const rur = p.area === 'rural';
        if (special === true) return 'Special category: about ' + (rur ? 35 : 25) + '% subsidy, with 5% own contribution.';
        if (special === false) return 'General category: about ' + (rur ? 25 : 15) + '% subsidy, with 10% own contribution.';
        return null;
      },
      confirm: ['Class 8 pass needed for projects above ₹10 lakh (manufacturing) or ₹5 lakh (services).', 'The unit is new and has not taken a subsidy under another government scheme.', 'You complete the short entrepreneurship training (EDP).'],
      docs: ['Aadhaar and PAN', 'Project report', 'Education certificate', 'Caste or special-category certificate, if any', 'Rural area certificate, if rural'],
      apply: ['Apply online on the PMEGP e-portal (KVIC).', 'The district task force and bank approve; the subsidy is held as a 3-year deposit, then adjusted against your loan.'],
      link: 'https://www.kviconline.gov.in/pmegpeportal/'
    },
    {
      id: 'standup-india', pri: 2, sectors: ['biz', 'women'],
      name: 'Stand-Up India', short: 'Loans for women, SC and ST entrepreneurs',
      ministry: 'Department of Financial Services',
      headline: 'Bank loans from ₹10 lakh to ₹1 crore for a first business',
      note: 'Extended till 2031 by the Cabinet in Nov 2026.',
      benefits: ['Composite loan (term loan plus working capital) of ₹10 lakh to ₹1 crore.', 'For a first (greenfield) enterprise in manufacturing, services, trading or farm-allied activities.', 'Repay over up to 7 years with up to 18 months of moratorium; backed by a credit guarantee.'],
      rules: [adult, R.custom('Woman, SC or ST entrepreneur', p => or(known(p.gender) ? p.gender === 'female' : null, scst(p)),
        { no: () => 'Only for women, SC or ST entrepreneurs.', ask: 'your gender and social category' }), newBiz],
      confirm: ['In a company or partnership, at least 51% must be held by a woman or an SC/ST entrepreneur.', 'No loan default with any bank.'],
      docs: ['Aadhaar and PAN', 'Caste certificate if SC/ST', 'Project report', 'Address proof', 'Partnership deed or company papers, if any'],
      apply: ['Apply on standupmitra.in or at any bank branch; every branch must fund women and SC/ST borrowers.'],
      link: 'https://www.standupmitra.in'
    },
    {
      id: 'vishwakarma', pri: 1, sectors: ['biz', 'jobs'],
      name: 'PM Vishwakarma', short: 'Support for artisans and craftspeople',
      ministry: 'Ministry of MSME',
      headline: '₹15,000 toolkit, paid training and loans up to ₹3 lakh at 5%',
      benefits: ['PM Vishwakarma certificate and ID card.', 'Basic training (5–7 days) with a ₹500 a day stipend.', '₹15,000 toolkit e-voucher.', 'Collateral-free loans: ₹1 lakh, then ₹2 lakh, at 5% interest.', 'Incentives for digital payments and marketing support.'],
      rules: [adult, R.work(['artisan'], 'Works in one of 18 traditional trades', 'Only for artisans in the listed trades.'), noGovtFamily],
      confirm: ['Your trade is one of: carpenter, boat maker, armourer, blacksmith, hammer and tool-kit maker, locksmith, goldsmith, potter, sculptor or stone breaker, cobbler, mason, basket/mat/broom maker, doll and toy maker, barber, garland maker, washerman, tailor, fishing-net maker.', 'Only one member per family.', 'No PMEGP, Mudra or SVANidhi loan for self-employment in the last 5 years (repaid Mudra and SVANidhi loans are allowed).'],
      docs: ['Aadhaar', 'Mobile number', 'Bank details', 'Ration card'],
      apply: ['Register at a Common Service Centre (CSC) with Aadhaar-based biometrics.', 'The Gram Panchayat or urban body verifies; you then get training, the toolkit and loans.'],
      link: 'https://pmvishwakarma.gov.in'
    },
    {
      id: 'svanidhi', pri: 1, sectors: ['biz'],
      name: 'PM SVANidhi (street vendors)', short: 'Working capital for vendors',
      ministry: 'Ministry of Housing and Urban Affairs',
      headline: 'Collateral-free loans of ₹15,000, ₹25,000, then ₹50,000',
      note: 'Restructured and extended to March 2030; now covers census towns and peri-urban areas in phases.',
      benefits: ['Working-capital loans in three steps: ₹15,000, ₹25,000 and ₹50,000.', '7% interest subsidy and cashback on digital payments.', 'UPI-linked RuPay credit card after you repay the second loan.'],
      rules: [R.work(['vendor'], 'Street vendor', 'Only for street vendors.'),
        R.custom('Vends in a town, city or covered peri-urban area', p => known(p.area) ? (p.area === 'urban' ? true : null) : null,
          { ask: 'whether your vending area is covered' })],
      docs: ['Vending certificate / ID from the urban local body, or a letter of recommendation', 'Aadhaar', 'Bank account'],
      apply: ['Apply on pmsvanidhi.mohua.gov.in, at a CSC, or through a bank or your municipal office.'],
      link: 'https://pmsvanidhi.mohua.gov.in'
    },
    {
      id: 'cgtmse', pri: 2, sectors: ['biz'],
      name: 'CGTMSE: collateral-free loans for small businesses', short: 'Loans without security',
      ministry: 'Ministry of MSME / SIDBI',
      headline: 'Bank loans up to ₹10 crore for small businesses with no collateral',
      benefits: ['Banks lend to micro and small enterprises without collateral or a third-party guarantee.', 'Guarantee cover up to ₹10 crore per borrower (raised from ₹5 crore in 2025), covering 75–90% of the loan.'],
      rules: [anyBiz],
      confirm: ['Your business has Udyam registration.'],
      docs: ['Udyam certificate', 'Business plan and financials', 'KYC of promoters'],
      apply: ['Ask your bank for a CGTMSE-covered loan; the bank applies for the guarantee.'],
      link: 'https://www.cgtmse.in'
    },
    {
      id: 'udyam', pri: 2, sectors: ['biz'],
      name: 'Udyam Registration', short: 'Free MSME registration',
      ministry: 'Ministry of MSME',
      headline: 'Free, paperless MSME registration that unlocks loans and benefits',
      benefits: ['Free registration with just Aadhaar and PAN.', 'Needed for priority-sector loans, CGTMSE guarantees, government tenders and protection against delayed payments.'],
      rules: [anyBiz],
      docs: ['Aadhaar', 'PAN (for most businesses)', 'Bank details'],
      apply: ['Register on udyamregistration.gov.in. It is free, so avoid paid agents.'],
      link: 'https://udyamregistration.gov.in'
    },

    // ================= HOUSING =================
    {
      id: 'pmay-u', pri: 1, sectors: ['housing'],
      name: 'PM Awas Yojana: Urban 2.0', short: 'Urban housing support',
      ministry: 'Ministry of Housing and Urban Affairs',
      headline: 'Up to ₹2.5 lakh to build, or up to ₹1.80 lakh off your home loan',
      benefits: ['Interest subsidy: 4% on the first ₹8 lakh of a home loan up to ₹25 lakh (house value up to ₹35 lakh), up to ₹1.80 lakh in 5 yearly instalments.', 'EWS families can get help of up to ₹2.5 lakh to build on their own land, or a home in partnership projects.', 'Affordable rental housing for working women, industrial workers and migrants.'],
      rules: [urban, noPucca, R.incomeMax(900000)],
      you: p => {
        if (!known(p.income)) return null;
        if (p.income <= 300000) return 'You fall in the EWS group (up to ₹3 lakh): all four options are open to you.';
        if (p.income <= 600000) return 'You fall in the LIG group (₹3–6 lakh): home-loan interest subsidy and rental housing.';
        return 'You fall in the MIG group (₹6–9 lakh): home-loan interest subsidy of up to ₹1.80 lakh.';
      },
      confirm: ['Husband, wife and unmarried children together own no pucca house anywhere in India.', 'For the interest subsidy, the loan was sanctioned on or after 1 Sep 2024.'],
      docs: ['Aadhaar of family members', 'Income certificate or self-declaration', 'Bank account', 'Land papers (to build on own land)'],
      apply: ['Apply on pmay-urban.gov.in or through your urban local body.', 'For the interest subsidy, apply through your bank or housing-finance company.'],
      link: 'https://pmay-urban.gov.in'
    },
    {
      id: 'pmay-g', pri: 1, sectors: ['housing'],
      name: 'PM Awas Yojana: Gramin', short: 'Pucca house for rural families',
      ministry: 'Ministry of Rural Development',
      headline: '₹1.20 lakh (₹1.30 lakh in hill and NE states) to build a pucca house',
      benefits: ['₹1.20 lakh in the plains, ₹1.30 lakh in hill, north-east and difficult areas, paid in instalments as construction progresses.', 'Plus ₹12,000 for a toilet (Swachh Bharat Mission) and about 90 days of paid work on your own house under the rural job guarantee.'],
      rules: [rural, R.custom('Houseless or living in a kutcha house', p => known(p.house) ? p.house !== 'own_pucca' : null,
        { no: () => 'You already own a pucca house.', ask: 'what kind of home you have' }), notTaxpayer, notGovtJob,
        R.custom('No family member earns over ₹15,000 a month', p => known(p.ownIncome) ? p.ownIncome <= 15000 : null,
          { no: p => 'The limit is ₹15,000 a month; you earn ' + inrShort(p.ownIncome) + '.', ask: 'your monthly income' })],
      you: p => known(p.state) ? (HILLY.indexOf(p.state) !== -1 ? 'In your state the assistance is ₹1.30 lakh.' : 'In your state the assistance is ₹1.20 lakh.') : null,
      confirm: ['Your family is on the Awaas+ survey list approved by the Gram Sabha.', 'No motorised three- or four-wheeler, and no Kisan Credit Card limit of ₹50,000 or more.'],
      docs: ['Aadhaar', 'Job card', 'Bank account', 'Swachh Bharat Mission number'],
      apply: ['Ask your Gram Panchayat whether you are on the Awaas+ list, or ask to be surveyed.', 'Track progress on pmayg.nic.in or the AwaasApp.'],
      link: 'https://pmayg.nic.in'
    },

    // ================= HEALTH =================
    {
      id: 'pmjay', pri: 1, sectors: ['health'],
      name: 'Ayushman Bharat PM-JAY', short: '₹5 lakh free hospital treatment',
      ministry: 'National Health Authority',
      headline: 'Free hospital treatment up to ₹5 lakh per family per year',
      benefits: ['Cashless treatment up to ₹5 lakh per family per year at empanelled government and private hospitals.', 'Covers about 1,900 procedures, with 3 days before and 15 days after hospitalisation.', 'No limit on family size or age; pre-existing illnesses are covered from day one.'],
      rules: [R.custom('In the PM-JAY list, an Antyodaya family, a gig worker, or aged 70+', p => {
        if (known(p.age) && p.age >= 70) return true;
        if (p.ration === 'aay') return true;
        if (hasWork(p, ['gig']) === true) return true;
        if (known(p.income) && p.income > 500000) return false;
        return null;
      }, { no: () => 'PM-JAY covers families in the SECC-2011 and state lists; higher-income families are usually not listed (except people aged 70+).', ask: 'whether your family is on the PM-JAY list' })],
      you: p => hasWork(p, ['gig']) === true ? 'Gig and platform workers are covered after registering on e-Shram.' : null,
      confirm: ['Many states also cover their own BPL or NFSA lists; check your name on the beneficiary portal.'],
      docs: ['Aadhaar', 'Ration card', 'Mobile number'],
      apply: ['Check your name and make an Ayushman card on beneficiary.nha.gov.in or the Ayushman app.', 'Or visit a CSC or the Ayushman Mitra desk at an empanelled hospital.'],
      link: 'https://beneficiary.nha.gov.in'
    },
    {
      id: 'vay-vandana', pri: 1, sectors: ['health'],
      name: 'Ayushman Vay Vandana Card (70+)', short: 'Health cover for every senior aged 70+',
      ministry: 'National Health Authority',
      headline: '₹5 lakh free treatment for everyone aged 70+, whatever the income',
      benefits: ['₹5 lakh a year cashless cover for every senior citizen aged 70 or above, regardless of income.', 'If your family is already in PM-JAY, you get an extra ₹5 lakh top-up just for yourself.', 'Seniors in CGHS, ECHS or CAPF schemes can choose this or keep their own scheme.'],
      rules: [R.age(70)],
      docs: ['Aadhaar'],
      apply: ['Register on the Ayushman app or beneficiary.nha.gov.in with Aadhaar e-KYC.', 'Or visit an empanelled hospital or CSC.'],
      link: 'https://beneficiary.nha.gov.in'
    },
    {
      id: 'jsy', pri: 2, sectors: ['health', 'women'],
      name: 'Janani Suraksha Yojana', short: 'Cash for safe delivery',
      ministry: 'Ministry of Health and Family Welfare',
      headline: 'Cash help for giving birth in a government or accredited hospital',
      benefits: ['₹1,400 (rural) or ₹1,000 (urban) in low-performing states; ₹700 or ₹600 in other states.', 'Free delivery, including C-section, medicines, food and transport, under JSSK.'],
      rules: [female, pregnant, R.custom('Eligible in your state (all women in some states; BPL, SC or ST elsewhere)', p => {
        if (known(p.state) && LPS.indexOf(p.state) !== -1) return true;
        const v = or(poor(p), scst(p));
        if (v === true) return true;
        if (!known(p.state)) return null;
        return v;
      }, { no: () => 'In your state JSY covers BPL, SC and ST women.', ask: 'your state and ration card' })],
      you: p => {
        if (!known(p.state) || !known(p.area)) return null;
        const lps = LPS.indexOf(p.state) !== -1;
        const amt = lps ? (p.area === 'rural' ? 1400 : 1000) : (p.area === 'rural' ? 700 : 600);
        return 'In your state: ₹' + amt.toLocaleString('en-IN') + ' for a hospital delivery.';
      },
      docs: ['MCP card', 'Aadhaar', 'Bank account', 'BPL / caste certificate where needed'],
      apply: ['Register your pregnancy with the ASHA worker or at the nearest government health centre.'],
      link: 'https://nhm.gov.in'
    },
    {
      id: 'pmmvy', pri: 1, sectors: ['women', 'health'],
      name: 'PM Matru Vandana Yojana', short: 'Maternity benefit',
      ministry: 'Ministry of Women and Child Development',
      headline: '₹5,000 for the first child, ₹6,000 if the second child is a girl',
      benefits: ['First child: ₹5,000 in two instalments (₹3,000 on registering the pregnancy, ₹2,000 after the birth is registered and the first vaccines are given).', 'Second child: ₹6,000 in one instalment if the baby is a girl.'],
      rules: [female, pregnant, notGovtJob,
        R.custom('In an eligible group (income below ₹8 lakh, SC/ST, disability, ration card, farmer and others)', p => or(
          known(p.income) ? p.income < 800000 : null, scst(p), known(p.disability) ? p.disability !== 'none' : null, poor(p), hasWork(p, ['farmer'])),
        { no: () => 'Your family income is ₹8 lakh or more and no other eligible group applies.', ask: 'your family income or category' })],
      docs: ['MCP card', 'Aadhaar', 'Bank or post-office account', 'Proof of eligible group (income, caste, ration card or similar)'],
      apply: ['Register at your Anganwadi centre or health facility, or on pmmvy.wcd.gov.in.'],
      link: 'https://pmmvy.wcd.gov.in'
    },
    {
      id: 'jan-aushadhi', pri: 3, sectors: ['health'],
      name: 'PM Bhartiya Janaushadhi Pariyojana', short: 'Cheap generic medicines',
      ministry: 'Department of Pharmaceuticals',
      headline: 'Generic medicines at 50–90% lower prices, for everyone',
      benefits: ['Quality-tested generic medicines at Jan Aushadhi Kendras across India, typically 50–90% cheaper than branded ones.', 'Sanitary pads for ₹1 each.'],
      rules: [],
      docs: ['Doctor’s prescription'],
      apply: ['Find your nearest Kendra with the Jan Aushadhi Sugam app or on janaushadhi.gov.in.'],
      link: 'https://janaushadhi.gov.in'
    },

    // ================= INSURANCE & PENSION =================
    {
      id: 'pmjjby', pri: 1, sectors: ['pension'],
      name: 'PM Jeevan Jyoti Bima Yojana', short: 'Life insurance for ₹436 a year',
      ministry: 'Department of Financial Services',
      headline: '₹2 lakh life cover for ₹436 a year',
      benefits: ['₹2 lakh to your nominee on death from any cause.', 'Premium ₹436 a year, auto-debited from your bank account; cover runs June to May and continues till age 55.'],
      rules: [R.age(18, 50)],
      confirm: ['You have a savings account in a bank or post office.'],
      docs: ['Bank or post-office savings account', 'Aadhaar', 'Nominee details'],
      apply: ['Enrol at your bank branch, through net banking, or on jansuraksha.gov.in.'],
      link: 'https://jansuraksha.gov.in'
    },
    {
      id: 'pmsby', pri: 1, sectors: ['pension'],
      name: 'PM Suraksha Bima Yojana', short: 'Accident insurance for ₹20 a year',
      ministry: 'Department of Financial Services',
      headline: '₹2 lakh accident cover for just ₹20 a year',
      benefits: ['₹2 lakh for accidental death or total permanent disability.', '₹1 lakh for permanent partial disability.', 'Premium ₹20 a year, auto-debited.'],
      rules: [R.age(18, 70)],
      confirm: ['You have a savings account in a bank or post office.'],
      docs: ['Bank or post-office savings account', 'Aadhaar', 'Nominee details'],
      apply: ['Enrol at your bank branch, through net banking, or on jansuraksha.gov.in.'],
      link: 'https://jansuraksha.gov.in'
    },
    {
      id: 'apy', pri: 1, sectors: ['pension'],
      name: 'Atal Pension Yojana', short: 'Guaranteed pension',
      ministry: 'Department of Financial Services / PFRDA',
      headline: 'Guaranteed pension of ₹1,000 to ₹5,000 a month from age 60',
      note: 'Continued till 2030-31.',
      benefits: ['Guaranteed monthly pension of ₹1,000 to ₹5,000 from age 60, depending on your contribution.', 'The same pension goes to your spouse after you, and the corpus to your nominee.'],
      rules: [R.age(18, 40), notTaxpayer],
      confirm: ['You have a savings account in a bank or post office.'],
      docs: ['Savings bank account', 'Aadhaar', 'Mobile number'],
      apply: ['Enrol at your bank or post office, or through net banking.'],
      link: 'https://jansuraksha.gov.in'
    },
    {
      id: 'pm-sym', pri: 1, sectors: ['pension', 'jobs'],
      name: 'PM Shram Yogi Maandhan', short: 'Pension for unorganised workers',
      ministry: 'Ministry of Labour and Employment',
      headline: '₹3,000 a month pension after 60 for unorganised workers',
      benefits: ['Fixed pension of ₹3,000 a month from age 60.', 'You pay ₹55 to ₹200 a month depending on your joining age; the government adds the same amount.'],
      rules: [R.age(18, 40), R.work(['agri_labour', 'artisan', 'vendor', 'gig', 'unorganised', 'fisher', 'livestock', 'self_employed', 'salaried_pvt'],
        'Works in the unorganised sector', 'For unorganised-sector workers.'),
        R.custom('Own income up to ₹15,000 a month', p => known(p.ownIncome) ? p.ownIncome <= 15000 : null,
          { no: p => 'The limit is ₹15,000 a month; you earn ' + inrShort(p.ownIncome) + '.', ask: 'your monthly income' }), notFormal, notTaxpayer],
      docs: ['Aadhaar', 'Savings bank account / IFSC', 'Mobile number'],
      apply: ['Enrol at a CSC or self-enrol on maandhan.in; the first contribution is paid in cash or online.'],
      link: 'https://maandhan.in'
    },
    {
      id: 'e-shram', pri: 1, sectors: ['jobs', 'pension', 'social'],
      name: 'e-Shram Card', short: 'ID for unorganised workers',
      ministry: 'Ministry of Labour and Employment',
      headline: 'Free worker ID that links you to pension, insurance and health schemes',
      benefits: ['A Universal Account Number (UAN) card for unorganised, gig and platform workers.', 'One gateway to social-security schemes, including Ayushman cover for platform workers and PM Shram Yogi Maandhan pension.', 'Priority help during disasters and emergencies.'],
      rules: [R.age(16, 59), R.work(['farmer', 'agri_labour', 'artisan', 'vendor', 'gig', 'unorganised', 'fisher', 'livestock', 'self_employed', 'salaried_pvt'],
        'Works in the unorganised sector', 'For people working in the unorganised sector.'), notFormal, notTaxpayer],
      docs: ['Aadhaar', 'Aadhaar-linked mobile number', 'Bank account'],
      apply: ['Register free on eshram.gov.in or at a CSC.'],
      link: 'https://eshram.gov.in'
    },
    {
      id: 'old-age-pension', pri: 1, sectors: ['pension', 'social'],
      name: 'Old-age pension (PM Vridhavastha Pension Yojana)', short: 'Monthly pension for poor seniors',
      ministry: 'Ministry of Rural Development (NSAP)',
      headline: 'Monthly pension for seniors aged 60+ from poor families',
      note: 'Renamed in Oct 2026 from the Indira Gandhi National Old Age Pension Scheme; the amounts and rules stay the same.',
      benefits: ['Central pension of ₹200 a month (age 60–79) or ₹500 (80+).', 'Most states add their own top-up, often taking the total to ₹1,000 or more.'],
      rules: [R.age(60), bpl],
      you: p => known(p.age) ? (p.age >= 80 ? 'At your age the central share is ₹500 a month, plus your state’s top-up.' : 'At your age the central share is ₹200 a month, plus your state’s top-up.') : null,
      docs: ['Aadhaar', 'Age proof', 'BPL / ration card', 'Bank or post-office account'],
      apply: ['Apply at your Gram Panchayat, block office or municipal office, or on your state social-welfare portal.'],
      link: 'https://nsap.nic.in'
    },
    {
      id: 'widow-pension', pri: 2, sectors: ['pension', 'women', 'social'],
      name: 'Widow pension (IGNWPS)', short: 'Monthly pension for widows',
      ministry: 'Ministry of Rural Development (NSAP)',
      headline: 'Monthly pension for widows from poor families',
      benefits: ['Central pension of ₹300 a month (₹500 from age 80), plus your state’s top-up.'],
      rules: [female, R.custom('Widowed', p => known(p.marital) ? p.marital === 'widowed' : null,
        { no: () => 'Only for widows.', ask: 'your marital status' }), R.age(40, 79), bpl],
      docs: ['Husband’s death certificate', 'Aadhaar', 'BPL / ration card', 'Bank account'],
      apply: ['Apply at your Gram Panchayat, block or municipal office, or on your state social-welfare portal.'],
      link: 'https://nsap.nic.in'
    },
    {
      id: 'disability-pension', pri: 2, sectors: ['pension', 'social'],
      name: 'Disability pension (IGNDPS)', short: 'Monthly pension for severe disability',
      ministry: 'Ministry of Rural Development (NSAP)',
      headline: 'Monthly pension for people with 80%+ disability from poor families',
      benefits: ['Central pension of ₹300 a month (₹500 from age 80), plus your state’s top-up.'],
      rules: [R.age(18, 79), R.custom('Severe or multiple disability (80% or more)', p => known(p.disability) ? p.disability === '80' : null,
        { no: () => 'Needs a disability of 80% or more.', ask: 'your disability percentage' }), bpl],
      docs: ['Disability certificate / UDID', 'Aadhaar', 'BPL / ration card', 'Bank account'],
      apply: ['Apply at your Gram Panchayat, block or municipal office, or on your state social-welfare portal.'],
      link: 'https://nsap.nic.in'
    },
    {
      id: 'nps-vatsalya', pri: 3, sectors: ['pension', 'women'],
      name: 'NPS Vatsalya', short: 'Pension account for your child',
      ministry: 'PFRDA, Ministry of Finance',
      headline: 'Start a pension fund for your child with ₹1,000 a year',
      benefits: ['Parents or guardians open an NPS account for a child, from ₹1,000 a year.', 'The account becomes a regular NPS account at 18, giving the money decades to grow.'],
      rules: [R.yes('kids18', 'Parent or guardian of a child under 18', 'You have no child under 18.', 'whether you have children under 18')],
      docs: ['Child’s birth certificate', 'Guardian’s Aadhaar / PAN', 'Bank account'],
      apply: ['Open it at a bank or post office, or online through eNPS.'],
      link: 'https://www.pfrda.org.in'
    },
    {
      id: 'scss', pri: 3, sectors: ['pension'],
      name: 'Senior Citizens Savings Scheme', short: 'Safe savings for seniors',
      ministry: 'Ministry of Finance (Post Office / banks)',
      headline: 'Government-backed deposit for 60+, with quarterly interest',
      benefits: ['Invest up to ₹30 lakh for 5 years (can be extended).', 'Interest paid every quarter at one of the highest small-savings rates, set by the government each quarter.', 'Tax deduction under Section 80C (old tax regime).'],
      rules: [R.age(60)],
      confirm: ['Retired defence staff can join from 50, and VRS or superannuation retirees from 55.'],
      docs: ['Aadhaar and PAN', 'Age proof', 'Photo'],
      apply: ['Open an account at any post office or authorised bank.'],
      link: 'https://www.indiapost.gov.in'
    },

    // ================= WOMEN & CHILDREN =================
    {
      id: 'sukanya', pri: 1, sectors: ['women'],
      name: 'Sukanya Samriddhi Yojana', short: 'Savings for your daughter',
      ministry: 'Ministry of Finance (Post Office / banks)',
      headline: 'High-interest, tax-free savings for a daughter under 10',
      benefits: ['Deposit ₹250 to ₹1.5 lakh a year for 15 years; the account matures when she turns 21.', 'Government-set interest, among the highest of small-savings schemes; the deposit, interest and maturity amount are all tax-free.', 'Up to 50% can be withdrawn at 18 for her education.'],
      rules: [R.yes('daughter10', 'Parent of a girl under 10', 'You have no daughter under 10.', 'whether you have a daughter under 10')],
      confirm: ['At most two accounts per family (three for twins or triplets).'],
      docs: ['Daughter’s birth certificate', 'Parent’s Aadhaar and PAN', 'Address proof'],
      apply: ['Open the account at any post office or authorised bank.'],
      link: 'https://www.indiapost.gov.in'
    },
    {
      id: 'ujjwala', pri: 1, sectors: ['women', 'social', 'green'],
      name: 'PM Ujjwala Yojana', short: 'Free LPG connection',
      ministry: 'Ministry of Petroleum and Natural Gas',
      headline: 'Free LPG connection, first refill and stove, plus ₹300 off each cylinder',
      note: 'The ₹300 cylinder subsidy is renewed each financial year.',
      benefits: ['Deposit-free LPG connection with regulator, pipe and installation.', 'First refill and gas stove free under Ujjwala 2.0.', '₹300 subsidy per 14.2 kg cylinder for up to 9 refills a year.'],
      rules: [female, adult, R.custom('No LPG connection in the household', p => known(p.lpg) ? !p.lpg : null,
        { no: () => 'Your household already has an LPG connection.', ask: 'whether your home has an LPG connection' }),
        R.custom('Poor household (ration card, SC/ST, PMAY and others, or self-declaration)', p => {
          if (poor(p) === true || scst(p) === true) return true;
          if (known(p.income) && p.income > 500000) return false;
          return null;
        }, { no: () => 'Ujjwala is for poor households.', ask: 'your ration card or family income' })],
      docs: ['Aadhaar of applicant and adult family members', 'Ration card or a self-declaration of being poor', 'Bank account'],
      apply: ['Apply on pmuy.gov.in or at any LPG distributor (Indane, Bharat Gas, HP Gas).'],
      link: 'https://pmuy.gov.in'
    },
    {
      id: 'nrlm', pri: 2, sectors: ['women', 'biz'],
      name: 'DAY-NRLM Self-Help Groups and Lakhpati Didi', short: 'SHG loans and livelihood support',
      ministry: 'Ministry of Rural Development',
      headline: 'Join a women’s SHG for cheap loans, training and help to earn ₹1 lakh+ a year',
      benefits: ['Revolving fund and community investment support for SHGs.', 'Collateral-free bank loans with interest subvention.', 'Lakhpati Didi training and support to earn over ₹1 lakh a year; new SHE-Marts (Budget 2026) to sell SHG products.'],
      rules: [female, rural, R.custom('From a poor rural household or already in an SHG', p => (poor(p) === true || p.shg === true) ? true : null,
        { ask: 'your ration card or SHG membership' })],
      docs: ['Aadhaar', 'Bank account', 'Ration card'],
      apply: ['Contact your village organiser, CRP or block mission office to join or form an SHG.'],
      link: 'https://aajeevika.gov.in'
    },

    // ================= SOCIAL SUPPORT =================
    {
      id: 'pmgkay', pri: 1, sectors: ['social'],
      name: 'Free ration (PM Garib Kalyan Anna Yojana)', short: 'Free foodgrains',
      ministry: 'Department of Food and Public Distribution',
      headline: '5 kg free foodgrains per person every month',
      benefits: ['Priority households: 5 kg free rice, wheat or coarse grains per person per month.', 'Antyodaya households: 35 kg per family per month.', 'Free until December 2028; use any ration shop in India with One Nation One Ration Card.'],
      rules: [R.custom('Has (or qualifies for) an NFSA ration card', p => {
        if (p.ration === 'aay' || p.ration === 'phh') return true;
        if (known(p.income) && p.income > 500000) return false;
        return null;
      }, { no: () => 'NFSA cards are for low-income households.', ask: 'whether you qualify for an NFSA ration card in your state' })],
      docs: ['Ration card', 'Aadhaar of family members'],
      apply: ['Collect grains at your ration shop with Aadhaar authentication.', 'If you have no card, apply on your state food department portal.'],
      link: 'https://nfsa.gov.in'
    },
    {
      id: 'pmjdy', pri: 2, sectors: ['social', 'pension'],
      name: 'PM Jan Dhan Yojana', short: 'Zero-balance bank account',
      ministry: 'Department of Financial Services',
      headline: 'Free zero-balance bank account with ₹2 lakh accident cover',
      benefits: ['Zero-balance savings account with a free RuPay debit card.', '₹2 lakh accident insurance on the RuPay card.', 'Overdraft up to ₹10,000 for eligible account holders; receives all DBT payments.'],
      rules: [R.age(10), R.custom('Does not have a bank account yet', p => known(p.bank) ? !p.bank : null,
        { no: () => 'You already have a bank account; you can link it for DBT.', ask: 'whether you have a bank account' })],
      docs: ['Aadhaar (or another officially valid document)', 'Photo'],
      apply: ['Visit any bank branch or Bank Mitra (business correspondent).'],
      link: 'https://pmjdy.gov.in'
    },
    {
      id: 'udid', pri: 2, sectors: ['social'],
      name: 'UDID Card (Unique Disability ID)', short: 'National disability ID',
      ministry: 'Department of Empowerment of Persons with Disabilities',
      headline: 'One disability certificate and ID card valid across India',
      benefits: ['A single, nationwide disability certificate and ID.', 'Needed for disability scholarships, pensions, assistive devices, concessions and reservations.'],
      rules: [disab],
      docs: ['Aadhaar', 'Photo', 'Existing disability certificate, if any'],
      apply: ['Apply on swavlambancard.gov.in; a medical board assesses you at the district hospital.'],
      link: 'https://www.swavlambancard.gov.in'
    },
    {
      id: 'adip', pri: 2, sectors: ['social', 'health'],
      name: 'ADIP: free aids and appliances', short: 'Wheelchairs, hearing aids, limbs',
      ministry: 'Department of Empowerment of Persons with Disabilities',
      headline: 'Free or half-price wheelchairs, hearing aids, artificial limbs and more',
      benefits: ['Full cost covered if family income is up to ₹22,500 a month; 50% if ₹22,501 to ₹30,000.', 'Tricycles, wheelchairs, hearing aids, artificial limbs, smart canes, and motorised tricycles for severe disability.', 'Cochlear implants for young children.'],
      rules: [disab, R.custom('Family income up to ₹30,000 a month', p => known(p.income) ? p.income <= 360000 : null,
        { no: p => 'The limit is ₹30,000 a month; your family earns about ' + inrShort(Math.round(p.income / 12)) + ' a month.', ask: 'your family income' })],
      you: p => known(p.income) ? (p.income <= 270000 ? 'At your income, the full cost is covered.' : 'At your income, 50% of the cost is covered.') : null,
      docs: ['Disability certificate / UDID', 'Income certificate', 'Aadhaar', 'Photo'],
      apply: ['Attend an ADIP camp, or apply through ALIMCO, your district disability centre (DDRC) or an implementing NGO.'],
      link: 'https://depwd.gov.in'
    },
    {
      id: 'vayoshri', pri: 2, sectors: ['social', 'health'],
      name: 'Rashtriya Vayoshri Yojana', short: 'Free aids for seniors',
      ministry: 'Ministry of Social Justice and Empowerment',
      headline: 'Free walking sticks, hearing aids, spectacles and wheelchairs for seniors',
      benefits: ['Free physical aids for age-related problems: spectacles, hearing aids, walkers, wheelchairs, dentures and more, given at camps.'],
      rules: [R.age(60), R.custom('BPL family, or own income up to ₹15,000 a month', p => or(poor(p), known(p.ownIncome) ? p.ownIncome <= 15000 : null),
        { no: () => 'For BPL seniors or those earning up to ₹15,000 a month.', ask: 'your ration card or monthly income' })],
      docs: ['Aadhaar', 'Age proof', 'BPL card or income certificate'],
      apply: ['Register at an assessment camp held by ALIMCO with the district administration.'],
      link: 'https://www.alimco.in'
    },
    {
      id: 'smile', pri: 2, sectors: ['social', 'health', 'edu'],
      name: 'SMILE: support for transgender persons', short: 'ID, scholarships, shelter, health cover',
      ministry: 'Ministry of Social Justice and Empowerment',
      headline: 'Transgender ID card, scholarships, shelter homes and ₹5 lakh health cover',
      benefits: ['Transgender certificate and ID card through the national portal.', 'Scholarships from Class 9 to post-graduation, and skill training.', 'Garima Greh shelter homes.', 'Ayushman Bharat TG Plus card: ₹5 lakh health cover, including gender-affirming procedures.'],
      rules: [R.custom('Transgender person', p => known(p.gender) ? p.gender === 'trans' : null,
        { no: () => 'For transgender persons.', ask: 'your gender' })],
      docs: ['Aadhaar', 'Photo', 'Affidavit (for the ID card)'],
      apply: ['Apply for the ID card on transgender.dosje.gov.in, then use it for the other benefits.'],
      link: 'https://transgender.dosje.gov.in'
    }
  ];

  // ---------- example profiles (clearly marked as examples in the UI) ----------
  const BLANK = {
    age: null, gender: null, state: null, area: null, category: null, minority: null, disability: null, marital: null,
    work: [], edu: null, income: null, ownIncome: null, taxpayer: null, formal: null, govtFamily: null, biz: null,
    house: null, roof: null, land: null, ration: null, bank: null, lpg: null, daughter10: null, kids18: null,
    pregnant: null, shg: null, course: null, marks12: null, techCourse: null, topInst: null, finalYear: null
  };
  function ex(o) { return Object.assign({}, BLANK, o); }
  const EXAMPLES = {
    jobseeker: { label: 'Job seeker', who: 'Ravi, 23', p: ex({ age: 23, gender: 'male', state: 'Uttar Pradesh', area: 'rural', category: 'obc', minority: false, disability: 'none', marital: 'single', work: ['unemployed'], edu: 'grad', income: 240000, ownIncome: 0, taxpayer: false, formal: false, govtFamily: false, biz: 'new', house: 'own_pucca', roof: true, land: 'small', ration: 'phh', bank: true, lpg: true, daughter10: false, kids18: false }) },
    farmer: { label: 'Farmer', who: 'Suresh, 38', p: ex({ age: 38, gender: 'male', state: 'Maharashtra', area: 'rural', category: 'gen', minority: false, disability: 'none', marital: 'married', work: ['farmer', 'livestock'], edu: '10', income: 180000, ownIncome: 12000, taxpayer: false, formal: false, govtFamily: false, biz: 'no', house: 'own_pucca', roof: true, land: 'small', ration: 'phh', bank: true, lpg: true, daughter10: true, kids18: true }) },
    student: { label: 'Student', who: 'Ananya, 19', p: ex({ age: 19, gender: 'female', state: 'Karnataka', area: 'urban', category: 'sc', minority: false, disability: 'none', marital: 'single', work: ['student'], edu: '12', income: 220000, ownIncome: 0, taxpayer: false, formal: false, govtFamily: false, biz: 'no', house: 'none', land: 'none', ration: 'phh', bank: true, lpg: true, daughter10: false, kids18: false, pregnant: false, shg: false, course: 'ug', marks12: 88, techCourse: true, topInst: false, finalYear: false }) },
    entrepreneur: { label: 'Woman entrepreneur', who: 'Fatima, 32', p: ex({ age: 32, gender: 'female', state: 'Gujarat', area: 'urban', category: 'gen', minority: true, disability: 'none', marital: 'married', work: ['self_employed', 'homemaker'], edu: '12', income: 420000, ownIncome: 15000, taxpayer: false, formal: false, govtFamily: false, biz: 'new', house: 'own_pucca', roof: true, land: 'none', ration: 'none', bank: true, lpg: true, daughter10: true, kids18: true, pregnant: false, shg: false }) },
    senior: { label: 'Senior citizen', who: 'Gopal, 72', p: ex({ age: 72, gender: 'male', state: 'Bihar', area: 'rural', category: 'gen', minority: false, disability: '40', marital: 'widowed', work: ['retired'], edu: 'below8', income: 90000, ownIncome: 3000, taxpayer: false, formal: false, govtFamily: false, biz: 'no', house: 'own_kutcha', roof: false, land: 'none', ration: 'aay', bank: true, lpg: false, daughter10: false, kids18: false }) },
    salaried: { label: 'Salaried', who: 'Arjun, 29', p: ex({ age: 29, gender: 'male', state: 'Telangana', area: 'urban', category: 'gen', minority: false, disability: 'none', marital: 'married', work: ['salaried_pvt'], edu: 'grad', income: 1400000, ownIncome: 75000, taxpayer: true, formal: true, govtFamily: false, biz: 'no', house: 'none', land: 'none', ration: 'none', bank: true, lpg: true, daughter10: false, kids18: false }) }
  };

  root.YF = Object.assign(root.YF, {
    CHECKED: CHECKED, SECTORS: SECTORS, STATES: STATES, LPS: LPS, HILLY: HILLY,
    SCHEMES: SCHEMES, BLANK: BLANK, EXAMPLES: EXAMPLES
  });
})(typeof window !== 'undefined' ? window : globalThis);
