export type Priority = 'major' | 'routine';

export interface Text {
  en: string;
  ta: string;
}

export interface ObservanceInfo {
  what: Text;
  dos?: Text[];
  donts?: Text[];
}

export type Anchor = { event: string; offset: number } | { month: string; edge: 'start' | 'end' };

export interface DayRule {
  id: string;
  kind: 'day';
  priority: Priority;
  match: string;
  title?: Text;
  info?: ObservanceInfo;
}

export interface PeriodRule {
  id: string;
  kind: 'period';
  priority: Priority;
  title: Text;
  from: Anchor;
  to: Anchor;
  info?: ObservanceInfo;
}

export type ObservanceRule = DayRule | PeriodRule;

export type RoutineRule =
  | { id: string; source: 'eventType'; value: string; info?: ObservanceInfo }
  | { id: string; source: 'dayFlag'; value: 'am' | 'po'; title: Text; namedBy: string; info?: ObservanceInfo };

export const FOOTNOTE: Text = {
  en: 'General guidance only. Customs differ between temples, families and traditions. Please follow your acharya and your elders.',
  ta: 'இவை பொதுவான வழிகாட்டுதல் மட்டுமே. கோயில், குடும்பம், சம்பிரதாயம் ஆகியவற்றைப் பொறுத்து நடைமுறைகள் மாறுபடும். உங்கள் ஆசார்யர், பெரியோர் சொற்படி நடக்கவும்.',
};

