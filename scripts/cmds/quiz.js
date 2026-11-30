const axios = require("axios");

const BANGLA_QUESTIONS = [
  // বাংলাদেশ ও সাধারণ জ্ঞান
  { q: "বাংলাদেশের জাতীয় ফুলের নাম কী?", a: "শাপলা", w: ["পদ্ম", "গোলাপ", "জবা"] },
  { q: "বাংলাদেশের জাতীয় ফলের নাম কী?", a: "কাঁঠাল", w: ["আম", "লিচু", "কলা"] },
  { q: "বাংলাদেশের জাতীয় পাখির নাম কী?", a: "দোয়েল", w: ["ময়না", "টিয়া", "কোকিল"] },
  { q: "বাংলাদেশের জাতীয় মাছের নাম কী?", a: "ইলিশ", w: ["রুই", "কাতলা", "পাঙ্গাস"] },
  { q: "বাংলাদেশের জাতীয় পশুর নাম কী?", a: "রয়েল বেঙ্গল টাইগার", w: ["চিতাবাঘ", "হাতি", "হরিণ"] },
  { q: "বাংলাদেশের জাতীয় বৃক্ষের নাম কী?", a: "আম গাছ", w: ["বট গাছ", "কাঁঠাল গাছ", "নারিকেল গাছ"] },
  { q: "বাংলাদেশের জাতীয় খেলার নাম কী?", a: "কাবাডি (হা-ডু-ডু)", w: ["ক্রিকেট", "ফুটবল", "হকি"] },
  { q: "বাংলাদেশের জাতীয় সংগীতের রচয়িতা কে?", a: "রবীন্দ্রনাথ ঠাকুর", w: ["কাজী নজরুল ইসলাম", "জীবনানন্দ দাশ", "জসীমউদ্দীন"] },
  { q: "বাংলাদেশের রণসংগীতের রচয়িতা কে?", a: "কাজী নজরুল ইসলাম", w: ["রবীন্দ্রনাথ ঠাকুর", "সুকান্ত ভট্টাচার্য", "দ্বিজেন্দ্রলাল রায়"] },
  { q: "বাংলাদেশের স্বাধীনতা দিবস কবে?", a: "২৬শে মার্চ", w: ["১৬ই ডিসেম্বর", "২১শে ফেব্রুয়ারি", "১৭ই এপ্রিল"] },
  { q: "বাংলাদেশের বিজয় দিবস কবে?", a: "১৬ই ডিসেম্বর", w: ["২৬শে মার্চ", "২১শে ফেব্রুয়ারি", "৭ই মার্চ"] },
  { q: "আন্তর্জাতিক মাতৃভাষা দিবস কবে পালিত হয়?", a: "২১শে ফেব্রুয়ারি", w: ["২৬শে মার্চ", "১৬ই ডিসেম্বর", "৮ই মার্চ"] },
  { q: "বাংলাদেশের বৃহত্তম বিভাগ কোনটি (আয়তনে)?", a: "চট্টগ্রাম বিভাগ", w: ["ঢাকা বিভাগ", "রাজশাহী বিভাগ", "খুলনা বিভাগ"] },
  { q: "বাংলাদেশের দীর্ঘতম নদীর নাম কী?", a: "মেঘনা", w: ["পদ্মা", "যমুনা", "কর্ণফুলী"] },
  { q: "পৃথিবীর বৃহত্তম ম্যানগ্রোভ বন কোনটি?", a: "সুন্দরবন", w: ["আমাজন বন", "ভাওয়াল গড়", "লাউয়াছড়া"] },
  { q: "পৃথিবীর দীর্ঘতম প্রাকৃতিক সমুদ্রসৈকত কোনটি?", a: "কক্সবাজার সমুদ্রসৈকত", w: ["কুয়াকাটা", "পতেঙ্গা", "সেন্টমার্টিন"] },
  { q: "বাংলাদেশের একমাত্র প্রবাল দ্বীপ কোনটি?", a: "সেন্টমার্টিন", w: ["ভোলা", "সন্দ্বীপ", "হাতিয়া"] },
  { q: "বাংলাদেশের কোন জেলায় সবচেয়ে বেশি চা উৎপন্ন হয়?", a: "মৌলভীবাজার", w: ["সিলেট", "হবিগঞ্জ", "পঞ্চগড়"] },
  { q: "বাংলাদেশের মোট বিভাগ কয়টি?", a: "৮টি", w: ["৬টি", "৭টি", "৯টি"] },
  { q: "বাংলাদেশের মোট জেলা কয়টি?", a: "৬৪টি", w: ["৬০টি", "৬২টি", "৬৮টি"] },
  { q: "বাংলাদেশের জাতীয় সংসদের আসন সংখ্যা কতটি?", a: "৩৫০টি", w: ["৩০০টি", "৩৩০টি", "৪০০টি"] },
  { q: "বাংলাদেশের মুদ্রার নাম কী?", a: "টাকা", w: ["রুপি", "রিয়াল", "দিনার"] },
  { q: "বাংলাদেশের কেন্দ্রীয় ব্যাংকের নাম কী?", a: "বাংলাদেশ ব্যাংক", w: ["সোনালী ব্যাংক", "জনতা ব্যাংক", "অগ্রণী ব্যাংক"] },
  { q: "পদ্মা সেতুর দৈর্ঘ্য কত কিলোমিটার?", a: "৬.১৫ কিলোমিটার", w: ["৫.৫০ কিলোমিটার", "৪.৮০ কিলোমিটার", "৭.২০ কিলোমিটার"] },
  { q: "বাংলাদেশের প্রথম কৃত্রিম উপগ্রহের নাম কী?", a: "বঙ্গবন্ধু স্যাটেলাইট-১", w: ["বাংলা স্যাটেলাইট-১", "ঢাকা-১", "মেঘনা-১"] },
  { q: "বাংলার প্রাচীনতম জনপদ কোনটি?", a: "পুণ্ড্র", w: ["বঙ্গ", "গৌড়", "সমতট"] },
  { q: "মহাস্থানগড় কোন জেলায় অবস্থিত?", a: "বগুড়া", w: ["নওগাঁ", "রাজশাহী", "রংপুর"] },
  { q: "পাহাড়পুর বৌদ্ধবিহার কোন জেলায় অবস্থিত?", a: "নওগাঁ", w: ["বগুড়া", "দিনাজপুর", "কুমিল্লা"] },
  { q: "ময়নামতি শালবন বিহার কোথায় অবস্থিত?", a: "কুমিল্লা", w: ["সিলেট", "চট্টগ্রাম", "নরসিংদী"] },
  { q: "লালবাগ কেল্লা কোথায় অবস্থিত?", a: "ঢাকা", w: ["নারায়ণগঞ্জ", "মুন্সীগঞ্জ", "গাজীপুর"] },
  { q: "বাংলাদেশের 'সাগরকন্যা' বলা হয় কোন এলাকাকে?", a: "কুয়াকাটা", w: ["কক্সবাজার", "টেকনাফ", "সেন্টমার্টিন"] },
  { q: "বাংলাদেশের 'চায়ের রাজধানী' বলা হয় কোন স্থানকে?", a: "শ্রীমঙ্গল", w: ["জাফলং", "বিছানাকান্দি", "মাধবকুণ্ড"] },
  { q: "বাংলাদেশের সর্বউত্তরের জেলা কোনটি?", a: "পঞ্চগড়", w: ["ঠাকুরগাঁও", "দিনাজপুর", "নীলফামারী"] },
  { q: "বাংলাদেশের সর্বদক্ষিণের জেলা কোনটি?", a: "কক্সবাজার", w: ["বান্দরবান", "চট্টগ্রাম", "পটুয়াখালী"] },
  { q: "বাংলাদেশের সর্বোচ্চ পর্বতশৃঙ্গ কোনটি?", a: "তাজিংডং (বিজয়)", w: ["কেওক্রাডং", "সাকা হাফং", "চিম্বুক"] },

  // বাংলা সাহিত্য ও সংস্কৃতি
  { q: "রবীন্দ্রনাথ ঠাকুর কোন গ্রন্থের জন্য নোবেল পুরস্কার পান?", a: "গীতাঞ্জলি", w: ["সোনার তরী", "বলাকা", "শেষের কবিতা"] },
  { q: "রবীন্দ্রনাথ ঠাকুর কত সালে নোবেল পুরস্কার লাভ করেন?", a: "১৯১৩ সালে", w: ["১৯১১ সালে", "১৯১৫ সালে", "১৯২০ সালে"] },
  { q: "কাজী নজরুল ইসলামের রচিত প্রথম উপন্যাস কোনটি?", a: "বাঁধন হারা", w: ["মৃত্যুক্ষুধা", "কুহেলিকা", "ব্যথার দান"] },
  { q: "'বিদ্রোহী' কবিতাটি কার লেখা?", a: "কাজী নজরুল ইসলাম", w: ["রবীন্দ্রনাথ ঠাকুর", "সুকান্ত ভট্টাচার্য", "শামসুর রাহমান"] },
  { q: "'কবর' কবিতাটির রচয়িতা কে?", a: "জসীমউদ্দীন", w: ["জীবনানন্দ দাশ", "আল মাহমুদ", "ফররুখ আহমদ"] },
  { q: "'রূপসী বাংলা' কাব্যগ্রন্থের কবি কে?", a: "জীবনানন্দ দাশ", w: ["সুধীন্দ্রনাথ দত্ত", "বিষ্ণু দে", "বুদ্ধদেব বসু"] },
  { q: "'ছাড়পত্র' কাব্যগ্রন্থটি কার রচনা?", a: "সুকান্ত ভট্টাচার্য", w: ["কাজী নজরুল ইসলাম", "সত্যেন্দ্রনাথ দত্ত", "অমিয় চক্রবর্তী"] },
  { q: "বাংলা সাহিত্যের প্রথম সার্থক উপন্যাস কোনটি?", a: "দুর্গেশনন্দিনী", w: ["কপালকুণ্ডলা", "বিষবৃক্ষ", "আলালের ঘরের দুলাল"] },
  { q: "'মেঘনাদবধ কাব্য' কে রচনা করেন?", a: "মাইকেল মধুসূদন দত্ত", w: ["বঙ্কিমচন্দ্র চট্টোপাধ্যায়", "ঈশ্বরচন্দ্র বিদ্যাসাগর", "হেমচন্দ্র বন্দ্যোপাধ্যায়"] },
  { q: "বাংলা গদ্যের জনক কাকে বলা হয়?", a: "ঈশ্বরচন্দ্র বিদ্যাসাগর", w: ["রাজা রামমোহন রায়", "বঙ্কিমচন্দ্র চট্টোপাধ্যায়", "রবীন্দ্রনাথ ঠাকুর"] },
  { q: "'হিমু' চরিত্রের স্রষ্টা কে?", a: "হুমায়ূন আহমেদ", w: ["মুহম্মদ জাফর ইকবাল", "সুনীল গঙ্গোপাধ্যায়", "শীর্ষেন্দু মুখোপাধ্যায়"] },
  { q: "'ফেলুদা' গোয়েন্দা চরিত্রের স্রষ্টা কে?", a: "সত্যজিৎ রায়", w: ["শরদিন্দু বন্দ্যোপাধ্যায়", "সমরেশ বসু", "বিভূতিভূষণ বন্দ্যোপাধ্যায়"] },
  { q: "'পথের পাঁচালী' উপন্যাসের লেখক কে?", a: "বিভূতিভূষণ বন্দ্যোপাধ্যায়", w: ["তারাশঙ্কর বন্দ্যোপাধ্যায়", "মানিক বন্দ্যোপাধ্যায়", "শরৎচন্দ্র চট্টোপাধ্যায়"] },
  { q: "'দেবদাস' উপন্যাসের রচয়িতা কে?", a: "শরৎচন্দ্র চট্টোপাধ্যায়", w: ["বঙ্কিমচন্দ্র চট্টোপাধ্যায়", "রবীন্দ্রনাথ ঠাকুর", "মানিক বন্দ্যোপাধ্যায়"] },
  { q: "বাংলা বর্ণমালায় মোট বর্ণ কয়টি?", a: "৫০টি", w: ["৪৯টি", "৫১টি", "৫২টি"] },
  { q: "বাংলা বর্ণমালায় স্বরবর্ণ কয়টি?", a: "১১টি", w: ["১০টি", "১২টি", "১৩টি"] },
  { q: "বাংলা বর্ণমালায় ব্যঞ্জনবর্ণ কয়টি?", a: "৩৯টি", w: ["৩৮টি", "৪০টি", "৪১টি"] },

  // বিজ্ঞান ও প্রযুক্তি (বাংলা)
  { q: "সূর্যের নিকটতম গ্রহ কোনটি?", a: "বুধ", w: ["শুক্র", "পৃথিবী", "মঙ্গল"] },
  { q: "সৌরজগতের বৃহত্তম গ্রহ কোনটি?", a: "বৃহস্পতি", w: ["শনি", "ইউরেনাস", "নেপচুন"] },
  { q: "কোন গ্রহকে 'লাল গ্রহ' বলা হয়?", a: "মঙ্গল", w: ["বুধ", "শুক্র", "শনি"] },
  { q: "পৃথিবীর একমাত্র প্রাকৃতিক উপগ্রহ কোনটি?", a: "চাঁদ", w: ["ফোবোস", "টাইটান", "ইউরোপা"] },
  { q: "পানির রাসায়নিক সংকেত কী?", a: "H2O", w: ["CO2", "O2", "NaCl"] },
  { q: "মানবদেহে স্বাভাবিক তাপমাত্রা কত?", a: "৯৮.৪° ফারেনহাইট (৩৭° সে.)", w: ["৯৬.৫° ফারেনহাইট", "১০০° ফারেনহাইট", "৯৫° ফারেনহাইট"] },
  { q: "মানবদেহের সবচেয়ে বড় গ্রন্থি কোনটি?", a: "যকৃত (লিভার)", w: ["অগ্ন্যাশয়", "থাইরয়েড", "পিটুইটারি"] },
  { q: "মানবদেহে হাড়ের সংখ্যা কতটি?", a: "২০৬টি", w: ["২০০টি", "২১০টি", "২১৬টি"] },
  { q: "সূর্যের আলো থেকে কোন ভিটামিন পাওয়া যায়?", a: "ভিটামিন ডি", w: ["ভিটামিন সি", "ভিটামিন এ", "ভিটামিন বি"] },
  { q: "রক্ত জমাট বাঁধতে সাহায্য করে কোন ভিটামিন?", a: "ভিটামিন কে", w: ["ভিটামিন ই", "ভিটামিন এ", "ভিটামিন সি"] },
  { q: "উদ্ভিদের পাতা সবুজ দেখায় কিসের উপস্থিতির কারণে?", a: "ক্লোরোফিল", w: ["জ্যান্থোফিল", "ক্যারোটিন", "লাইকোপিন"] },
  { q: "বায়ুমণ্ডলে কোন গ্যাসের পরিমাণ সবচেয়ে বেশি?", a: "নাইট্রোজেন (প্রায় ৭৮%)", w: ["অক্সিজেন", "কার্বন ডাই-অক্সাইড", "হাইড্রোজেন"] },
  { q: "শব্দের গতি সবচেয়ে বেশি কোন মাধ্যমে?", a: "কঠিন মাধ্যমে", w: ["তরল মাধ্যমে", "বায়বীয় মাধ্যমে", "শূন্য মাধ্যমে"] },
  { q: "কম্পিউটারের মস্তিষ্ক বলা হয় কোন অংশকে?", a: "CPU (সিপিইউ)", w: ["RAM", "Monitor", "Hard Disk"] },
  { q: "১ বাইট সমান কত বিট?", a: "৮ বিট", w: ["৪ বিট", "১৬ বিট", "৩২ বিট"] },
  { q: "বৈদ্যুতিক বাল্ব কে আবিষ্কার করেন?", a: "টমাস আলভা এডিসন", w: ["নিকোলা টেসলা", "আলেকজান্ডার গ্রাহাম বেল", "মাইকেল ফ্যারাডে"] },
  { q: "টেলিফোন কে আবিষ্কার করেন?", a: "আলেকজান্ডার গ্রাহাম বেল", w: ["মার্কনি", "টমাস এডিসন", "জন লোগি বেয়ার্ড"] },
  { q: "পেনিসিলিন কে আবিষ্কার করেন?", a: "আলেকজান্ডার ফ্লেমিং", w: ["লুই পাস্তুর", "রবার্ট কখ", "এডওয়ার্ড জেনার"] },
  { q: "বিশুদ্ধ পানির pH মান কত?", a: "৭", w: ["৫", "৮", "১০"] },
  { q: "কোন ধাতু স্বাভাবিক তাপমাত্রায় তরল থাকে?", a: "পারদ (মার্কারি)", w: ["লোহা", "তামা", "অ্যালুমিনিয়াম"] },

  // বিশ্ব সাধারণ জ্ঞান ও খেলাধুলা (বাংলা)
  { q: "পৃথিবীর বৃহত্তম মহাসাগর কোনটি?", a: "প্রশান্ত মহাসাগর", w: ["আটলান্টিক মহাসাগর", "ভারত মহাসাগর", "আর্কটিক মহাসাগর"] },
  { q: "পৃথিবীর বৃহত্তম মহাদেশ কোনটি?", a: "এশিয়া", w: ["আফ্রিকা", "ইউরোপ", "উত্তর আমেরিকা"] },
  { q: "পৃথিবীর ক্ষুদ্রতম দেশ কোনটি?", a: "ভ্যাটিকান সিটি", w: ["মোনাকো", "মালদ্বীপ", "সিঙ্গাপুর"] },
  { q: "পৃথিবীর সর্বোচ্চ পর্বতশৃঙ্গ কোনটি?", a: "মাউন্ট এভারেস্ট", w: ["কে-টু (K2)", "কাঞ্চনজঙ্ঘা", "ফুজিয়ামা"] },
  { q: "পৃথিবীর দীর্ঘতম নদী কোনটি?", a: "নীল নদ", w: ["আমাজন নদী", "ইয়াংসিকিয়াং", "মিসিসিপি"] },
  { q: "জাপানের মুদ্রার নাম কী?", a: "ইয়েন", w: ["উয়ন", "ইউয়ান", "রিঙ্গিত"] },
  { q: "সৌদি আরবের রাজধানীর নাম কী?", a: "রিয়াদ", w: ["জেদ্দা", "মক্কা", "মদিনা"] },
  { q: "তুরস্কের রাজধানীর নাম কী?", a: "আঙ্কারা", w: ["ইস্তাম্বুল", "ইজমির", "বুরসা"] },
  { q: "অস্ট্রেলিয়ার রাজধানীর নাম কী?", a: "ক্যানবেরা", w: ["সিডনি", "মেলবোর্ন", "পার্থ"] },
  { q: "কানাডার রাজধানীর নাম কী?", a: "অটোয়া", w: ["টরন্টো", "ভ্যাঙ্কুভার", "মন্ট্রিয়ল"] },
  { q: "কোন দেশকে 'সূর্যোদয়ের দেশ' বলা হয়?", a: "জাপান", w: ["দক্ষিণ কোরিয়া", "চীন", "থাইল্যান্ড"] },
  { q: "কোন দেশকে 'নিশীথ সূর্যের দেশ' বলা হয়?", a: "নরওয়ে", w: ["সুইডেন", "ফিনল্যান্ড", "আইসল্যান্ড"] },
  { q: "ক্রিকেট খেলায় এক ওভারে কয়টি বল হয়?", a: "৬টি", w: ["৫টি", "৮টি", "৪টি"] },
  { q: "ফুটবল খেলায় প্রতিটি দলে মাঠে কতজন খেলোয়াড় থাকে?", a: "১১ জন", w: ["৯ জন", "১০ জন", "১২ জন"] },
  { q: "সবচেয়ে বেশিবার ফিফা বিশ্বকাপ জয়ী দেশ কোনটি?", a: "ব্রাজিল (৫ বার)", w: ["জার্মানি", "আর্জেন্টিনা", "ইতালি"] },
  { q: "অলিম্পিক পতাকায় কয়টি বৃত্ত থাকে?", a: "৫টি", w: ["৪টি", "৬টি", "৭টি"] },
  { q: "দাবা বোর্ডে মোট কয়টি ঘর থাকে?", a: "৬৪টি", w: ["৪৮টি", "৫৬টি", "৭২টি"] },
  { q: "মানুষ প্রথম চাঁদে অবতরণ করে কত সালে?", a: "১৯৬৯ সালে", w: ["১৯৬৫ সালে", "১৯৭১ সালে", "১৯৭৫ সালে"] },
  { q: "দ্বিতীয় বিশ্বযুদ্ধ কত সালে শেষ হয়?", a: "১৯৪৫ সালে", w: ["১৯৩৯ সালে", "১৯৪২ সালে", "১৯৪৮ সালে"] },
  { q: "জাতিসংঘের সদর দপ্তর কোথায় অবস্থিত?", a: "নিউইয়র্ক", w: ["জেনেভা", "লন্ডন", "প্যারিস"] }
];

