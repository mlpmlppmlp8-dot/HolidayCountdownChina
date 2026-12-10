export interface BridgePlan {
  leaveDays: string[]; // YYYY-MM-DD dates recommended to take annual leave
  startDate: string; // Combined consecutive vacation start
  endDate: string; // Combined consecutive vacation end
  totalConsecutiveDays: number;
  ratio: number; // totalConsecutiveDays / leaveDays.length
  summary: string;
}

export interface HolidayItem {
  id: string;
  year: number;
  name: string;
  shortName: string;
  enName: string;
  startDate: string; // YYYY-MM-DD (Beijing UTC+8)
  endDate: string; // YYYY-MM-DD (Beijing UTC+8)
  totalDays: number;
  statutoryDays: number;
  makeupWorkdays: string[]; // YYYY-MM-DD
  official: boolean;
  sourceNote: string;
  lunarHint: string;
  bridgePlan: BridgePlan | null;
}

export const SUPPORTED_YEARS = [2025, 2026, 2027, 2028] as const;
export type SupportedYear = (typeof SUPPORTED_YEARS)[number];

const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 2025–2028 中国法定节假日与调休补班数据
 * 2025 / 2026 依据国务院办公厅正式放假通知（含 2024 年底修订后的 13 天法定节假日新规）
 * 2027 / 2028 依据《全国年节及纪念日放假办法》与农历节气推演（供提前规划参考）
 */