export const OBSERVANCE_RULES: ObservanceRule[] = [
  {
    id: 'anadhyayana-kalam',
    kind: 'period',
    priority: 'major',
    title: { en: 'Anadhyayana Kalam', ta: 'அநத்யயன காலம்' },
    from: { event: 'Karthigai Deepam', offset: 1 },
    to: { event: 'Koorathazhwan', offset: -1 },
    info: {
      what: {
        en: "The weeks from the day after Karthigai Deepam until Thai Hastham. In this time the Azhwars' Divya Prabandham is traditionally not recited or taught at home. Recitation begins again on Thai Hastham, the thirunakshatram of Koorathazhwan.",
        ta: 'கார்த்திகை தீபத்திற்கு மறுநாள் முதல் தை ஹஸ்தம் வரையிலான காலம். இக்காலத்தில் இல்லங்களில் ஆழ்வார்களின் திவ்ய பிரபந்தத்தை ஓதுவதும் கற்பதும் இல்லை என்பது மரபு. கூரத்தாழ்வான் திருநட்சத்திரமான தை ஹஸ்தத்தன்று மீண்டும் தொடங்கப்படும்.',
      },
      dos: [
        { en: 'Recite stotras, thaniyans and the works of the acharyas.', ta: 'ஸ்தோத்திரங்கள், தனியன்கள், ஆசார்யர்களின் ஸ்ரீஸூக்திகளை அனுசந்திக்கலாம்.' },
        { en: 'In Margazhi, recite Thiruppavai as your tradition allows.', ta: 'மார்கழியில், உங்கள் சம்பிரதாயப்படி திருப்பாவையை அனுசந்திக்கலாம்.' },
        { en: 'Take part in the Adhyayana Utsavam at your temple.', ta: 'உங்கள் கோயிலில் நடைபெறும் அத்யயன உற்சவத்தில் கலந்து கொள்ளுங்கள்.' },
      ],
      donts: [{ en: 'Do not start new lessons in the Divya Prabandham at home in this period.', ta: 'இக்காலத்தில் இல்லத்தில் திவ்ய பிரபந்தப் புதிய பாடங்களைத் தொடங்க வேண்டாம்.' }],
    },
  },
  {
    id: 'vaikunta-ekadasi',
    kind: 'day',
    priority: 'major',
    match: 'Vaikunta Ekadasi',
    info: {
      what: {
        en: 'Margazhi Shukla Ekadasi, when the Paramapada Vasal, the gate of Vaikuntha, is opened in Vishnu temples.',
        ta: 'மார்கழி வளர்பிறை ஏகாதசி. இந்நாளில் விஷ்ணு ஆலயங்களில் பரமபத வாசல் திறக்கப்படுகிறது.',
      },
      dos: [
        { en: 'Fast as your health allows. Many avoid rice and grains.', ta: 'உடல்நிலை அனுமதிக்கும் அளவு உபவாசம் இருக்கலாம். பலர் அரிசி, தானிய உணவுகளைத் தவிர்க்கின்றனர்.' },
        { en: 'Have darshan through the Paramapada Vasal if you can.', ta: 'இயன்றால் பரமபத வாசல் வழியே சேவிக்கவும்.' },
        { en: 'Listen to the Thiruvaimozhi recital at the temple.', ta: 'கோயிலில் நடைபெறும் திருவாய்மொழி சேவையைக் கேளுங்கள்.' },
      ],
      donts: [
        { en: 'Do not break the fast before the parana time on Dwadasi morning.', ta: 'துவாதசி காலை பாரணை நேரத்திற்கு முன் உபவாசத்தை முடிக்க வேண்டாம்.' },
        { en: 'Those who are unwell, elderly or pregnant should not fast strictly.', ta: 'உடல்நலம் குன்றியவர்கள், முதியவர்கள், கர்ப்பிணிகள் கடுமையான உபவாசம் இருக்க வேண்டாம்.' },
      ],
    },
  },
  {
    id: 'karthigai-deepam',
    kind: 'day',
    priority: 'major',
    match: 'Karthigai Deepam',
    info: {
      what: {
        en: 'The full-moon day of Karthigai, when rows of lamps are lit in homes and temples. It is also the thirunakshatram of Thirumangai Azhwar.',
        ta: 'கார்த்திகை மாதப் பௌர்ணமி. இந்நாளில் இல்லங்களிலும் கோயில்களிலும் வரிசையாக விளக்குகள் ஏற்றப்படுகின்றன. திருமங்கையாழ்வாரின் திருநட்சத்திரமும் இந்நாளே.',
      },
      dos: [
        { en: 'Light lamps at the entrance and before the Lord at dusk.', ta: 'மாலையில் வாசலிலும் பெருமாள் சன்னிதியிலும் விளக்கேற்றுங்கள்.' },
        { en: 'Remember Thirumangai Azhwar on his thirunakshatram.', ta: 'திருமங்கையாழ்வாரை அவரது திருநட்சத்திரத்தன்று நினைவுகூருங்கள்.' },
      ],
      donts: [{ en: 'Do not leave lit lamps unattended. Keep them away from children and cloth.', ta: 'ஏற்றிய விளக்குகளைக் கவனிப்பின்றி விட வேண்டாம். குழந்தைகள், துணிகள் அருகில் வைக்க வேண்டாம்.' }],
    },
  },
  {
    id: 'masi-magam',
    kind: 'day',
    priority: 'major',
    match: 'Masi Magam',
    info: {
      what: {
        en: 'Magam nakshatram in the month of Masi, when the Lord is taken to the sea, a river or the temple tank for theerthavari.',
        ta: 'மாசி மாத மக நட்சத்திரம். இந்நாளில் எம்பெருமான் கடல், ஆறு அல்லது திருக்குளத்திற்கு எழுந்தருளி தீர்த்தவாரி கண்டருள்கிறார்.',
      },
      dos: [{ en: 'Visit the theerthavari at a nearby temple if you can.', ta: 'இயன்றால் அருகிலுள்ள கோயிலின் தீர்த்தவாரியைச் சேவிக்கவும்.' }],
      donts: [{ en: 'Do not enter deep or rough water.', ta: 'ஆழமான அல்லது அலை மிகுந்த நீரில் இறங்க வேண்டாம்.' }],
    },
  },
  {
    id: 'panguni-uthiram',
    kind: 'day',
    priority: 'major',
    match: 'Panguni Uthiram',
    info: {
      what: {
        en: 'Uthiram nakshatram in Panguni, celebrated as the day of the divine wedding. At Srirangam, Namperumal and Ranganayaki Thayar give Serthi sevai together.',
        ta: 'பங்குனி மாத உத்திர நட்சத்திரம்; திருக்கல்யாண நாளாகக் கொண்டாடப்படுகிறது. திருவரங்கத்தில் நம்பெருமாளும் ரங்கநாயகித் தாயாரும் சேர்த்தி சேவை சாதிக்கின்றனர்.',
      },
      dos: [
        { en: 'Have darshan of the Thirukalyanam or the Serthi sevai.', ta: 'திருக்கல்யாணம் அல்லது சேர்த்தி சேவையைச் சேவிக்கவும்.' },
        { en: 'Recite or listen to the Gadya Trayam, which Sri Ramanuja offered on this day.', ta: 'இந்நாளில் ஸ்ரீ ராமானுஜர் சமர்ப்பித்த கத்ய த்ரயத்தை அனுசந்திக்கவும் அல்லது கேட்கவும்.' },
      ],
    },
  },
  {
    id: 'tamil-new-year',
    kind: 'day',
    priority: 'major',
    match: 'Tamil New Year',
    info: {
      what: { en: 'The first day of Chithirai, the start of the Tamil year.', ta: 'சித்திரை முதல் நாள்; தமிழ் ஆண்டின் தொடக்கம்.' },
      dos: [
        { en: 'Begin the day with prayer and a temple visit.', ta: 'பிரார்த்தனையுடனும் கோயில் தரிசனத்துடனும் நாளைத் தொடங்குங்கள்.' },
        { en: "Listen to the reading of the new year's panchangam.", ta: 'புத்தாண்டுப் பஞ்சாங்கப் படனத்தைக் கேளுங்கள்.' },
      ],
    },
  },
  {
    id: 'chitra-pournami',
    kind: 'day',
    priority: 'major',
    match: 'Chitra Pournami',
    info: {
      what: {
        en: 'The full moon of the month of Chithirai. At Madurai, Kallazhagar enters the Vaigai river on this day.',
        ta: 'சித்திரை மாதப் பௌர்ணமி. மதுரையில் இந்நாளில் கள்ளழகர் வைகை ஆற்றில் எழுந்தருள்கிறார்.',
      },
      dos: [{ en: 'Visit a Perumal temple in the evening.', ta: 'மாலையில் பெருமாள் கோயிலுக்குச் சென்று சேவிக்கவும்.' }],
    },
  },
  {
    id: 'vaikasi-visakam',
    kind: 'day',
    priority: 'major',
    match: 'Vaikasi Visakam',
    info: {
      what: { en: 'Visakam nakshatram in Vaikasi, the thirunakshatram of Nammazhwar.', ta: 'வைகாசி மாத விசாக நட்சத்திரம்; நம்மாழ்வாரின் திருநட்சத்திரம்.' },
      dos: [
        { en: 'Remember Nammazhwar and recite or listen to Thiruvaimozhi.', ta: 'நம்மாழ்வாரை நினைந்து திருவாய்மொழியை அனுசந்திக்கவும் அல்லது கேட்கவும்.' },
        { en: "Visit the Azhwar's sannidhi at your temple.", ta: 'உங்கள் கோயிலில் ஆழ்வார் சன்னிதியைச் சேவிக்கவும்.' },
      ],
    },
  },
  {
    id: 'adi-perukku',
    kind: 'day',
    priority: 'major',
    match: 'Adi Perukku',
    info: {
      what: {
        en: 'The eighteenth day of Adi, when the Kaveri is honoured as she rises with new water. At Srirangam, Namperumal visits the river bank.',
        ta: 'ஆடி பதினெட்டாம் நாள்; புதுப்புனல் பெருகும் காவிரியைப் போற்றும் நாள். திருவரங்கத்தில் நம்பெருமாள் காவிரிக் கரைக்கு எழுந்தருள்கிறார்.',
      },
      dos: [{ en: 'Offer thanks at the river bank or at home.', ta: 'ஆற்றங்கரையிலோ இல்லத்திலோ நன்றி செலுத்தி வணங்குங்கள்.' }],
      donts: [{ en: 'Do not go into fast or deep water.', ta: 'வேகமான அல்லது ஆழமான நீரில் இறங்க வேண்டாம்.' }],
    },
  },
  {
    id: 'sri-jayanthi',
    kind: 'day',
    priority: 'major',
    match: 'Sri Jayanthi',
    title: { en: 'Sri Jayanthi (Krishna Jayanthi)', ta: 'ஸ்ரீ ஜெயந்தி (கிருஷ்ண ஜெயந்தி)' },
    info: {
      what: {
        en: 'The appearance day of Sri Krishna. Temples follow their own rule for the date, so Sri Jayanthi and Gokulashtami can fall on different days.',
        ta: 'ஸ்ரீ கிருஷ்ணனின் அவதார நாள். ஒவ்வொரு கோயிலும் தத்தம் முறைப்படி நாளைக் கணிப்பதால், ஸ்ரீ ஜெயந்தியும் கோகுலாஷ்டமியும் வெவ்வேறு நாட்களில் வரலாம்.',
      },
      dos: [
        { en: 'Offer butter, milk sweets and seedai at home in the evening.', ta: 'மாலையில் இல்லத்தில் வெண்ணெய், பால் இனிப்புகள், சீடை ஆகியவற்றைச் சமர்ப்பிக்கவும்.' },
        { en: 'Draw small footprints of the child Krishna from the door to the puja place.', ta: 'வாசலிலிருந்து பூஜை இடம் வரை குழந்தைக் கண்ணனின் சிறு பாதங்களை வரையுங்கள்.' },
      ],
    },
  },
  {
    id: 'purattasi-saturdays',
    kind: 'period',
    priority: 'major',
    title: { en: 'Purattasi Saturdays', ta: 'புரட்டாசி சனிக்கிழமைகள்' },
    from: { month: 'Purattasi', edge: 'start' },
    to: { month: 'Purattasi', edge: 'end' },
    info: {
      what: {
        en: 'The month of Purattasi is dear to Lord Srinivasa of Tirumala, and its Saturdays are specially observed.',
        ta: 'புரட்டாசி மாதம் திருமலை ஸ்ரீநிவாஸனுக்கு உகந்தது. இம்மாதச் சனிக்கிழமைகள் சிறப்பாக அனுசரிக்கப்படுகின்றன.',
      },
      dos: [
        { en: 'Visit a Perumal temple on the Saturdays.', ta: 'சனிக்கிழமைகளில் பெருமாள் கோயிலுக்குச் சென்று சேவிக்கவும்.' },
        { en: 'Offer maavilakku on a Saturday if it is your family custom.', ta: 'உங்கள் குடும்ப வழக்கப்படி ஒரு சனிக்கிழமையன்று மாவிளக்கு ஏற்றலாம்.' },
      ],
      donts: [{ en: 'Many families avoid non-vegetarian food through this month.', ta: 'பல குடும்பங்கள் இம்மாதம் முழுவதும் அசைவ உணவைத் தவிர்க்கின்றன.' }],
    },
  },
  {
    id: 'navarathri',
    kind: 'period',
    priority: 'major',
    title: { en: 'Navarathri', ta: 'நவராத்திரி' },
    from: { event: 'Navarathri begins', offset: 0 },
    to: { event: 'Vijayadasami', offset: -1 },
    info: {
      what: {
        en: 'Nine nights of worship. In Vishnu temples, Thayar is honoured with special alankaram and Unjal sevai each evening.',
        ta: 'ஒன்பது இரவுகள் நடைபெறும் வழிபாடு. விஷ்ணு ஆலயங்களில் தினமும் மாலையில் தாயாருக்குச் சிறப்பு அலங்காரமும் ஊஞ்சல் சேவையும் நடைபெறும்.',
      },
      dos: [
        { en: 'Visit the Thayar sannidhi in the evening.', ta: 'மாலையில் தாயார் சன்னிதியைச் சேவிக்கவும்.' },
        { en: 'Keep a golu at home if it is your family custom.', ta: 'உங்கள் குடும்ப வழக்கப்படி இல்லத்தில் கொலு வைக்கலாம்.' },
      ],
    },
  },
  {
    id: 'deepavali',
    kind: 'day',
    priority: 'major',
    match: 'Deepavali',
    info: {
      what: {
        en: 'The day Sri Krishna ended Narakasura. It is marked with an oil bath before sunrise, new clothes and lamps.',
        ta: 'ஸ்ரீ கிருஷ்ணன் நரகாசுரனை வதம் செய்த நாள். விடியலுக்கு முன் எண்ணெய்க் குளியல், புத்தாடை, விளக்குகள் ஆகியவற்றுடன் கொண்டாடப்படுகிறது.',
      },
      dos: [
        { en: 'Take the oil bath before sunrise.', ta: 'சூரிய உதயத்திற்கு முன் எண்ணெய்க் குளியல் செய்யுங்கள்.' },
        { en: 'Visit a temple and greet your elders.', ta: 'கோயிலுக்குச் சென்று, பெரியோரை வணங்குங்கள்.' },
      ],
      donts: [{ en: 'Handle crackers and lamps with care, and stay with children.', ta: 'பட்டாசுகளையும் விளக்குகளையும் கவனமாகக் கையாளுங்கள்; குழந்தைகளுடன் உடனிருங்கள்.' }],
    },
  },
  { id: 'hanumath-jayanthi', kind: 'day', priority: 'major', match: 'Hanumath Jayanthi' },
  { id: 'koodaravalli', kind: 'day', priority: 'major', match: 'Koodaravalli' },
  { id: 'bhogi', kind: 'day', priority: 'major', match: 'Bhogi · Andal Thirukalyanam' },
  { id: 'thai-pongal', kind: 'day', priority: 'major', match: 'Thai Pongal · Makara Sankranti' },
  { id: 'ratha-saptami', kind: 'day', priority: 'major', match: 'Ratha Saptami' },
  { id: 'bhishma-ashtami', kind: 'day', priority: 'major', match: 'Bhishma Ashtami' },
  { id: 'sri-rama-navami', kind: 'day', priority: 'major', match: 'Sri Rama Navami' },
  { id: 'narasimha-jayanthi', kind: 'day', priority: 'major', match: 'Sri Narasimha Jayanthi' },
  { id: 'varalakshmi-vratham', kind: 'day', priority: 'major', match: 'Varalakshmi Vratham' },
  { id: 'avani-avittam', kind: 'day', priority: 'major', match: 'Avani Avittam · Hayagriva Jayanthi' },
  { id: 'varaha-jayanthi', kind: 'day', priority: 'major', match: 'Varaha Jayanthi' },
  { id: 'vamana-jayanthi', kind: 'day', priority: 'major', match: 'Vamana Jayanthi' },
  { id: 'vijayadasami', kind: 'day', priority: 'major', match: 'Vijayadasami' },
];