const ENGLISH_QUESTIONS = [
  { q: "What is the capital city of Australia?", a: "Canberra", w: ["Sydney", "Melbourne", "Perth"] },
  { q: "Which planet is known as the Red Planet?", a: "Mars", w: ["Venus", "Jupiter", "Saturn"] },
  { q: "What is the largest ocean on Earth?", a: "Pacific Ocean", w: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean"] },
  { q: "How many continents are there on Earth?", a: "7", w: ["5", "6", "8"] },
  { q: "What is the smallest country in the world by land area?", a: "Vatican City", w: ["Monaco", "San Marino", "Liechtenstein"] },
  { q: "What is the currency of Japan?", a: "Japanese Yen", w: ["Won", "Yuan", "Ringgit"] },
  { q: "What is the hardest natural substance on Earth?", a: "Diamond", w: ["Quartz", "Topaz", "Titanium"] },
  { q: "What is the chemical symbol for gold?", a: "Au", w: ["Ag", "Gd", "Go"] },
  { q: "What is the powerhouse of the cell?", a: "Mitochondrion", w: ["Ribosome", "Nucleus", "Golgi apparatus"] },
  { q: "Who painted the Mona Lisa?", a: "Leonardo da Vinci", w: ["Michelangelo", "Raphael", "Donatello"] },
  { q: "In which year did humans first land on the Moon?", a: "1969", w: ["1965", "1971", "1973"] },
  { q: "What does 'HTTP' stand for?", a: "HyperText Transfer Protocol", w: ["High Tech Transfer Program", "Hyperlink Text Transmission Process", "Host Transfer Type Protocol"] },
  { q: "How many bits are in one byte?", a: "8", w: ["4", "16", "32"] },
  { q: "Who created the Linux kernel?", a: "Linus Torvalds", w: ["Richard Stallman", "Ken Thompson", "Donald Knuth"] },
  { q: "What is the square root of 144?", a: "12", w: ["11", "13", "14"] },
  { q: "Which country has won the most FIFA World Cup men's titles?", a: "Brazil", w: ["Germany", "Italy", "Argentina"] },
  { q: "How many squares are on a standard chessboard?", a: "64", w: ["48", "56", "72"] },
  { q: "Who wrote '1984'?", a: "George Orwell", w: ["Aldous Huxley", "Ray Bradbury", "Ernest Hemingway"] },
  { q: "Which gas makes up most of Earth's atmosphere?", a: "Nitrogen", w: ["Oxygen", "Carbon Dioxide", "Argon"] },
  { q: "What is the SI unit of electrical resistance?", a: "Ohm", w: ["Volt", "Ampere", "Watt"] }
];

module.exports.config = {
  name: "quiz",
  aliases: ["qz"],
  version: "2.2",
  author: "ZYNX",
  role: 0,
  category: "economy",
  countDown: 10,
  shortDescription: {
    en: "Answer Bangla or English quiz questions to earn money"
  },
  longDescription: {
    en: "Answer Bangla & English multiple-choice quiz questions to win coins."
  },
  guide: {
    en: "{pn} [bn | en]"
  }
};

const usedQuestions = new Map();

function decodeHTML(str = "") {
  return String(str)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&ldquo;/g, "\u201C")
    .replace(/&rdquo;/g, "\u201D")
    .replace(/&lsquo;/g, "\u2018")
    .replace(/&rsquo;/g, "\u2019");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatQuestionItem(item, used, langLabel) {
  const question = decodeHTML(item.question || item.q);
  if (!question || used.has(question)) return null;

  const correct = decodeHTML(item.correct_answer || item.a);
  const wrongRaw = item.incorrect_answers || item.w || [];
  if (!correct || wrongRaw.length < 3) return null;

  const wrong = wrongRaw.slice(0, 3).map(decodeHTML);
  const allOptions = shuffle([correct, ...wrong]);
  const labels = ["A", "B", "C", "D"];
  const answerLabel = labels[allOptions.indexOf(correct)];
  const options = allOptions.map((opt, i) => `${labels[i]}. ${opt}`);

  used.add(question);
  if (used.size > 300) {
    const first = used.values().next().value;
    used.delete(first);
  }
  return { question, options, answer: answerLabel, lang: langLabel };
}

async function fetchQuestion(senderID, mode = "all") {
  const used = usedQuestions.get(senderID) || new Set();

  // মোড অনুযায়ী প্রশ্ন বাছাই: "bn" = শুধু বাংলা, "en" = শুধু ইংরেজি, "all" = বাংলা ও ইংরেজি মিক্সড
  if (mode === "bn") {
    const shuffledBn = shuffle(BANGLA_QUESTIONS);
    for (const item of shuffledBn) {
      const formatted = formatQuestionItem(item, used, "বাংলা");
      if (formatted) {
        usedQuestions.set(senderID, used);
        return formatted;
      }
    }
    used.clear();
    const resetFormatted = formatQuestionItem(shuffledBn[0], used, "বাংলা");
    usedQuestions.set(senderID, used);
    return resetFormatted;
  }

  if (mode === "all") {
    // ৭০% সম্ভাবনায় বাংলা প্রশ্ন আগে দেখাবে
    const tryBanglaFirst = Math.random() < 0.7;
    if (tryBanglaFirst) {
      const shuffledBn = shuffle(BANGLA_QUESTIONS);
      for (const item of shuffledBn) {
        const formatted = formatQuestionItem(item, used, "বাংলা");
        if (formatted) {
          usedQuestions.set(senderID, used);
          return formatted;
        }
      }
    }
  }

  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await axios.get("https://opentdb.com/api.php?amount=5&type=multiple", {
        timeout: 7000
      });
      const results = res.data?.results;
      if (!Array.isArray(results)) continue;

      for (const item of results) {
        const formatted = formatQuestionItem(item, used, "English");
        if (formatted) {
          usedQuestions.set(senderID, used);
          return formatted;
        }
      }
    }
  } catch (_) {}

  const fallbackPool =
    mode === "en"
      ? shuffle(ENGLISH_QUESTIONS)
      : shuffle([...BANGLA_QUESTIONS, ...ENGLISH_QUESTIONS]);

  for (const item of fallbackPool) {
    const isBn = BANGLA_QUESTIONS.includes(item);
    const formatted = formatQuestionItem(item, used, isBn ? "বাংলা" : "English");
    if (formatted) {
      usedQuestions.set(senderID, used);
      return formatted;
    }
  }

  used.clear();
  const firstItem = fallbackPool[0];
  const isBn = BANGLA_QUESTIONS.includes(firstItem);
  const resetFormatted = formatQuestionItem(firstItem, used, isBn ? "বাংলা" : "English");
  usedQuestions.set(senderID, used);
  return resetFormatted;
}

