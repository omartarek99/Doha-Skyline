type Bilingual = { en: string; ar: string }
type Story = { overview: Bilingual; detail: Bilingual; source: string }

export const landmarkStories: Record<string, Story> = {
  'doha-tower': {
    overview: {
      en: 'Jean Nouvel wrapped this cylindrical office tower in two layers. Behind the aluminium screen sits a separate glass façade that catches the changing light over West Bay.',
      ar: 'أحاط المعماري جان نوفيل هذا البرج المكتبي الأسطواني بواجهتين. وخلف الشبكة المصنوعة من الألمنيوم، تعكس الواجهة الزجاجية تبدّل الضوء فوق الخليج الغربي.',
    },
    detail: {
      en: 'Look for the repeating motifs drawn from the mashrabiya. Their density changes with the orientation of the façade to shade the offices from the sun.',
      ar: 'تأمّل الزخارف المتكررة المستوحاة من المشربية. تتغيّر كثافتها بحسب اتجاه الواجهة لتظليل المكاتب من أشعة الشمس.',
    },
    source: 'https://www.jeannouvel.com/en/projects/doha-9-high-rise-office-tower/',
  },
  'katara-towers': {
    overview: {
      en: 'The towers rise from Lusail Marina and house Raffles Doha and Fairmont Doha. Their curved silhouettes translate the crossed swords of Qatar’s national emblem into architecture.',
      ar: 'ترتفع أبراج كتارا في مرسى لوسيل وتضمّ فندقي رافلز الدوحة وفيرمونت الدوحة. ويجسّد انحناء البرجين السيفين المتقاطعين في شعار دولة قطر.',
    },
    detail: {
      en: 'Watch the space between the towers as you orbit. Layers of terraces trace both curves, and the open centre frames the sky.',
      ar: 'راقب الفراغ بين البرجين أثناء الدوران حولهما. تتبع الشرفات المتدرجة انحناءهما، فيما يؤطّر الفراغ في الوسط السماء.',
    },
    source: 'https://www.dspdoha.com/project/katara-towers-katara-hospitality',
  },
  torch: {
    overview: {
      en: 'Aspire Tower was built to carry the flame of the 2006 Asian Games. The tower rises 300 metres above Aspire Zone and is now home to The Torch Doha hotel.',
      ar: 'شُيّد برج أسباير ليحمل شعلة دورة الألعاب الآسيوية عام ٢٠٠٦. ويرتفع البرج ٣٠٠ متر فوق منطقة أسباير، ويضمّ اليوم فندق الشعلة الدوحة.',
    },
    detail: {
      en: 'Follow the structural mesh from the broad base to the slender waist and up to the open crown where the flame was held.',
      ar: 'تتبّع الشبكة الإنشائية من القاعدة العريضة إلى الخصر النحيل ثم إلى القمة المفتوحة التي احتضنت الشعلة.',
    },
    source:
      'https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2007-issue-2.pdf#page=3',
  },
  kempinski: {
    overview: {
      en: 'Kempinski Residences & Suites brings serviced residences to the heart of West Bay, within walking distance of the Corniche.',
      ar: 'تقع مساكن وأجنحة كمبينسكي في قلب الخليج الغربي، وتوفّر شققاً فندقية على مسافة قريبة سيراً على الأقدام من الكورنيش.',
    },
    detail: {
      en: 'The straight, pale pilasters and layered cornice frame deep blue glazing. At mid-height a broad cross-braced band cuts across the vertical lines.',
      ar: 'تحيط الدعامات الفاتحة والإفريز المتدرّج بالزجاج الأزرق الداكن. وعند منتصف الارتفاع تقريباً، يقطع الخطوط الرأسية شريط عريض من الدعامات المتقاطعة.',
    },
    source: 'https://www.kempinski.com/en/residences-doha/gallery',
  },
  'burj-al-mana': {
    overview: {
      en: 'Burj Al Mana stands on the Corniche. Perforated aluminium panels form part of its cladding and give the outer skin a visibly different depth from the glazed surfaces.',
      ar: 'يقع برج المانع على الكورنيش. وتشكّل ألواح الألمنيوم المثقّبة جزءاً من كسوته، فتمنح الواجهة عمقاً بصرياً مغايراً للأسطح الزجاجية.',
    },
    detail: {
      en: 'The angled edges gather around a tall triangular panel. Rotate the tower to see how the folded surfaces catch the daylight.',
      ar: 'تلتقي الحواف المائلة حول مساحة مثلثة شاهقة. أدر البرج لتلاحظ كيف تلتقط الأسطح المطوية ضوء النهار.',
    },
    source:
      'https://www.tbkmetal.com/wp-content/uploads/2025/06/Facade-Cladding-System-Ver.-20250602.pdf#page=83',
  },
  'palm-towers': {
    overview: {
      en: 'Two office towers form a closely spaced pair in West Bay. Their six-sided profiles and angular projections make them easy to recognise along the skyline.',
      ar: 'يشكّل البرجان المكتبيان زوجاً متقارباً في الخليج الغربي. ويسهل تمييزهما في الأفق بفضل هيئتهما السداسية وبروزاتهما الزاويّة.',
    },
    detail: {
      en: 'Look for the projecting glass fins that suggest palm fronds, especially near the crowns.',
      ar: 'ابحث عن الزعانف الزجاجية البارزة التي توحي بسعف النخيل، لا سيما قرب قمّتَي البرجين.',
    },
    source: 'https://www.skyscrapercenter.com/doha/palm-tower-1/14228',
  },
  wtc: {
    overview: {
      en: 'The World Trade Center Doha is part of the commercial skyline of West Bay. From the bay, its dark glazed elevations rise in a sequence of offset volumes.',
      ar: 'يشكّل مركز التجارة العالمي في الدوحة جزءاً من أفق الأعمال في الخليج الغربي. ومن جهة الخليج، تبدو واجهاته الزجاجية الداكنة ككتل متدرجة ومتزاحة.',
    },
    detail: {
      en: 'Look for the projecting circular deck and the slender fin above it, two details that interrupt the otherwise vertical profile.',
      ar: 'تأمّل المنصّة الدائرية البارزة والعنصر النحيل فوقها، فهما يقطعان الامتداد الرأسي للبرج.',
    },
    source:
      'https://www.iloveqatar.net/guide/places/iconic-skyscrapers-tallest-buildings-landmarks-skyline-doha',
  },
  tornado: {
    overview: {
      en: 'Tornado Tower is an office tower in West Bay. Its custom lighting system was designed by light artist Thomas Emde.',
      ar: 'برج تورنادو مبنى مكتبي في الخليج الغربي. صمّم فنان الإضاءة توماس إمده نظام الإضاءة الخاص به.',
    },
    detail: {
      en: 'Follow the steel diagonals across the glass. The grid tightens visually at the waist, then opens again toward the top.',
      ar: 'تتبّع الدعامات الفولاذية المائلة أمام الزجاج. تبدو الشبكة أكثر تقارباً عند الخصر، ثم تتّسع باتجاه القمّة.',
    },
    source: 'https://thetornadotower.com/the-tower/',
  },
  'lusail-towers': {
    overview: {
      en: 'Foster + Partners designed a group of four towers around Lusail Plaza. Two taller towers and two shorter ones frame the public space below.',
      ar: 'صمّم مكتب فوستر وشركاه أربعة أبراج حول ساحة لوسيل. ويؤطّر برجان مرتفعان وبرجان أقصر الساحة العامة في الأسفل.',
    },
    detail: {
      en: 'Look for the twist in the outer fins. The geometry helps shade the glass and changes the silhouette as you move around the group.',
      ar: 'تأمّل التفاف العناصر الخارجية. يساعد شكلها على تظليل الزجاج ويغيّر هيئة الأبراج كلّما تبدّلت زاوية النظر.',
    },
    source: 'https://www.alutec.com/projects/lusail-plaza-tower',
  },
  ooredoo: {
    overview: {
      en: 'Also known as the Qatar Telecom headquarters, this tower is recognisable by the rounded shape that sits among West Bay’s taller landmarks.',
      ar: 'يُعرف هذا البرج أيضاً بمقرّ قطر للاتصالات، ويمكن تمييزه بشكله المستدير وسط معالم الخليج الغربي الأعلى منه.',
    },
    detail: {
      en: 'Horizontal bands wrap around the tower, accentuating the curved glass. The tour picks out those bands with teal light after dark.',
      ar: 'تلتفّ أشرطة أفقية حول البرج وتبرز انحناء الزجاج. وتظهر هذه الأشرطة في الجولة بإضاءة فيروزية بعد حلول الظلام.',
    },
    source:
      'https://www.iloveqatar.net/guide/places/iconic-skyscrapers-tallest-buildings-landmarks-skyline-doha',
  },
  pullman: {
    overview: {
      en: 'Pullman Doha West Bay is a hotel and residences close to the Doha Exhibition and Convention Centre, The Gate Mall and City Center Doha.',
      ar: 'يضمّ بولمان الدوحة الخليج الغربي فندقاً وشققاً، ويقع قرب مركز الدوحة للمعارض والمؤتمرات وذي غيت مول وسيتي سنتر الدوحة.',
    },
    detail: {
      en: 'In the skyline, the repeated window grid gives the façade a consistent rhythm. From an angle, the changing reflections bring out its depth.',
      ar: 'تمنح شبكة النوافذ المتكرّرة الواجهة إيقاعاً منتظماً في الأفق. ومن زاوية مائلة، تكشف الانعكاسات المتغيّرة عمقها.',
    },
    source: 'https://www.pullman-doha-westbay.com/',
  },
  waldorf: {
    overview: {
      en: 'Waldorf Astoria Doha West Bay combines hotel rooms, suites and apartments. The hotel’s Art Deco design pays homage to the original Waldorf Astoria in New York.',
      ar: 'يجمع والدورف أستوريا الدوحة الخليج الغربي بين الغرف والأجنحة والشقق. ويستحضر تصميمه بأسلوب الآرت ديكو طابع فندق والدورف أستوريا الأصلي في نيويورك.',
    },
    detail: {
      en: 'Look for the emphatic vertical lines and the stepped silhouette at the crown.',
      ar: 'ابحث عن الخطوط الرأسية البارزة والهيئة المتدرّجة عند قمّة البرج.',
    },
    source: 'https://stories.hilton.com/releases/waldorf-astoria-doha-west-bay-now-open',
  },
  'qe-tower-7': {
    overview: {
      en: 'Tower 7 forms part of the QatarEnergy headquarters in West Bay, a cluster of office towers previously known as Qatar Petroleum District.',
      ar: 'يشكّل البرج السابع جزءاً من مقرّ قطر للطاقة في الخليج الغربي، وهو مجمّع أبراج مكتبية كان يُعرف باسم حي قطر للبترول.',
    },
    detail: {
      en: 'Follow the continuous vertical divisions up the glass and compare the tower’s slender profile with the neighbours around it.',
      ar: 'تتبّع التقسيمات الرأسية الممتدّة على الزجاج، وقارن هيئة البرج النحيلة بالأبراج المحيطة به.',
    },
    source:
      'https://www.qatarenergy.qa/en/MediaCenter/Publications/QatarEnergy%202021%20Sustainability%20Report.pdf#page=31',
  },
}
