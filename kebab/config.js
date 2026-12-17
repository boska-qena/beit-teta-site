/* مطعم كبابجي ابويس — إعدادات صفحات الكاشير والمدير.
   سيرفر مستقل تمامًا عن بيت تيتا: مشروع Apps Script وجوجل شيت خاصين بالمطعم ده،
   فالأوردرات والمنيو والأرقام السرية والأجهزة ملهاش أي علاقة ببيت تيتا. */
window.TETA_CONFIG = { api: "https://script.google.com/macros/s/AKfycbyKtHURzkUxufNqN9TXZ6-6v2hsORgbD6yckUdSy_RRPg1QAvW28530m3NCBlngZhsUZw/exec" };

/* منيو البداية: قسم واحد فاضي، والمدير يضيف أصنافه وأسعاره من اللوحة. */
window.TETA_SEED = {
  cats: [
    { id: "grill", label: "المشويات", hidden: false },
    { id: "sides", label: "الطواجن والإضافات", hidden: false },
    { id: "drinks", label: "مشروبات", hidden: false }
  ],
  items: [],
  settings: { name: "كبابجي ابويس", rate: 7, lat: 26.1551, lon: 32.7165 },
  saved: []
};