module.exports.onStart = async function ({ api, event, args, prefix }) {
  const { senderID, threadID, messageID } = event;
  const activePrefix = prefix || global.GoatBot?.config?.prefix || "/";

  const arg = (args?.[0] || "").toLowerCase();
  let mode = "all";
  if (arg === "bn" || arg === "bangla" || arg === "বাংলা") mode = "bn";
  else if (arg === "en" || arg === "english") mode = "en";

  let quizData;
  try {
    quizData = await fetchQuestion(senderID, mode);
  } catch (e) {
    return api.sendMessage("❌ প্রশ্ন লোড করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।", threadID, messageID);
  }

  if (!quizData) {
    return api.sendMessage("❌ নতুন প্রশ্ন পাওয়া যায়নি, একটু পর চেষ্টা করুন।", threadID, messageID);
  }

  const msg =
`📝 𝐙𝐘𝐍𝐗 𝐐𝐔𝐈𝐙 (${quizData.lang})
━━━━━━━━━━━━━━━━━━━━
❓ ${quizData.question}

${quizData.options.join("\n")}

⏱ উত্তর দিতে রিপ্লাই করুন: A, B, C অথবা D
✅ সঠিক উত্তর → +500$
❌ ভুল উত্তর → -50$
💡 শুধু বাংলা কুইজ: ${activePrefix}qz bn`;

  api.sendMessage(msg, threadID, (err, info) => {
    if (err || !info?.messageID) return;
    global.GoatBot.onReply.set(info.messageID, {
      commandName: "quiz",
      messageID: info.messageID,
      answer: quizData.answer,
      senderID
    });

    setTimeout(() => {
      if (global.GoatBot.onReply.has(info.messageID)) {
        global.GoatBot.onReply.delete(info.messageID);
        api.unsendMessage(info.messageID, () => {});
      }
    }, 60000);
  }, messageID);
};