export const ROUTINE_RULES: RoutineRule[] = [
  {
    id: 'ekadasi',
    source: 'eventType',
    value: 'Ekadasi',
    info: {
      what: {
        en: 'The eleventh day of each lunar fortnight, a day of fasting and prayer dear to Sriman Narayana.',
        ta: 'ஒவ்வொரு பட்சத்தின் பதினொன்றாம் நாள்; ஸ்ரீமந் நாராயணனுக்கு உகந்த உபவாச, பிரார்த்தனை நாள்.',
      },
      dos: [
        { en: 'Fast as your health allows. Many avoid rice and grains.', ta: 'உடல்நிலை அனுமதிக்கும் அளவு உபவாசம் இருக்கலாம். பலர் அரிசி, தானிய உணவுகளைத் தவிர்க்கின்றனர்.' },
        { en: 'Break the fast in the parana time on the next morning. The day view shows it.', ta: 'மறுநாள் காலை பாரணை நேரத்தில் உபவாசத்தை முடியுங்கள். நாள் விவரத்தில் அந்த நேரம் உள்ளது.' },
      ],
      donts: [{ en: 'Those who are unwell, elderly or pregnant should not fast strictly.', ta: 'உடல்நலம் குன்றியவர்கள், முதியவர்கள், கர்ப்பிணிகள் கடுமையான உபவாசம் இருக்க வேண்டாம்.' }],
    },
  },
  {
    id: 'amavasai',
    source: 'dayFlag',
    value: 'am',
    title: { en: 'Amavasai', ta: 'அமாவாசை' },
    namedBy: 'Amavasai',
    info: {
      what: {
        en: 'The new-moon day. Many families remember their ancestors on this day.',
        ta: 'அமாவாசை நாள். பல குடும்பங்கள் இந்நாளில் முன்னோர்களை நினைவுகூர்கின்றனர்.',
      },
      dos: [
        { en: 'Those who observe it offer tarpanam to their ancestors, as their family priest guides.', ta: 'அனுஷ்டிப்பவர்கள் குடும்ப வாத்தியார் வழிகாட்டுதலின்படி முன்னோர்களுக்குத் தர்ப்பணம் செய்யலாம்.' },
        { en: 'Visit a temple near you if you can.', ta: 'இயன்றால் அருகிலுள்ள கோயிலுக்குச் சென்று வாருங்கள்.' },
      ],
    },
  },
  {
    id: 'pournami',
    source: 'dayFlag',
    value: 'po',
    title: { en: 'Pournami', ta: 'பௌர்ணமி' },
    namedBy: 'Pournami',
    info: {
      what: {
        en: 'The full-moon day. Many devotees visit the temple on this day.',
        ta: 'பௌர்ணமி நாள். பல பக்தர்கள் இந்நாளில் கோயிலுக்குச் செல்கின்றனர்.',
      },
      dos: [
        { en: 'Visit a temple near you if you can.', ta: 'இயன்றால் அருகிலுள்ள கோயிலுக்குச் சென்று வாருங்கள்.' },
        { en: 'Chant the names of the Lord or Sri Vishnu Sahasranamam at home.', ta: 'இல்லத்தில் பகவந் நாமங்களையோ ஸ்ரீ விஷ்ணு ஸஹஸ்ரநாமத்தையோ பாராயணம் செய்யலாம்.' },
      ],
    },
  },
];