export const HOLIDAYS: HolidayItem[] = [
  // ===================== 2025 年（官方正式公布） =====================
  {
    id: '2025-new-year',
    year: 2025,
    name: '元旦',
    shortName: '元旦',
    enName: "New Year's Day",
    startDate: '2025-01-01',
    endDate: '2025-01-01',
    totalDays: 1,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: true,
    sourceNote: '国办发明电〔2024〕12号',
    lunarHint: '公历新年 · 免调休',
    bridgePlan: {
      leaveDays: ['2025-01-02', '2025-01-03'],
      startDate: '2025-01-01',
      endDate: '2025-01-05',
      totalConsecutiveDays: 5,
      ratio: 2.5,
      summary: '1月2日–3日请 2 天年假，拼出 5 天连休',
    },
  },
  {
    id: '2025-spring-festival',
    year: 2025,
    name: '春节',
    shortName: '春节',
    enName: 'Spring Festival',
    startDate: '2025-01-28',
    endDate: '2025-02-04',
    totalDays: 8,
    statutoryDays: 4,
    makeupWorkdays: ['2025-01-26', '2025-02-08'],
    official: true,
    sourceNote: '国办发明电〔2024〕12号',
    lunarHint: '乙巳蛇年 · 除夕至初七',
    bridgePlan: {
      leaveDays: ['2025-02-05', '2025-02-06', '2025-02-07', '2025-02-08'],
      startDate: '2025-01-28',
      endDate: '2025-02-09',
      totalConsecutiveDays: 13,
      ratio: 3.25,
      summary: '节后请 4 天年假，畅享 13 天超长春假',
    },
  },
  {
    id: '2025-qingming',
    year: 2025,
    name: '清明节',
    shortName: '清明',
    enName: 'Qingming Festival',
    startDate: '2025-04-04',
    endDate: '2025-04-06',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: true,
    sourceNote: '国办发明电〔2024〕12号',
    lunarHint: '仲春暮春之交 · 免调休',
    bridgePlan: {
      leaveDays: ['2025-03-31', '2025-04-01', '2025-04-02', '2025-04-03'],
      startDate: '2025-03-29',
      endDate: '2025-04-06',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '节前请 4 天年假，拼出 9 天踏青长假',
    },
  },
  {
    id: '2025-labor-day',
    year: 2025,
    name: '劳动节',
    shortName: '五一',
    enName: 'Labor Day',
    startDate: '2025-05-01',
    endDate: '2025-05-05',
    totalDays: 5,
    statutoryDays: 2,
    makeupWorkdays: ['2025-04-27'],
    official: true,
    sourceNote: '国办发明电〔2024〕12号',
    lunarHint: '五一黄金小长假 · 补班 1 天',
    bridgePlan: {
      leaveDays: ['2025-04-27', '2025-04-28', '2025-04-29', '2025-04-30'],
      startDate: '2025-04-26',
      endDate: '2025-05-05',
      totalConsecutiveDays: 10,
      ratio: 2.5,
      summary: '节前请 4 天年假，直接连休 10 天',
    },
  },
  {
    id: '2025-dragon-boat',
    year: 2025,
    name: '端午节',
    shortName: '端午',
    enName: 'Dragon Boat Festival',
    startDate: '2025-05-31',
    endDate: '2025-06-02',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: true,
    sourceNote: '国办发明电〔2024〕12号',
    lunarHint: '农历五月初五 · 免调休',
    bridgePlan: {
      leaveDays: ['2025-06-03', '2025-06-04', '2025-06-05', '2025-06-06'],
      startDate: '2025-05-31',
      endDate: '2025-06-08',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '6月3日–6日请 4 天年假，拼出 9 天连休',
    },
  },
  {
    id: '2025-national-midautumn',
    year: 2025,
    name: '国庆节 · 中秋节',
    shortName: '国庆中秋',
    enName: 'National Day & Mid-Autumn',
    startDate: '2025-10-01',
    endDate: '2025-10-08',
    totalDays: 8,
    statutoryDays: 4,
    makeupWorkdays: ['2025-09-28', '2025-10-11'],
    official: true,
    sourceNote: '国办发明电〔2024〕12号',
    lunarHint: '双节同庆 · 中秋为 10 月 6 日',
    bridgePlan: {
      leaveDays: ['2025-10-09', '2025-10-10', '2025-10-11'],
      startDate: '2025-10-01',
      endDate: '2025-10-12',
      totalConsecutiveDays: 12,
      ratio: 4.0,
      summary: '节后请 3 天年假，解锁 12 天金秋长假',
    },
  },

  // ===================== 2026 年（官方正式公布） =====================
  {
    id: '2026-new-year',
    year: 2026,
    name: '元旦',
    shortName: '元旦',
    enName: "New Year's Day",
    startDate: '2026-01-01',
    endDate: '2026-01-03',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: ['2026-01-04'],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '公历新年 · 1月4日补班',
    bridgePlan: {
      leaveDays: ['2025-12-29', '2025-12-30', '2025-12-31'],
      startDate: '2025-12-27',
      endDate: '2026-01-03',
      totalConsecutiveDays: 8,
      ratio: 2.67,
      summary: '跨年前请 3 天年假，连休 8 天',
    },
  },
  {
    id: '2026-spring-festival',
    year: 2026,
    name: '春节',
    shortName: '春节',
    enName: 'Spring Festival',
    startDate: '2026-02-15',
    endDate: '2026-02-23',
    totalDays: 9,
    statutoryDays: 4,
    makeupWorkdays: ['2026-02-14', '2026-02-28'],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '丙午马年 · 9 天超长年假',
    bridgePlan: {
      leaveDays: ['2026-02-24', '2026-02-25', '2026-02-26', '2026-02-27', '2026-02-28'],
      startDate: '2026-02-15',
      endDate: '2026-03-01',
      totalConsecutiveDays: 15,
      ratio: 3.0,
      summary: '节后请 5 天年假，直接连休 15 天',
    },
  },
  {
    id: '2026-qingming',
    year: 2026,
    name: '清明节',
    shortName: '清明',
    enName: 'Qingming Festival',
    startDate: '2026-04-04',
    endDate: '2026-04-06',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '周末连休 · 免调休',
    bridgePlan: {
      leaveDays: ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10'],
      startDate: '2026-04-04',
      endDate: '2026-04-12',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '4月7日–10日请 4 天年假，拼出 9 天春假',
    },
  },
  {
    id: '2026-labor-day',
    year: 2026,
    name: '劳动节',
    shortName: '五一',
    enName: 'Labor Day',
    startDate: '2026-05-01',
    endDate: '2026-05-05',
    totalDays: 5,
    statutoryDays: 2,
    makeupWorkdays: ['2026-05-09'],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '五一小长假 · 5月9日补班',
    bridgePlan: {
      leaveDays: ['2026-04-27', '2026-04-28', '2026-04-29', '2026-04-30'],
      startDate: '2026-04-25',
      endDate: '2026-05-05',
      totalConsecutiveDays: 11,
      ratio: 2.75,
      summary: '4月27日–30日请 4 天年假，连休 11 天',
    },
  },
  {
    id: '2026-dragon-boat',
    year: 2026,
    name: '端午节',
    shortName: '端午',
    enName: 'Dragon Boat Festival',
    startDate: '2026-06-19',
    endDate: '2026-06-21',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '周五连休 · 免调休',
    bridgePlan: {
      leaveDays: ['2026-06-15', '2026-06-16', '2026-06-17', '2026-06-18'],
      startDate: '2026-06-13',
      endDate: '2026-06-21',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '6月15日–18日请 4 天年假，连休 9 天',
    },
  },
  {
    id: '2026-mid-autumn',
    year: 2026,
    name: '中秋节',
    shortName: '中秋',
    enName: 'Mid-Autumn Festival',
    startDate: '2026-09-25',
    endDate: '2026-09-27',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '八月十五 · 与国庆仅隔 3 个工作日',
    bridgePlan: {
      leaveDays: ['2026-09-28', '2026-09-29', '2026-09-30'],
      startDate: '2026-09-25',
      endDate: '2026-10-07',
      totalConsecutiveDays: 13,
      ratio: 4.33,
      summary: '9月28日–30日请 3 天年假，打通中秋与国庆连休 13 天！',
    },
  },
  {
    id: '2026-national-day',
    year: 2026,
    name: '国庆节',
    shortName: '国庆',
    enName: 'National Day',
    startDate: '2026-10-01',
    endDate: '2026-10-07',
    totalDays: 7,
    statutoryDays: 3,
    makeupWorkdays: ['2026-09-20', '2026-10-10'],
    official: true,
    sourceNote: '国办发明电〔2025〕7号',
    lunarHint: '国庆黄金周 · 补班 2 天',
    bridgePlan: {
      leaveDays: ['2026-10-08', '2026-10-09', '2026-10-10'],
      startDate: '2026-10-01',
      endDate: '2026-10-11',
      totalConsecutiveDays: 11,
      ratio: 3.67,
      summary: '节后请 3 天年假，畅享 11 天黄金周',
    },
  },

  // ===================== 2027 年（按法定新规与农历推演） =====================
  {
    id: '2027-new-year',
    year: 2027,
    name: '元旦',
    shortName: '元旦',
    enName: "New Year's Day",
    startDate: '2027-01-01',
    endDate: '2027-01-03',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: false,
    sourceNote: '2027 法定新规推演 · 周五连休',
    lunarHint: '2027 开年首假 · 周五至周日免调休',
    bridgePlan: {
      leaveDays: ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'],
      startDate: '2026-12-26',
      endDate: '2027-01-03',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '12月28日–31日请 4 天年假，拼出 9 天跨年长假',
    },
  },
  {
    id: '2027-spring-festival',
    year: 2027,
    name: '春节',
    shortName: '春节',
    enName: 'Spring Festival',
    startDate: '2027-02-05',
    endDate: '2027-02-12',
    totalDays: 8,
    statutoryDays: 4,
    makeupWorkdays: ['2027-01-31', '2027-02-14'],
    official: false,
    sourceNote: '2027 法定新规推演 · 含除夕',
    lunarHint: '丁未羊年 · 2月5日除夕 / 2月6日正月初一',
    bridgePlan: {
      leaveDays: ['2027-02-14'],
      startDate: '2027-02-05',
      endDate: '2027-02-14',
      totalConsecutiveDays: 10,
      ratio: 10.0,
      summary: '仅需 2月14日补班日请 1 天年假，即可丝滑连休 10 天！',
    },
  },
  {
    id: '2027-qingming',
    year: 2027,
    name: '清明节',
    shortName: '清明',
    enName: 'Qingming Festival',
    startDate: '2027-04-03',
    endDate: '2027-04-05',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: false,
    sourceNote: '2027 节气推演 · 周一连休',
    lunarHint: '4月5日清明 · 周六至周一免调休',
    bridgePlan: {
      leaveDays: ['2027-04-06', '2027-04-07', '2027-04-08', '2027-04-09'],
      startDate: '2027-04-03',
      endDate: '2027-04-11',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '4月6日–9日请 4 天年假，拼出 9 天春日假期',
    },
  },
  {
    id: '2027-labor-day',
    year: 2027,
    name: '劳动节',
    shortName: '五一',
    enName: 'Labor Day',
    startDate: '2027-05-01',
    endDate: '2027-05-05',
    totalDays: 5,
    statutoryDays: 2,
    makeupWorkdays: ['2027-04-25', '2027-05-08'],
    official: false,
    sourceNote: '2027 法定新规推演',
    lunarHint: '五一五天连休 · 补班 2 天',
    bridgePlan: {
      leaveDays: ['2027-05-06', '2027-05-07', '2027-05-08'],
      startDate: '2027-05-01',
      endDate: '2027-05-09',
      totalConsecutiveDays: 9,
      ratio: 3.0,
      summary: '5月6日–8日请 3 天年假，轻松连休 9 天',
    },
  },
  {
    id: '2027-dragon-boat',
    year: 2027,
    name: '端午节',
    shortName: '端午',
    enName: 'Dragon Boat Festival',
    startDate: '2027-06-09',
    endDate: '2027-06-11',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: ['2027-06-12'],
    official: false,
    sourceNote: '2027 农历推演',
    lunarHint: '农历五月初五 · 6月9日周三',
    bridgePlan: {
      leaveDays: ['2027-06-07', '2027-06-08', '2027-06-12'],
      startDate: '2027-06-05',
      endDate: '2027-06-13',
      totalConsecutiveDays: 9,
      ratio: 3.0,
      summary: '请 3 天年假（含周六补班），享 9 天初夏假期',
    },
  },
  {
    id: '2027-mid-autumn',
    year: 2027,
    name: '中秋节',
    shortName: '中秋',
    enName: 'Mid-Autumn Festival',
    startDate: '2027-09-15',
    endDate: '2027-09-17',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: ['2027-09-18'],
    official: false,
    sourceNote: '2027 农历推演',
    lunarHint: '农历八月十五 · 9月15日周三',
    bridgePlan: {
      leaveDays: ['2027-09-13', '2027-09-14', '2027-09-18'],
      startDate: '2027-09-11',
      endDate: '2027-09-19',
      totalConsecutiveDays: 9,
      ratio: 3.0,
      summary: '请 3 天年假，拼出 9 天团圆赏月长假',
    },
  },
  {
    id: '2027-national-day',
    year: 2027,
    name: '国庆节',
    shortName: '国庆',
    enName: 'National Day',
    startDate: '2027-10-01',
    endDate: '2027-10-07',
    totalDays: 7,
    statutoryDays: 3,
    makeupWorkdays: ['2027-09-26', '2027-10-09'],
    official: false,
    sourceNote: '2027 法定新规推演',
    lunarHint: '国庆黄金周 · 10月1日周五起',
    bridgePlan: {
      leaveDays: ['2027-10-08', '2027-10-09'],
      startDate: '2027-10-01',
      endDate: '2027-10-10',
      totalConsecutiveDays: 10,
      ratio: 5.0,
      summary: '10月8日–9日请 2 天年假，直接连休 10 天！',
    },
  },

  // ===================== 2028 年（按法定新规与农历推演） =====================
  {
    id: '2028-new-year',
    year: 2028,
    name: '元旦',
    shortName: '元旦',
    enName: "New Year's Day",
    startDate: '2028-01-01',
    endDate: '2028-01-03',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: false,
    sourceNote: '2028 法定新规推演 · 免调休',
    lunarHint: '周六至周一连休 · 免调休',
    bridgePlan: {
      leaveDays: ['2028-01-04', '2028-01-05', '2028-01-06', '2028-01-07'],
      startDate: '2028-01-01',
      endDate: '2028-01-09',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '节后请 4 天年假，连休 9 天',
    },
  },
  {
    id: '2028-spring-festival',
    year: 2028,
    name: '春节',
    shortName: '春节',
    enName: 'Spring Festival',
    startDate: '2028-01-25',
    endDate: '2028-02-01',
    totalDays: 8,
    statutoryDays: 4,
    makeupWorkdays: ['2028-01-22', '2028-02-05'],
    official: false,
    sourceNote: '2028 法定新规推演 · 含除夕',
    lunarHint: '戊申猴年 · 1月25日除夕 / 1月26日初一',
    bridgePlan: {
      leaveDays: ['2028-02-02', '2028-02-03', '2028-02-04', '2028-02-05'],
      startDate: '2028-01-25',
      endDate: '2028-02-06',
      totalConsecutiveDays: 13,
      ratio: 3.25,
      summary: '节后请 4 天年假，连休 13 天',
    },
  },
  {
    id: '2028-qingming',
    year: 2028,
    name: '清明节',
    shortName: '清明',
    enName: 'Qingming Festival',
    startDate: '2028-04-02',
    endDate: '2028-04-04',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: ['2028-04-01'],
    official: false,
    sourceNote: '2028 节气推演',
    lunarHint: '4月4日清明 · 周二',
    bridgePlan: {
      leaveDays: ['2028-04-05', '2028-04-06', '2028-04-07'],
      startDate: '2028-04-02',
      endDate: '2028-04-09',
      totalConsecutiveDays: 8,
      ratio: 2.67,
      summary: '4月5日–7日请 3 天年假，连休 8 天',
    },
  },
  {
    id: '2028-labor-day',
    year: 2028,
    name: '劳动节',
    shortName: '五一',
    enName: 'Labor Day',
    startDate: '2028-04-29',
    endDate: '2028-05-03',
    totalDays: 5,
    statutoryDays: 2,
    makeupWorkdays: ['2028-05-06'],
    official: false,
    sourceNote: '2028 法定新规推演',
    lunarHint: '五一五天连休 · 补班 1 天',
    bridgePlan: {
      leaveDays: ['2028-05-04', '2028-05-05', '2028-05-06'],
      startDate: '2028-04-29',
      endDate: '2028-05-07',
      totalConsecutiveDays: 9,
      ratio: 3.0,
      summary: '5月4日–6日请 3 天年假，拼出 9 天连休',
    },
  },
  {
    id: '2028-dragon-boat',
    year: 2028,
    name: '端午节',
    shortName: '端午',
    enName: 'Dragon Boat Festival',
    startDate: '2028-05-27',
    endDate: '2028-05-29',
    totalDays: 3,
    statutoryDays: 1,
    makeupWorkdays: [],
    official: false,
    sourceNote: '2028 农历推演 · 免调休',
    lunarHint: '农历五月初五 · 周末连休',
    bridgePlan: {
      leaveDays: ['2028-05-30', '2028-05-31', '2028-06-01', '2028-06-02'],
      startDate: '2028-05-27',
      endDate: '2028-06-04',
      totalConsecutiveDays: 9,
      ratio: 2.25,
      summary: '节后请 4 天年假，拼出 9 天连休',
    },
  },
  {
    id: '2028-national-midautumn',
    year: 2028,
    name: '国庆节 · 中秋节',
    shortName: '国庆中秋',
    enName: 'National Day & Mid-Autumn',
    startDate: '2028-10-01',
    endDate: '2028-10-08',
    totalDays: 8,
    statutoryDays: 4,
    makeupWorkdays: ['2028-09-30', '2028-10-14'],
    official: false,
    sourceNote: '2028 法定新规推演 · 双节合一',
    lunarHint: '10月3日中秋 · 8 天超级黄金周',
    bridgePlan: {
      leaveDays: ['2028-10-09', '2028-10-10', '2028-10-11', '2028-10-12', '2028-10-13', '2028-10-14'],
      startDate: '2028-10-01',
      endDate: '2028-10-15',
      totalConsecutiveDays: 15,
      ratio: 2.5,
      summary: '节后连请 6 天年假，解锁 15 天环球长假',
    },
  },
];