module.exports.onReply = async function ({ api, event, usersData, Reply }) {
  const { senderID, threadID, messageID, body } = event;
  const { answer } = Reply;

  const userAnswer = (body || "").trim().toUpperCase();

  if (!["A", "B", "C", "D"].includes(userAnswer)) {
    return api.sendMessage("⚠ শুধুমাত্র A, B, C অথবা D লিখে রিপ্লাই দিন।", threadID, messageID);
  }

  global.GoatBot.onReply.delete(Reply.messageID);

  const userData = await usersData.get(senderID);
  let balance =
    typeof userData?.money === "number"
      ? userData.money
      : typeof userData?.data?.money === "number"
      ? userData.data.money
      : 100;

  if (userAnswer === answer) {
    balance += 500;
    await usersData.set(senderID, {
      money: balance,
      data: { ...(userData?.data || {}), money: balance }
    });
    return api.sendMessage(
      `✅ সঠিক উত্তর! সঠিক অপশন ছিল ${answer}\n💵 পুরস্কার: +500$\n💰 বর্তমান ব্যালেন্স: ${balance}$`,
      threadID,
      messageID
    );
  } else {
    balance = Math.max(0, balance - 50);
    await usersData.set(senderID, {
      money: balance,
      data: { ...(userData?.data || {}), money: balance }
    });
    api.unsendMessage(Reply.messageID, () => {});
    return api.sendMessage(
      `❌ ভুল উত্তর! সঠিক উত্তর ছিল ${answer}\n💸 কাটা হয়েছে: -50$\n💰 বর্তমান ব্যালেন্স: ${balance}$`,
      threadID,
      messageID
    );
  }
};
