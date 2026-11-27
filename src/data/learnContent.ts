export interface LearnTopic {
  id: string;
  category: string;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  keyPoints: string[];
  keyPointsHi: string[];
}

export interface SolarFaq {
  id: string;
  question: string;
  questionHi: string;
  answer: string;
  answerHi: string;
}

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: 'how-solar-works',
    category: 'Fundamentals',
    title: 'How Rooftop Solar Works',
    titleHi: 'रूफटॉप सोलर कैसे काम करता है',
    summary:
      'Solar photovoltaic (PV) modules capture sunlight and convert it into Direct Current (DC), which an inverter transforms into household Alternating Current (AC).',
    summaryHi:
      'सोलर पीवी मॉड्यूल सूर्य की रोशनी को डीसी (DC) बिजली में बदलते हैं, जिसे इन्वर्टर आपके घर के उपकरणों के लिए एसी (AC) बिजली में बदलता है।',
    keyPoints: [
      'Photovoltaic cells generate DC power whenever daylight hits the rooftop array.',
      'The solar inverter converts DC to 230V AC synchronized with your home wiring.',
      'Your home uses solar power first; surplus electricity flows through a bi-directional net meter.',
      'At night or during heavy loads, your home seamlessly draws grid electricity.',
    ],
    keyPointsHi: [
      'दिन के समय सूरज की रोशनी पड़ते ही सोलर पैनल डीसी बिजली बनाते हैं।',
      'इन्वर्टर इस डीसी बिजली को घर के लिए 230V एसी बिजली में बदलता है।',
      'घर में पहले सोलर बिजली का उपयोग होता है, और अतिरिक्त बिजली नेट मीटर से ग्रिड में जाती है।',
      'रात में या अधिक लोड होने पर घर अपने आप ग्रिड से बिजली लेता है।',
    ],
  },
  {
    id: 'system-types',
    category: 'System Architecture',
    title: 'On-Grid vs. Off-Grid vs. Hybrid Systems',
    titleHi: 'ऑन-ग्रिड, ऑफ-ग्रिड और हाइब्रिड सिस्टम में अंतर',
    summary:
      'Choose On-Grid for lowest cost and PM Surya Ghar subsidy, Off-Grid for remote areas without reliable grid power, or Hybrid for both net metering and battery backup.',
    summaryHi:
      'कम लागत और पीएम सूर्य घर सब्सिडी के लिए ऑन-ग्रिड, बिना ग्रिड वाले क्षेत्रों के लिए ऑफ-ग्रिड, या बैटरी बैकअप के साथ नेट मीटरिंग के लिए हाइब्रिड चुनें।',
    keyPoints: [
      'On-Grid (Grid-Tied): Most popular for cities, eligible for PM Surya Ghar subsidy, zero battery cost, requires active grid.',
      'Off-Grid: Independent with lead-acid or lithium battery bank; higher cost, not eligible for PM Surya Ghar residential subsidy.',
      'Hybrid: Combines grid export with battery storage for areas facing frequent daytime power cuts.',
    ],
    keyPointsHi: [
      'ऑन-ग्रिड: शहरों के लिए सबसे बेहतर, पीएम सूर्य घर सब्सिडी के पात्र, बैटरी का खर्च नहीं।',
      'ऑफ-ग्रिड: बैटरी बैंक पर निर्भर, बिजली कटौती वाले क्षेत्रों के लिए उपयोगी, सब्सिडी नहीं मिलती।',
      'हाइब्रिड: ग्रिड एक्सपोर्ट और बैटरी बैकअप दोनों की सुविधा देता है।',
    ],
  },
  {
    id: 'net-metering',
    category: 'Billing & Grid',
    title: 'Net Metering Explained',
    titleHi: 'नेट मीटरिंग क्या है?',
    summary:
      'A bi-directional net meter tracks both electricity imported from your DISCOM and surplus solar units exported back to the grid.',
    summaryHi:
      'बाय-डायरेक्शनल नेट मीटर यह रिकॉर्ड करता है कि आपने ग्रिड से कितनी बिजली ली और अपनी छत से कितनी अतिरिक्त बिजली ग्रिड को भेजी।',
    keyPoints: [
      'Exported units are credited against your monthly imported units at the end of the billing cycle.',
      'If you generate 360 units and consume 400 units, you pay only for the net 40 units plus fixed meter charges.',
      'Requires DISCOM technical feasibility approval and net meter installation after plant commissioning.',
    ],
    keyPointsHi: [
      'बिलिंग चक्र के अंत में एक्सपोर्ट की गई यूनिट्स आपके द्वारा उपयोग की गई यूनिट्स से घटा दी जाती हैं।',
      'यदि आपने 360 यूनिट बनाईं और 400 यूनिट खर्च कीं, तो आपको केवल 40 नेट यूनिट का ही बिल देना होगा।',
      'इसके लिए डिस्कॉम की तकनीकी स्वीकृति और नेट मीटर लगाना आवश्यक है।',
    ],
  },
  {
    id: 'panel-types',
    category: 'Hardware',
    title: 'Solar Panel Types: Mono PERC, TOPCon, Poly & Thin-Film',
    titleHi: 'सोलर पैनल के प्रकार: मोनो, पॉली और थिन-फिल्म',
    summary:
      'Modern Indian residential rooftops use 540–575 W Mono PERC or Bifacial TOPCon panels for high efficiency in compact roof spaces.',
    summaryHi:
      'आजकल भारतीय घरों की छतों पर कम जगह में अधिक बिजली के लिए 540–575 W मोनो PERC या TOPCon पैनल सबसे ज्यादा उपयोग होते हैं।',
    keyPoints: [
      'Monocrystalline (Mono PERC / TOPCon): 20–22.5% efficiency, dark uniform cells, performs better in Indian heat and limited roof space.',
      'Polycrystalline: 16–18% efficiency, bluish speckled appearance, older generation requiring slightly more roof area.',
      'Thin-Film: 10–13% efficiency, flexible/lightweight for specialized industrial roofs, rarely used on Indian residential homes.',
    ],
    keyPointsHi: [
      'मोनोक्रिस्टलाइन (Mono PERC / TOPCon): 20–22.5% दक्षता, कम छत क्षेत्र और भारतीय गर्मी में बेहतर प्रदर्शन।',
      'पॉलीक्रिस्टलाइन: 16–18% दक्षता, नीले रंग की कोशिकाएं, थोड़ी अधिक जगह की आवश्यकता।',
      'थिन-फिल्म: 10–13% दक्षता, हल्का लेकिन घरेलू छतों के लिए कम उपयुक्त।',
    ],
  },
  {
    id: 'components-maintenance',
    category: 'Care & Longevity',
    title: 'Inverters, Batteries, Mounting & Maintenance',
    titleHi: 'इन्वर्टर, बैटरी, माउंटिंग स्ट्रक्चर और रखरखाव',
    summary:
      'Solar panels carry a 25-year performance warranty and need only bi-weekly water cleaning to maintain peak generation.',
    summaryHi:
      'सोलर पैनल 25 साल की वारंटी के साथ आते हैं और अधिकतम उत्पादन के लिए केवल हर 15 दिन में पानी से धुलाई की आवश्यकता होती है।',
    keyPoints: [
      'String Inverter: 5–10 year warranty, converts DC to AC; choose IP65 outdoor-rated models with Wi-Fi monitoring.',
      'Mounting Structure: Hot-dip galvanized iron (HDGI) or anodized aluminum prevents rust for 25+ years; anchor with chemical fasteners on RCC roofs.',
      'Maintenance: Gently wash dust/bird droppings early morning every 2 weeks; avoid abrasive detergents or walking on panels.',
    ],
    keyPointsHi: [
      'स्ट्रिंग इन्वर्टर: 5–10 साल की वारंटी; वाई-फाई मॉनिटरिंग वाला IP65 मॉडल चुनें।',
      'माउंटिंग स्ट्रक्चर: 25+ वर्षों तक जंग से बचने के लिए हॉट-डिप गैल्वनाइज्ड आयरन (HDGI) या एल्युमिनियम का उपयोग करें।',
      'रखरखाव: हर 2 सप्ताह में सुबह या शाम को साफ पानी से धूल धोएं; पैनल पर चढ़ें नहीं।',
    ],
  },
  {
    id: 'myths-facts',
    category: 'Myth Busting',
    title: 'Common Myths vs. Reality',
    titleHi: 'आम भ्रम बनाम सच्चाई',
    summary:
      'Clearing up common doubts about monsoon generation, roof leakage, and maintenance costs.',
    summaryHi:
      'मानसून में बिजली उत्पादन, छत से रिसाव और रखरखाव खर्च से जुड़े आम भ्रमों की सच्चाई।',
    keyPoints: [
      'Myth: Solar stops completely in monsoon. Fact: Panels still generate 30–50% from diffused daylight.',
      'Myth: Drilling ruins RCC waterproofing. Fact: Proper chemical anchoring + waterproof epoxy sealing or non-penetrating ballast blocks prevent leaks.',
      'Myth: Solar requires expensive yearly servicing. Fact: No moving parts; annual spending is minimal beyond periodic water cleaning.',
    ],
    keyPointsHi: [
      'भ्रम: बारिश में सोलर बिल्कुल बंद हो जाता है। सच: बादलों में भी दिन की रोशनी से 30–50% बिजली बनती है।',
      'भ्रम: छत में ड्रिलिंग से पानी टपकता है। सच: वॉटरप्रूफ केमिकल सीलिंग या कंक्रीट ब्लॉक से कोई रिसाव नहीं होता।',
      'भ्रम: हर साल भारी मेंटेनेंस खर्च आता है। सच: कोई घूमने वाला पुर्जा न होने से खर्च न के बराबर है।',
    ],
  },
];