// ======================== 北京时间（UTC+8）高精度工具函数 ========================

export interface BeijingDateParts {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
  weekday: number; // 0 (Sun) – 6 (Sat)
  hours: number;
  minutes: number;
  seconds: number;
  ms: number;
  dateKey: string; // YYYY-MM-DD
}

const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

export function getWeekdayCn(weekday: number): string {
  return WEEKDAY_CN[weekday] ?? '';
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function getBeijingDateParts(utcMs: number = Date.now()): BeijingDateParts {
  const shifted = new Date(utcMs + BEIJING_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const weekday = shifted.getUTCDay();
  const hours = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();
  const seconds = shifted.getUTCSeconds();
  const ms = shifted.getUTCMilliseconds();
  return {
    year,
    month,
    day,
    weekday,
    hours,
    minutes,
    seconds,
    ms,
    dateKey: `${year}-${pad2(month)}-${pad2(day)}`,
  };
}

/** Parse YYYY-MM-DD as 00:00:00.000 Beijing Time (UTC+8) in UTC epoch ms */
export function parseBeijingStartMs(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d, 0, 0, 0, 0) - BEIJING_OFFSET_MS;
}

/** Parse YYYY-MM-DD as 23:59:59.999 Beijing Time (UTC+8) in UTC epoch ms */
export function parseBeijingEndMs(dateStr: string): number {
  return parseBeijingStartMs(dateStr) + DAY_MS - 1;
}

export function enumerateDates(startDate: string, endDate: string): string[] {
  const result: string[] = [];
  let cursor = parseBeijingStartMs(startDate);
  const end = parseBeijingStartMs(endDate);
  while (cursor <= end) {
    result.push(getBeijingDateParts(cursor).dateKey);
    cursor += DAY_MS;
  }
  return result;
}

export function formatShortDateRange(startDate: string, endDate: string): string {
  const [, sm, sd] = startDate.split('-');
  const [, em, ed] = endDate.split('-');
  if (startDate === endDate) {
    return `${Number(sm)}月${Number(sd)}日`;
  }
  return `${Number(sm)}月${Number(sd)}日 – ${Number(em)}月${Number(ed)}日`;
}

export function formatShortDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  const weekday = getWeekdayCn(getBeijingDateParts(parseBeijingStartMs(dateStr)).weekday);
  return `${Number(m)}月${Number(d)}日(${weekday})`;
}

