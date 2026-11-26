export type RegionId = 'chola' | 'nadu' | 'thondai' | 'malai' | 'pandya' | 'vada' | 'vinnulagam';

export interface Region {
  id: RegionId;
  from: number;
  to: number;
  en: string;
  ta: string;
}

export const REGIONS: Region[] = [
  { id: 'chola', from: 1, to: 40, en: 'Chola Nadu', ta: 'சோழ நாடு' },
  { id: 'nadu', from: 41, to: 42, en: 'Nadu Nadu', ta: 'நடு நாடு' },
  { id: 'thondai', from: 43, to: 64, en: 'Thondai Nadu', ta: 'தொண்டை நாடு' },
  { id: 'malai', from: 65, to: 77, en: 'Malai Nadu', ta: 'மலை நாடு' },
  { id: 'pandya', from: 78, to: 95, en: 'Pandya Nadu', ta: 'பாண்டிய நாடு' },
  { id: 'vada', from: 96, to: 106, en: 'Vada Nadu', ta: 'வட நாடு' },
  { id: 'vinnulagam', from: 107, to: 108, en: 'Vinnulagam', ta: 'விண்ணுலகம்' },
];

export const STATE_NAMES_TA: Record<string, string> = {
  'Tamil Nadu': 'தமிழ்நாடு',
  Kerala: 'கேரளா',
  'Uttar Pradesh': 'உத்தரப் பிரதேசம்',
  Uttarakhand: 'உத்தராகண்ட்',
  Nepal: 'நேபாளம்',
  Gujarat: 'குஜராத்',
  'Andhra Pradesh': 'ஆந்திரப் பிரதேசம்',
};

const STATE_BY_NUMBER: Record<number, string> = {
  96: 'Uttar Pradesh',
  97: 'Uttar Pradesh',
  98: 'Uttarakhand',
  99: 'Uttarakhand',
  100: 'Uttarakhand',
  101: 'Nepal',
  102: 'Uttar Pradesh',
  103: 'Uttar Pradesh',
  104: 'Gujarat',
  105: 'Andhra Pradesh',
  106: 'Andhra Pradesh',
  107: '',
  108: '',
};

const stateOf = (no: number) => STATE_BY_NUMBER[no] ?? (no >= 65 && no <= 75 ? 'Kerala' : 'Tamil Nadu');