export const SOLAR_FAQS: SolarFaq[] = [
  {
    id: 'faq-1',
    question: 'Who is eligible for the PM Surya Ghar subsidy?',
    questionHi: 'पीएम सूर्य घर सब्सिडी के लिए कौन पात्र है?',
    answer:
      'Residential electricity consumers in India with a valid DISCOM connection and own shadow-free rooftop who have not previously availed central rooftop solar subsidy. Commercial and industrial connections are excluded.',
    answerHi:
      'भारत के सभी आवासीय बिजली उपभोक्ता जिनके पास वैध डिस्कॉम कनेक्शन और अपनी छत है, और जिन्होंने पहले सोलर सब्सिडी नहीं ली है, वे इसके पात्र हैं।',
  },
  {
    id: 'faq-2',
    question: 'How much roof area do I need for a 3 kW system?',
    questionHi: '3 kW सिस्टम के लिए कितनी छत की जगह चाहिए?',
    answer:
      'Using high-efficiency 540–575 W panels, 3 kW requires roughly 240–300 sq. ft. (around 25–28 sq. m.) of shadow-free south-facing space.',
    answerHi:
      '540–575 W के आधुनिक पैनलों के साथ 3 kW सिस्टम के लिए लगभग 240–300 वर्ग फुट (25–28 वर्ग मीटर) छाया-रहित जगह की आवश्यकता होती है।',
  },
  {
    id: 'faq-3',
    question: 'Does an on-grid solar system work during a power cut?',
    questionHi: 'क्या बिजली कटने पर ऑन-ग्रिड सोलर काम करता है?',
    answer:
      'For technician safety (anti-islanding), standard on-grid inverters shut down during grid outages. If you face long daytime power cuts, opt for a Hybrid system with battery storage.',
    answerHi:
      'सुरक्षा कारणों से (एंटी-आइलैंडिंग), बिजली गुल होने पर सामान्य ऑन-ग्रिड इन्वर्टर बंद हो जाता है। लगातार बैकअप के लिए हाइब्रिड सिस्टम चुनें।',
  },
  {
    id: 'faq-4',
    question: 'How long does it take to receive the subsidy in my bank account?',
    questionHi: 'सब्सिडी बैंक खाते में आने में कितना समय लगता है?',
    answer:
      'Once installation and DISCOM net meter inspection are completed and uploaded on the National Portal, the central financial assistance is typically credited via DBT within 30 days.',
    answerHi:
      'इंस्टॉलेशन और नेट मीटर निरीक्षण पूरा होने के बाद राष्ट्रीय पोर्टल पर विवरण अपडेट होते ही सामान्यतः 30 दिनों के भीतर डीबीटी के माध्यम से सब्सिडी खाते में आ जाती है।',
  },
];
