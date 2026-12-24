// ค่าโภชนาการทั้งหมดเป็นค่าประมาณต่อ 1 หน่วยบริโภค ใช้เพื่อช่วยตัดสินใจ ไม่ใช่คำแนะนำทางการแพทย์

const USDA = {
  sourceName: 'USDA FoodData Central (SR Legacy)',
  sourceUrl: 'https://fdc.nal.usda.gov/',
};

// [ชื่อ, kcal, โปรตีน, คาร์บ, ไขมัน] ต่อ 100 กรัม
export const ingredients = (
  [
    ['ข้าวสวย', 130, 2.69, 28.17, 0.28],
    ['เส้นก๋วยเตี๋ยว (สุก)', 108, 1.79, 24.01, 0.2],
    ['อกไก่ไม่มีหนัง (ดิบ)', 120, 22.5, 0, 2.62],
    ['สะโพกไก่ไม่มีหนัง (ดิบ)', 121, 19.66, 0, 4.12],
    ['หมูสับ (ดิบ)', 263, 16.88, 0, 21.19],
    ['สันในหมู (ดิบ)', 109, 20.95, 0, 2.17],
    ['เนื้อวัวบดไขมัน 10% (ดิบ)', 176, 20, 0, 10],
    ['ปลาแซลมอน (ดิบ)', 208, 20.42, 0, 13.42],
    ['กุ้ง (ดิบ)', 85, 20.1, 0, 0.51],
    ['ไข่ไก่', 143, 12.56, 0.72, 9.51],
    ['เต้าหู้อ่อน', 61, 7.17, 1.18, 3.69],
    ['กะหล่ำปลี', 25, 1.28, 5.8, 0.1],
    ['ผักกาดหอม', 15, 1.36, 2.87, 0.15],
    ['บรอกโคลี', 34, 2.82, 6.64, 0.37],
    ['แครอท', 41, 0.93, 9.58, 0.24],
    ['มะเขือเทศ', 18, 0.88, 3.89, 0.2],
    ['แตงกวา', 15, 0.65, 3.63, 0.11],
    ['กระเทียม', 149, 6.36, 33.06, 0.5],
    ['ถั่วลิสง', 567, 25.8, 16.13, 49.24],
    ['น้ำมันถั่วเหลือง', 884, 0, 0, 100],
    ['น้ำตาลทราย', 387, 0, 99.98, 0],
    ['น้ำปลา', 35, 5.06, 3.64, 0.01],
    ['ซีอิ๊วขาว', 53, 8.14, 4.93, 0.57],
  ] as const
).map(([name, calories, protein, carbohydrates, fat]) => ({
  name,
  caloriesPer100g: calories,
  proteinPer100g: protein,
  carbohydratesPer100g: carbohydrates,
  fatPer100g: fat,
  ...USDA,
}));

interface SeedFood {
  name: string;
  servingSize: string;
  // มีอย่างใดอย่างหนึ่ง: ตัวเลขจากแหล่งอ้างอิง หรือรายการวัตถุดิบ (กรัม) ให้ระบบคำนวณ
  nutrition?: { calories: number; sourceName: string; sourceUrl: string };
  recipe?: Record<string, number>;
}

const SIAMHEALTH = {
  sourceName: 'siamhealth.net',
  sourceUrl:
    'https://www.siamhealth.net/public_html/Health/good_health_living/diet/calory-rice.html',
};
const KAPOOK = {
  sourceName: 'health.kapook.com',
  sourceUrl: 'https://health.kapook.com/view58233.html',
};
const MGR = {
  sourceName: 'MGR Online',
  sourceUrl: 'https://mgronline.com/infographic/detail/9590000024670',
};

export const categories: { name: string; foods: SeedFood[] }[] = [
  {
    name: 'อาหารจานเดียว',
    foods: [
      {
        name: 'ข้าวกะเพราไก่ไข่ดาว',
        servingSize: '1 จาน',
        nutrition: { calories: 630, ...SIAMHEALTH },
      },
      {
        name: 'ข้าวผัดกุ้ง',
        servingSize: '1 จาน',
        nutrition: {
          calories: 595,
          ...SIAMHEALTH,
          sourceName: 'siamhealth.net (ค่าของข้าวผัดกุ้งใส่ไข่)',
        },
      },
      {
        name: 'ข้าวมันไก่',
        servingSize: '1 จาน',
        nutrition: { calories: 596, ...SIAMHEALTH },
      },
      {
        name: 'ข้าวหมูทอดกระเทียม',
        servingSize: '1 จาน',
        nutrition: { calories: 525, ...SIAMHEALTH },
      },
    ],
  },
  {
    name: 'ก๋วยเตี๋ยว',
    foods: [
      {
        name: 'ก๋วยเตี๋ยวเรือ',
        servingSize: '1 ถ้วย',
        nutrition: {
          calories: 180,
          sourceName: 'kacdf.blogspot.com',
          sourceUrl: 'http://kacdf.blogspot.com/',
        },
      },
      {
        name: 'ราดหน้าหมู',
        servingSize: '1 จาน',
        nutrition: { calories: 397, ...KAPOOK },
      },
      {
        name: 'ผัดซีอิ๊วไก่',
        servingSize: '1 จาน',
        nutrition: {
          calories: 679,
          sourceName: 'vibharam.com (ค่าของผัดซีอิ๊วหมูใส่ไข่)',
          sourceUrl: 'https://vibharam.com/?p=4665',
        },
      },
    ],
  },
  {
    name: 'อาหารเบา ๆ',
    foods: [
      {
        name: 'ส้มตำไทย',
        servingSize: '1 จาน (ไม่ใส่ถั่ว)',
        nutrition: { calories: 55, ...MGR },
      },
      {
        name: 'ยำวุ้นเส้น',
        servingSize: '1 จาน',
        nutrition: { calories: 120, ...MGR },
      },
      {
        name: 'สลัดอกไก่',
        servingSize: '1 จาน (ไม่รวมน้ำสลัด)',
        recipe: {
          'อกไก่ไม่มีหนัง (ดิบ)': 120,
          ผักกาดหอม: 80,
          มะเขือเทศ: 60,
          แตงกวา: 50,
        },
      },
      {
        name: 'ต้มจืดเต้าหู้หมูสับ',
        servingSize: '1 ชาม',
        recipe: {
          เต้าหู้อ่อน: 120,
          'หมูสับ (ดิบ)': 60,
          กะหล่ำปลี: 80,
          น้ำปลา: 10,
        },
      },
    ],
  },
];