const ROWS: [name: string, nameTa: string, place: string, perumal: string, thayar: string][] = [
  ['Thiruvarangam (Srirangam)', 'திருவரங்கம் (ஸ்ரீரங்கம்)', 'Srirangam', 'Ranganathaswamy Perumal', 'Ranganayaki Thayar'],
  ['Thirukkozhi (Uraiyur)', 'திருக்கோழி (உறையூர்)', 'Uraiyur', 'Azhagiya Manavala Perumal', 'Kamalavalli Nachiyar'],
  ['Thirukkarambanoor (Uthamar Kovil)', 'திருக்கரம்பனூர் (உத்தமர் கோயில்)', 'Uthamarkoil', 'Purushottama Perumal', 'Purushottama Nayaki'],
  ['Thiruvellarai', 'திருவெள்ளறை', 'Thiruvellarai', 'Pundarikaksha Perumal', 'Pankaja Nayaki'],
  ['Thiru Anbil', 'திருஅன்பில்', 'Anbil', 'Sundararaja Perumal', 'Saundaryavalli'],
  ['Thirupper Nagar (Koviladi)', 'திருப்பேர் நகர் (கோவிலடி)', 'Koviladi', 'Appakudatthan Perumal', 'Indravalli'],
  ['Thirukkandiyur', 'திருக்கண்டியூர்', 'Kandiyur', 'Hara Saabha Vimochana Perumal', 'Kamalavalli'],
  ['Thirukkoodalur', 'திருக்கூடலூர்', 'Aduthurai', 'Jagathrakshaga Perumal', 'Padmasani'],
  ['Thirukkavithalam (Kabisthalam)', 'திருக்கவித்தலம் (கபிஸ்தலம்)', 'Kabisthalam', 'Gajendra Varadha Perumal', 'Ramamanivalli'],
  ['Thiruppullamboothangudi', 'திருப்புள்ளம்பூதங்குடி', 'Pullabhoothangudi', 'Rama Perumal', 'Hemambujavalli'],
  ['Thiru Adhanur', 'திருஆதனூர்', 'Adanur', 'Andalukkum Aiyyan Perumal', 'Ranganayaki Thayar'],
  ['Thirukkudanthai (Kumbakonam)', 'திருக்குடந்தை (கும்பகோணம்)', 'Kumbakonam', 'Aravamuda Perumal', 'Komalavalli'],
  ['Thiruvinnagar (Oppiliappan Kovil)', 'திருவிண்ணகர் (ஒப்பிலியப்பன் கோயில்)', 'Tirunageswaram', 'Uppiliappan Perumal', 'Bhumidevi'],
  ['Thirunaraiyur (Nachiyar Kovil)', 'திருநறையூர் (நாச்சியார் கோயில்)', 'Nachiyar Kovil', 'Srinivasa Perumal', 'Vanchulavalli'],
  ['Thirucherai', 'திருச்சேறை', 'Tirucherai', 'Saranatha Perumal', 'Saranayaki'],
  ['Thirukkannamangai', 'திருக்கண்ணமங்கை', 'Thirukannamangai', 'Bhaktavatsala Perumal', 'Abishekavalli'],
  ['Thirukkannapuram', 'திருக்கண்ணபுரம்', 'Tirukannapuram', 'Sowriraja Perumal', 'Kannapura Nayaki'],
  ['Thirukkannangudi', 'திருக்கண்ணங்குடி', 'Tirukannankudi', 'Lokanatha Perumal', 'Loganayaki'],
  ['Thirunagai (Nagapattinam)', 'திருநாகை (நாகப்பட்டினம்)', 'Nagapattinam', 'Sundararaja Perumal', 'Saundaryavalli'],
  ['Thanjai Mamani Kovil', 'தஞ்சை மாமணிக் கோயில்', 'Thanjavur', 'Neelamegha Perumal', 'Raktapankajavalli'],
  ['Thirunandipura Vinnagaram (Nathan Kovil)', 'திருநந்திபுர விண்ணகரம் (நாதன் கோயில்)', 'Nathan Kovil', 'Jagannatha Perumal', 'Shenbagavalli'],
  ['Thiruvelliyangudi', 'திருவெள்ளியங்குடி', 'Thiruvelliyangudi', 'Kolavilli Rama Perumal', 'Maragadhavalli'],
  ['Thiruvazhundur (Therazhundur)', 'திருவழுந்தூர் (தேரழுந்தூர்)', 'Therazhundur', 'Devadiraja Perumal', 'Senkamalavalli'],
  ['Thiruchirupuliyur', 'திருச்சிறுபுலியூர்', 'Thirusirupuliyur', 'Krupasamudra Perumal', 'Dayanayaki'],
  ['Thiruthalaichanga Nanmadiyam', 'திருத்தலைச்சங்க நாண்மதியம்', 'Thalachangadu', 'Chandrasaabahara Perumal', 'Thalaichanga Nachiyar'],
  ['Thiru Indalur', 'திருஇந்தளூர்', 'Indalur', 'Parimala Ranganatha Perumal', 'Parimala Ranganayaki'],
  ['Thirukkavalambadi', 'திருக்காவளம்பாடி', 'Thirunangur', 'Gopala Krishna Perumal', 'Senkamala Nachiyar'],
  ['Thirukkazhicheerama Vinnagaram (Sirkazhi)', 'திருக்காழிச்சீராம விண்ணகரம் (சீர்காழி)', 'Sirkazhi', 'Trivikrama Perumal', 'Lokanayaki'],
  ['Thiru Arimeya Vinnagaram', 'திருஅரிமேய விண்ணகரம்', 'Thirunangur', 'Kudamudakoothan Perumal', 'Amrudhagadavalli'],
  ['Thiruvanpurushothamam', 'திருவண்புருடோத்தமம்', 'Thirunangur', 'Purushottama Perumal', 'Purushotthama Nayaki'],
  ['Thiruchemponsei Kovil', 'திருச்செம்பொன்செய் கோயில்', 'Thirunangur', 'Hemaranganatha Perumal', 'Sweda Pushpavalli'],
  ['Thirumanimada Kovil', 'திருமணிமாடக் கோயில்', 'Thirunangur', 'Sashvatha Deepaya Narayana Perumal', 'Pundareegavalli'],
  ['Thiruvaikunda Vinnagaram', 'திருவைகுந்த விண்ணகரம்', 'Thirunangur', 'Vaikundanatha Perumal', 'Vaikundavalli'],
  ['Thiruvali and Thirunagari', 'திருவாலி - திருநகரி', 'Thiruvali and Thirunagari', 'Kedarapathivaraya Perumal and Devaraja Perumal', 'Amrudhagadavalli'],
  ['Thiruthevanarthogai', 'திருத்தேவனார்த்தொகை', 'Thirunangur', 'Devanayaka Perumal', 'Samudradanaya'],
  ['Thiruthetriambalam', 'திருத்தெற்றியம்பலம்', 'Thirunangur', 'Lakshmiranga Perumal', 'Rakthapankajavalli'],
  ['Thirumanikkoodam', 'திருமணிக்கூடம்', 'Thirunangur', 'Varadharaja Perumal', 'Boonayagi'],
  ['Thiruvellakkulam (Annan Kovil)', 'திருவெள்ளக்குளம் (அண்ணன் கோயில்)', 'Thirunangur', 'Srinivasa Perumal', 'Padmavathi'],
  ['Thiruparthanpalli', 'திருப்பார்த்தன்பள்ளி', 'Parthanpalli', 'Taamaraiyaal Kelvan Perumal', 'Tamarai Nayagi'],
  ['Thiruchitrakoodam (Chidambaram)', 'திருச்சித்ரகூடம் (சிதம்பரம்)', 'Chidambaram', 'Govindaraja Perumal', 'Pundareekavalli'],
  ['Thiruvahindrapuram', 'திருவஹீந்திரபுரம்', 'Thiruvanthipuram', 'Devanatha Perumal', 'Hemambujavalli'],
  ['Thirukkovalur', 'திருக்கோவலூர்', 'Thirukoyilur', 'Trivikrama Perumal', 'Pushpavalli'],
  ['Thirukkachi - Atthigiri (Kanchipuram)', 'திருக்கச்சி - அத்திகிரி (காஞ்சிபுரம்)', 'Kanchipuram', 'Varadharaja Perumal', 'Perundevi Thayar'],
  ['Ashtabuyakaram', 'அஷ்டபுயகரம்', 'Kanchipuram', 'Ashtabhuja Perumal', 'Padmasani'],
  ['Thiruthanka (Thoopul)', 'திருத்தண்கா (தூப்புல்)', 'Kanchipuram', 'Deepaprakasa Perumal', 'Maragadhavalli'],
  ['Thiruvelukkai', 'திருவேளுக்கை', 'Kanchipuram', 'Yoga Narasimha Perumal', 'Amritavalli'],
  ['Thiruneeragam', 'திருநீரகம்', 'Kanchipuram', 'Jagadeesha Perumal', 'Nilamangai Valli'],
  ['Thiruppadagam', 'திருப்பாடகம்', 'Kanchipuram', 'Pandavadootha Perumal', 'Rukmini'],
  ['Nilathingal Thundam', 'நிலாத்திங்கள் துண்டம்', 'Kanchipuram', 'Chandrasooda Perumal', 'Chandrasoodavalli'],
  ['Thiru Ooragam', 'திருஊரகம்', 'Kanchipuram', 'Trivikrama Perumal', 'Amudavalli'],
  ['Thiruvekka', 'திருவெஃகா', 'Kanchipuram', 'Yathottakari Perumal', 'Komalavalli'],
  ['Thirukkaragam', 'திருக்காரகம்', 'Kanchipuram', 'Karunagara Perumal', 'Padmamani'],
  ['Thirukkarvanam', 'திருக்கார்வானம்', 'Kanchipuram', 'Neelamega Perumal', 'Kamalavalli'],
  ['Thirukkalvanur', 'திருக்கள்வனூர்', 'Kanchipuram', 'Adi Varaha Perumal', 'Anjilai Valli'],
  ['Thiruppavalavannam', 'திருப்பவளவண்ணம்', 'Kanchipuram', 'Pavalavarna Perumal', 'Pavalavalli'],
  ['Thirupparameswara Vinnagaram', 'திருப்பரமேச்சுர விண்ணகரம்', 'Kanchipuram', 'Vaikundanatha Perumal', 'Vaikundavalli'],
  ['Thirupputkuzhi', 'திருப்புட்குழி', 'Thiruputkuzhi', 'Vijayaraghava Perumal', 'Maragadhavalli'],
  ['Thirunindravur', 'திருநின்றவூர்', 'Thirunindravur', 'Bhaktavatsala Perumal', 'Sudhavalli'],
  ['Thiruevvul (Thiruvallur)', 'திருஎவ்வுள் (திருவள்ளூர்)', 'Thiruvallur', 'Vaidya Veeraraghava Perumal', 'Kanakavalli'],
  ['Thiruvallikeni', 'திருவல்லிக்கேணி', 'Chennai', 'Venkatakrishna Perumal', 'Rukmini'],
  ['Thiruneermalai', 'திருநீர்மலை', 'Thiruneermalai, Tambaram', 'Neervanna Perumal', 'Animamalar Mangai'],
  ['Thiruvidanthai', 'திருவிடந்தை', 'Thiruvidanthai', 'Nityakalyana Perumal', 'Komalavalli'],
  ['Thirukkadalmallai (Mamallapuram)', 'திருக்கடல்மல்லை (மாமல்லபுரம்)', 'Mahabalipuram', 'Sthalasayana Perumal', 'Boosthalamangadevi'],
  ['Thirukkadigai (Sholinghur)', 'திருக்கடிகை (சோளிங்கர்)', 'Sholinghur', 'Yoga Narasimha Perumal', 'Amritavalli'],
  ['Thirunavai', 'திருநாவாய்', 'Tirunavaya', 'Navamukunda Perumal', 'Malarmangai'],
  ['Thiruvithuvakkodu', 'திருவித்துவக்கோடு', 'Thiruvithuvakoodu', 'Abhayapradhaya Perumal', 'Vithuvakoduvalli'],
  ['Thirukkatkarai (Thrikkakara)', 'திருக்காட்கரை', 'Thrikkakara', 'Katkaraswami Perumal', 'Vathsalyavalli'],
  ['Thirumoozhikkalam', 'திருமூழிக்களம்', 'Thirumoozhikulam', 'Sookthinatha Perumal', 'Madhuraveni'],
  ['Thiruvallavazh (Thiruvalla)', 'திருவல்லவாழ்', 'Thiruvalla', 'Vallabhaswami Perumal', 'Vathsalyavalli'],
  ['Thirukkadithanam', 'திருக்கடித்தானம்', 'Thrikkodithanam, Changanassery', 'Amruthanarayana Perumal', 'Karpagavalli'],
  ['Thiruchengunrur (Chengannur)', 'திருச்செங்குன்றூர்', 'Chengannur', 'Devathideva Perumal', 'Rakthapankajavalli'],
  ['Thiruppuliyur', 'திருப்புலியூர்', 'Thripuliyur', 'Maayapiran Perumal', 'Porkodi Nachiyar'],
  ['Thiruvaranvilai (Aranmula)', 'திருவாறன்விளை (ஆறன்முளா)', 'Aranmula', 'Kuralappan Perumal', 'Padmasani Nachiyar'],
  ['Thiruvanvandur', 'திருவண்வண்டூர்', 'Thiruvanvandoor', 'Paambanaiyappan Perumal', 'Kamalavalli Nachiyar'],
  ['Thiruvananthapuram', 'திருவனந்தபுரம்', 'Thiruvananthapuram', 'Ananthapadmanabhaswami Perumal', 'Harilakshmi'],
  ['Thiruvattaru', 'திருவட்டாறு', 'Thiruvattar', 'Adhikesava Perumal', 'Maragadhavalli'],
  ['Thiruvanparisaram', 'திருவண்பரிசாரம்', 'Thiruppathisaram', 'Thiruvazhmarbhan Perumal', 'Kamalavalli'],
  ['Thirukkurungudi', 'திருக்குறுங்குடி', 'Thirukkurungudi', 'Vamanakshetrapoornaya Perumal', 'Vamanakshetravalli'],
  ['Thirucheeravaramangai (Vanamamalai)', 'திருச்சீரிவரமங்கை (வானமாமலை)', 'Nanguneri', 'Thothadhrinatha Perumal', 'Chireevaramangaivalli'],
  ['Srivaikuntam', 'ஸ்ரீவைகுண்டம்', 'Srivaikuntam', 'Vaikuntanatha Perumal', 'Boonayagi, Vaigundavalli'],
  ['Thiruvaragunamangai', 'திருவரகுணமங்கை', 'Natham', 'Vijayasana Perumal', 'Varagunavalli'],
  ['Thiruppulingudi', 'திருப்புளிங்குடி', 'Thirupulingudi', 'Kaaichina Vendhan Perumal', 'Malarmagal Nachiyar, Poomagal Nachiyar'],
  ['Thirutholaivillimangalam (Irattai Tirupati)', 'திருத்தொலைவில்லிமங்கலம் (இரட்டைத் திருப்பதி)', 'Tholavillimangalam', 'Aravindalochana Perumal', 'Karunthadanganni Nachiyar'],
  ['Thirukkulandai (Perungulam)', 'திருக்குளந்தை (பெருங்குளம்)', 'Perungulam', 'Srinivasa Perumal', 'Alamelumangai Thayar, Kulandhai Valli'],
  ['Thirukkolur', 'திருக்கோளூர்', 'Thirukolur', 'Vaithamanithi Perumal', 'Amudhavalli, Koloorvalli'],
  ['Thirupperai (Thenthirupperai)', 'திருப்பேரை (தென்திருப்பேரை)', 'Thenthiruperai', 'Magara Nedungkuzhai Kathar Perumal', 'Kuzhaikkadhu Valli, Thirupperai Nachiyar'],
  ['Thirukkurugur (Azhwar Thirunagari)', 'திருக்குருகூர் (ஆழ்வார் திருநகரி)', 'Alwarthirunagari', 'Aadhinatha Perumal', 'Aadhinadha Valli, Gurukoor Valli'],
  ['Srivilliputhur', 'ஸ்ரீவில்லிபுத்தூர்', 'Srivilliputhur', 'Vatapatrasayee Perumal', 'Kodhadevi'],
  ['Thiruthankal', 'திருத்தண்கால்', 'Thiruthankal', 'Narayana Perumal', 'Sengamala Thayar'],
  ['Thirukkoodal (Madurai)', 'திருக்கூடல் (மதுரை)', 'Madurai', 'Koodal Azhagar Perumal', 'Madhuravalli Thayar'],
  ['Thirumaliruncholai (Azhagar Kovil)', 'திருமாலிருஞ்சோலை (அழகர் கோயில்)', 'Alagar Koyil', 'Kallazhagar Perumal', 'Sundaravalli'],
  ['Thirumogur', 'திருமோகூர்', 'Thirumohur', 'Kalamega Perumal', 'Mohavalli'],
  ['Thirukkoshtiyur', 'திருக்கோட்டியூர்', 'Thirukoshtiyur', 'Uraga Mellanayaan Perumal', 'Mahalakshmi'],
  ['Thiruppullani', 'திருப்புல்லாணி', 'Thirupullani', 'Kalyana Jagannatha Perumal', 'Kalyanavalli, Padmasani'],
  ['Thirumeyyam', 'திருமெய்யம்', 'Thirumayam', 'Sathyagirinatha Perumal', 'Uyya Vandha Nachiyar'],
  ['Thiruvayodhi (Ayodhya)', 'திருவயோத்தி (அயோத்தி)', 'Ayodhya', 'Ramachandra Perumal', 'Seethadevi'],
  ['Naimisaranyam', 'நைமிசாரண்யம்', 'Misrikh Neemsar', 'Devaraja Perumal', 'Harilakshmi'],
  ['Thiruppirudhi (Jyotirmath)', 'திருப்பிருதி (ஜோஷிமட்)', 'Jyotirmath', 'Paramapurusha Perumal', 'Parimalavalli'],
  ['Thirukkandam ennum Kadinagar (Devaprayag)', 'திருக்கண்டம் என்னும் கடிநகர் (தேவப்ரயாகை)', 'Devaprayag', 'Purushottama Perumal', 'Pundareegavalli'],
  ['Thiruvadari (Badrinath)', 'திருவதரி (பத்ரிநாத்)', 'Badrinath', 'Badrinarayana Perumal', 'Aravindhavalli'],
  ['Thiruchalagramam (Muktinath)', 'திருச்சாளக்கிராமம் (முக்திநாத்)', 'Muktinath Valley', 'Srimurti Perumal', 'Sridevi'],
  ['Vada Mathurai (Mathura)', 'வடமதுரை (மதுரா)', 'Mathura', 'Govardhanagiridhari Perumal', 'Satyabama'],
  ['Thiruvaippadi (Gokulam)', 'திருவாய்ப்பாடி (கோகுலம்)', 'Gokul', 'Navamohanakrishna Perumal', 'Rukmini, Sathyabama'],
  ['Thirudwarakai (Dwarka)', 'திருத்துவாரகை (துவாரகா)', 'Dwarka', 'Dwarakadheesha Perumal', 'Rukmini'],
  ['Singavel Kundram (Ahobilam)', 'சிங்கவேள்குன்றம் (அஹோபிலம்)', 'Ahobilam', 'Prahlada Varada Narasimha', 'Lakshmi'],
  ['Thiruvenkatam (Tirumala)', 'திருவேங்கடம் (திருமலை)', 'Tirumala, Tirupati', 'Srinivasa Perumal', 'Padmavati'],
  ['Thiruppaarkadal', 'திருப்பாற்கடல்', '', 'Parkadal Natha Perumal', 'Kadal Magal'],
  ['Paramapadam (Vaikuntham)', 'பரமபதம் (திருநாடு)', '', 'Paramapada Nathan', 'Paramapada Nayaki'],
];

export interface DivyaDesam {
  no: number;
  name: string;
  nameTa: string;
  place: string;
  state: string;
  perumal: string;
  thayar: string;
  region: RegionId;
}

export const DIVYA_DESAMS: DivyaDesam[] = ROWS.map(([name, nameTa, place, perumal, thayar], i) => {
  const no = i + 1;
  return { no, name, nameTa, place, state: stateOf(no), perumal, thayar, region: REGIONS.find((r) => no >= r.from && no <= r.to)!.id };
});