export type DayStatusType = 'holiday' | 'makeup' | 'bridge' | 'weekend' | 'workday';

export interface DayInfo {
  dateKey: string;
  type: DayStatusType;
  label: string;
  holiday?: HolidayItem;
}

/** Build an O(1) lookup table for all dates across supported years */
export function buildDateStatusMap(selectedBridgeHolidayIds: string[]): Map<string, DayInfo> {
  const map = new Map<string, DayInfo>();

  for (const h of HOLIDAYS) {
    for (const dateKey of enumerateDates(h.startDate, h.endDate)) {
      map.set(dateKey, {
        dateKey,
        type: 'holiday',
        label: h.shortName,
        holiday: h,
      });
    }
    for (const workDate of h.makeupWorkdays) {
      map.set(workDate, {
        dateKey: workDate,
        type: 'makeup',
        label: `${h.shortName}调休补班`,
        holiday: h,
      });
    }
  }

  for (const h of HOLIDAYS) {
    if (h.bridgePlan && selectedBridgeHolidayIds.includes(h.id)) {
      for (const leaveDate of h.bridgePlan.leaveDays) {
        map.set(leaveDate, {
          dateKey: leaveDate,
          type: 'bridge',
          label: `${h.shortName}拼假年假`,
          holiday: h,
        });
      }
    }
  }

  return map;
}

