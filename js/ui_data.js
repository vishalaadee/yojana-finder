/* Yojana Finder: questions, options and sentence templates for English and Hindi (no DOM) */
(function (root) {
  'use strict';
  const Y = root.YF;

  const WORK_OPTS = [['student', 'Student'], ['unemployed', 'Looking for work'], ['farmer', 'Farmer'], ['agri_labour', 'Farm labourer'],
    ['livestock', 'Dairy / livestock'], ['fisher', 'Fishing / fish farming'], ['self_employed', 'Own business'], ['artisan', 'Artisan / craftsperson'],
    ['vendor', 'Street vendor'], ['gig', 'Gig / delivery / cab'], ['unorganised', 'Daily-wage, domestic or construction work'],
    ['salaried_pvt', 'Private job'], ['salaried_govt', 'Government job'], ['homemaker', 'Homemaker'], ['retired', 'Retired']];
  const WORK_SHORT = Object.fromEntries(WORK_OPTS);
  WORK_SHORT.unorganised = 'Daily-wage worker';
  const EDU_OPTS = [['below8', 'Below Class 8'], ['8', 'Class 8'], ['10', 'Class 10'], ['12', 'Class 12'], ['diploma', 'ITI / Diploma'], ['grad', 'Graduate'], ['pg', 'Post-graduate or higher']];
  const COURSE_OPTS = [['school1_7', 'Class 1–7'], ['school8', 'Class 8'], ['school9_10', 'Class 9–10'], ['school11_12', 'Class 11–12'],
    ['diploma', 'ITI / Diploma'], ['ug', 'Graduation (UG)'], ['pg', 'Post-graduation (PG)'], ['phd', 'PhD']];
  const isStudent = p => (p.work || []).indexOf('student') !== -1;
  const higherEd = p => isStudent(p) && ['diploma', 'ug', 'pg', 'phd'].indexOf(p.course) !== -1;
  const techLevel = p => isStudent(p) && ['diploma', 'ug', 'pg'].indexOf(p.course) !== -1;

  const SECTIONS = [
    { id: 'about', title: 'About you' },
    { id: 'work', title: 'Work and income' },
    { id: 'home', title: 'Home and family' },
    { id: 'study', title: 'Your studies', showIf: isStudent }
  ];
  const QUESTIONS = [
    { s: 'about', id: 'age', type: 'number', label: 'Age', min: 0, max: 110, suffix: 'years', placeholder: 'e.g. 24' },
    { s: 'about', id: 'gender', type: 'choice', label: 'Gender', opts: [['male', 'Male'], ['female', 'Female'], ['trans', 'Transgender']] },
    { s: 'about', id: 'state', type: 'select', label: 'State or union territory', opts: Y.STATES.map(x => [x, x]) },
    { s: 'about', id: 'area', type: 'choice', label: 'Where do you live?', opts: [['rural', 'Village (rural)'], ['urban', 'Town or city']] },
    { s: 'about', id: 'category', type: 'choice', label: 'Social category', help: 'Many scholarships and loans depend on this.', opts: [['gen', 'General'], ['obc', 'OBC'], ['sc', 'SC'], ['st', 'ST']] },
    { s: 'about', id: 'minority', type: 'yesno', label: 'Are you from a notified minority community?', help: 'Muslim, Christian, Sikh, Buddhist, Jain or Parsi.' },
    { s: 'about', id: 'disability', type: 'choice', label: 'Disability (as on certificate)', opts: [['none', 'None'], ['40', '40–79%'], ['80', '80% or more']] },
    { s: 'about', id: 'marital', type: 'choice', label: 'Marital status', opts: [['single', 'Single'], ['married', 'Married'], ['widowed', 'Widowed'], ['separated', 'Divorced or separated']] },
    { s: 'work', id: 'work', type: 'multi', label: 'What do you do?', help: 'Pick everything that applies.', opts: WORK_OPTS },
    { s: 'work', id: 'edu', type: 'select', label: 'Highest education passed', opts: EDU_OPTS },
    { s: 'work', id: 'income', type: 'money', label: 'Total family income per year', help: 'All earning members together. A rough figure is fine.', presets: [100000, 250000, 450000, 800000, 1200000], per: 'year' },
    { s: 'work', id: 'ownIncome', type: 'money', label: 'Your own income per month', presets: [0, 10000, 15000, 30000, 100000], per: 'month' },
    { s: 'work', id: 'taxpayer', type: 'yesno', label: 'Do you pay income tax?' },
    { s: 'work', id: 'formal', type: 'yesno', label: 'Are you a member of EPF, ESIC or NPS?', help: 'Usually yes if your employer deducts PF from your salary.' },
    { s: 'work', id: 'govtFamily', type: 'yesno', label: 'Does anyone in your family have a regular government job?' },
    { s: 'work', id: 'biz', type: 'choice', label: 'Business plans', opts: [['new', 'Start a new business'], ['expand', 'Grow my business'], ['no', 'No plans']] },
    { s: 'home', id: 'house', type: 'choice', label: 'Your home', opts: [['own_pucca', 'Own pucca house'], ['own_kutcha', 'Own kutcha house'], ['none', 'No house of our own']] },
    { s: 'home', id: 'roof', type: 'yesno', label: 'Does the house have a usable roof and an electricity connection?', help: 'Needed for rooftop solar.', showIf: p => p.house === 'own_pucca' || p.house === 'own_kutcha' },
    { s: 'home', id: 'land', type: 'choice', label: 'Agricultural land owned by your family', opts: [['none', 'None'], ['small', 'Up to 2 hectares (about 5 acres)'], ['large', 'More than 2 hectares']] },
    { s: 'home', id: 'ration', type: 'choice', label: 'Ration card', opts: [['none', 'None or APL'], ['phh', 'Priority household (NFSA)'], ['aay', 'Antyodaya (AAY)'], ['bpl', 'State BPL card']] },
    { s: 'home', id: 'bank', type: 'yesno', label: 'Do you have a bank account?' },
    { s: 'home', id: 'lpg', type: 'yesno', label: 'Does your household have an LPG gas connection?' },
    { s: 'home', id: 'daughter10', type: 'yesno', label: 'Do you have a daughter under 10?' },
    { s: 'home', id: 'kids18', type: 'yesno', label: 'Do you have children under 18?' },
    { s: 'home', id: 'pregnant', type: 'yesno', label: 'Are you pregnant, or the mother of a baby under 1?', showIf: p => p.gender === 'female' },
    { s: 'home', id: 'shg', type: 'yesno', label: 'Are you a member of a women’s Self-Help Group (SHG)?', showIf: p => p.gender === 'female' },
    { s: 'study', id: 'course', type: 'select', label: 'What are you studying now?', opts: COURSE_OPTS, showIf: isStudent },
    { s: 'study', id: 'marks12', type: 'number', label: 'Class 12 marks', min: 0, max: 100, suffix: '%', placeholder: 'e.g. 82', showIf: higherEd },
    { s: 'study', id: 'techCourse', type: 'yesno', label: 'Is it an AICTE-approved technical course?', help: 'Engineering, pharmacy, architecture, management and similar.', showIf: techLevel },
    { s: 'study', id: 'topInst', type: 'yesno', label: 'Did you get admission in a top-ranked institution?', help: 'NIRF-ranked colleges, IITs, NITs, IIMs, AIIMS and similar.', showIf: higherEd },
    { s: 'study', id: 'finalYear', type: 'yesno', label: 'Are you in the final year of your course?', showIf: techLevel }
  ];

  // Sentences with numbers or HTML. Plain labels are translated through the Hindi dictionary instead.
  const pl = (n, one, many) => n === 1 ? one : many;
  const MYSCHEME = '<a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer">myScheme.gov.in</a>';
  const UI = {
    en: {
      answered: (d, t) => d + ' of ' + t + ' answered',
      secCount: (d, t) => d + ' of ' + t,
      show: n => n ? 'Show ' + n + pl(n, ' scheme', ' schemes') : 'Show results',
      yrs: n => n + ' yrs',
      perYear: x => x + ' a year',
      perMonth: x => x + ' a month',
      whoName: (who, label) => who + ', ' + label.toLowerCase(),
      caption: (n, tab, areas, q) => '<b>' + n + pl(n, ' scheme', ' schemes') + '</b> ' +
        { yes: 'you likely qualify for', check: 'that need a few more answers', no: 'you don’t qualify for' }[tab] + ' · ' + areas + (q ? ' · matching “' + q + '”' : ''),
      emptyMore: n => ' ' + n + pl(n, ' scheme needs', ' schemes need') + ' more answers: see “Need more info”.',
      emptyClear: ' Try “All areas” or clear the search.',
      andMore: n => ' (and ' + n + ' more)',
      notSure: a => 'Not sure yet: ' + a + '.',
      copied: n => 'Copied ' + n + pl(n, ' scheme', ' schemes') + '. Paste them into WhatsApp or your notes.',
      copyHead: d => 'Government schemes I may qualify for (Yojana Finder, rules checked ' + d + '):',
      copyFoot: 'Confirm on the official portal before applying.',
      foot1: d => '<strong>How this works.</strong> Results are worked out on this device from your answers and each scheme’s published rules (checked ' + d + '). “Likely eligible” means you meet every rule this tool can check. The department running the scheme makes the final decision, and rules change, so confirm on the official portal before you apply.',
      foot2: c => 'This is an independent tool, not a government website. It covers ' + c + ' central schemes; your state runs many more, which you can browse on ' + MYSCHEME + ', the government’s official scheme portal.',
      foot3: 'Applying is free. Use the official portal, a Common Service Centre (CSC) or your bank, and never pay an agent to “get” a scheme for you.'
    },
    hi: {
      answered: (d, t) => t + ' में से ' + d + ' सवालों के जवाब दिए',
      secCount: (d, t) => d + '/' + t,
      show: n => n ? n + ' ' + pl(n, 'योजना', 'योजनाएँ') + ' देखें' : 'नतीजे देखें',
      yrs: n => n + ' वर्ष',
      perYear: x => x + ' प्रति वर्ष',
      perMonth: x => x + ' प्रति माह',
      whoName: (who, label) => who + ', ' + label,
      caption: (n, tab, areas, q) => '<b>' + n + ' ' + pl(n, 'योजना', 'योजनाएँ') + '</b> ' +
        { yes: 'जिनके लिए आप संभवतः पात्र हैं', check: 'जिनके लिए कुछ और जवाब चाहिए', no: 'जिनके लिए आप पात्र नहीं हैं' }[tab] + ' · ' + areas + (q ? ' · “' + q + '” से मेल खाती' : ''),
      emptyMore: n => ' ' + n + ' ' + pl(n, 'योजना', 'योजनाओं') + ' के लिए कुछ और जवाब चाहिए: “और जानकारी चाहिए” देखें।',
      emptyClear: ' “सभी क्षेत्र” चुनें या खोज साफ़ करें।',
      andMore: n => ' (और ' + n + ' कारण)',
      notSure: a => 'अभी पता नहीं: ' + a + '।',
      copied: n => n + ' ' + pl(n, 'योजना कॉपी हुई', 'योजनाएँ कॉपी हुईं') + '। इन्हें WhatsApp या नोट्स में पेस्ट करें।',
      copyHead: d => 'सरकारी योजनाएँ जिनके लिए मेरी पात्रता हो सकती है (योजना फ़ाइंडर, नियम ' + d + ' को जाँचे गए):',
      copyFoot: 'आवेदन से पहले आधिकारिक पोर्टल पर पुष्टि करें।',
      foot1: d => '<strong>यह कैसे काम करता है।</strong> नतीजे आपके जवाबों और हर योजना के प्रकाशित नियमों (' + d + ' को जाँचे गए) के आधार पर इसी डिवाइस पर निकाले जाते हैं। “संभवतः पात्र” का मतलब है कि आप वे सभी शर्तें पूरी करते हैं जिन्हें यह टूल जाँच सकता है। अंतिम फ़ैसला योजना चलाने वाला विभाग करता है और नियम बदलते रहते हैं, इसलिए आवेदन से पहले आधिकारिक पोर्टल पर पुष्टि कर लें।',
      foot2: c => 'यह एक स्वतंत्र टूल है, कोई सरकारी वेबसाइट नहीं। इसमें ' + c + ' केंद्रीय योजनाएँ हैं। आपका राज्य इनके अलावा कई योजनाएँ चलाता है, जिन्हें आप सरकार के आधिकारिक योजना पोर्टल ' + MYSCHEME + ' पर देख सकते हैं।',
      foot3: 'आवेदन मुफ़्त है। आधिकारिक पोर्टल, कॉमन सर्विस सेंटर (CSC) या अपने बैंक से आवेदन करें, और योजना “दिलाने” के नाम पर किसी एजेंट को पैसे न दें।'
    }
  };

  root.YF = Object.assign(root.YF, {
    UIDATA: { WORK_OPTS: WORK_OPTS, WORK_SHORT: WORK_SHORT, EDU_OPTS: EDU_OPTS, COURSE_OPTS: COURSE_OPTS, SECTIONS: SECTIONS, QUESTIONS: QUESTIONS, UI: UI }
  });
})(typeof window !== 'undefined' ? window : globalThis);
