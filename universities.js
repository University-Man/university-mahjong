(function (global) {
  "use strict";

  const LONG_NAME_THRESHOLD = 7;

  const REGION_ORDER = [
    "北海道・東北",
    "関東",
    "甲信越・北陸",
    "東海",
    "関西",
    "中国・四国",
    "九州・沖縄"
  ];

  // 都道府県コード順（01 北海道 〜 47 沖縄県）
  const PREFECTURE_ORDER = [
    "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
    "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
    "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
    "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
    "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
    "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
    "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"
  ];

  /**
   * 7文字以上の大学名を「右列 → 左列」の2列縦書きにし、
   * 末尾の「大学」を分断せず左列下端に揃えるための個別指定辞書（[右列, 左列]）。
   */
  const MANUAL_LAYOUT_OVERRIDES = {
    "東京外国語大学": ["東京外国語", "大学"],
    "東京学芸大学": ["東京学芸", "大学"],
    "横浜国立大学": ["横浜国立", "大学"],
    "名古屋工業大学": ["名古屋工業", "大学"],
    "京都工芸繊維大学": ["京都工芸", "繊維大学"],
    "札幌市立大学": ["札幌市立", "大学"],
    "釧路公立大学": ["釧路公立", "大学"],
    "青森公立大学": ["青森公立", "大学"],
    "岩手県立大学": ["岩手県立", "大学"],
    "秋田県立大学": ["秋田県立", "大学"],
    "国際教養大学": ["国際教養", "大学"],
    "前橋工科大学": ["前橋工科", "大学"],
    "東京都立大学": ["東京都立", "大学"],
    "横浜市立大学": ["横浜市立", "大学"],
    "金沢美術工芸大学": ["金沢美術", "工芸大学"],
    "福井県立大学": ["福井県立", "大学"],
    "静岡県立大学": ["静岡県立", "大学"],
    "名古屋市立大学": ["名古屋市立", "大学"],
    "滋賀県立大学": ["滋賀県立", "大学"],
    "京都府立大学": ["京都府立", "大学"],
    "大阪公立大学": ["大阪公立", "大学"],
    "神戸市外国語大学": ["神戸市", "外国語大学"],
    "兵庫県立大学": ["兵庫県立", "大学"],
    "奈良県立大学": ["奈良県立", "大学"],
    "岡山県立大学": ["岡山県立", "大学"],
    "広島市立大学": ["広島市立", "大学"],
    "北九州市立大学": ["北九州市立", "大学"],
    "早稲田大学": ["早稲田", "大学"],
    "慶應義塾大学": ["慶應義塾", "大学"],
    "青山学院大学": ["青山学院", "大学"],
    "国際基督教大学": ["国際基督教", "大学"],
    "東京理科大学": ["東京理科", "大学"],
    "明治学院大学": ["明治学院", "大学"],
    "昭和女子大学": ["昭和女子", "大学"],
    "芝浦工業大学": ["芝浦工業", "大学"],
    "東京都市大学": ["東京都市", "大学"],
    "東京電機大学": ["東京電機", "大学"],
    "千葉工業大学": ["千葉工業", "大学"],
    "関西学院大学": ["関西学院", "大学"],
    "京都産業大学": ["京都産業", "大学"],
    "京都女子大学": ["京都女子", "大学"],
    "同志社女子大学": ["同志社女子", "大学"],
    "武庫川女子大学": ["武庫川女子", "大学"],
    "神戸女学院大学": ["神戸女学院", "大学"],
    "大阪工業大学": ["大阪工業", "大学"],
    "大阪芸術大学": ["大阪芸術", "大学"],
    "京都芸術大学": ["京都芸術", "大学"],
    "関西外国語大学": ["関西外国語", "大学"],
    "大阪経済大学": ["大阪経済", "大学"],
    "神戸学院大学": ["神戸学院", "大学"],
    "追手門学院大学": ["追手門学院", "大学"],
    "北海学園大学": ["北海学園", "大学"],
    "北星学園大学": ["北星学園", "大学"],
    "酪農学園大学": ["酪農学園", "大学"],
    "北海道科学大学": ["北海道科学", "大学"],
    "東北学院大学": ["東北学院", "大学"],
    "東北福祉大学": ["東北福祉", "大学"],
    "東北工業大学": ["東北工業", "大学"],
    "宮城学院女子大学": ["宮城学院", "女子大学"],
    "新潟医療福祉大学": ["新潟医療", "福祉大学"],
    "金沢工業大学": ["金沢工業", "大学"],
    "金沢星稜大学": ["金沢星稜", "大学"],
    "愛知学院大学": ["愛知学院", "大学"],
    "岡山理科大学": ["岡山理科", "大学"],
    "広島修道大学": ["広島修道", "大学"],
    "広島経済大学": ["広島経済", "大学"],
    "四国学院大学": ["四国学院", "大学"],
    "西南学院大学": ["西南学院", "大学"],
    "九州産業大学": ["九州産業", "大学"],
    "福岡工業大学": ["福岡工業", "大学"],
    "熊本学園大学": ["熊本学園", "大学"],
    "沖縄国際大学": ["沖縄国際", "大学"],
    "立命館アジア太平洋大学": ["立命館アジア", "太平洋大学"],
    "小樽商科大学": ["小樽商科", "大学"],
    "帯広畜産大学": ["帯広畜産", "大学"],
    "旭川医科大学": ["旭川医科", "大学"],
    "北見工業大学": ["北見工業", "大学"],
    "東京科学大学": ["東京科学", "大学"],
    "東京農工大学": ["東京農工", "大学"],
    "東京芸術大学": ["東京芸術", "大学"],
    "長岡技術科学大学": ["長岡技術", "科学大学"],
    "公立はこだて未来大学": ["公立はこだて", "未来大学"],
    "高崎経済大学": ["高崎経済", "大学"],
    "群馬県立女子大学": ["群馬県立", "女子大学"],
    "埼玉県立大学": ["埼玉県立", "大学"],
    "千葉県立保健医療大学": ["千葉県立", "保健医療大学"],
    "山梨県立大学": ["山梨県立", "大学"],
    "公立諏訪東京理科大学": ["公立諏訪", "東京理科大学"],
    "富山県立大学": ["富山県立", "大学"],
    "敦賀市立看護大学": ["敦賀市立", "看護大学"],
    "山形県立保健医療大学": ["山形県立", "保健医療大学"],
    "東北医科薬科大学": ["東北医科", "薬科大学"],
    "埼玉工業大学": ["埼玉工業", "大学"],
    "獨協医科大学": ["獨協医科", "大学"],
    "東京国際大学": ["東京国際", "大学"],
    "大東文化大学": ["大東文化", "大学"],
    "東京農業大学": ["東京農業", "大学"],
    "関東学院大学": ["関東学院", "大学"],
    "フェリス女学院大学": ["フェリス", "女学院大学"],
    "白百合女子大学": ["白百合女子", "大学"],
    "洗足学園音楽大学": ["洗足学園", "音楽大学"],
    "千葉商科大学": ["千葉商科", "大学"],
    "敬和学園大学": ["敬和学園", "大学"],
    "新潟工科大学": ["新潟工科", "大学"],
    "山梨学院大学": ["山梨学院", "大学"],
    "福井工業大学": ["福井工業", "大学"],
    "愛知県立大学": ["愛知県立", "大学"],
    "三重県立大学": ["三重県立", "大学"],
    "京都市立芸術大学": ["京都市立", "芸術大学"],
    "和歌山県立医科大学": ["和歌山県立", "医科大学"],
    "島根県立大学": ["島根県立", "大学"],
    "下関市立大学": ["下関市立", "大学"],
    "高知県立大学": ["高知県立", "大学"],
    "福岡県立大学": ["福岡県立", "大学"],
    "長崎県立大学": ["長崎県立", "大学"],
    "熊本県立大学": ["熊本県立", "大学"],
    "公立鳥取環境大学": ["公立鳥取", "環境大学"],
    "山口県立大学": ["山口県立", "大学"],
    "周南公立大学": ["周南公立", "大学"],
    "椙山女学園大学": ["椙山女学園", "大学"],
    "金城学院大学": ["金城学院", "大学"],
    "豊田工業大学": ["豊田工業", "大学"],
    "岐阜聖徳学園大学": ["岐阜聖徳", "学園大学"],
    "鈴鹿医療科学大学": ["鈴鹿医療", "科学大学"],
    "大阪医科薬科大学": ["大阪医科", "薬科大学"],
    "甲南女子大学": ["甲南女子", "大学"],
    "大阪電気通信大学": ["大阪電気", "通信大学"],
    "桃山学院大学": ["桃山学院", "大学"],
    "神戸親和大学": ["神戸親和", "大学"],
    "広島工業大学": ["広島工業", "大学"],
    "ノートルダム清心女子大学": ["ノートルダム", "清心女子大学"],
    "環太平洋大学": ["環太平洋", "大学"],
    "倉敷芸術科学大学": ["倉敷芸術", "科学大学"],
    "徳島文理大学": ["徳島文理", "大学"],
    "高知工科大学": ["高知工科", "大学"],
    "中村学園大学": ["中村学園", "大学"],
    "九州栄養福祉大学": ["九州栄養", "福祉大学"],
    "九州共立大学": ["九州共立", "大学"],
    "九州国際大学": ["九州国際", "大学"],
    "長崎国際大学": ["長崎国際", "大学"],
    "活水女子大学": ["活水女子", "大学"],
    "日本文理大学": ["日本文理", "大学"],
    "宮崎産業経営大学": ["宮崎産業", "経営大学"],
    "崇城大学": ["崇城", "大学"],
    "志學館大学": ["志學館", "大学"]
  };

  const SEMANTIC_BOUNDARIES = [
    "国際", "産業", "経済", "商科", "理工", "芸術", "美術", "音楽",
    "体育", "福祉", "医療", "看護", "薬科", "教育", "情報", "都市",
    "観光", "農林", "水産", "女子", "学院", "学園", "大学"
  ];

  // ③ 全国版（136校：国立30・公立25・私立81）
  const NATIONAL_UNIVERSITIES = [
    { id: 1, name: "北海道大学", type: "国立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 2, name: "東北大学", type: "国立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 3, name: "弘前大学", type: "国立", region: "北海道・東北", prefecture: "青森県", note: "" },
    { id: 4, name: "岩手大学", type: "国立", region: "北海道・東北", prefecture: "岩手県", note: "" },
    { id: 5, name: "秋田大学", type: "国立", region: "北海道・東北", prefecture: "秋田県", note: "" },
    { id: 6, name: "山形大学", type: "国立", region: "北海道・東北", prefecture: "山形県", note: "" },
    { id: 7, name: "福島大学", type: "国立", region: "北海道・東北", prefecture: "福島県", note: "" },
    { id: 8, name: "筑波大学", type: "国立", region: "関東", prefecture: "茨城県", note: "" },
    { id: 9, name: "千葉大学", type: "国立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 10, name: "東京大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 11, name: "東京科学大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 12, name: "東京外国語大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 13, name: "東京学芸大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 14, name: "一橋大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 15, name: "横浜国立大学", type: "国立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 16, name: "新潟大学", type: "国立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 17, name: "金沢大学", type: "国立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 18, name: "信州大学", type: "国立", region: "甲信越・北陸", prefecture: "長野県", note: "" },
    { id: 19, name: "静岡大学", type: "国立", region: "東海", prefecture: "静岡県", note: "" },
    { id: 20, name: "名古屋大学", type: "国立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 21, name: "名古屋工業大学", type: "国立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 22, name: "京都大学", type: "国立", region: "関西", prefecture: "京都府", note: "" },
    { id: 23, name: "大阪大学", type: "国立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 24, name: "神戸大学", type: "国立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 25, name: "岡山大学", type: "国立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 26, name: "広島大学", type: "国立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 27, name: "徳島大学", type: "国立", region: "中国・四国", prefecture: "徳島県", note: "" },
    { id: 28, name: "九州大学", type: "国立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 29, name: "熊本大学", type: "国立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 30, name: "鹿児島大学", type: "国立", region: "九州・沖縄", prefecture: "鹿児島県", note: "" },

    { id: 31, name: "札幌市立大学", type: "公立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 32, name: "釧路公立大学", type: "公立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 33, name: "青森公立大学", type: "公立", region: "北海道・東北", prefecture: "青森県", note: "" },
    { id: 34, name: "岩手県立大学", type: "公立", region: "北海道・東北", prefecture: "岩手県", note: "" },
    { id: 35, name: "宮城大学", type: "公立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 36, name: "秋田県立大学", type: "公立", region: "北海道・東北", prefecture: "秋田県", note: "" },
    { id: 37, name: "国際教養大学", type: "公立", region: "北海道・東北", prefecture: "秋田県", note: "" },
    { id: 38, name: "会津大学", type: "公立", region: "北海道・東北", prefecture: "福島県", note: "" },
    { id: 39, name: "前橋工科大学", type: "公立", region: "関東", prefecture: "群馬県", note: "" },
    { id: 40, name: "東京都立大学", type: "公立", region: "関東", prefecture: "東京都", note: "" },
    { id: 41, name: "横浜市立大学", type: "公立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 42, name: "長野大学", type: "公立", region: "甲信越・北陸", prefecture: "長野県", note: "" },
    { id: 43, name: "金沢美術工芸大学", type: "公立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 44, name: "福井県立大学", type: "公立", region: "甲信越・北陸", prefecture: "福井県", note: "" },
    { id: 45, name: "静岡県立大学", type: "公立", region: "東海", prefecture: "静岡県", note: "" },
    { id: 46, name: "名古屋市立大学", type: "公立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 47, name: "滋賀県立大学", type: "公立", region: "関西", prefecture: "滋賀県", note: "" },
    { id: 48, name: "京都府立大学", type: "公立", region: "関西", prefecture: "京都府", note: "" },
    { id: 49, name: "大阪公立大学", type: "公立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 50, name: "神戸市外国語大学", type: "公立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 51, name: "兵庫県立大学", type: "公立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 52, name: "奈良県立大学", type: "公立", region: "関西", prefecture: "奈良県", note: "" },
    { id: 53, name: "岡山県立大学", type: "公立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 54, name: "広島市立大学", type: "公立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 55, name: "北九州市立大学", type: "公立", region: "九州・沖縄", prefecture: "福岡県", note: "" },

    { id: 56, name: "早稲田大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 57, name: "慶應義塾大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 58, name: "明治大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 59, name: "青山学院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 60, name: "立教大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 61, name: "中央大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 62, name: "法政大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 63, name: "学習院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 64, name: "上智大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 65, name: "国際基督教大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 66, name: "東京理科大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 67, name: "日本大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 68, name: "東洋大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 69, name: "駒澤大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 70, name: "専修大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 71, name: "成蹊大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 72, name: "成城大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 73, name: "明治学院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 74, name: "武蔵大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 75, name: "國學院大學", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 76, name: "津田塾大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 77, name: "日本女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 78, name: "東京女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 79, name: "昭和女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 80, name: "芝浦工業大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 81, name: "東京都市大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 82, name: "東京電機大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 83, name: "工学院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 84, name: "順天堂大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 85, name: "千葉工業大学", type: "私立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 86, name: "同志社大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 87, name: "立命館大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 88, name: "関西大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 89, name: "関西学院大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 90, name: "京都産業大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 91, name: "近畿大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 92, name: "甲南大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 93, name: "龍谷大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 94, name: "京都女子大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 95, name: "同志社女子大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 96, name: "武庫川女子大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 97, name: "神戸女学院大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 98, name: "大阪工業大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 99, name: "大阪芸術大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 100, name: "京都芸術大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 101, name: "関西外国語大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 102, name: "大阪経済大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 103, name: "神戸学院大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 104, name: "摂南大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 105, name: "追手門学院大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 106, name: "北海学園大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 107, name: "北星学園大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 108, name: "酪農学園大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 109, name: "北海道科学大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 110, name: "東北学院大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 111, name: "東北福祉大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 112, name: "東北工業大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 113, name: "宮城学院女子大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 114, name: "新潟医療福祉大学", type: "私立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 115, name: "金沢工業大学", type: "私立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 116, name: "金沢星稜大学", type: "私立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 117, name: "北陸大学", type: "私立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 118, name: "別府大学", type: "私立", region: "九州・沖縄", prefecture: "大分県", note: "" },
    { id: 119, name: "南山大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 120, name: "名城大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 121, name: "中京大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 122, name: "愛知大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 123, name: "愛知学院大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 124, name: "岡山理科大学", type: "私立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 125, name: "広島修道大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 126, name: "広島経済大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 127, name: "松山大学", type: "私立", region: "中国・四国", prefecture: "愛媛県", note: "" },
    { id: 128, name: "四国学院大学", type: "私立", region: "中国・四国", prefecture: "香川県", note: "" },
    { id: 129, name: "西南学院大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 130, name: "福岡大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 131, name: "久留米大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 132, name: "九州産業大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 133, name: "福岡工業大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 134, name: "崇城大学", type: "私立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 135, name: "熊本学園大学", type: "私立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 136, name: "沖縄国際大学", type: "私立", region: "九州・沖縄", prefecture: "沖縄県", note: "" }
  ];

  // ① 西日本版（東海〜九州・沖縄：136校・国立30・公立25・私立81・都道府県コード順）
  // ※ 香川県立保健医療大学・阪南大学を除外し、崇城大学・志學館大学を追加して県コード順に調整
  const WEST_UNIVERSITIES = [
    // 国立（30）
    { id: 1, name: "岐阜大学", type: "国立", region: "東海", prefecture: "岐阜県", note: "" },
    { id: 2, name: "静岡大学", type: "国立", region: "東海", prefecture: "静岡県", note: "" },
    { id: 3, name: "名古屋大学", type: "国立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 4, name: "名古屋工業大学", type: "国立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 5, name: "三重大学", type: "国立", region: "東海", prefecture: "三重県", note: "" },
    { id: 6, name: "滋賀大学", type: "国立", region: "関西", prefecture: "滋賀県", note: "" },
    { id: 7, name: "京都大学", type: "国立", region: "関西", prefecture: "京都府", note: "" },
    { id: 8, name: "京都工芸繊維大学", type: "国立", region: "関西", prefecture: "京都府", note: "" },
    { id: 9, name: "大阪大学", type: "国立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 10, name: "神戸大学", type: "国立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 11, name: "奈良教育大学", type: "国立", region: "関西", prefecture: "奈良県", note: "" },
    { id: 12, name: "和歌山大学", type: "国立", region: "関西", prefecture: "和歌山県", note: "" },
    { id: 13, name: "鳥取大学", type: "国立", region: "中国・四国", prefecture: "鳥取県", note: "" },
    { id: 14, name: "島根大学", type: "国立", region: "中国・四国", prefecture: "島根県", note: "" },
    { id: 15, name: "岡山大学", type: "国立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 16, name: "広島大学", type: "国立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 17, name: "山口大学", type: "国立", region: "中国・四国", prefecture: "山口県", note: "" },
    { id: 18, name: "徳島大学", type: "国立", region: "中国・四国", prefecture: "徳島県", note: "" },
    { id: 19, name: "鳴門教育大学", type: "国立", region: "中国・四国", prefecture: "徳島県", note: "" },
    { id: 20, name: "香川大学", type: "国立", region: "中国・四国", prefecture: "香川県", note: "" },
    { id: 21, name: "愛媛大学", type: "国立", region: "中国・四国", prefecture: "愛媛県", note: "" },
    { id: 22, name: "高知大学", type: "国立", region: "中国・四国", prefecture: "高知県", note: "" },
    { id: 23, name: "九州大学", type: "国立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 24, name: "佐賀大学", type: "国立", region: "九州・沖縄", prefecture: "佐賀県", note: "" },
    { id: 25, name: "長崎大学", type: "国立", region: "九州・沖縄", prefecture: "長崎県", note: "" },
    { id: 26, name: "熊本大学", type: "国立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 27, name: "大分大学", type: "国立", region: "九州・沖縄", prefecture: "大分県", note: "" },
    { id: 28, name: "宮崎大学", type: "国立", region: "九州・沖縄", prefecture: "宮崎県", note: "" },
    { id: 29, name: "鹿児島大学", type: "国立", region: "九州・沖縄", prefecture: "鹿児島県", note: "" },
    { id: 30, name: "琉球大学", type: "国立", region: "九州・沖縄", prefecture: "沖縄県", note: "" },

    // 公立（25）
    { id: 31, name: "静岡県立大学", type: "公立", region: "東海", prefecture: "静岡県", note: "" },
    { id: 32, name: "名古屋市立大学", type: "公立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 33, name: "愛知県立大学", type: "公立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 34, name: "三重県立大学", type: "公立", region: "東海", prefecture: "三重県", note: "" },
    { id: 35, name: "滋賀県立大学", type: "公立", region: "関西", prefecture: "滋賀県", note: "" },
    { id: 36, name: "京都府立大学", type: "公立", region: "関西", prefecture: "京都府", note: "" },
    { id: 37, name: "京都市立芸術大学", type: "公立", region: "関西", prefecture: "京都府", note: "" },
    { id: 38, name: "大阪公立大学", type: "公立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 39, name: "神戸市外国語大学", type: "公立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 40, name: "兵庫県立大学", type: "公立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 41, name: "奈良県立大学", type: "公立", region: "関西", prefecture: "奈良県", note: "" },
    { id: 42, name: "和歌山県立医科大学", type: "公立", region: "関西", prefecture: "和歌山県", note: "" },
    { id: 43, name: "公立鳥取環境大学", type: "公立", region: "中国・四国", prefecture: "鳥取県", note: "" },
    { id: 44, name: "島根県立大学", type: "公立", region: "中国・四国", prefecture: "島根県", note: "" },
    { id: 45, name: "岡山県立大学", type: "公立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 46, name: "広島市立大学", type: "公立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 47, name: "下関市立大学", type: "公立", region: "中国・四国", prefecture: "山口県", note: "" },
    { id: 48, name: "山口県立大学", type: "公立", region: "中国・四国", prefecture: "山口県", note: "" },
    { id: 49, name: "周南公立大学", type: "公立", region: "中国・四国", prefecture: "山口県", note: "" },
    { id: 50, name: "高知県立大学", type: "公立", region: "中国・四国", prefecture: "高知県", note: "" },
    { id: 51, name: "北九州市立大学", type: "公立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 52, name: "福岡県立大学", type: "公立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 53, name: "長崎県立大学", type: "公立", region: "九州・沖縄", prefecture: "長崎県", note: "" },
    { id: 54, name: "熊本県立大学", type: "公立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 55, name: "名桜大学", type: "公立", region: "九州・沖縄", prefecture: "沖縄県", note: "" },

    // 私立（81）
    { id: 56, name: "岐阜聖徳学園大学", type: "私立", region: "東海", prefecture: "岐阜県", note: "" },
    { id: 57, name: "常葉大学", type: "私立", region: "東海", prefecture: "静岡県", note: "" },
    { id: 58, name: "南山大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 59, name: "名城大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 60, name: "中京大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 61, name: "愛知大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 62, name: "愛知学院大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 63, name: "藤田医科大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 64, name: "椙山女学園大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 65, name: "金城学院大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 66, name: "中部大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 67, name: "豊田工業大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 68, name: "大同大学", type: "私立", region: "東海", prefecture: "愛知県", note: "" },
    { id: 69, name: "鈴鹿医療科学大学", type: "私立", region: "東海", prefecture: "三重県", note: "" },
    { id: 70, name: "同志社大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 71, name: "立命館大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 72, name: "京都産業大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 73, name: "龍谷大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 74, name: "京都女子大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 75, name: "同志社女子大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 76, name: "京都芸術大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 77, name: "京都橘大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 78, name: "佛教大学", type: "私立", region: "関西", prefecture: "京都府", note: "" },
    { id: 79, name: "関西大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 80, name: "近畿大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 81, name: "大阪工業大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 82, name: "大阪芸術大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 83, name: "関西外国語大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 84, name: "大阪経済大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 85, name: "摂南大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 86, name: "追手門学院大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 87, name: "大和大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 88, name: "大阪医科薬科大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 89, name: "関西医科大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 90, name: "大阪電気通信大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 91, name: "桃山学院大学", type: "私立", region: "関西", prefecture: "大阪府", note: "" },
    { id: 92, name: "関西学院大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 93, name: "甲南大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 94, name: "武庫川女子大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 95, name: "神戸女学院大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 96, name: "神戸学院大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 97, name: "兵庫医科大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 98, name: "甲南女子大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 99, name: "神戸親和大学", type: "私立", region: "関西", prefecture: "兵庫県", note: "" },
    { id: 100, name: "奈良大学", type: "私立", region: "関西", prefecture: "奈良県", note: "" },
    { id: 101, name: "天理大学", type: "私立", region: "関西", prefecture: "奈良県", note: "" },
    { id: 102, name: "岡山理科大学", type: "私立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 103, name: "ノートルダム清心女子大学", type: "私立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 104, name: "就実大学", type: "私立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 105, name: "環太平洋大学", type: "私立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 106, name: "倉敷芸術科学大学", type: "私立", region: "中国・四国", prefecture: "岡山県", note: "" },
    { id: 107, name: "広島修道大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 108, name: "広島経済大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 109, name: "安田女子大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 110, name: "広島工業大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 111, name: "福山大学", type: "私立", region: "中国・四国", prefecture: "広島県", note: "" },
    { id: 112, name: "徳島文理大学", type: "私立", region: "中国・四国", prefecture: "徳島県", note: "" },
    { id: 113, name: "四国学院大学", type: "私立", region: "中国・四国", prefecture: "香川県", note: "" },
    { id: 114, name: "松山大学", type: "私立", region: "中国・四国", prefecture: "愛媛県", note: "" },
    { id: 115, name: "高知工科大学", type: "私立", region: "中国・四国", prefecture: "高知県", note: "" },
    { id: 116, name: "西南学院大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 117, name: "福岡大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 118, name: "久留米大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 119, name: "九州産業大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 120, name: "福岡工業大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 121, name: "中村学園大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 122, name: "産業医科大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 123, name: "九州栄養福祉大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 124, name: "九州共立大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 125, name: "九州国際大学", type: "私立", region: "九州・沖縄", prefecture: "福岡県", note: "" },
    { id: 126, name: "長崎国際大学", type: "私立", region: "九州・沖縄", prefecture: "長崎県", note: "" },
    { id: 127, name: "活水女子大学", type: "私立", region: "九州・沖縄", prefecture: "長崎県", note: "" },
    { id: 128, name: "西九州大学", type: "私立", region: "九州・沖縄", prefecture: "佐賀県", note: "" },
    { id: 129, name: "崇城大学", type: "私立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 130, name: "熊本学園大学", type: "私立", region: "九州・沖縄", prefecture: "熊本県", note: "" },
    { id: 131, name: "別府大学", type: "私立", region: "九州・沖縄", prefecture: "大分県", note: "" },
    { id: 132, name: "立命館アジア太平洋大学", type: "私立", region: "九州・沖縄", prefecture: "大分県", note: "" },
    { id: 133, name: "日本文理大学", type: "私立", region: "九州・沖縄", prefecture: "大分県", note: "" },
    { id: 134, name: "宮崎産業経営大学", type: "私立", region: "九州・沖縄", prefecture: "宮崎県", note: "" },
    { id: 135, name: "志學館大学", type: "私立", region: "九州・沖縄", prefecture: "鹿児島県", note: "" },
    { id: 136, name: "沖縄国際大学", type: "私立", region: "九州・沖縄", prefecture: "沖縄県", note: "" }
  ];

  // ② 東日本版（北海道・東北・関東・甲信越・北陸：136校・国立30・公立25・私立81・都道府県コード順）
  // ※ 室蘭工業大学を除外し、信州大学を追加・県コード順に整理
  const EAST_UNIVERSITIES = [
    // 国立（30）
    { id: 1, name: "北海道大学", type: "国立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 2, name: "小樽商科大学", type: "国立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 3, name: "帯広畜産大学", type: "国立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 4, name: "旭川医科大学", type: "国立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 5, name: "北見工業大学", type: "国立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 6, name: "弘前大学", type: "国立", region: "北海道・東北", prefecture: "青森県", note: "" },
    { id: 7, name: "岩手大学", type: "国立", region: "北海道・東北", prefecture: "岩手県", note: "" },
    { id: 8, name: "東北大学", type: "国立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 9, name: "秋田大学", type: "国立", region: "北海道・東北", prefecture: "秋田県", note: "" },
    { id: 10, name: "山形大学", type: "国立", region: "北海道・東北", prefecture: "山形県", note: "" },
    { id: 11, name: "福島大学", type: "国立", region: "北海道・東北", prefecture: "福島県", note: "" },
    { id: 12, name: "茨城大学", type: "国立", region: "関東", prefecture: "茨城県", note: "" },
    { id: 13, name: "筑波大学", type: "国立", region: "関東", prefecture: "茨城県", note: "" },
    { id: 14, name: "宇都宮大学", type: "国立", region: "関東", prefecture: "栃木県", note: "" },
    { id: 15, name: "群馬大学", type: "国立", region: "関東", prefecture: "群馬県", note: "" },
    { id: 16, name: "千葉大学", type: "国立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 17, name: "東京大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 18, name: "東京科学大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 19, name: "東京外国語大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 20, name: "東京学芸大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 21, name: "東京農工大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 22, name: "東京芸術大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 23, name: "電気通信大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 24, name: "一橋大学", type: "国立", region: "関東", prefecture: "東京都", note: "" },
    { id: 25, name: "横浜国立大学", type: "国立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 26, name: "新潟大学", type: "国立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 27, name: "長岡技術科学大学", type: "国立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 28, name: "富山大学", type: "国立", region: "甲信越・北陸", prefecture: "富山県", note: "" },
    { id: 29, name: "金沢大学", type: "国立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 30, name: "信州大学", type: "国立", region: "甲信越・北陸", prefecture: "長野県", note: "" },

    // 公立（25）
    { id: 31, name: "札幌市立大学", type: "公立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 32, name: "釧路公立大学", type: "公立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 33, name: "公立はこだて未来大学", type: "公立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 34, name: "青森公立大学", type: "公立", region: "北海道・東北", prefecture: "青森県", note: "" },
    { id: 35, name: "岩手県立大学", type: "公立", region: "北海道・東北", prefecture: "岩手県", note: "" },
    { id: 36, name: "宮城大学", type: "公立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 37, name: "秋田県立大学", type: "公立", region: "北海道・東北", prefecture: "秋田県", note: "" },
    { id: 38, name: "国際教養大学", type: "公立", region: "北海道・東北", prefecture: "秋田県", note: "" },
    { id: 39, name: "山形県立保健医療大学", type: "公立", region: "北海道・東北", prefecture: "山形県", note: "" },
    { id: 40, name: "会津大学", type: "公立", region: "北海道・東北", prefecture: "福島県", note: "" },
    { id: 41, name: "高崎経済大学", type: "公立", region: "関東", prefecture: "群馬県", note: "" },
    { id: 42, name: "前橋工科大学", type: "公立", region: "関東", prefecture: "群馬県", note: "" },
    { id: 43, name: "群馬県立女子大学", type: "公立", region: "関東", prefecture: "群馬県", note: "" },
    { id: 44, name: "埼玉県立大学", type: "公立", region: "関東", prefecture: "埼玉県", note: "" },
    { id: 45, name: "千葉県立保健医療大学", type: "公立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 46, name: "東京都立大学", type: "公立", region: "関東", prefecture: "東京都", note: "" },
    { id: 47, name: "横浜市立大学", type: "公立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 48, name: "山梨県立大学", type: "公立", region: "甲信越・北陸", prefecture: "山梨県", note: "" },
    { id: 49, name: "都留文科大学", type: "公立", region: "甲信越・北陸", prefecture: "山梨県", note: "" },
    { id: 50, name: "長野大学", type: "公立", region: "甲信越・北陸", prefecture: "長野県", note: "" },
    { id: 51, name: "公立諏訪東京理科大学", type: "公立", region: "甲信越・北陸", prefecture: "長野県", note: "" },
    { id: 52, name: "富山県立大学", type: "公立", region: "甲信越・北陸", prefecture: "富山県", note: "" },
    { id: 53, name: "金沢美術工芸大学", type: "公立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 54, name: "福井県立大学", type: "公立", region: "甲信越・北陸", prefecture: "福井県", note: "" },
    { id: 55, name: "敦賀市立看護大学", type: "公立", region: "甲信越・北陸", prefecture: "福井県", note: "" },

    // 私立（81・県コード順）
    { id: 56, name: "北海学園大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 57, name: "北星学園大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 58, name: "酪農学園大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 59, name: "北海道科学大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 60, name: "札幌大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 61, name: "千歳科学技術大学", type: "私立", region: "北海道・東北", prefecture: "北海道", note: "" },
    { id: 62, name: "青森大学", type: "私立", region: "北海道・東北", prefecture: "青森県", note: "" },
    { id: 63, name: "石巻専修大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 64, name: "東北学院大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 65, name: "東北福祉大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 66, name: "東北工業大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 67, name: "宮城学院女子大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 68, name: "東北医科薬科大学", type: "私立", region: "北海道・東北", prefecture: "宮城県", note: "" },
    { id: 69, name: "東日本国際大学", type: "私立", region: "北海道・東北", prefecture: "福島県", note: "" },
    { id: 70, name: "獨協医科大学", type: "私立", region: "関東", prefecture: "栃木県", note: "" },
    { id: 71, name: "埼玉工業大学", type: "私立", region: "関東", prefecture: "埼玉県", note: "" },
    { id: 72, name: "獨協大学", type: "私立", region: "関東", prefecture: "埼玉県", note: "" },
    { id: 73, name: "文教大学", type: "私立", region: "関東", prefecture: "埼玉県", note: "" },
    { id: 74, name: "城西大学", type: "私立", region: "関東", prefecture: "埼玉県", note: "" },
    { id: 75, name: "千葉工業大学", type: "私立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 76, name: "千葉商科大学", type: "私立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 77, name: "麗澤大学", type: "私立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 78, name: "神田外語大学", type: "私立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 79, name: "淑徳大学", type: "私立", region: "関東", prefecture: "千葉県", note: "" },
    { id: 80, name: "早稲田大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 81, name: "慶應義塾大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 82, name: "明治大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 83, name: "青山学院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 84, name: "立教大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 85, name: "中央大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 86, name: "法政大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 87, name: "学習院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 88, name: "上智大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 89, name: "国際基督教大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 90, name: "東京理科大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 91, name: "日本大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 92, name: "東洋大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 93, name: "駒澤大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 94, name: "専修大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 95, name: "成蹊大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 96, name: "成城大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 97, name: "明治学院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 98, name: "武蔵大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 99, name: "國學院大學", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 100, name: "津田塾大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 101, name: "日本女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 102, name: "東京女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 103, name: "昭和女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 104, name: "芝浦工業大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 105, name: "東京都市大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 106, name: "東京電機大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 107, name: "工学院大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 108, name: "順天堂大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 109, name: "東京国際大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 110, name: "大東文化大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 111, name: "亜細亜大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 112, name: "拓殖大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 113, name: "国士舘大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 114, name: "帝京大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 115, name: "明星大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 116, name: "玉川大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 117, name: "創価大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 118, name: "桜美林大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 119, name: "東京農業大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 120, name: "白百合女子大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 121, name: "北里大学", type: "私立", region: "関東", prefecture: "東京都", note: "" },
    { id: 122, name: "東海大学", type: "私立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 123, name: "関東学院大学", type: "私立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 124, name: "神奈川大学", type: "私立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 125, name: "フェリス女学院大学", type: "私立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 126, name: "横浜薬科大学", type: "私立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 127, name: "洗足学園音楽大学", type: "私立", region: "関東", prefecture: "神奈川県", note: "" },
    { id: 128, name: "敬和学園大学", type: "私立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 129, name: "新潟工科大学", type: "私立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 130, name: "新潟医療福祉大学", type: "私立", region: "甲信越・北陸", prefecture: "新潟県", note: "" },
    { id: 131, name: "金沢工業大学", type: "私立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 132, name: "金沢星稜大学", type: "私立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 133, name: "北陸大学", type: "私立", region: "甲信越・北陸", prefecture: "石川県", note: "" },
    { id: 134, name: "福井工業大学", type: "私立", region: "甲信越・北陸", prefecture: "福井県", note: "" },
    { id: 135, name: "山梨学院大学", type: "私立", region: "甲信越・北陸", prefecture: "山梨県", note: "" },
    { id: 136, name: "松本大学", type: "私立", region: "甲信越・北陸", prefecture: "長野県", note: "" }
  ];

  const EDITION_META = {
    national: {
      key: "national",
      label: "全国版",
      shortLabel: "全国版（136校）",
      description: "全国実在136大学（国立30・公立25・私立81）"
    },
    west: {
      key: "west",
      label: "西日本版",
      shortLabel: "西日本版（136校）",
      description: "東海〜九州・沖縄136大学（国立30・公立25・私立81・各府県1校以上）"
    },
    east: {
      key: "east",
      label: "東日本版",
      shortLabel: "東日本版（136校）",
      description: "北海道・東北・関東・甲信越・北陸136大学（国立30・公立25・私立81・各道県1校以上）"
    }
  };

  function normalizeEdition(editionKey) {
    if (editionKey === "west" || editionKey === "east" || editionKey === "national") {
      return editionKey;
    }
    return "national";
  }

  function getUniversitiesByEdition(editionKey) {
    const key = normalizeEdition(editionKey);
    if (key === "west") return WEST_UNIVERSITIES.slice();
    if (key === "east") return EAST_UNIVERSITIES.slice();
    return NATIONAL_UNIVERSITIES.slice();
  }

  function getPrefectureRank(prefecture) {
    const idx = PREFECTURE_ORDER.indexOf(prefecture);
    return idx === -1 ? PREFECTURE_ORDER.length : idx;
  }

  function getRegionRank(region) {
    const idx = REGION_ORDER.indexOf(region);
    return idx === -1 ? REGION_ORDER.length : idx;
  }

  function getSortedUniversitiesByType(editionKey) {
    const sourceList = getUniversitiesByEdition(editionKey);
    const types = ["国立", "公立", "私立"];
    let seq = 1;

    return types.map((typeName) => {
      const sorted = sourceList
        .filter((u) => u.type === typeName)
        .slice()
        .sort((a, b) => {
          const pDiff = getPrefectureRank(a.prefecture) - getPrefectureRank(b.prefecture);
          if (pDiff !== 0) return pDiff;
          const rDiff = getRegionRank(a.region) - getRegionRank(b.region);
          if (rDiff !== 0) return rDiff;
          return a.id - b.id;
        })
        .map((u) => ({
          ...u,
          displayNumber: seq++
        }));

      return {
        typeName,
        list: sorted
      };
    });
  }

  /**
   * 7文字以上の大学名を「右列 → 左列」の2列縦書きにし、
   * 末尾の「大学」を分断せず左列下端に揃えるための分割情報を返します。
   */
  function splitLongUniversityName(name) {
    const str = String(name || "").trim();
    const charCount = [...str].length;

    if (charCount < LONG_NAME_THRESHOLD) {
      return { isTwoCol: false, rightText: str, leftText: "" };
    }

    if (MANUAL_LAYOUT_OVERRIDES[str]) {
      const [rightText, leftText] = MANUAL_LAYOUT_OVERRIDES[str];
      return { isTwoCol: true, rightText, leftText };
    }

    if (str.endsWith("大学") && charCount > 2) {
      const stem = str.slice(0, -2);
      const stemChars = [...stem];
      let splitIdx = -1;

      for (const boundary of SEMANTIC_BOUNDARIES) {
        if (boundary === "大学") continue;
        const idx = stem.indexOf(boundary);
        if (idx >= 2 && idx < stem.length) {
          const leftLenWithUniv = [...stem.slice(idx)].length + 2;
          if (leftLenWithUniv <= 6) {
            splitIdx = idx;
            break;
          }
        }
      }

      if (splitIdx === -1) {
        const leftStemCount = stemChars.length >= 6 ? 2 : 1;
        splitIdx = Math.max(2, stemChars.length - leftStemCount);
      }

      return {
        isTwoCol: true,
        rightText: stemChars.slice(0, splitIdx).join(""),
        leftText: stemChars.slice(splitIdx).join("") + "大学"
      };
    }

    const chars = [...str];
    const mid = Math.ceil(chars.length / 2);
    return {
      isTwoCol: true,
      rightText: chars.slice(0, mid).join(""),
      leftText: chars.slice(mid).join("")
    };
  }

  global.UniversityMahjongData = {
    LONG_NAME_THRESHOLD,
    EDITION_META,
    NATIONAL_UNIVERSITIES,
    WEST_UNIVERSITIES,
    EAST_UNIVERSITIES,
    MANUAL_LAYOUT_OVERRIDES,
    normalizeEdition,
    getUniversitiesByEdition,
    getSortedUniversitiesByType,
    splitLongUniversityName
  };
})(window);