export function getDayInfo(dateKey: string, map: Map<string, DayInfo>): DayInfo {
  const existing = map.get(dateKey);
  if (existing) return existing;
  const weekday = getBeijingDateParts(parseBeijingStartMs(dateKey)).weekday;
  if (weekday === 0 || weekday === 6) {
    return { dateKey, type: 'weekend', label: '周末休息' };
  }
  return { dateKey, type: 'workday', label: '常规工作日' };
}

export interface HolidayCountdownState {
  holiday: HolidayItem;
  status: 'upcoming' | 'ongoing' | 'passed';
  targetMs: number;
  daysUntil: number;
}

export function getHolidayStatus(holiday: HolidayItem, nowMs: number): HolidayCountdownState {
  const startMs = parseBeijingStartMs(holiday.startDate);
  const endMs = parseBeijingEndMs(holiday.endDate);

  if (nowMs < startMs) {
    return {
      holiday,
      status: 'upcoming',
      targetMs: startMs,
      daysUntil: Math.ceil((startMs - nowMs) / DAY_MS),
    };
  }
  if (nowMs <= endMs) {
    return {
      holiday,
      status: 'ongoing',
      targetMs: endMs,
      daysUntil: 0,
    };
  }
  return {
    holiday,
    status: 'passed',
    targetMs: startMs,
    daysUntil: -Math.floor((nowMs - endMs) / DAY_MS),
  };
}

