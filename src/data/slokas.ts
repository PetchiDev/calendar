export type VerseKind = 'thaniyan' | 'pasuram' | 'sloka';

export interface Verse {
  id: string;
  kind: VerseKind;
  title: string;
  titleTa: string;
  source: string;
  sourceTa: string;
  text: string;
  roman?: string;
  meaning: string;
  meaningTa: string;
}

export const VERSES: Verse[] = [
  {
    id: 'desika-thaniyan',
    kind: 'thaniyan',
    title: 'Thaniyan of Swami Desika',
    titleTa: 'ஸ்வாமி தேசிகன் தனியன்',
    source: 'Recited at the start of every recitation',
    sourceTa: 'ஒவ்வொரு அனுசந்தானத்தின் தொடக்கத்திலும்',
    text: 'ராமாநுஜ தயாபாத்ரம் ஜ்ஞாந வைராக்ய பூஷணம் |\nஸ்ரீமத் வேங்கடநாதார்யம் வந்தே வேதாந்த தேசிகம் ||',
    roman: 'Ramanuja daya patram jnana vairagya bhushanam |\nSrimad Venkatanatharyam vande Vedanta Desikam ||',
    meaning: 'I bow to Vedanta Desika, the noble Venkatanatha, who received the grace of Ramanuja and is adorned with knowledge and detachment.',
    meaningTa: 'ராமானுஜரின் கருணைக்குப் பாத்திரமானவரும், ஞானம் வைராக்யம் ஆகியவற்றை அணிகலனாகக் கொண்டவருமான ஸ்ரீ வேங்கடநாதர் என்னும் வேதாந்த தேசிகரை வணங்குகிறேன்.',
  },
  {
    id: 'guru-parampara',
    kind: 'thaniyan',
    title: 'Guru Parampara Thaniyan',
    titleTa: 'குருபரம்பரை தனியன்',
    source: 'Koorathazhwan',
    sourceTa: 'கூரத்தாழ்வான்',
    text: 'லக்ஷ்மீநாத ஸமாரம்பாம் நாதயாமுந மத்யமாம் |\nஅஸ்மதாசார்ய பர்யந்தாம் வந்தே குருபரம்பராம் ||',
    roman: 'Lakshminatha samarambham Natha Yamuna madhyamam |\nAsmadacharya paryantam vande guru paramparam ||',
    meaning: 'I bow to the line of teachers that begins with the Lord of Lakshmi, has Nathamuni and Yamunacharya in the middle, and comes down to my own acharya.',
    meaningTa: 'திருமகள் நாதனிடம் தொடங்கி, நாதமுனிகளையும் யாமுனாசார்யரையும் நடுவில் கொண்டு, என் ஆசார்யர் வரை வந்துள்ள குருபரம்பரையை வணங்குகிறேன்.',
  },
  {
    id: 'ramanuja-thaniyan',
    kind: 'thaniyan',
    title: 'Thaniyan of Sri Ramanuja',
    titleTa: 'ஸ்ரீ ராமானுஜர் தனியன்',
    source: 'Koorathazhwan',
    sourceTa: 'கூரத்தாழ்வான்',
    text: 'யோ நித்யம் அச்யுத பதாம்புஜ யுக்ம ருக்ம\nவ்யாமோஹதஸ் ததிதராணி த்ருணாய மேநே |\nஅஸ்மத்குரோர் பகவதோஸ்ய தயைகஸிந்தோ:\nராமாநுஜஸ்ய சரணௌ சரணம் ப்ரபத்யே ||',
    roman: 'Yo nityam Achyuta padambuja yugma rukma\nvyamohatas tad itarani trinaya mene |\nAsmad guror bhagavato asya dayaika sindhoh\nRamanujasya charanau sharanam prapadye ||',
    meaning: 'I take refuge at the feet of Ramanuja, my teacher and an ocean of mercy, who in his love for the golden lotus feet of Achyuta counted everything else as straw.',
    meaningTa: 'அச்யுதனின் பொன் போன்ற திருவடித் தாமரைகளில் கொண்ட பேரன்பால் மற்ற அனைத்தையும் புல்லாக எண்ணியவரும், கருணைக் கடலுமான என் குரு ராமானுஜரின் திருவடிகளைச் சரணடைகிறேன்.',
  },
  {
    id: 'thiruppallandu',
    kind: 'pasuram',
    title: 'Thiruppallandu 1 and 2',
    titleTa: 'திருப்பல்லாண்டு 1, 2',
    source: 'Periyazhwar',
    sourceTa: 'பெரியாழ்வார்',
    text: 'பல்லாண்டு பல்லாண்டு பல்லாயிரத்தாண்டு\nபலகோடி நூறாயிரம்\nமல்லாண்ட திண்தோள் மணிவண்ணா! உன்\nசேவடி செவ்வி திருக்காப்பு\n\nஅடியோமோடும் நின்னோடும் பிரிவின்றி ஆயிரம் பல்லாண்டு\nவடிவாய் நின் வலமார்பினில் வாழ்கின்ற மங்கையும் பல்லாண்டு\nவடிவார் சோதி வலத்துறையும் சுடராழியும் பல்லாண்டு\nபடைபோர் புக்கு முழங்கும் அப்பாஞ்சசன்னியமும் பல்லாண்டே',
    meaning:
      'Many years, many thousands of years, many crores of hundreds of thousands of years: O gem-hued Lord whose strong shoulders overcame the wrestlers, may the beauty of Your red feet be protected. May the bond between us servants and You last without parting. Many years to the Lady who lives on Your right chest, to the shining discus in Your right hand, and to the conch Panchajanya that roars in battle.',
    meaningTa:
      'பல்லாண்டுகள், பல்லாயிரம் ஆண்டுகள், பல கோடி நூறாயிரம் ஆண்டுகள்: மல்லர்களை வென்ற திண்ணிய தோள்களை உடைய மணிவண்ணனே! உன் சிவந்த திருவடிகளின் அழகுக்குக் காப்பு உண்டாகட்டும். அடியோங்களுக்கும் உனக்கும் உள்ள உறவு பிரிவின்றி நிலைக்கட்டும். உன் வலமார்பில் வாழும் பிராட்டிக்கும், வலக்கையில் ஒளிரும் சுடராழிக்கும், போரில் முழங்கும் பாஞ்சசன்னியத்துக்கும் பல்லாண்டு.',
  },
  {
    id: 'thiruppavai-1',
    kind: 'pasuram',
    title: 'Thiruppavai 1',
    titleTa: 'திருப்பாவை 1',
    source: 'Andal',
    sourceTa: 'ஆண்டாள்',
    text: 'மார்கழித் திங்கள் மதிநிறைந்த நன்னாளால்\nநீராடப் போதுவீர் போதுமினோ நேரிழையீர்!\nசீர்மல்கும் ஆய்ப்பாடிச் செல்வச் சிறுமீர்காள்!\nகூர்வேல் கொடுந்தொழிலன் நந்தகோபன் குமரன்\nஏரார்ந்த கண்ணி யசோதை இளஞ்சிங்கம்\nகார்மேனிச் செங்கண் கதிர்மதியம் போல் முகத்தான்\nநாராயணனே நமக்கே பறை தருவான்\nபாரோர் புகழப் படிந்தேலோர் எம்பாவாய்',
    meaning:
      'It is the month of Margazhi, an auspicious day of the full moon. Come, richly adorned girls of prosperous Aayppadi, let us go and bathe. Narayana, the son of Nandagopa of the sharp spear, the young lion of lovely-eyed Yasoda, dark of body and red of eye, with a face like the sun and the moon, He alone will give us what we seek. Join this vow that the world will praise.',
    meaningTa:
      'மார்கழி மாதம், நிறைமதி நன்னாள். செல்வம் மிக்க ஆய்ப்பாடிச் சிறுமியரே, நீராட வாருங்கள். நந்தகோபன் குமரனும், யசோதையின் இளஞ்சிங்கமும், கார்மேனியும் செங்கண்ணும் கதிர்மதியம் போன்ற முகமும் உடைய நாராயணனே நமக்குப் பறை தருவான். உலகம் புகழ இந்நோன்பில் சேருங்கள்.',
  },
  {
    id: 'thiruvaimozhi-1',
    kind: 'pasuram',
    title: 'Thiruvaimozhi 1.1.1',
    titleTa: 'திருவாய்மொழி 1.1.1',
    source: 'Nammazhwar',
    sourceTa: 'நம்மாழ்வார்',
    text: 'உயர்வற உயர்நலம் உடையவன் யவன் அவன்\nமயர்வற மதிநலம் அருளினன் யவன் அவன்\nஅயர்வறும் அமரர்கள் அதிபதி யவன் அவன்\nதுயரறு சுடரடி தொழுது எழு என் மனனே',
    meaning: 'He whose goodness is higher than all; He who gave me wisdom free of confusion; He who is the Lord of the unforgetting immortals: bow at His radiant feet that end all sorrow, and rise, O my mind.',
    meaningTa: 'தன்னினும் உயர்ந்தது இல்லாத நலங்களை உடையவன் எவனோ, மயக்கமற்ற மதிநலத்தை அருளியவன் எவனோ, மறதியற்ற அமரர்களுக்கு அதிபதி எவனோ, அவனுடைய துயர் அறுக்கும் சுடர் அடிகளைத் தொழுது எழு, என் மனமே.',
  },
  {
    id: 'kanninun',
    kind: 'pasuram',
    title: 'Kanninun Siruthambu 1',
    titleTa: 'கண்ணிநுண் சிறுத்தாம்பு 1',
    source: 'Madhurakavi Azhwar',
    sourceTa: 'மதுரகவியாழ்வார்',
    text: 'கண்ணிநுண் சிறுத்தாம்பினால் கட்டுண்ணப்\nபண்ணிய பெருமாயன் என்னப்பனில்\nநண்ணித் தென்குருகூர் நம்பி என்றக்கால்\nஅண்ணிக்கும் அமுதூறும் என் நாவுக்கே',
    meaning: 'More than my Lord, the great wonder-worker who let Himself be tied with a thin knotted rope, when I draw near and say the name of the Nambi of southern Kurugur, sweet nectar wells up on my tongue.',
    meaningTa: 'நுண்ணிய சிறு கயிற்றால் கட்டுண்ணப் பண்ணிய பெருமாயனான என் அப்பனை விட, தென்குருகூர் நம்பி என்று சொன்னால் என் நாவில் இனிய அமுதம் ஊறுகிறது.',
  },
  {
    id: 'amalanadhipiran',
    kind: 'pasuram',
    title: 'Amalanadhipiran 1',
    titleTa: 'அமலனாதிபிரான் 1',
    source: 'Thiruppaan Azhwar',
    sourceTa: 'திருப்பாணாழ்வார்',
    text: 'அமலன் ஆதிபிரான் அடியார்க்கு என்னை ஆட்படுத்த\nவிமலன் விண்ணவர்கோன் விரையார் பொழில் வேங்கடவன்\nநிமலன் நின்மலன் நீதி வானவன் நீள்மதிள் அரங்கத்தம்மான் திருக்\nகமலபாதம் வந்து என் கண்ணினுள்ளன ஒக்கின்றதே',
    meaning:
      'The pure One, the first Lord, the spotless One who made me a servant of His devotees; King of the celestials; Lord of Venkatam with its fragrant groves; the faultless One, Lord of the just heaven, my Master in Arangam of the tall walls: His lotus feet have come and seem to rest within my eyes.',
    meaningTa:
      'தூயவன், ஆதிபிரான், என்னை அடியார்களுக்கு ஆட்படுத்திய விமலன், விண்ணவர் தலைவன், மணம் கமழும் சோலைகள் சூழ்ந்த வேங்கடத்தான், குற்றமற்றவன், நீதி வானவன், நீண்ட மதிள்கள் சூழ்ந்த அரங்கத்து அம்மான்: அவனுடைய திருக்கமல பாதங்கள் வந்து என் கண்களுக்குள் புகுந்தன போல் உள்ளன.',
  },
  {
    id: 'shantakaram',
    kind: 'sloka',
    title: 'Vishnu Dhyanam',
    titleTa: 'விஷ்ணு த்யானம்',
    source: 'Traditional',
    sourceTa: 'மரபுவழி',
    text: 'சாந்தாகாரம் புஜகசயநம் பத்மநாபம் ஸுரேசம்\nவிச்வாதாரம் ககநஸத்ருசம் மேகவர்ணம் சுபாங்கம் |\nலக்ஷ்மீகாந்தம் கமலநயநம் யோகிபிர் த்யாநகம்யம்\nவந்தே விஷ்ணும் பவபயஹரம் ஸர்வலோகைகநாதம் ||',
    roman: 'Shantakaram bhujagashayanam padmanabham suresham\nvishvadharam gaganasadrisham meghavarnam shubhangam |\nLakshmikantam kamalanayanam yogibhir dhyanagamyam\nvande Vishnum bhavabhayaharam sarvalokaikanatham ||',
    meaning:
      'I bow to Vishnu: peaceful in form, resting on the serpent, with the lotus rising from His navel, Lord of the gods, support of the universe, vast as the sky, dark as a cloud, of auspicious limbs; beloved of Lakshmi, lotus-eyed, reached by yogis in meditation, remover of the fear of worldly life, the one Lord of all the worlds.',
    meaningTa:
      'அமைதியான வடிவினரும், பாம்பணையில் பள்ளி கொண்டவரும், நாபியில் தாமரை உடையவரும், தேவர்களின் தலைவரும், உலகுக்கு ஆதாரமானவரும், ஆகாயம் போன்றவரும், மேக வண்ணரும், அழகிய திருமேனியரும், லக்ஷ்மியின் நாதரும், தாமரைக் கண்ணரும், யோகிகளால் தியானத்தில் அடையப்படுபவரும், பிறவிப் பயத்தைப் போக்குபவரும், எல்லா உலகங்களுக்கும் ஒரே நாதருமான விஷ்ணுவை வணங்குகிறேன்.',
  },
  {
    id: 'srinivasa',
    kind: 'sloka',
    title: 'Sri Srinivasa Sloka',
    titleTa: 'ஸ்ரீ ஸ்ரீநிவாஸ ஸ்லோகம்',
    source: 'Traditional',
    sourceTa: 'மரபுவழி',
    text: 'ஸ்ரீவேங்கடாசலாதீசம் ஸ்ரியாத்யாஸித வக்ஷஸம் |\nஸ்ரிதசேதந மந்தாரம் ஸ்ரீநிவாஸமஹம் பஜே ||',
    roman: 'Sri Venkatachaladhisham shriyadhyasita vakshasam |\nShrita chetana mandaram Srinivasam aham bhaje ||',
    meaning: 'I worship Srinivasa, Lord of the Venkata hill, on whose chest Sri dwells, the wish-giving tree for all who take refuge in Him.',
    meaningTa: 'வேங்கட மலையின் அதிபதியும், திருமகள் உறையும் திருமார்பினரும், அடைந்தவர்களுக்குக் கற்பக மரம் போன்றவருமான ஸ்ரீநிவாஸனை வணங்குகிறேன்.',
  },
  {
    id: 'garuda',
    kind: 'sloka',
    title: 'Garuda Namaskaram',
    titleTa: 'கருட நமஸ்காரம்',
    source: 'Traditional',
    sourceTa: 'மரபுவழி',
    text: 'குங்குமாங்கித வர்ணாய குந்தேந்து தவளாய ச |\nவிஷ்ணுவாஹ நமஸ்துப்யம் பக்ஷிராஜாய தே நம: ||',
    roman: 'Kumkumankita varnaya kundendu dhavalaya cha |\nVishnuvaha namastubhyam pakshirajaya te namah ||',
    meaning: 'Salutations to you, O vehicle of Vishnu, Garuda, whose colour is like kumkum and who is white as the jasmine and the moon.',
    meaningTa: 'குங்கும நிறத்தவரும், முல்லை மலரும் நிலவும் போன்ற வெண்மை உடையவருமான விஷ்ணு வாஹனரே, கருடாழ்வாரே, உமக்கு நமஸ்காரம்.',
  },
  {
    id: 'gita-18-66',
    kind: 'sloka',
    title: 'Charama Sloka',
    titleTa: 'சரம ஸ்லோகம்',
    source: 'Bhagavad Gita 18.66',
    sourceTa: 'பகவத் கீதை 18.66',
    text: 'ஸர்வதர்மாந் பரித்யஜ்ய மாமேகம் சரணம் வ்ரஜ |\nஅஹம் த்வா ஸர்வபாபேப்யோ மோக்ஷயிஷ்யாமி மா சுச: ||',
    roman: 'Sarva dharman parityajya mam ekam sharanam vraja |\nAham tva sarva papebhyo mokshayishyami ma shuchah ||',
    meaning: 'Giving up all other means, take refuge in Me alone. I will free you from all sins. Do not grieve.',
    meaningTa: 'எல்லா உபாயங்களையும் விட்டு என் ஒருவனையே சரணமாகப் பற்று. நான் உன்னை எல்லாப் பாவங்களிலிருந்தும் விடுவிக்கிறேன். வருந்தாதே.',
  },
];