export function getPrimaryHoliday(nowMs: number): HolidayItem {
  // Prefer an ongoing holiday first
  for (const h of HOLIDAYS) {
    const st = getHolidayStatus(h, nowMs);
    if (st.status === 'ongoing') return h;
  }
  // Otherwise the nearest upcoming holiday
  for (const h of HOLIDAYS) {
    const st = getHolidayStatus(h, nowMs);
    if (st.status === 'upcoming') return h;
  }
  return HOLIDAYS[HOLIDAYS.length - 1];
}

export function getDefaultViewYear(nowMs: number): SupportedYear {
  const primary = getPrimaryHoliday(nowMs);
  if ((SUPPORTED_YEARS as readonly number[]).includes(primary.year)) {
    return primary.year as SupportedYear;
  }
  const currentYear = getBeijingDateParts(nowMs).year;
  if (currentYear <= 2025) return 2025;
  if (currentYear >= 2028) return 2028;
  return currentYear as SupportedYear;
}

export interface WorkPulseMetrics {
  todayInfo: DayInfo;
  offWorkMsLeft: number | null; // null if already off work or non-workday
  offWorkStatusLabel: string;
  weekendMsLeft: number | null; // null if currently weekend/holiday
  weekendStatusLabel: string;
  paydayDaysLeft: number;
  paydayDateLabel: string;
  yearProgressPercent: number;
  remainingHolidayDaysThisYear: number;
  currentBeijingYear: number;
}

export function computeWorkPulse(
  nowMs: number,
  offWorkTime: string, // "HH:MM"
  paydayDay: number, // 1–31
  statusMap: Map<string, DayInfo>
): WorkPulseMetrics {
  const bj = getBeijingDateParts(nowMs);
  const todayInfo = getDayInfo(bj.dateKey, statusMap);
  const isWorkingDay = todayInfo.type === 'workday' || todayInfo.type === 'makeup';

  const [offH, offM] = offWorkTime.split(':').map((v) => Number(v) || 0);
  const todayStartMs = parseBeijingStartMs(bj.dateKey);
  const todayOffWorkMs = todayStartMs + (offH * 60 + offM) * 60 * 1000;

  let offWorkMsLeft: number | null = null;
  let offWorkStatusLabel = '今日休假中';

  if (isWorkingDay) {
    if (nowMs < todayOffWorkMs) {
      offWorkMsLeft = todayOffWorkMs - nowMs;
      offWorkStatusLabel = `距离 ${offWorkTime} 下班`;
    } else {
      offWorkMsLeft = null;
      offWorkStatusLabel = '今日已下班';
    }
  } else if (todayInfo.type === 'holiday') {
    offWorkStatusLabel = `${todayInfo.label}假期中`;
  } else if (todayInfo.type === 'bridge') {
    offWorkStatusLabel = '年假拼假中';
  } else {
    offWorkStatusLabel = '周末自在休息';
  }

  // Next rest day (weekend or holiday) starting at offWorkTime of the last consecutive workday before rest
  let weekendMsLeft: number | null = null;
  let weekendStatusLabel = '正在享受休息日';

  if (isWorkingDay) {
    // Find next non-working day
    let cursorMs = todayStartMs;
    let foundRestStartMs: number | null = null;
    for (let i = 0; i < 14; i++) {
      const checkKey = getBeijingDateParts(cursorMs + i * DAY_MS).dateKey;
      const info = getDayInfo(checkKey, statusMap);
      if (info.type !== 'workday' && info.type !== 'makeup') {
        // The moment rest starts is offWorkTime of the previous day
        foundRestStartMs = cursorMs + (i - 1) * DAY_MS + (offH * 60 + offM) * 60 * 1000;
        break;
      }
    }
    if (foundRestStartMs !== null) {
      if (nowMs < foundRestStartMs) {
        weekendMsLeft = foundRestStartMs - nowMs;
        weekendStatusLabel = '距离下个休息日';
      } else {
        weekendMsLeft = null;
        weekendStatusLabel = '已开启休息模式';
      }
    }
  }

  // Payday calculation in Beijing time
  const clampDay = (y: number, m: number, d: number) => {
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Math.min(Math.max(1, d), daysInMonth);
  };

  let targetPayYear = bj.year;
  let targetPayMonth = bj.month;
  let targetPayDay = clampDay(targetPayYear, targetPayMonth, paydayDay);
  if (bj.day > targetPayDay) {
    targetPayMonth += 1;
    if (targetPayMonth > 12) {
      targetPayMonth = 1;
      targetPayYear += 1;
    }
    targetPayDay = clampDay(targetPayYear, targetPayMonth, paydayDay);
  }
  const targetPayMs = parseBeijingStartMs(
    `${targetPayYear}-${pad2(targetPayMonth)}-${pad2(targetPayDay)}`
  );
  const paydayDaysLeft = Math.max(0, Math.round((targetPayMs - todayStartMs) / DAY_MS));
  const paydayDateLabel =
    paydayDaysLeft === 0 ? '就是今天' : `${targetPayMonth}月${targetPayDay}日`;

  // Year progress %
  const yearStartMs = parseBeijingStartMs(`${bj.year}-01-01`);
  const nextYearStartMs = parseBeijingStartMs(`${bj.year + 1}-01-01`);
  const yearProgressPercent = Math.min(
    100,
    Math.max(0, ((nowMs - yearStartMs) / (nextYearStartMs - yearStartMs)) * 100)
  );

  // Remaining holiday days in the display year (or next year if none left in current year)
  let remainingHolidayDaysThisYear = 0;
  for (const h of HOLIDAYS) {
    if (h.year !== bj.year) continue;
    for (const dk of enumerateDates(h.startDate, h.endDate)) {
      if (parseBeijingEndMs(dk) >= nowMs) {
        remainingHolidayDaysThisYear += 1;
      }
    }
  }

  return {
    todayInfo,
    offWorkMsLeft,
    offWorkStatusLabel,
    weekendMsLeft,
    weekendStatusLabel,
    paydayDaysLeft,
    paydayDateLabel,
    yearProgressPercent,
    remainingHolidayDaysThisYear,
    currentBeijingYear: bj.year,
  };
}
