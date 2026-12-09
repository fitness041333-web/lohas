import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar, Clock, User, ChevronLeft, ChevronRight, CalendarDays,
  Trash2, Edit3, Plus, CheckSquare, Shield, LogOut, AlertCircle,
  Users, Mail, CheckCircle2, XCircle, Copy, DollarSign, Briefcase,
  FileText, Archive, RotateCcw, History, Dumbbell, Award, Search,
  Send, Eye, Layers, Sparkles
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';

// ==========================================
// 1. Firebase 初始化與常數設定
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyBQZnv-mm_KWaq5MX80VO_8tsnrjL4Xx_0",
  authDomain: "lohas-class-arrange-a64ba.firebaseapp.com",
  projectId: "lohas-class-arrange-a64ba",
  storageBucket: "lohas-class-arrange-a64ba.firebasestorage.app",
  messagingSenderId: "881102029383",
  appId: "1:881102029383:web:e6c734912c99ab0105e762"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const INITIAL_TEACHERS = [
  { id: '1', name: '陳立明', email: 'liming@example.com', defaultRate: 800, passcode: '1111', avatar: 'bg-[#7A848D]' },
  { id: '2', name: '林雅婷', email: 'yating@example.com', defaultRate: 800, passcode: '2222', avatar: 'bg-[#976666]' },
  { id: '3', name: '王大偉', email: 'david@example.com', defaultRate: 750, passcode: '3333', avatar: 'bg-[#A9B7AA]' },
  { id: '4', name: '張心潔', email: 'xinjie@example.com', defaultRate: 750, passcode: '4444', avatar: 'bg-[#93939B]' }
];

// 專屬莫蘭迪色票主題樣式（對應色票 11~20 + Vercel 全裝置左右防裁切保護）
const MorandiThemeStyle = () => {
  useEffect(() => {
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=5.0';
  }, []);

  return (
    <style>{`
      html, body, #root {
        width: 100%;
        max-width: 100%;
        margin: 0;
        padding: 0;
        overflow-x: hidden;
        box-sizing: border-box;
      }
      *, *::before, *::after {
        box-sizing: border-box;
      }
      .morandi-app {
        --m-11: #999EA2; /* 霧灰藍 */
        --m-12: #93939B; /* 煙燻紫灰 */
        --m-13: #CCD2CC; /* 淺鼠尾草灰 */
        --m-14: #DBD2C9; /* 燕麥暖灰 */
        --m-15: #976666; /* 磚紅玫瑰 */
        --m-16: #C09D9B; /* 乾燥玫瑰粉 */
        --m-17: #BEBEBE; /* 柔霧中灰 */
        --m-18: #7A848D; /* 深霧霾藍灰 */
        --m-19: #A9B7AA; /* 莫蘭迪鼠尾草綠 */
        --m-20: #DBD4C6; /* 暖沙米白 */
        width: 100%;
        max-width: 100vw;
        overflow-x: hidden;
        background-color: #F4F1EC !important;
        color: #42484F !important;
      }

      /* 背景色系（燕麥暖白 / 柔霧灰 / 深霧霾藍） */
      .morandi-app .bg-white { background-color: #FCFBF9 !important; }
      .morandi-app .bg-slate-50, .morandi-app .bg-slate-50\\/50, .morandi-app .bg-slate-50\\/70, .morandi-app .bg-slate-50\\/80, .morandi-app .bg-slate-50\\/40 { background-color: #F4F1EC !important; }
      .morandi-app .bg-slate-100, .morandi-app .bg-slate-100\\/70, .morandi-app .bg-slate-100\\/80 { background-color: #EAE5DD !important; }
      .morandi-app .bg-slate-200 { background-color: #DBD2C9 !important; }
      .morandi-app .bg-slate-700 { background-color: #7A848D !important; }
      .morandi-app .bg-slate-800 { background-color: #6B757E !important; }
      .morandi-app .bg-slate-900 { background-color: #5C656E !important; }
      .morandi-app .hover\\:bg-slate-800:hover { background-color: #4E565E !important; }
      .morandi-app .hover\\:bg-slate-700:hover { background-color: #7A848D !important; }
      .morandi-app .hover\\:bg-slate-200:hover { background-color: #DBD2C9 !important; }
      .morandi-app .hover\\:bg-slate-100:hover, .morandi-app .hover\\:bg-slate-100\\/80:hover { background-color: #E3DDD4 !important; }
      .morandi-app .hover\\:bg-slate-50:hover, .morandi-app .hover\\:bg-slate-50\\/80:hover { background-color: #F0ECE5 !important; }

      /* 文字與邊線色系 */
      .morandi-app .text-slate-900 { color: #3D434A !important; }
      .morandi-app .text-slate-800 { color: #4A5158 !important; }
      .morandi-app .text-slate-700 { color: #5C646C !important; }
      .morandi-app .text-slate-600 { color: #6E767E !important; }
      .morandi-app .text-slate-500 { color: #7A848D !important; }
      .morandi-app .text-slate-400 { color: #999EA2 !important; }
      .morandi-app .text-slate-300 { color: #DBD4C6 !important; }
      .morandi-app .border-slate-300 { border-color: #BEBEBE !important; }
      .morandi-app .border-slate-200, .morandi-app .border-slate-200\\/80 { border-color: #DBD2C9 !important; }
      .morandi-app .border-slate-100 { border-color: #EAE4DC !important; }
      .morandi-app .divide-slate-100 > :not([hidden]) ~ :not([hidden]) { border-color: #EAE4DC !important; }

      /* 主色系（霧霾藍灰 #7A848D / #999EA2） */
      .morandi-app .bg-indigo-600 { background-color: #7A848D !important; }
      .morandi-app .hover\\:bg-indigo-700:hover { background-color: #656F78 !important; }
      .morandi-app .bg-indigo-500 { background-color: #999EA2 !important; }
      .morandi-app .bg-indigo-200 { background-color: #C7CDD2 !important; }
      .morandi-app .bg-indigo-100 { background-color: #E3E7EA !important; }
      .morandi-app .bg-indigo-50, .morandi-app .bg-indigo-50\\/50, .morandi-app .bg-indigo-50\\/60, .morandi-app .bg-indigo-50\\/70, .morandi-app .bg-indigo-50\\/80 { background-color: #EEF1F3 !important; }
      .morandi-app .hover\\:bg-indigo-100:hover { background-color: #DCE1E5 !important; }
      .morandi-app .hover\\:bg-indigo-50:hover, .morandi-app .hover\\:bg-indigo-50\\/50:hover, .morandi-app .hover\\:bg-indigo-50\\/60:hover { background-color: #E7ECEF !important; }
      .morandi-app .text-indigo-950, .morandi-app .text-indigo-900 { color: #434C54 !important; }
      .morandi-app .text-indigo-800, .morandi-app .text-indigo-700, .morandi-app .text-indigo-600 { color: #5E6A75 !important; }
      .morandi-app .border-indigo-500, .morandi-app .border-indigo-400 { border-color: #7A848D !important; }
      .morandi-app .border-indigo-300, .morandi-app .border-indigo-200 { border-color: #B8C0C7 !important; }
      .morandi-app .border-indigo-100 { border-color: #D5DCE1 !important; }
      .morandi-app .ring-indigo-100 { --tw-ring-color: #DDE3E7 !important; }
      .morandi-app .ring-indigo-400 { --tw-ring-color: #999EA2 !important; }
      .morandi-app .accent-indigo-600 { accent-color: #7A848D !important; }

      /* 成功 / 空堂 / 已確認（鼠尾草綠 #A9B7AA / #CCD2CC） */
      .morandi-app .bg-emerald-600 { background-color: #7D907F !important; }
      .morandi-app .hover\\:bg-emerald-700:hover { background-color: #6B7D6D !important; }
      .morandi-app .bg-emerald-100 { background-color: #CCD2CC !important; }
      .morandi-app .bg-emerald-50, .morandi-app .bg-emerald-50\\/70, .morandi-app .bg-emerald-50\\/40, .morandi-app .bg-emerald-50\\/35, .morandi-app .bg-emerald-50\\/20 { background-color: #EBF0EB !important; }
      .morandi-app .hover\\:bg-emerald-100:hover { background-color: #CCD2CC !important; }
      .morandi-app .hover\\:bg-emerald-50:hover { background-color: #E2E9E2 !important; }
      .morandi-app .text-emerald-800, .morandi-app .text-emerald-700 { color: #4E6050 !important; }
      .morandi-app .text-emerald-400 { color: #A9B7AA !important; }
      .morandi-app .border-emerald-300, .morandi-app .border-emerald-200, .morandi-app .border-emerald-200\\/80 { border-color: #A9B7AA !important; }
      .morandi-app .border-emerald-100, .morandi-app .border-emerald-100\\/80 { border-color: #CCD2CC !important; }
      .morandi-app .accent-emerald-600 { accent-color: #7D907F !important; }

      /* 警示 / 假日 / 刪除（磚紅玫瑰 #976666 / 乾燥玫瑰 #C09D9B） */
      .morandi-app .bg-rose-600 { background-color: #976666 !important; }
      .morandi-app .hover\\:bg-rose-700:hover { background-color: #7F5353 !important; }
      .morandi-app .bg-rose-100, .morandi-app .bg-rose-100\\/70, .morandi-app .bg-rose-100\\/80 { background-color: #EBDADA !important; }
      .morandi-app .bg-rose-50, .morandi-app .bg-rose-50\\/70, .morandi-app .bg-rose-50\\/50 { background-color: #F6ECEB !important; }
      .morandi-app .hover\\:bg-rose-100:hover, .morandi-app .hover\\:bg-rose-100\\/80:hover { background-color: #E4CDCB !important; }
      .morandi-app .hover\\:bg-rose-50:hover { background-color: #F2E4E3 !important; }
      .morandi-app .text-rose-800, .morandi-app .text-rose-700, .morandi-app .text-rose-600, .morandi-app .text-rose-500 { color: #8A5757 !important; }
      .morandi-app .hover\\:text-rose-600:hover { color: #976666 !important; }
      .morandi-app .border-rose-300, .morandi-app .border-rose-200 { border-color: #C09D9B !important; }
      .morandi-app .accent-rose-600 { accent-color: #976666 !important; }

      /* 代墊 / 待審核 / 提醒（暖沙米白 #DBD4C6 / 燕麥暖灰 #DBD2C9） */
      .morandi-app .bg-amber-600, .morandi-app .bg-amber-500 { background-color: #A9957E !important; }
      .morandi-app .hover\\:bg-amber-700:hover { background-color: #927E68 !important; }
      .morandi-app .bg-amber-400 { background-color: #C4B39D !important; }
      .morandi-app .bg-amber-100 { background-color: #DBD4C6 !important; }
      .morandi-app .bg-amber-50, .morandi-app .bg-amber-50\\/40 { background-color: #F4EFE6 !important; }
      .morandi-app .hover\\:bg-amber-200:hover { background-color: #CFC6B6 !important; }
      .morandi-app .hover\\:bg-amber-100:hover { background-color: #E3DBCD !important; }
      .morandi-app .hover\\:bg-amber-50:hover { background-color: #EFE9DE !important; }
      .morandi-app .text-amber-900, .morandi-app .text-amber-800, .morandi-app .text-amber-700, .morandi-app .text-amber-600 { color: #6F5E4B !important; }
      .morandi-app .border-amber-300, .morandi-app .border-amber-200 { border-color: #CBBFAF !important; }
      .morandi-app .border-amber-100 { border-color: #DBD4C6 !important; }
      .morandi-app .accent-amber-600 { accent-color: #9E8A74 !important; }

      /* Bonus / 重訓重點色（煙燻紫灰 #93939B） */
      .morandi-app .bg-purple-600 { background-color: #84848F !important; }
      .morandi-app .hover\\:bg-purple-700:hover { background-color: #70707A !important; }
      .morandi-app .bg-purple-100 { background-color: #E4E4EA !important; }
      .morandi-app .bg-purple-50, .morandi-app .bg-purple-50\\/70 { background-color: #F1F1F5 !important; }
      .morandi-app .hover\\:bg-purple-100:hover { background-color: #DCDBE3 !important; }
      .morandi-app .text-purple-900, .morandi-app .text-purple-800, .morandi-app .text-purple-700, .morandi-app .text-purple-600, .morandi-app .text-purple-500 { color: #5E5E69 !important; }
      .morandi-app .border-purple-200, .morandi-app .border-purple-100 { border-color: #C7C7CF !important; }

      /* 醒目日曆：國定假日 / 公休停課專用斜紋玫瑰底色 */
      .morandi-app .morandi-holiday-cell {
        background-color: #EBDADA !important;
        background-image: repeating-linear-gradient(
          -45deg,
          rgba(151, 102, 102, 0.08),
          rgba(151, 102, 102, 0.08) 6px,
          rgba(255, 255, 255, 0.28) 6px,
          rgba(255, 255, 255, 0.28) 12px
        ) !important;
        border-color: #976666 !important;
      }
      .morandi-app .morandi-holiday-cell:hover {
        background-color: #E4CDCB !important;
      }

      /* 細緻捲軸 */
      .morandi-app ::-webkit-scrollbar { width: 6px; height: 6px; }
      .morandi-app ::-webkit-scrollbar-track { background: #EFECE6; border-radius: 999px; }
      .morandi-app ::-webkit-scrollbar-thumb { background: #BEBEBE; border-radius: 999px; }
      .morandi-app ::-webkit-scrollbar-thumb:hover { background: #999EA2; }
    `}</style>
  );
};

const INITIAL_ADMINS = [
  { id: 'admin_1', name: '高級管理員', username: 'admin', password: '123', isSuper: true }
];

// 管理員可個別開關的功能分頁權限清單
const ADMIN_PERMISSION_MODULES = [
  { key: 'home', label: '教師週課表 / 課程總表' },
  { key: 'calendar', label: '線上課月曆' },
  { key: 'courses', label: '開課專案清單' },
  { key: 'pt', label: '重訓學員專區' },
  { key: 'payroll', label: '薪資與請款總表' },
  { key: 'admin', label: '系統管理（審核 / 講師 / 假日）' }
];
const ALL_ADMIN_PERMISSION_KEYS = ADMIN_PERMISSION_MODULES.map(m => m.key);
const DEFAULT_SUB_ADMIN_PERMISSIONS = ['home', 'calendar', 'courses', 'pt'];

const DEFAULT_PROJECT_TAGS = ['LOHAS', '社會局', '衛生局', '運動部', '企業專案', '線上課', '重訓'];
const INITIAL_COURSES = [];
const INITIAL_TEMPLATES = [];
const INITIAL_PT_GROUPS = [];

const generateTimes = () => {
  const times = [];
  for (let h = 8; h < 21; h++) {
    times.push(`${String(h).padStart(2, '0')}:00`);
    times.push(`${String(h).padStart(2, '0')}:30`);
  }
  return times;
};
const TIMES = generateTimes();
const END_TIMES = [...TIMES, '21:00'];

const DAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

const TAIWAN_HOLIDAYS = {
  '2025-01-01': '元旦', '2025-01-28': '除夕', '2025-01-29': '春節',
  '2026-01-01': '元旦', '2026-02-16': '除夕', '2026-02-17': '春節',
  '2026-02-28': '和平紀念日', '2026-04-04': '兒童節', '2026-04-05': '清明節',
  '2026-05-01': '勞動節', '2026-06-19': '端午節', '2026-09-25': '中秋節', '2026-10-10': '國慶日',
  '2027-01-01': '元旦'
};

const formatDateLocal = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// 安全解析 YYYY-MM-DD 為本地日期，避免跨時區位移
const parseLocalDate = (dateStr) => {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length === 3 && !parts.some(isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date(dateStr);
};

const getCurrentMonthStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const getCurrentWeek = (baseDate) => {
  const curr = new Date(baseDate);
  const first = curr.getDate() - curr.getDay() + (curr.getDay() === 0 ? -6 : 1);
  const days = [];
  const dayNames = ['一', '二', '三', '四', '五', '六', '日'];
  for (let i = 0; i < 7; i++) {
    const d = new Date(curr.getFullYear(), curr.getMonth(), first + i);
    days.push({
      dateStr: formatDateLocal(d),
      displayDate: `${d.getMonth() + 1}/${d.getDate()}`,
      dayName: dayNames[i]
    });
  }
  return days;
};

const getAvailableEndTimes = (startTime) => END_TIMES.filter(t => t > startTime);

const timeToSlotRange = (startTime, endTime) => {
  const sParts = String(startTime || '08:00').split(':');
  const eParts = String(endTime || '09:00').split(':');
  const sMins = parseInt(sParts[0], 10) * 60 + parseInt(sParts[1], 10);
  const eMins = parseInt(eParts[0], 10) * 60 + parseInt(eParts[1], 10);
  const startIdx = Math.max(0, Math.floor((sMins - 480) / 30));
  const endIdx = Math.min(TIMES.length - 1, Math.ceil((eMins - 480) / 30) - 1);
  const indices = [];
  for (let i = startIdx; i <= endIdx; i++) indices.push(i);
  return { sMins, eMins, indices };
};

// 統一由 slotIndices 精準還原起迄時間與時數（避免結束時間索引少算半小時）
const getSlotStartEnd = (slotIndices) => {
  if (!Array.isArray(slotIndices) || slotIndices.length === 0) {
    return { startTime: '09:00', endTime: '10:00', hours: 1 };
  }
  const sorted = [...slotIndices].sort((a, b) => a - b);
  const firstIdx = sorted[0];
  const lastIdx = sorted[sorted.length - 1];
  return {
    startTime: TIMES[firstIdx] || '09:00',
    endTime: END_TIMES[lastIdx + 1] || '21:00',
    hours: sorted.length * 0.5
  };
};

// 階梯式獎金級距計算（0.5 四捨五入取整數）
const getBonusRateByHours = (rawHours) => {
  const roundedHours = Math.round(Number(rawHours) || 0);
  if (roundedHours >= 71) return { rate: 0.16, label: '16%', roundedHours };
  if (roundedHours >= 61) return { rate: 0.12, label: '12%', roundedHours };
  if (roundedHours >= 51) return { rate: 0.08, label: '8%', roundedHours };
  if (roundedHours >= 41) return { rate: 0.05, label: '5%', roundedHours };
  if (roundedHours >= 33) return { rate: 0.03, label: '3%', roundedHours };
  return { rate: 0, label: '0%', roundedHours };
};

// 標準化課程名稱（統一全形/半形英數、移除多餘空白與大小寫差異）
const normalizeCourseKey = (str) => {
  return String(str || '')
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .replace(/\u3000/g, ' ')
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim();
};

// 智慧比對開課專案：支援完全相符、全半形/空白容錯，以及主專案前綴自動對應子班別（如「永春」自動對應「永春B / 永春C / 永春D」）
const findMatchingCourse = (courseList, rawReason) => {
  const cleanReason = String(rawReason || '').trim();
  if (!cleanReason || !Array.isArray(courseList) || courseList.length === 0) return null;

  // 1. 優先完全相符
  const exact = courseList.find(c => String(c.name || '').trim() === cleanReason);
  if (exact) return exact;

  // 2. 全形/半形、大小寫與空白容錯相符（例如「永春Ｂ」與「永春B」）
  const normReason = normalizeCourseKey(cleanReason);
  if (!normReason) return null;
  const normExact = courseList.find(c => normalizeCourseKey(c.name) === normReason);
  if (normExact) return normExact;

  // 3. 主專案前綴對應子班別（例如開課專案建「永春」或「永春班」，自動對應課表的「永春B」「永春C」「永春D」）
  let bestMatch = null;
  let bestLen = 0;
  courseList.forEach(c => {
    const normC = normalizeCourseKey(c.name);
    if (!normC) return;
    const baseC = normC.replace(/(班|專案|課程)$/, '');
    const candidates = [normC, baseC].filter(k => k.length >= 2);
    candidates.forEach(prefix => {
      if (normReason.startsWith(prefix) && prefix.length > bestLen) {
        bestMatch = c;
        bestLen = prefix.length;
      }
    });
  });

  return bestMatch;
};

// 動態產生薪資發放確認罐頭訊息（自動推算下個月 5 號撥款）
const buildSalaryAnnouncementText = (monthStr) => {
  const parts = String(monthStr || getCurrentMonthStr()).split('-');
  const year = parseInt(parts[0], 10) || new Date().getFullYear();
  const month = parseInt(parts[1], 10) || (new Date().getMonth() + 1);
  const nextMonth = month === 12 ? 1 : month + 1;
  const displayMonth = `${year}/${String(month).padStart(2, '0')}`;
  return [
    `夥伴們辛苦了！這是一則【${displayMonth}月份薪資發放確認】訊息 💰✨`,
    `為了順利發放薪資，請大家幫忙協助以下步驟：`,
    `1️⃣ 確認明細：請先幫我核對個人薪資明細是否正確。`,
    `2️⃣ 信箱點擊確認：確認無誤後我會安排做帳，稍後再麻煩留意信箱，點擊由 Simpany 系統寄出的確認信件。`,
    `3️⃣ 留意入帳：因近期轉帳作業量較大，預計會在 ${nextMonth}/5 前完成撥款，屆時再麻煩大家至帳戶確認是否入帳。`
  ].join('\n');
};

// 相容 iframe 的安全複製工具
const safeCopyText = (text) => {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch (e) {
    return false;
  }
};

// 依開課區間與多時段生成所有預計上課日期
const generateCourseOccurrenceList = (startDate, endDate, timeSlots) => {
  if (!startDate || !endDate || !Array.isArray(timeSlots) || timeSlots.length === 0) return [];
  const startD = parseLocalDate(startDate);
  const endD = parseLocalDate(endDate);
  if (isNaN(startD.getTime()) || isNaN(endD.getTime()) || startD > endD) return [];

  const list = [];
  const guardLimit = 400;
  let count = 0;
  for (let d = new Date(startD); d <= endD && count < guardLimit; d.setDate(d.getDate() + 1)) {
    count++;
    const dow = d.getDay();
    const dateStr = formatDateLocal(d);
    timeSlots.forEach((slot, idx) => {
      if (Number(slot.dayOfWeek) === dow) {
        list.push({
          key: `${dateStr}_${idx}`,
          dateStr,
          dayLabel: DAY_LABELS[dow],
          startTime: slot.startTime,
          endTime: slot.endTime,
          teacherId: slot.teacherId,
          slotIndex: idx
        });
      }
    });
  }
  return list;
};

// 依週一～週六每日獨立時段與預設老師，產出整期線上課日期清單（週日自動不排課）
const generateOnlineTermItems = (startDateStr, totalSessions, daySchedules, skipHolidays, holidayLookupFn) => {
  const targetCount = Math.max(1, Math.min(120, Number(totalSessions) || 1));
  const startD = new Date(startDateStr);
  if (isNaN(startD.getTime()) || !daySchedules) return [];

  const items = [];
  for (let step = 0; step < 400 && items.length < targetCount; step++) {
    const d = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate() + step);
    const dow = d.getDay();
    if (dow === 0) continue;
    const cfg = daySchedules[dow];
    if (!cfg || !cfg.teacherId) continue;

    const dStr = formatDateLocal(d);
    if (skipHolidays && typeof holidayLookupFn === 'function' && holidayLookupFn(dStr)) continue;

    items.push({
      key: `${dStr}_${items.length}`,
      dateStr: dStr,
      teacherId: String(cfg.teacherId),
      startTime: cfg.startTime || '09:00',
      endTime: cfg.endTime || '10:00',
      skip: false
    });
  }
  return items;
};

// 解析批次貼上的停課日期清單（支援單日 YYYY/MM/DD、YYYY-MM-DD 及連假區間 ~ / 至 / 到）
const parseBulkHolidayText = (rawText, defaultName = '公休停課') => {
  const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const resultMap = {};
  const pad2 = (n) => String(parseInt(n, 10)).padStart(2, '0');
  const normDate = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;

  lines.forEach(line => {
    const rangeRegex = /(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})\s*(?:~|～|－|至|到|-)\s*(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})/;
    const rangeMatch = line.match(rangeRegex);
    if (rangeMatch) {
      const startStr = normDate(rangeMatch[1], rangeMatch[2], rangeMatch[3]);
      const endStr = normDate(rangeMatch[4], rangeMatch[5], rangeMatch[6]);
      const restName = line.replace(rangeRegex, '').replace(/^[\s,、:：-]+|[\s,、:：-]+$/g, '').trim() || defaultName;
      const startD = new Date(startStr);
      const endD = new Date(endStr);
      if (!isNaN(startD.getTime()) && !isNaN(endD.getTime()) && startD <= endD) {
        let guard = 0;
        for (let d = new Date(startD); d <= endD && guard < 60; d.setDate(d.getDate() + 1)) {
          guard++;
          const dStr = formatDateLocal(d);
          resultMap[dStr] = { date: dStr, name: restName };
        }
      }
      return;
    }

    const singleRegex = /(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})/g;
    const matches = [...line.matchAll(singleRegex)];
    if (matches.length > 0) {
      const restName = line.replace(singleRegex, '').replace(/^[\s,、:：-]+|[\s,、:：-]+$/g, '').trim() || defaultName;
      matches.forEach(m => {
        const dStr = normDate(m[1], m[2], m[3]);
        const testD = new Date(dStr);
        if (!isNaN(testD.getTime())) {
          resultMap[dStr] = { date: dStr, name: restName };
        }
      });
    }
  });

  return Object.values(resultMap).sort((a, b) => a.date.localeCompare(b.date));
};

// ==========================================
// 2. 主應用程式 App
// ==========================================
export default function App() {
  const [fbUser, setFbUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('home');

  // 核心資料庫狀態
  const [teachers, setTeachers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [events, setEvents] = useState([]);
  const [customHolidays, setCustomHolidays] = useState([]);
  const [courses, setCourses] = useState([]);
  const [payrollRecords, setPayrollRecords] = useState([]);
  const [payrollConfirmations, setPayrollConfirmations] = useState([]);
  const [payrollTemplates, setPayrollTemplates] = useState([]);
  const [ptGroups, setPtGroups] = useState([]);
  const [projectTags, setProjectTags] = useState(DEFAULT_PROJECT_TAGS);
  const [autoGenLog, setAutoGenLog] = useState({});
  const [dismissedAnomalyKeys, setDismissedAnomalyKeys] = useState([]);

  // 視圖與篩選狀態
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedTeacherIds, setSelectedTeacherIds] = useState([]);
  const [scheduleViewMode, setScheduleViewMode] = useState('weekly');
  const [overviewRange, setOverviewRange] = useState('day');
  const [overviewDate, setOverviewDate] = useState(new Date());
  const [overviewHideUnavailable, setOverviewHideUnavailable] = useState(true);
  const [viewDate, setViewDate] = useState(new Date());
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const weekDays = useMemo(() => getCurrentWeek(viewDate), [viewDate]);
  const [selection, setSelection] = useState(null);
  const [showOnlyOnline, setShowOnlyOnline] = useState(true);

  // 線上課月曆拖曳與整期排課狀態
  const [onlinePalette, setOnlinePalette] = useState({
    courseName: '線上運動課',
    startTime: '09:00',
    endTime: '10:00'
  });
  const [draggingTeacherId, setDraggingTeacherId] = useState(null);
  const [draggingEventId, setDraggingEventId] = useState(null);
  const [dragOverDate, setDragOverDate] = useState(null);
  const [onlineTermModal, setOnlineTermModal] = useState({
    isOpen: false,
    courseName: '線上運動課',
    startDate: formatDateLocal(new Date()),
    totalSessions: 24,
    defaultStartTime: '09:00',
    defaultEndTime: '10:00',
    skipHolidays: true,
    daySchedules: {
      1: { teacherId: '', startTime: '09:00', endTime: '10:00' },
      2: { teacherId: '', startTime: '09:00', endTime: '10:00' },
      3: { teacherId: '', startTime: '09:00', endTime: '10:00' },
      4: { teacherId: '', startTime: '09:00', endTime: '10:00' },
      5: { teacherId: '', startTime: '09:00', endTime: '10:00' },
      6: { teacherId: '', startTime: '09:00', endTime: '10:00' }
    },
    items: []
  });

  // 開課專案管理狀態
  const [courseFilterTag, setCourseFilterTag] = useState('ALL');
  const [courseShowArchived, setCourseShowArchived] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);
  const [tagManagerModal, setTagManagerModal] = useState({ isOpen: false, newTag: '', editingIndex: -1, editingValue: '' });
  const [deleteCourseModal, setDeleteCourseModal] = useState({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true });
  const [courseModal, setCourseModal] = useState({
    isOpen: false,
    id: '',
    name: '',
    organization: '',
    projectTag: 'LOHAS',
    paymentType: '單位付款',
    startDate: formatDateLocal(new Date()),
    endDate: formatDateLocal(new Date(Date.now() + 60 * 86400000)),
    timeSlots: [{ dayOfWeek: 1, startTime: '09:30', endTime: '11:00', teacherId: '' }],
    excludeDates: [],
    autoSyncToSchedule: true,
    syncScope: 'future',
    hasCustomRate: false,
    customHourlyRate: 800,
    notes: '',
    archived: false
  });

  // 重訓專區狀態
  const [ptModal, setPtModal] = useState({
    isOpen: false,
    id: '',
    name: '',
    teacherId: '',
    sessionFee: 1200,
    defaultVenueFee: 300,
    totalSessions: 8,
    notes: '',
    sessions: []
  });

  // 薪資與請款總表狀態
  const [selectedPayrollMonth, setSelectedPayrollMonth] = useState(getCurrentMonthStr());
  const [payrollFilterPerson, setPayrollFilterPerson] = useState('ALL');
  const [payrollFilterProject, setPayrollFilterProject] = useState('ALL');
  const [cat2SortBy, setCat2SortBy] = useState('teacher'); // 'teacher' | 'course'
  const [statementModal, setStatementModal] = useState({ isOpen: false, personName: '' });
  const [debugModalOpen, setDebugModalOpen] = useState(false);
  const [debugCourseMapping, setDebugCourseMapping] = useState({});
  const [payrollModal, setPayrollModal] = useState({
    isOpen: false,
    id: '',
    month: getCurrentMonthStr(),
    category: '0',
    payeeName: '',
    teacherId: '',
    amount: 0,
    handlerName: '高級管理員',
    description: '',
    hours: 0,
    projectTag: 'LOHAS',
    paidStatus: 'unpaid',
    selectedTemplateId: ''
  });
  const [templateModal, setTemplateModal] = useState({
    isOpen: false,
    id: '',
    category: '1',
    payeeName: '',
    teacherId: '',
    amount: 0,
    description: '',
    projectTag: 'LOHAS',
    autoGenerateMonthly: true
  });
  const [teacherNoteModal, setTeacherNoteModal] = useState({ isOpen: false, month: '', note: '' });

  // 後台系統管理狀態
  const [newTeacherForm, setNewTeacherForm] = useState({ name: '', email: '', defaultRate: 800, passcode: '' });
  const [newAdminForm, setNewAdminForm] = useState({
    name: '',
    username: '',
    password: '',
    permissions: DEFAULT_SUB_ADMIN_PERMISSIONS
  });
  const [newHoliday, setNewHoliday] = useState({
    startDate: formatDateLocal(new Date()),
    endDate: formatDateLocal(new Date()),
    name: '',
    clearExistingCourses: false
  });
  const [holidayInputMode, setHolidayInputMode] = useState('single');
  const [bulkHolidayText, setBulkHolidayText] = useState('');
  const [bulkHolidayDefaultName, setBulkHolidayDefaultName] = useState('國定假日停課');
  const [bulkHolidayClearCourses, setBulkHolidayClearCourses] = useState(false);
  const [adminBatch, setAdminBatch] = useState({
    teacherId: '',
    courseName: '',
    startDate: formatDateLocal(new Date()),
    endDate: formatDateLocal(new Date()),
    daysOfWeek: [1, 3],
    startTime: '09:00',
    endTime: '10:30',
    eventType: 'course',
    skipHolidays: true,
    note: ''
  });
  const [historyFilter, setHistoryFilter] = useState({ teacherId: '', type: '', search: '' });
  const [historyGroupBy, setHistoryGroupBy] = useState('teacher');
  const [historyShowArchived, setHistoryShowArchived] = useState(false);
  const [expandedHistoryKeys, setExpandedHistoryKeys] = useState({});
  const [selectedGroups, setSelectedGroups] = useState([]);

  // 通用 Modals
  const [dialog, setDialog] = useState({ isOpen: false, type: 'alert', message: '', copyText: '', onConfirm: null });
  const [addModal, setAddModal] = useState({
    isOpen: false, date: '', teacherId: '', startIdx: 0, endIdx: 0,
    eventType: 'course', reason: '', isRepeat: false, endDate: '', note: ''
  });
  const [calendarAddModal, setCalendarAddModal] = useState({
    isOpen: false, date: '', teacherId: '', reason: '線上運動課',
    startTime: '09:00', endTime: '10:00', eventType: 'course', isRepeat: false, endDate: '', note: ''
  });
  const [adminEditModal, setAdminEditModal] = useState({
    isOpen: false, group: null, teacherId: '', reason: '', startTime: '', endTime: '',
    daysOfWeek: [], startDate: '', endDate: '', type: 'course', createdBy: '', note: '',
    isSubstitute: false, substituteTeacherId: ''
  });
  const [teacherEditModal, setTeacherEditModal] = useState({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '' });
  const [adminAccountModal, setAdminAccountModal] = useState({
    isOpen: false,
    admin: null,
    name: '',
    username: '',
    password: '',
    permissions: ALL_ADMIN_PERMISSION_KEYS
  });
  const [teacherLoginModal, setTeacherLoginModal] = useState({ isOpen: false, teacher: null, password: '', error: '' });

  // ==========================================
  // 3. Firebase 認證與資料即時監聽
  // ==========================================
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (e) {
        console.error('Auth error:', e);
        setIsLoading(false);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, setFbUser);
  }, []);

  useEffect(() => {
    if (!fbUser) return;
    const unsubT = onSnapshot(collection(db, 'teachers'), snap => {
      if (snap.empty) {
        INITIAL_TEACHERS.forEach(t => setDoc(doc(db, 'teachers', String(t.id)), t));
        setTeachers(INITIAL_TEACHERS);
      } else {
        setTeachers(snap.docs.map(d => d.data()));
      }
      setIsLoading(false);
    });
    const unsubA = onSnapshot(collection(db, 'admins'), snap => {
      if (snap.empty) {
        INITIAL_ADMINS.forEach(a => setDoc(doc(db, 'admins', String(a.id)), a));
        setAdmins(INITIAL_ADMINS);
      } else {
        setAdmins(snap.docs.map(d => d.data()));
      }
    });
    const unsubE = onSnapshot(collection(db, 'events'), snap => {
      setEvents(snap.docs.map(d => d.data()));
    });
    const unsubH = onSnapshot(collection(db, 'holidays'), snap => {
      setCustomHolidays(snap.docs.map(d => d.data()));
    });
    const unsubC = onSnapshot(collection(db, 'courses'), snap => {
      if (snap.empty) {
        INITIAL_COURSES.forEach(c => setDoc(doc(db, 'courses', String(c.id)), c));
        setCourses(INITIAL_COURSES);
      } else {
        setCourses(snap.docs.map(d => d.data()));
      }
    });
    const unsubP = onSnapshot(collection(db, 'payroll_records'), snap => {
      setPayrollRecords(snap.docs.map(d => d.data()));
    });
    const unsubPC = onSnapshot(collection(db, 'payroll_confirmations'), snap => {
      setPayrollConfirmations(snap.docs.map(d => d.data()));
    });
    const unsubPT = onSnapshot(collection(db, 'payroll_templates'), snap => {
      if (snap.empty) {
        INITIAL_TEMPLATES.forEach(tpl => setDoc(doc(db, 'payroll_templates', String(tpl.id)), tpl));
        setPayrollTemplates(INITIAL_TEMPLATES);
      } else {
        setPayrollTemplates(snap.docs.map(d => d.data()));
      }
    });
    const unsubPTG = onSnapshot(collection(db, 'pt_groups'), snap => {
      if (snap.empty) {
        INITIAL_PT_GROUPS.forEach(g => setDoc(doc(db, 'pt_groups', String(g.id)), g));
        setPtGroups(INITIAL_PT_GROUPS);
      } else {
        setPtGroups(snap.docs.map(d => d.data()));
      }
    });
    const unsubTags = onSnapshot(doc(db, 'settings', 'project_tags'), snap => {
      if (snap.exists() && Array.isArray(snap.data()?.tags) && snap.data().tags.length > 0) {
        setProjectTags(snap.data().tags);
      } else {
        setDoc(doc(db, 'settings', 'project_tags'), { tags: DEFAULT_PROJECT_TAGS });
        setProjectTags(DEFAULT_PROJECT_TAGS);
      }
    });
    const unsubAutoLog = onSnapshot(doc(db, 'settings', 'payroll_autogen_log'), snap => {
      if (snap.exists()) setAutoGenLog(snap.data() || {});
    });
    const unsubDismissed = onSnapshot(doc(db, 'settings', 'debug_dismissed_anomalies'), snap => {
      if (snap.exists() && Array.isArray(snap.data()?.keys)) {
        setDismissedAnomalyKeys(snap.data().keys);
      } else {
        setDismissedAnomalyKeys([]);
      }
    });

    return () => {
      unsubT(); unsubA(); unsubE(); unsubH(); unsubC();
      unsubP(); unsubPC(); unsubPT(); unsubPTG(); unsubTags(); unsubAutoLog(); unsubDismissed();
    };
  }, [fbUser]);

  // 切換月份時，自動產生設定為「每月自動跳出」的固定薪資/代墊款
  useEffect(() => {
    if (!fbUser || currentUser?.role !== 'admin' || payrollTemplates.length === 0) return;
    const monthlyTemplates = payrollTemplates.filter(t => Boolean(t.autoGenerateMonthly));
    if (monthlyTemplates.length === 0) return;

    const generatedForMonth = Array.isArray(autoGenLog[selectedPayrollMonth]) ? autoGenLog[selectedPayrollMonth] : [];
    const toCreate = monthlyTemplates.filter(tpl => {
      if (generatedForMonth.includes(tpl.id)) return false;
      const alreadyExists = payrollRecords.some(r => r.month === selectedPayrollMonth && r.templateId === tpl.id);
      return !alreadyExists;
    });

    if (toCreate.length > 0) {
      const nextIds = [...generatedForMonth];
      toCreate.forEach(async (tpl) => {
        const recId = `pr_auto_${selectedPayrollMonth}_${tpl.id}`;
        nextIds.push(tpl.id);
        await setDoc(doc(db, 'payroll_records', recId), {
          id: recId,
          month: selectedPayrollMonth,
          category: tpl.category,
          payeeName: tpl.payeeName,
          teacherId: tpl.teacherId || '',
          amount: Number(tpl.amount) || 0,
          handlerName: '每月固定自動帶出',
          description: `${tpl.description} [固定項目]`,
          hours: 0,
          projectTag: tpl.projectTag || 'LOHAS',
          paidStatus: 'unpaid',
          templateId: tpl.id,
          createdAt: Date.now()
        });
      });
      setDoc(doc(db, 'settings', 'payroll_autogen_log'), {
        ...autoGenLog,
        [selectedPayrollMonth]: Array.from(new Set(nextIds))
      });
    }
  }, [fbUser, currentUser, selectedPayrollMonth, payrollTemplates, autoGenLog, payrollRecords]);

  // 通用 Dialog 工具
  const showAlert = (message, copyText = '') => setDialog({ isOpen: true, type: 'alert', message: String(message || ''), copyText: String(copyText || ''), onConfirm: null });
  const showConfirm = (message, onConfirm) => setDialog({ isOpen: true, type: 'confirm', message: String(message || ''), copyText: '', onConfirm });
  const closeDialog = () => setDialog({ isOpen: false, type: 'alert', message: '', copyText: '', onConfirm: null });
  const getHolidayName = (dateStr) => customHolidays.find(h => String(h?.date || '') === String(dateStr))?.name || TAIWAN_HOLIDAYS[dateStr];

  const handleDismissAnomalyKeys = async (keysToAdd) => {
    const nextKeys = Array.from(new Set([...dismissedAnomalyKeys, ...keysToAdd]));
    await setDoc(doc(db, 'settings', 'debug_dismissed_anomalies'), { keys: nextKeys });
  };

  const handleResetDismissedAnomaliesForMonth = async (monthStr) => {
    const prefix = `${monthStr}__`;
    const nextKeys = dismissedAnomalyKeys.filter(k => !String(k).startsWith(prefix));
    await setDoc(doc(db, 'settings', 'debug_dismissed_anomalies'), { keys: nextKeys });
  };

  const handleSafeCopyWithPreview = (text, titleMsg) => {
    const ok = safeCopyText(text);
    showAlert(
      ok ? `${titleMsg}（已複製到剪貼簿，也可直接由下方文字框全選複製）` : `${titleMsg}（請直接從下方文字框全選複製）`,
      text
    );
  };

  // ==========================================
  // 4. 排課與分組核心計算
  // ==========================================
  const groupedEvents = useMemo(() => {
    const groups = [];
    const processedBatchIds = new Set();
    const sortedEvents = [...events].sort((a, b) => (b?.updatedAt || b?.createdAt || 0) - (a?.updatedAt || a?.createdAt || 0));

    sortedEvents.forEach(ev => {
      if (!ev) return;
      if (ev.batchId) {
        if (!processedBatchIds.has(ev.batchId)) {
          processedBatchIds.add(ev.batchId);
          const batchEvents = events.filter(e => e.batchId === ev.batchId).sort((a, b) => String(a.date).localeCompare(String(b.date)));
          if (batchEvents.length > 0) {
            const first = batchEvents[0];
            const last = batchEvents[batchEvents.length - 1];
            const daysOfWeek = Array.from(new Set(batchEvents.map(e => new Date(e.date).getDay())));
            const latestUpdate = Math.max(...batchEvents.map(e => e.updatedAt || e.createdAt || 0));
            const allArchived = batchEvents.every(e => Boolean(e.archived));
            groups.push({
              isBatch: true,
              id: ev.batchId,
              teacherId: first.teacherId,
              type: first.type,
              reason: first.reason,
              startDate: first.date,
              endDate: last.date,
              slotIndices: first.slotIndices || [],
              events: batchEvents,
              daysOfWeek,
              sortTime: first.createdAt || 0,
              updateTime: latestUpdate,
              createdBy: first.createdBy,
              note: String(first.note || ''),
              status: String(first.status || 'approved'),
              archived: allArchived
            });
          }
        }
      } else {
        groups.push({
          isBatch: false,
          id: ev.id,
          teacherId: ev.teacherId,
          type: ev.type,
          reason: ev.reason,
          date: ev.date,
          slotIndices: ev.slotIndices || [],
          events: [ev],
          daysOfWeek: [new Date(ev.date).getDay()],
          sortTime: ev.createdAt || 0,
          updateTime: ev.updatedAt || ev.createdAt || 0,
          createdBy: ev.createdBy,
          note: String(ev.note || ''),
          status: String(ev.status || 'approved'),
          archived: Boolean(ev.archived)
        });
      }
    });
    return groups;
  }, [events]);

  const submitBatchData = async (batchData, targetTeacherId, existingBatchId = null, existingCreatedAt = null, creatorInfo = null, existingEventId = null, isSingle = false, extraEventsForConflict = [], ignoreEventIds = null) => {
    const { sMins, eMins, indices } = timeToSlotRange(batchData?.startTime, batchData?.endTime);
    if (sMins >= eMins || indices.length === 0) return { success: false, msg: '結束時間必須晚於開始時間。' };

    const startD = parseLocalDate(batchData?.startDate || formatDateLocal(new Date()));
    const endD = parseLocalDate(batchData?.endDate || formatDateLocal(new Date()));
    const newEvents = [];
    let overlapCount = 0;
    const conflicts = [];

    const finalReason = String(batchData?.courseName || '').trim() || (batchData?.eventType === 'unavailable' ? '無法排課' : '一般課程');
    const finalNote = String(batchData?.note || '').trim();
    const currentBatchId = isSingle ? null : (existingBatchId || `batch_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`);
    const creationTime = existingCreatedAt || Date.now();
    const currentTime = Date.now();
    const createdBy = creatorInfo || (currentUser ? `${currentUser.role === 'admin' ? '管理員' : '講師'}：${currentUser.name || ''}` : '系統');

    const finalStatus = (batchData?.eventType === 'pending' || currentUser?.role === 'teacher') ? 'pending' : 'approved';
    const finalType = batchData?.eventType === 'pending' ? 'course' : (batchData?.eventType || 'course');
    const excludeDates = batchData?.excludeDates || [];
    const skipHolidays = Boolean(batchData?.skipHolidays);
    const daysOfWeek = batchData?.daysOfWeek || [];
    const ignoreSet = ignoreEventIds instanceof Set ? ignoreEventIds : new Set(Array.isArray(ignoreEventIds) ? ignoreEventIds : []);
    const allExistingEvents = [...events.filter(ev => !ignoreSet.has(ev?.id)), ...(extraEventsForConflict || [])];

    for (let d = new Date(startD); d <= endD; d.setDate(d.getDate() + 1)) {
      if (daysOfWeek.includes(d.getDay())) {
        const dStr = formatDateLocal(d);
        if (excludeDates.includes(dStr)) continue;
        if (skipHolidays && getHolidayName(dStr)) continue;

        const conflictEv = allExistingEvents.find(ev => {
          const isSameTeacher = String(ev?.teacherId || '') === String(targetTeacherId);
          const isSameDate = String(ev?.date || '') === dStr;
          const evSlots = (ev?.slotIndices || []).map(Number);
          const isSameTime = evSlots.some(idx => indices.includes(idx));
          let isNotSelf = true;
          if (existingBatchId) isNotSelf = String(ev?.batchId || '') !== String(existingBatchId);
          else if (existingEventId) isNotSelf = String(ev?.id || '') !== String(existingEventId);
          return isSameTeacher && isSameDate && isSameTime && isNotSelf;
        });

        if (conflictEv) {
          overlapCount++;
          conflicts.push(`${dStr} ${batchData?.startTime}~${batchData?.endTime}（與「${conflictEv.reason || '既有排程'}」衝堂）`);
          continue;
        }
        newEvents.push({
          id: existingEventId && isSingle ? existingEventId : `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          batchId: currentBatchId,
          teacherId: String(targetTeacherId),
          date: dStr,
          slotIndices: indices,
          reason: finalReason,
          type: finalType,
          status: finalStatus,
          note: finalNote,
          originalTeacherId: batchData?.originalTeacherId || null,
          originalNote: batchData?.originalNote || '',
          createdBy,
          createdAt: creationTime,
          updatedAt: currentTime,
          archived: false
        });
      }
    }

    if (newEvents.length === 0) {
      return {
        success: false,
        msg: overlapCount > 0 ? '選取的時段皆已有排程衝突。' : '區間內沒有符合的日期。',
        overlapCount,
        conflicts
      };
    }

    if (existingBatchId) {
      const oldBatch = events.filter(e => e.batchId === existingBatchId);
      for (const old of oldBatch) await deleteDoc(doc(db, 'events', old.id));
    }
    for (const ev of newEvents) {
      await setDoc(doc(db, 'events', ev.id), ev);
    }

    return {
      success: true,
      count: newEvents.length,
      overlapCount,
      conflicts,
      isPending: finalStatus === 'pending',
      createdEvents: newEvents
    };
  };

  const handleSlotClick = (teacherId, dayDateStr, slotIndex) => {
    const isAdmin = currentUser?.role === 'admin';
    const isMySchedule = currentUser?.role === 'teacher' && String(currentUser?.teacherId) === String(teacherId);
    if (!isAdmin && !isMySchedule) return;

    const targetSlotNum = Number(slotIndex);
    const existing = events.find(
      e => String(e?.teacherId) === String(teacherId) &&
        String(e?.date) === String(dayDateStr) &&
        (e?.slotIndices || []).map(Number).includes(targetSlotNum)
    );

    if (existing) {
      const { startTime: resolvedStart, endTime: resolvedEnd } = getSlotStartEnd(existing.slotIndices);
      const groupFormat = {
        isBatch: false,
        id: existing.id,
        teacherId: existing.teacherId,
        type: existing.type,
        reason: existing.reason,
        date: existing.date,
        slotIndices: (existing.slotIndices || []).map(Number),
        events: [existing],
        daysOfWeek: [new Date(existing.date).getDay()],
        sortTime: existing.createdAt,
        updateTime: existing.updatedAt,
        createdBy: existing.createdBy,
        note: String(existing.note || ''),
        status: String(existing.status || 'approved')
      };
      setAdminEditModal({
        isOpen: true,
        group: groupFormat,
        teacherId: String(existing.teacherId),
        reason: String(existing.reason || ''),
        startTime: resolvedStart,
        endTime: resolvedEnd,
        daysOfWeek: groupFormat.daysOfWeek,
        startDate: String(existing.date || ''),
        endDate: String(existing.date || ''),
        type: existing.status === 'pending' ? 'pending' : String(existing.type || 'course'),
        createdBy: String(existing.createdBy || ''),
        note: String(existing.note || ''),
        isSubstitute: false,
        substituteTeacherId: ''
      });
      setSelection(null);
      return;
    }

    if (!selection) {
      setSelection({ date: dayDateStr, teacherId, startIndex: targetSlotNum });
    } else if (String(selection.date) === String(dayDateStr) && String(selection.teacherId) === String(teacherId)) {
      const start = Math.min(selection.startIndex, targetSlotNum);
      const end = Math.max(selection.startIndex, targetSlotNum);
      const indices = [];
      for (let i = start; i <= end; i++) indices.push(i);
      const conflict = events.some(
        e => String(e?.teacherId) === String(teacherId) &&
          String(e?.date) === String(dayDateStr) &&
          (e?.slotIndices || []).map(Number).some(idx => indices.includes(idx))
      );
      if (conflict) {
        showAlert('選取的時段與現有排程重疊。');
        return setSelection(null);
      }
      setAddModal({
        isOpen: true,
        date: String(dayDateStr),
        teacherId: String(teacherId),
        startIdx: start,
        endIdx: end,
        eventType: currentUser?.role === 'teacher' ? 'pending' : 'course',
        reason: '',
        isRepeat: false,
        endDate: String(dayDateStr),
        note: ''
      });
    } else {
      setSelection({ date: dayDateStr, teacherId, startIndex: targetSlotNum });
    }
  };

  // ==========================================
  // 5. 薪資連動、階梯 Bonus 與重訓同步引擎
  // ==========================================
  const syncMonthlyBonusForAllTeachers = async (targetMonth, baseRecordsSnapshot = null) => {
    const sourceRecords = baseRecordsSnapshot || payrollRecords;
    const monthRecords = sourceRecords.filter(r => r.month === targetMonth);

    const teacherMap = {};
    monthRecords.forEach(r => {
      if (r.category === '2' && !r.isAutoBonus) {
        const key = r.payeeName;
        if (!teacherMap[key]) teacherMap[key] = { payeeName: key, teacherId: r.teacherId || '', hours: 0, amount: 0 };
        teacherMap[key].hours += Number(r.hours) || 0;
        teacherMap[key].amount += Number(r.amount) || 0;
      }
    });

    const existingBonuses = monthRecords.filter(r => r.isAutoBonus);
    for (const bRec of existingBonuses) {
      const stats = teacherMap[bRec.payeeName];
      const { rate } = getBonusRateByHours(stats ? stats.hours : 0);
      if (!stats || rate <= 0) {
        await deleteDoc(doc(db, 'payroll_records', bRec.id));
      }
    }

    let bonusUpdatedCount = 0;
    for (const key of Object.keys(teacherMap)) {
      const stats = teacherMap[key];
      const { rate, label, roundedHours } = getBonusRateByHours(stats.hours);
      if (rate > 0 && stats.amount > 0) {
        const bonusAmount = Math.round(stats.amount * rate);
        const bonusId = `pr_bonus_${targetMonth}_${stats.teacherId || key}`;
        await setDoc(doc(db, 'payroll_records', bonusId), {
          id: bonusId,
          month: targetMonth,
          category: '2',
          payeeName: stats.payeeName,
          teacherId: stats.teacherId,
          amount: bonusAmount,
          handlerName: '系統自動計算',
          description: `🌟 月教課時數達標獎金 (${stats.hours.toFixed(1)} hr → 採計 ${roundedHours} hr，級距 ${label} × $${stats.amount.toLocaleString()})`,
          hours: 0,
          projectTag: 'LOHAS',
          paidStatus: 'unpaid',
          isAutoBonus: true,
          createdAt: Date.now()
        });
        bonusUpdatedCount++;
      }
    }
    return bonusUpdatedCount;
  };

  const handleAutoSyncPayrollFromSchedule = async () => {
    const monthEvents = events.filter(
      ev => String(ev?.date || '').startsWith(selectedPayrollMonth) &&
        ev?.type === 'course' &&
        ev?.status === 'approved'
    );

    if (monthEvents.length === 0) {
      return showAlert(`${selectedPayrollMonth} 月份目前沒有已核准的上課排程可供結算。`);
    }

    const oldScheduleRecords = payrollRecords.filter(r =>
      r.month === selectedPayrollMonth &&
      r.category === '2' &&
      !r.ptGroupId &&
      !r.isAutoBonus &&
      (
        Boolean(r.isFromSchedule) ||
        r.handlerName === '課表自動結算' ||
        String(r.id || '').startsWith('pr_sched_') ||
        String(r.id || '').startsWith('pr_auto_teach_') ||
        String(r.id || '').startsWith('pr_course_') ||
        /[|｜]\s*\$\d+/.test(String(r.description || ''))
      )
    );
    const oldIdsToDelete = new Set(oldScheduleRecords.map(r => r.id));
    for (const oldRec of oldScheduleRecords) {
      await deleteDoc(doc(db, 'payroll_records', oldRec.id));
    }

    const groupedByTeacherCourse = {};
    monthEvents.forEach(ev => {
      const teacher = teachers.find(t => String(t.id) === String(ev.teacherId));
      const teacherName = teacher?.name || '未知老師';
      const courseName = String(ev.reason || '一般課程').trim();
      const key = `${ev.teacherId}__${courseName}`;
      const matchedCourse = findMatchingCourse(courses, courseName);
      const matchedPtGroup = ptGroups.find(g => normalizeCourseKey(g.name) === normalizeCourseKey(courseName));
      const isPtCourse = Boolean(matchedPtGroup) || courseName.includes('重訓') || courseName.toUpperCase().includes('PT');

      const hourlyRate = (matchedCourse && matchedCourse.hasCustomRate)
        ? (Number(matchedCourse.customHourlyRate) || 800)
        : (Number(teacher?.defaultRate) || 800);

      const resolvedProjectTag = matchedCourse?.projectTag
        ? matchedCourse.projectTag
        : (isPtCourse ? '重訓' : (courseName.includes('線上') ? '線上課' : '未分類'));

      const sessionHours = ((ev.slotIndices || []).length) * 0.5;
      const dateShort = String(ev.date || '').slice(5).replace('-', '/');

      if (!groupedByTeacherCourse[key]) {
        groupedByTeacherCourse[key] = {
          teacherId: String(ev.teacherId),
          teacherName,
          courseName,
          projectTag: resolvedProjectTag,
          hourlyRate,
          totalHours: 0,
          dates: []
        };
      }
      groupedByTeacherCourse[key].totalHours += sessionHours;
      groupedByTeacherCourse[key].dates.push(dateShort);
    });

    const newlyCreatedRecords = [];
    for (const key of Object.keys(groupedByTeacherCourse)) {
      const g = groupedByTeacherCourse[key];
      const sortedDates = g.dates.sort();
      const amount = Math.round(g.totalHours * g.hourlyRate);
      const recId = `pr_sched_${selectedPayrollMonth}_${g.teacherId}_${g.courseName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '')}`;
      const rec = {
        id: recId,
        month: selectedPayrollMonth,
        category: '2',
        payeeName: g.teacherName,
        teacherId: g.teacherId,
        amount,
        handlerName: '課表自動結算',
        description: `${g.courseName} (${sortedDates.join(', ')})｜$${g.hourlyRate}/hr × ${g.totalHours}hr`,
        hours: g.totalHours,
        projectTag: g.projectTag,
        paidStatus: 'unpaid',
        isFromSchedule: true,
        createdAt: Date.now()
      };
      await setDoc(doc(db, 'payroll_records', recId), rec);
      newlyCreatedRecords.push(rec);
    }

    const mergedSnapshot = [
      ...payrollRecords.filter(r => !oldIdsToDelete.has(r.id) && !newlyCreatedRecords.some(nr => nr.id === r.id)),
      ...newlyCreatedRecords
    ];
    const bonusCount = await syncMonthlyBonusForAllTeachers(selectedPayrollMonth, mergedSnapshot);
    const anomalyWarning = reconciliationReport.durationAnomalies.length > 0
      ? `\n\n⚠️ 注意：系統偵測到 ${reconciliationReport.durationAnomalies.length} 個專案出現「同專案單堂時數不一致」的異常（例如原為 2 小時卻誤排成 0.5 小時），建議立即查看薪資總表上方的黃色警示或開啟「對帳與未分類偵錯」確認！`
      : '';
    showAlert(`已完成 ${selectedPayrollMonth} 教課費結算！已自動清理 ${oldScheduleRecords.length} 筆舊有／重複結算紀錄，更新 ${newlyCreatedRecords.length} 筆最新教課明細，並同步核算 ${bonusCount} 位達標老師的階梯 Bonus。${anomalyWarning}`);
  };

  // 重訓組別儲存並同步每堂課費 + 每堂獨立場地費至對應月份薪資
  const handleSavePtGroup = async (e) => {
    e.preventDefault();
    if (!ptModal.name.trim() || !ptModal.teacherId) return showAlert('請填寫組別名稱並選擇負責教練。');
    const teacher = teachers.find(t => String(t.id) === String(ptModal.teacherId));
    const teacherName = teacher?.name || '未知教練';
    const groupId = ptModal.id || `pt_${Date.now()}`;

    const normalizedSessions = Array.from({ length: Math.max(1, Number(ptModal.totalSessions) || 1) }, (_, idx) => {
      const existing = ptModal.sessions[idx];
      return {
        index: idx + 1,
        date: existing?.date || '',
        hasVenueFee: existing ? Boolean(existing.hasVenueFee) : true,
        venueFee: existing !== undefined ? Number(existing.venueFee || 0) : Number(ptModal.defaultVenueFee || 0)
      };
    });

    const payload = {
      id: groupId,
      name: ptModal.name.trim(),
      teacherId: String(ptModal.teacherId),
      sessionFee: Number(ptModal.sessionFee) || 0,
      defaultVenueFee: Number(ptModal.defaultVenueFee) || 0,
      totalSessions: normalizedSessions.length,
      notes: ptModal.notes || '',
      sessions: normalizedSessions
    };

    await setDoc(doc(db, 'pt_groups', groupId), payload);

    const oldPtRecords = payrollRecords.filter(r => r.ptGroupId === groupId);
    for (const oldRec of oldPtRecords) {
      await deleteDoc(doc(db, 'payroll_records', oldRec.id));
    }

    const touchedMonths = new Set();
    const newRecords = [];

    for (const s of normalizedSessions) {
      if (!s.date) continue;
      const mStr = String(s.date).slice(0, 7);
      touchedMonths.add(mStr);

      const feeRecId = `pr_pt_fee_${groupId}_s${s.index}`;
      const feeRec = {
        id: feeRecId,
        month: mStr,
        category: '2',
        payeeName: teacherName,
        teacherId: String(ptModal.teacherId),
        amount: Number(payload.sessionFee) || 0,
        handlerName: '重訓專區連動',
        description: `[重訓] ${payload.name} 第${s.index}堂 (${s.date})`,
        hours: 1,
        projectTag: '重訓',
        paidStatus: 'unpaid',
        ptGroupId: groupId,
        createdAt: Date.now()
      };
      await setDoc(doc(db, 'payroll_records', feeRecId), feeRec);
      newRecords.push(feeRec);

      if (s.hasVenueFee && Number(s.venueFee) > 0) {
        const venueRecId = `pr_pt_venue_${groupId}_s${s.index}`;
        const venueRec = {
          id: venueRecId,
          month: mStr,
          category: '0',
          payeeName: teacherName,
          teacherId: String(ptModal.teacherId),
          amount: Number(s.venueFee),
          handlerName: '重訓專區連動',
          description: `[重訓場地費] ${payload.name} 第${s.index}堂 (${s.date})`,
          hours: 0,
          projectTag: '重訓',
          paidStatus: 'unpaid',
          ptGroupId: groupId,
          createdAt: Date.now()
        };
        await setDoc(doc(db, 'payroll_records', venueRecId), venueRec);
        newRecords.push(venueRec);
      }
    }

    const mergedSnapshot = [
      ...payrollRecords.filter(r => r.ptGroupId !== groupId),
      ...newRecords
    ];
    for (const m of touchedMonths) {
      await syncMonthlyBonusForAllTeachers(m, mergedSnapshot);
    }

    setPtModal({ ...ptModal, isOpen: false });
    showAlert(`已儲存「${payload.name}」，並自動同步 ${normalizedSessions.filter(s => s.date).length} 堂已上課紀錄與場地費至教練薪資明細！`);
  };

  // 刪除開課專案
  const handleConfirmDeleteCourse = async () => {
    const targetCourse = deleteCourseModal.course;
    if (!targetCourse) return;
    const courseName = String(targetCourse.name || '').trim();

    await deleteDoc(doc(db, 'courses', targetCourse.id));

    let deletedEventsCount = 0;
    if (deleteCourseModal.deleteEvents && courseName) {
      const linkedEvents = events.filter(
        ev => String(ev.reason || '').trim() === courseName && ev.type === 'course'
      );
      for (const ev of linkedEvents) {
        await deleteDoc(doc(db, 'events', ev.id));
      }
      deletedEventsCount = linkedEvents.length;
    }

    let deletedPayrollCount = 0;
    if (deleteCourseModal.deletePayroll && courseName) {
      const linkedPayroll = payrollRecords.filter(
        r => r.category === '2' &&
          !r.isAutoBonus &&
          !r.ptGroupId &&
          (String(r.description || '').startsWith(`${courseName} (`) || String(r.description || '').trim() === courseName)
      );
      const deletedIds = new Set(linkedPayroll.map(r => r.id));
      const touchedMonths = new Set();
      for (const rec of linkedPayroll) {
        touchedMonths.add(rec.month);
        await deleteDoc(doc(db, 'payroll_records', rec.id));
      }
      deletedPayrollCount = linkedPayroll.length;

      if (touchedMonths.size > 0) {
        const remainingRecords = payrollRecords.filter(r => !deletedIds.has(r.id));
        for (const m of touchedMonths) {
          await syncMonthlyBonusForAllTeachers(m, remainingRecords);
        }
      }
    }

    if (selectedCourseDetail?.id === targetCourse.id) setSelectedCourseDetail(null);
    if (courseModal.isOpen && courseModal.id === targetCourse.id) {
      setCourseModal(prev => ({ ...prev, isOpen: false }));
    }
    setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true });

    const summaryParts = [`已刪除開課專案「${courseName}」`];
    if (deleteCourseModal.deleteEvents) summaryParts.push(`同步刪除 ${deletedEventsCount} 堂課表排程`);
    if (deleteCourseModal.deletePayroll) summaryParts.push(`同步移除 ${deletedPayrollCount} 筆薪資明細並重算 Bonus`);
    showAlert(`${summaryParts.join('，')}。`);
  };

  // ==========================================
  // 6. 薪資結構彙整（頂層 useMemo 遵守 Hooks 規則）
  // ==========================================
  const monthPayrollRecords = useMemo(() => {
    return payrollRecords.filter(r => {
      if (r.month !== selectedPayrollMonth) return false;
      if (currentUser?.role === 'teacher' && r.payeeName !== currentUser.name) return false;
      if (currentUser?.role === 'admin' && payrollFilterPerson !== 'ALL' && r.payeeName !== payrollFilterPerson) return false;
      if (payrollFilterProject !== 'ALL' && r.projectTag !== payrollFilterProject) return false;
      return true;
    });
  }, [payrollRecords, selectedPayrollMonth, currentUser, payrollFilterPerson, payrollFilterProject]);

  const personSummaries = useMemo(() => {
    const map = {};
    const allMonthRecs = payrollRecords.filter(r => r.month === selectedPayrollMonth);

    teachers.forEach(t => {
      map[t.name] = {
        payeeName: t.name,
        teacherId: String(t.id),
        email: t.email || '',
        cat0Unpaid: 0,
        cat0Paid: 0,
        cat1: 0,
        cat2Teaching: 0,
        cat2Bonus: 0,
        cat2: 0,
        totalHours: 0,
        pendingTotal: 0,
        records: []
      };
    });

    allMonthRecs.forEach(r => {
      const name = r.payeeName || '未命名';
      if (!map[name]) {
        map[name] = {
          payeeName: name,
          teacherId: r.teacherId || '',
          email: '',
          cat0Unpaid: 0,
          cat0Paid: 0,
          cat1: 0,
          cat2Teaching: 0,
          cat2Bonus: 0,
          cat2: 0,
          totalHours: 0,
          pendingTotal: 0,
          records: []
        };
      }
      const amt = Number(r.amount) || 0;
      map[name].records.push(r);
      if (r.category === '0') {
        if (r.paidStatus === 'paid') {
          map[name].cat0Paid += amt;
        } else {
          map[name].cat0Unpaid += amt;
        }
      } else if (r.category === '1') {
        map[name].cat1 += amt;
      } else if (r.category === '2') {
        map[name].cat2 += amt;
        if (r.isAutoBonus) {
          map[name].cat2Bonus += amt;
        } else {
          map[name].cat2Teaching += amt;
          map[name].totalHours += Number(r.hours) || 0;
        }
      }
    });

    return Object.values(map).map(item => {
      const pendingTotal = item.cat0Unpaid + item.cat1 + item.cat2Teaching + item.cat2Bonus;
      const bonusInfo = getBonusRateByHours(item.totalHours);
      const conf = payrollConfirmations.find(c => c.month === selectedPayrollMonth && c.payeeName === item.payeeName);
      return {
        ...item,
        pendingTotal,
        bonusInfo,
        confirmation: conf || { status: 'none', note: '', sentAt: null, confirmedAt: null }
      };
    });
  }, [payrollRecords, selectedPayrollMonth, teachers, payrollConfirmations]);

  // 資料對帳與未分類自動偵錯引擎
  const reconciliationReport = useMemo(() => {
    const monthApprovedEvents = events.filter(
      ev => String(ev?.date || '').startsWith(selectedPayrollMonth) &&
        ev?.type === 'course' &&
        ev?.status === 'approved'
    );
    const monthAllPayroll = payrollRecords.filter(r => r.month === selectedPayrollMonth);
    const ptGroupNameSet = new Set(ptGroups.map(g => normalizeCourseKey(g.name)));

    const unmatchedMap = {};
    monthApprovedEvents.forEach(ev => {
      const cName = String(ev.reason || '一般課程').trim();
      if (cName.includes('線上')) return;
      const matchedInCourses = Boolean(findMatchingCourse(courses, cName));
      const matchedInPt = ptGroupNameSet.has(normalizeCourseKey(cName));
      if (!matchedInCourses && !matchedInPt) {
        if (!unmatchedMap[cName]) {
          unmatchedMap[cName] = {
            courseName: cName,
            isOnlineHint: cName.includes('線上'),
            isPtHint: cName.includes('重訓') || cName.toUpperCase().includes('PT'),
            eventIds: [],
            totalHours: 0,
            teacherNames: new Set()
          };
        }
        unmatchedMap[cName].eventIds.push(ev.id);
        unmatchedMap[cName].totalHours += ((ev.slotIndices || []).length) * 0.5;
        const tName = teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未知老師';
        unmatchedMap[cName].teacherNames.add(tName);
      }
    });
    const unmatchedScheduleGroups = Object.values(unmatchedMap).map(item => ({
      ...item,
      teacherList: Array.from(item.teacherNames)
    }));

    const builtInValidTags = ['線上課', '重訓'];
    const uncategorizedPayroll = monthAllPayroll.filter(
      r => !r.projectTag || r.projectTag === '未分類' || (!projectTags.includes(r.projectTag) && !builtInValidTags.includes(r.projectTag))
    );

    const teacherDiffs = [];
    teachers.forEach(t => {
      const tId = String(t.id);
      const tEvents = monthApprovedEvents.filter(ev => String(ev.teacherId) === tId);
      const schedHours = tEvents.reduce((sum, ev) => sum + ((ev.slotIndices || []).length * 0.5), 0);

      const tPtSessions = ptGroups
        .filter(g => String(g.teacherId) === tId)
        .reduce((sum, g) => sum + (Array.isArray(g.sessions) ? g.sessions.filter(s => String(s.date || '').startsWith(selectedPayrollMonth)).length : 0), 0);

      const tPayroll = monthAllPayroll.filter(r => r.payeeName === t.name || String(r.teacherId) === tId);
      const payrollSchedHours = tPayroll
        .filter(r => r.category === '2' && r.isFromSchedule)
        .reduce((sum, r) => sum + (Number(r.hours) || 0), 0);
      const payrollPtSessions = tPayroll.filter(r => r.category === '2' && Boolean(r.ptGroupId)).length;

      const schedDiff = Number((schedHours - payrollSchedHours).toFixed(1));
      const ptDiff = tPtSessions - payrollPtSessions;

      if (Math.abs(schedDiff) > 0.01 || ptDiff !== 0) {
        teacherDiffs.push({
          teacherId: tId,
          teacherName: t.name,
          schedHours,
          payrollSchedHours,
          schedDiff,
          tPtSessions,
          payrollPtSessions,
          ptDiff
        });
      }
    });

    const courseEventsMap = {};
    monthApprovedEvents.forEach(ev => {
      const cName = String(ev.reason || '一般課程').trim();
      if (!courseEventsMap[cName]) courseEventsMap[cName] = [];
      courseEventsMap[cName].push(ev);
    });

    const durationAnomalies = [];
    let dismissedDurationCount = 0;
    Object.entries(courseEventsMap).forEach(([courseName, evList]) => {
      const matchedCourse = findMatchingCourse(courses, courseName);
      const configuredDurations = new Set();
      if (matchedCourse && Array.isArray(matchedCourse.timeSlots)) {
        matchedCourse.timeSlots.forEach(slot => {
          const { indices } = timeToSlotRange(slot.startTime, slot.endTime);
          if (indices.length > 0) configuredDurations.add(indices.length * 0.5);
        });
      }

      const durationCounts = {};
      const sessionsWithInfo = evList.map(ev => {
        const { startTime, endTime, hours } = getSlotStartEnd(ev.slotIndices);
        durationCounts[hours] = (durationCounts[hours] || 0) + 1;
        const teacherName = teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未知老師';
        return {
          event: ev,
          date: ev.date,
          teacherName,
          startTime,
          endTime,
          hours
        };
      }).sort((a, b) => String(a.date).localeCompare(String(b.date)));

      const distinctDurations = Object.keys(durationCounts).map(Number).sort((a, b) => a - b);
      const hasMixedDurations = distinctDurations.length > 1;
      const hasProjectMismatch = configuredDurations.size > 0 && distinctDurations.some(d => !configuredDurations.has(d));

      if (hasMixedDurations || hasProjectMismatch) {
        let expectedHoursList = Array.from(configuredDurations).sort((a, b) => a - b);
        if (expectedHoursList.length === 0) {
          let modeHours = distinctDurations[0];
          let maxCount = -1;
          distinctDurations.forEach(d => {
            if ((durationCounts[d] || 0) > maxCount) {
              maxCount = durationCounts[d] || 0;
              modeHours = d;
            }
          });
          expectedHoursList = [modeHours];
        }

        const rawOutliers = sessionsWithInfo.filter(s => !expectedHoursList.includes(s.hours));
        const activeOutliers = rawOutliers.filter(
          s => !dismissedAnomalyKeys.includes(`${selectedPayrollMonth}__${s.event.id}__${s.hours}`)
        );
        dismissedDurationCount += (rawOutliers.length - activeOutliers.length);

        if (activeOutliers.length > 0) {
          durationAnomalies.push({
            courseName,
            expectedHoursList,
            distinctDurations,
            totalSessions: sessionsWithInfo.length,
            outlierSessions: activeOutliers,
            allSessions: sessionsWithInfo
          });
        }
      }
    });

    const criticalUnmatchedCount = unmatchedScheduleGroups.filter(g => !g.isOnlineHint && !g.isPtHint).length;
    const totalIssueCount = criticalUnmatchedCount + uncategorizedPayroll.length + teacherDiffs.length + durationAnomalies.length;

    return {
      unmatchedScheduleGroups,
      uncategorizedPayroll,
      teacherDiffs,
      durationAnomalies,
      dismissedDurationCount,
      totalIssueCount
    };
  }, [events, courses, payrollRecords, ptGroups, teachers, projectTags, selectedPayrollMonth, dismissedAnomalyKeys]);

  // 產出個人對帳單文字
  const buildPersonalStatementText = (summary) => {
    const header = buildSalaryAnnouncementText(selectedPayrollMonth);
    const unpaidCat0 = summary.records.filter(r => r.category === '0' && r.paidStatus !== 'paid');
    const paidCat0 = summary.records.filter(r => r.category === '0' && r.paidStatus === 'paid');
    const cat1List = summary.records.filter(r => r.category === '1');
    const cat2TeachingList = summary.records.filter(r => r.category === '2' && !r.isAutoBonus);
    const cat2BonusList = summary.records.filter(r => r.category === '2' && Boolean(r.isAutoBonus));

    return [
      header,
      ``,
      `====================================`,
      `【${summary.payeeName} 老師｜${selectedPayrollMonth} 個人薪資明細】`,
      `------------------------------------`,
      `■ 0. 代墊款（尚未付款，計入本次撥款）：$${summary.cat0Unpaid.toLocaleString()}`,
      ...(unpaidCat0.length > 0 ? unpaidCat0.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      ...(paidCat0.length > 0 ? [
        ``,
        `■ 0-已付. 代墊款（已提前發放，不重複計入本次撥款）：$${summary.cat0Paid.toLocaleString()}`,
        ...paidCat0.map(r => `  ✓ [已付款] ${r.description}：$${Number(r.amount).toLocaleString()}`)
      ] : []),
      ``,
      `■ 1. 行政與專案費用：$${summary.cat1.toLocaleString()}`,
      ...(cat1List.length > 0 ? cat1List.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      ``,
      `■ 2. 教課鐘點費用：$${summary.cat2Teaching.toLocaleString()}（本月累計 ${summary.totalHours.toFixed(1)} hr）`,
      ...(cat2TeachingList.length > 0 ? cat2TeachingList.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      ``,
      `■ 🌟 階梯時數達標 Bonus 獎金：$${summary.cat2Bonus.toLocaleString()}（獎金級距 ${summary.bonusInfo.label}）`,
      ...(cat2BonusList.length > 0 ? cat2BonusList.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      `------------------------------------`,
      `💰 本月實際待撥款總金額：$${summary.pendingTotal.toLocaleString()}`,
      `====================================`
    ].join('\n');
  };

  const handleSendSalaryConfirmationEmail = async (summary) => {
    const confId = `conf_${selectedPayrollMonth}_${summary.payeeName}`;
    await setDoc(doc(db, 'payroll_confirmations', confId), {
      id: confId,
      month: selectedPayrollMonth,
      payeeName: summary.payeeName,
      status: 'sent',
      sentAt: Date.now(),
      note: ''
    });

    const bodyText = buildPersonalStatementText(summary);
    const subject = encodeURIComponent(`【${selectedPayrollMonth} 薪資明細確認】${summary.payeeName} 老師`);
    const body = encodeURIComponent(bodyText);
    if (summary.email) {
      try {
        window.open(`mailto:${summary.email}?subject=${subject}&body=${body}`, '_blank');
      } catch (e) {
        console.error('mailto error:', e);
      }
    }
    handleSafeCopyWithPreview(
      bodyText,
      summary.email
        ? `已標記為「已寄出通知」並嘗試開啟信箱寄送給 ${summary.email}`
        : `已標記為「已寄出通知」（尚未設定 ${summary.payeeName} 的 Email，您可直接複製以下對帳單傳送）`
    );
  };

  // ==========================================
  // 7. 權限與登入畫面
  // ==========================================
  const isAdmin = currentUser?.role === 'admin';
  const currentAdminObj = isAdmin ? admins.find(a => String(a.id) === String(currentUser?.id)) : null;
  const isSuperAdmin = Boolean(
    isAdmin && (
      currentAdminObj
        ? (Boolean(currentAdminObj.isSuper) || String(currentAdminObj.id) === 'admin_1' || String(currentAdminObj.username) === 'pp')
        : Boolean(currentUser?.isSuper || String(currentUser?.id) === 'admin_1' || String(currentUser?.username) === 'pp')
    )
  );
  const canAdminAccess = (viewKey) => {
    if (!isAdmin) return false;
    if (isSuperAdmin) return true;
    if (currentAdminObj && Array.isArray(currentAdminObj.permissions)) {
      return currentAdminObj.permissions.includes(viewKey);
    }
    return DEFAULT_SUB_ADMIN_PERMISSIONS.includes(viewKey);
  };
  const pendingCount = groupedEvents.filter(g => g?.status === 'pending' && !g?.archived).length;

  if (isLoading) {
    return (
      <div className="morandi-app min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <MorandiThemeStyle />
        <div className="w-10 h-10 border-4 border-[#7A848D] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-500">正在載入 LOHAS 營運管理中心...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="morandi-app min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <MorandiThemeStyle />
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 max-w-md w-full p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <CalendarDays size={24} />
            </div>
            <h1 className="text-xl font-black text-slate-900">LOHAS 營運管理中心</h1>
            <p className="text-xs text-slate-500">排課排程 · 開課專案 · 重訓紀錄 · 薪資請款整合系統</p>
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              const username = String(e.target.username.value || '').trim();
              const password = String(e.target.password.value || '').trim();
              const found = admins.find(a => String(a.username) === username && String(a.password) === password);
              if (found) {
                const isSuper = Boolean(found.isSuper) || String(found.id) === 'admin_1' || String(found.username) === 'pp';
                const allowedViews = isSuper
                  ? ALL_ADMIN_PERMISSION_KEYS
                  : (Array.isArray(found.permissions) && found.permissions.length > 0 ? found.permissions : DEFAULT_SUB_ADMIN_PERMISSIONS);
                setCurrentUser({
                  role: 'admin',
                  name: String(found.name),
                  id: String(found.id),
                  username: String(found.username),
                  isSuper
                });
                setCurrentView(allowedViews[0] || 'home');
              } else if (username === 'pp' && password === '1234' && !admins.some(a => String(a.username) === 'pp')) {
                const ppAdmin = { id: 'admin_pp', name: '最高管理員', username: 'pp', password: '1234', isSuper: true, permissions: ALL_ADMIN_PERMISSION_KEYS };
                setDoc(doc(db, 'admins', 'admin_pp'), ppAdmin);
                setCurrentUser({ role: 'admin', name: '最高管理員', id: 'admin_pp', username: 'pp', isSuper: true });
                setCurrentView('home');
              } else {
                showAlert('管理員帳號或密碼不正確，請重新確認。');
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="font-bold text-slate-700 flex items-center gap-1.5">
              <Shield size={14} className="text-indigo-600" /> 管理員登入
            </div>
            <input name="username" placeholder="請輸入管理員帳號" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-semibold" />
            <input name="password" type="password" placeholder="請輸入密碼" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-semibold" />
            <button type="submit" className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-all">
              管理員登入系統
            </button>
          </form>

          <div className="border-t border-slate-100 pt-5 space-y-2.5">
            <div className="text-center space-y-1">
              <div className="text-xs font-bold text-slate-700">或選擇講師登入</div>
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                🔑 提示：登入密碼為您的「身分證後四碼」
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {teachers.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTeacherLoginModal({ isOpen: true, teacher: t, password: '', error: '' });
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/60 flex items-center gap-2.5 text-left transition-all"
                >
                  <span className={`w-7 h-7 rounded-lg ${t.avatar || 'bg-slate-700'} text-white text-xs font-black flex items-center justify-center shrink-0`}>
                    {String(t.name || '?')[0]}
                  </span>
                  <span className="text-xs font-bold text-slate-800 truncate">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 講師密碼驗證 Modal（預設身分證後四碼） */}
        {teacherLoginModal.isOpen && teacherLoginModal.teacher && (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[180] p-4 backdrop-blur-xs">
            <form
              onSubmit={e => {
                e.preventDefault();
                const expected = String(teacherLoginModal.teacher.passcode || '0000').trim();
                const entered = String(teacherLoginModal.password || '').trim();
                if (entered === expected) {
                  const t = teacherLoginModal.teacher;
                  setTeacherLoginModal({ isOpen: false, teacher: null, password: '', error: '' });
                  setCurrentUser({ role: 'teacher', name: String(t.name), teacherId: String(t.id) });
                  setSelectedTeacher(t);
                  setCurrentView('payroll');
                } else {
                  setTeacherLoginModal(prev => ({ ...prev, error: '密碼錯誤，請確認您的身分證後四碼或洽管理員查詢。' }));
                }
              }}
              className="bg-white p-6 rounded-2xl shadow-2xl max-w-xs w-full border border-slate-200 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className={`w-9 h-9 rounded-xl ${teacherLoginModal.teacher.avatar || 'bg-slate-700'} text-white text-sm font-black flex items-center justify-center`}>
                    {String(teacherLoginModal.teacher.name || '?')[0]}
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">{teacherLoginModal.teacher.name} 老師登入</h3>
                    <p className="text-[11px] font-bold text-indigo-700">🔑 密碼為您的「身分證後四碼」</p>
                  </div>
                </div>
                <button type="button" onClick={() => setTeacherLoginModal({ isOpen: false, teacher: null, password: '', error: '' })} className="text-slate-400 hover:text-slate-700">
                  <XCircle size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                <input
                  autoFocus
                  type="password"
                  inputMode="numeric"
                  value={teacherLoginModal.password}
                  onChange={e => setTeacherLoginModal(prev => ({ ...prev, password: e.target.value, error: '' }))}
                  placeholder="請輸入身分證後四碼"
                  className="w-full p-3 border border-slate-200 rounded-xl text-center text-sm font-bold tracking-widest outline-none focus:border-indigo-500"
                />
                {teacherLoginModal.error && (
                  <p className="text-[11px] font-bold text-rose-600 text-center">{teacherLoginModal.error}</p>
                )}
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setTeacherLoginModal({ isOpen: false, teacher: null, password: '', error: '' })} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold">
                  取消
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">
                  確認登入
                </button>
              </div>
            </form>
          </div>
        )}

        {dialog.isOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[200] p-4">
            <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full border border-slate-200 space-y-4">
              <p className="text-sm font-bold text-slate-800">{dialog.message}</p>
              <button onClick={closeDialog} className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold">確定</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 8. 各分頁視圖渲染
  // ==========================================
  // --- 視圖 1：教師週課表（支援多師整合對照）＆ 課程總表（當日 / 當週 / 當月） ---
  const renderHomeOrScheduleView = () => {
    const effectiveSelectedIds = (() => {
      if (!isAdmin) return currentUser?.teacherId ? [String(currentUser.teacherId)] : [];
      const validIds = selectedTeacherIds.filter(id => teachers.some(t => String(t.id) === String(id)));
      if (validIds.length > 0) return validIds;
      if (selectedTeacher && teachers.some(t => String(t.id) === String(selectedTeacher.id))) {
        return [String(selectedTeacher.id)];
      }
      return teachers[0]?.id ? [String(teachers[0].id)] : [];
    })();

    const activeTeachers = teachers.filter(t => effectiveSelectedIds.includes(String(t.id)));
    const isMultiTeacherMode = isAdmin && activeTeachers.length > 1;
    const singleTeacher = activeTeachers[0] || null;

    const toggleTeacherSelection = (teacherId) => {
      const idStr = String(teacherId);
      setSelection(null);
      if (effectiveSelectedIds.includes(idStr)) {
        if (effectiveSelectedIds.length <= 1) return;
        setSelectedTeacherIds(effectiveSelectedIds.filter(x => x !== idStr));
      } else {
        setSelectedTeacherIds([...effectiveSelectedIds, idStr]);
      }
    };

    const renderCourseOverviewBoard = () => {
      const now = new Date();
      const todayStr = formatDateLocal(now);
      const nowMins = now.getHours() * 60 + now.getMinutes();

      const baseD = new Date(overviewDate);
      const overviewDateStr = formatDateLocal(baseD);
      const overviewWeekDays = getCurrentWeek(baseD);
      const overviewMonthPrefix = `${baseD.getFullYear()}-${String(baseD.getMonth() + 1).padStart(2, '0')}`;

      const rangeLabel = overviewRange === 'day'
        ? `${overviewDateStr} (週${DAY_LABELS[baseD.getDay()]})`
        : overviewRange === 'week'
          ? `${overviewWeekDays[0].dateStr} ~ ${overviewWeekDays[6].dateStr}`
          : `${baseD.getFullYear()} 年 ${baseD.getMonth() + 1} 月`;

      const shiftOverviewDate = (dir) => {
        const next = new Date(baseD);
        if (overviewRange === 'day') next.setDate(next.getDate() + dir);
        else if (overviewRange === 'week') next.setDate(next.getDate() + dir * 7);
        else next.setMonth(next.getMonth() + dir);
        setOverviewDate(next);
      };

      const matchedEvents = events
        .filter(ev => {
          if (!ev || !ev.date) return false;
          if (overviewHideUnavailable && ev.type === 'unavailable') return false;
          if (effectiveSelectedIds.length > 0 && !effectiveSelectedIds.includes(String(ev.teacherId))) return false;
          if (overviewRange === 'day') return ev.date === overviewDateStr;
          if (overviewRange === 'week') return ev.date >= overviewWeekDays[0].dateStr && ev.date <= overviewWeekDays[6].dateStr;
          return String(ev.date).startsWith(overviewMonthPrefix);
        })
        .map(ev => {
          const { startTime, endTime, hours } = getSlotStartEnd(ev.slotIndices);
          const { sMins, eMins } = timeToSlotRange(startTime, endTime);
          const teacher = teachers.find(t => String(t.id) === String(ev.teacherId));
          const matchedCourse = findMatchingCourse(courses, ev.reason);
          let liveState = 'upcoming';
          if (ev.date < todayStr) liveState = 'finished';
          else if (ev.date > todayStr) liveState = 'upcoming';
          else {
            if (nowMins >= sMins && nowMins < eMins) liveState = 'ongoing';
            else if (nowMins >= eMins) liveState = 'finished';
            else liveState = 'upcoming';
          }
          return {
            ev,
            startTime,
            endTime,
            hours,
            sMins,
            teacher,
            projectTag: matchedCourse?.projectTag || (String(ev.reason || '').includes('線上') ? '線上課' : (String(ev.reason || '').includes('重訓') ? '重訓' : '')),
            liveState
          };
        })
        .sort((a, b) => {
          const dCmp = String(a.ev.date).localeCompare(String(b.ev.date));
          if (dCmp !== 0) return dCmp;
          return a.sMins - b.sMins;
        });

      const ongoingCount = matchedEvents.filter(item => item.liveState === 'ongoing' && item.ev.type === 'course').length;
      const totalHours = matchedEvents.reduce((sum, item) => sum + item.hours, 0);
      const activeCoachCount = new Set(matchedEvents.map(item => String(item.ev.teacherId))).size;

      const groupedByDate = [];
      const dateMap = {};
      matchedEvents.forEach(item => {
        if (!dateMap[item.ev.date]) {
          dateMap[item.ev.date] = { date: item.ev.date, items: [] };
          groupedByDate.push(dateMap[item.ev.date]);
        }
        dateMap[item.ev.date].items.push(item);
      });

      return (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                {[
                  { key: 'day', label: '當日課程' },
                  { key: 'week', label: '當週課程' },
                  { key: 'month', label: '當月課程' }
                ].map(tab => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setOverviewRange(tab.key)}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      overviewRange === tab.key ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => shiftOverviewDate(-1)} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50">
                  <ChevronLeft size={15} />
                </button>
                <span className="px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-black text-slate-800 min-w-[130px] text-center">
                  {rangeLabel}
                </span>
                <button type="button" onClick={() => setOverviewDate(new Date())} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-bold">
                  今天
                </button>
                <button type="button" onClick={() => shiftOverviewDate(1)} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <input
                type="date"
                value={overviewDateStr}
                onChange={e => e.target.value && setOverviewDate(new Date(e.target.value))}
                className="px-2.5 py-1.5 border border-slate-200 rounded-xl font-semibold bg-slate-50"
              />
              <label className="flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overviewHideUnavailable}
                  onChange={e => setOverviewHideUnavailable(e.target.checked)}
                  className="accent-indigo-600"
                />
                僅顯示正式課程（隱藏無法排課）
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-900 text-white p-4 rounded-2xl">
              <div className="text-[11px] text-slate-300 font-semibold">區間總堂數</div>
              <div className="text-2xl font-black mt-0.5">{matchedEvents.length} 堂</div>
            </div>
            <div className={`p-4 rounded-2xl border ${ongoingCount > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-slate-200'}`}>
              <div className={`text-[11px] font-bold ${ongoingCount > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>此刻正在進行</div>
              <div className={`text-2xl font-black mt-0.5 ${ongoingCount > 0 ? 'text-emerald-700' : 'text-slate-800'}`}>
                {ongoingCount} 堂
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-[11px] text-slate-500 font-semibold">累計總時數</div>
              <div className="text-2xl font-black text-indigo-700 mt-0.5">{totalHours.toFixed(1)} hr</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-[11px] text-slate-500 font-semibold">出勤講師數</div>
              <div className="text-2xl font-black text-slate-900 mt-0.5">{activeCoachCount} 位</div>
            </div>
          </div>

          {groupedByDate.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
              {rangeLabel} 目前沒有排定的課程
            </div>
          ) : (
            <div className="space-y-4">
              {groupedByDate.map(group => {
                const dObj = new Date(group.date);
                const isTodayGroup = group.date === todayStr;
                const hol = getHolidayName(group.date);
                return (
                  <div key={group.date} className={`bg-white rounded-2xl border overflow-hidden shadow-2xs ${hol ? 'border-rose-300' : 'border-slate-200'}`}>
                    <div className={`px-4 sm:px-5 py-3 border-b flex justify-between items-center ${
                      hol
                        ? 'morandi-holiday-cell border-rose-300'
                        : isTodayGroup
                          ? 'bg-indigo-50/80 border-slate-200'
                          : 'bg-slate-50/70 border-slate-200'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-black ${hol ? 'text-rose-800' : 'text-slate-900'}`}>
                          {group.date} (週{DAY_LABELS[dObj.getDay()]})
                        </span>
                        {isTodayGroup && <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-black">今天</span>}
                        {hol && <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">🏮 放假｜{hol}</span>}
                      </div>
                      <span className="text-xs font-bold text-slate-500">共 {group.items.length} 堂</span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {group.items.map(({ ev, startTime, endTime, hours, teacher, projectTag, liveState }) => (
                        <div
                          key={ev.id}
                          className={`px-4 sm:px-5 py-3.5 flex flex-wrap justify-between items-center gap-3 text-xs hover:bg-slate-50/80 transition-colors ${
                            liveState === 'ongoing' ? 'bg-emerald-50/40' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <div className="w-20 shrink-0">
                              {ev.type === 'unavailable' ? (
                                <span className="px-2 py-1 rounded-lg bg-slate-200 text-slate-600 font-bold text-[10px]">🚫 無法排課</span>
                              ) : liveState === 'ongoing' ? (
                                <span className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-black text-[10px] inline-flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> 進行中
                                </span>
                              ) : liveState === 'upcoming' ? (
                                <span className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[10px]">⏳ 待上課</span>
                              ) : (
                                <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-500 font-semibold text-[10px]">✓ 已結束</span>
                              )}
                            </div>

                            <div className="w-28 shrink-0">
                              <div className="font-black text-slate-900">{startTime} ~ {endTime}</div>
                              <div className="text-[10px] text-slate-400">{hours} hr</div>
                            </div>

                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-black text-sm text-slate-900">{ev.reason}</span>
                                {projectTag && (
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold">
                                    {projectTag}
                                  </span>
                                )}
                                {ev.status === 'pending' && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">⏳ 待審核</span>
                                )}
                              </div>
                              {ev.note && <div className="text-[11px] text-slate-500 mt-0.5">{ev.note}</div>}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 ml-auto">
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 font-bold text-slate-800">
                              <span className={`w-5 h-5 rounded-md ${teacher?.avatar || 'bg-slate-700'} text-white text-[10px] flex items-center justify-center`}>
                                {String(teacher?.name || '?')[0]}
                              </span>
                              <span>{teacher?.name || '未知老師'}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSlotClick(ev.teacherId, ev.date, ev.slotIndices[0] || 0)}
                              className="px-2.5 py-1.5 bg-white hover:bg-indigo-50 text-indigo-700 border border-slate-200 hover:border-indigo-300 rounded-lg font-bold"
                            >
                              ✏️ 編輯
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="w-full max-w-7xl mx-auto space-y-4">
        {isAdmin && (
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setScheduleViewMode('weekly')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    scheduleViewMode === 'weekly' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <CalendarDays size={14} /> 教師週課表（可多選整合）
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleViewMode('overview')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    scheduleViewMode === 'overview' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers size={14} /> 課程總表（當日 / 當週 / 當月）
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTeacherIds(teachers.map(t => String(t.id)));
                    setSelection(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"
                >
                  全選所有老師 ({teachers.length})
                </button>
                {effectiveSelectedIds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTeacherIds([effectiveSelectedIds[0]]);
                      setSelection(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold"
                  >
                    切換回單人
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 mr-1">
                  {scheduleViewMode === 'overview' ? '篩選顯示老師（可複選）：' : '點選老師（可複選整合課表）：'}
                </span>
                {teachers.map(t => {
                  const isSel = effectiveSelectedIds.includes(String(t.id));
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTeacherSelection(t.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        isSel
                          ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-md ${t.avatar || 'bg-indigo-600'} text-white text-[9px] flex items-center justify-center`}>
                        {String(t.name || '?')[0]}
                      </span>
                      <span>{t.name}</span>
                      {isSel && <span className="text-emerald-400 text-[10px]">✓</span>}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-400 font-medium">
                {scheduleViewMode === 'overview'
                  ? '即時檢視當日進行中、當週與當月的所有課程'
                  : isMultiTeacherMode
                    ? `整合對照中（已選 ${activeTeachers.length} 位）：格子直接顯示已排課程與「可排空堂老師」`
                    : '點擊空白格設定起迄時段新增排課，或再多點幾位老師開啟整合對照課表'}
              </div>
            </div>
          </div>
        )}

        {isAdmin && scheduleViewMode === 'overview' ? (
          renderCourseOverviewBoard()
        ) : activeTeachers.length > 0 ? (
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            {(() => {
              const weekHolidays = weekDays
                .map(d => ({ ...d, holName: getHolidayName(d.dateStr) }))
                .filter(d => Boolean(d.holName));
              if (weekHolidays.length === 0) return null;
              return (
                <div className="px-3.5 py-2.5 rounded-xl bg-rose-100 border-2 border-rose-300 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-black text-rose-800">
                    <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px]">🏮 本週放假停課提醒</span>
                    <span>本週共有 {weekHolidays.length} 天國定假日／公休停課日：</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {weekHolidays.map(h => (
                      <span key={h.dateStr} className="px-2.5 py-0.5 rounded-lg bg-white border border-rose-300 text-rose-800 font-black">
                        {h.displayDate} (週{h.dayName}) {h.holName}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {isMultiTeacherMode ? (
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-sm shrink-0">
                    <Users size={18} />
                  </div>
                ) : (
                  <div className={`w-9 h-9 rounded-xl ${singleTeacher.avatar || 'bg-slate-800'} text-white font-black flex items-center justify-center text-sm shrink-0`}>
                    {String(singleTeacher.name || '?')[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-base font-black text-slate-900 break-words">
                    {isMultiTeacherMode
                      ? `多位老師整合課表（${activeTeachers.map(t => t.name).join('、')}）`
                      : `${singleTeacher.name} 的每週課表`}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {isMultiTeacherMode
                      ? '綠色「可排」標記代表該時段還有空堂老師可直接排課，點擊空堂可立即指派排課'
                      : isAdmin
                        ? '管理員可直接排課與修改'
                        : '您可點擊時段新增或異動排程（送出後將轉為待審核）'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => { const d = new Date(viewDate); d.setDate(d.getDate() - 7); setViewDate(d); setSelection(null); }}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-800 whitespace-nowrap">
                  {weekDays[0].displayDate} ~ {weekDays[6].displayDate}
                </span>
                <button
                  type="button"
                  onClick={() => { setViewDate(new Date()); setSelection(null); }}
                  className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 whitespace-nowrap"
                >
                  本週
                </button>
                <button
                  type="button"
                  onClick={() => { const d = new Date(viewDate); d.setDate(d.getDate() + 7); setViewDate(d); setSelection(null); }}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="w-full overflow-x-auto pb-1">
              <table className="w-full min-w-[700px] border-separate border-spacing-1">
                <thead>
                  <tr>
                    <th className="w-16 text-[11px] font-bold text-slate-400 py-2 sticky left-0 bg-white z-10">時間</th>
                    {weekDays.map(d => {
                      const hol = getHolidayName(d.dateStr);
                      const isToday = d.dateStr === formatDateLocal(new Date());
                      return (
                        <th
                          key={d.dateStr}
                          className={`py-2.5 px-1 rounded-xl text-xs font-bold transition-colors ${
                            hol
                              ? 'bg-rose-600 text-white shadow-xs'
                              : isToday
                                ? 'bg-indigo-600 text-white'
                                : d.dayName === '六' || d.dayName === '日'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div>
                            {d.displayDate} (週{d.dayName})
                            {isToday && hol && <span className="ml-1 text-[10px] underline">今天</span>}
                          </div>
                          {hol && (
                            <div className="text-[10px] font-black mt-0.5 px-1.5 py-0.2 rounded bg-white/20 inline-block">
                              🏮 {hol}
                            </div>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {TIMES.map((time, slotIndex) => (
                    <tr key={time}>
                      <td className="text-center text-[11px] font-semibold text-slate-500 align-top pt-1.5 leading-tight sticky left-0 bg-white z-10">
                        <div>{time}</div>
                        <div className="text-[9px] text-slate-300 font-normal">~{END_TIMES[slotIndex + 1]}</div>
                      </td>
                      {weekDays.map(day => {
                        const dayHol = getHolidayName(day.dateStr);
                        if (!isMultiTeacherMode) {
                          const ev = events.find(
                            e => String(e?.teacherId) === String(singleTeacher.id) &&
                              String(e?.date) === String(day.dateStr) &&
                              (e?.slotIndices || []).map(Number).includes(slotIndex)
                          );
                          const isSel = selection && String(selection.date) === String(day.dateStr) && String(selection.teacherId) === String(singleTeacher.id) && selection.startIndex === slotIndex;

                          let cls = 'h-9 rounded-lg border transition-all cursor-pointer px-1.5 ';
                          let content = null;

                          if (ev) {
                            const evSlots = (ev.slotIndices || []).map(Number).sort((a, b) => a - b);
                            const isFirst = evSlots[0] === slotIndex;
                            if (ev.type === 'unavailable') {
                              cls += 'bg-slate-200 border-slate-300 text-slate-600 ';
                              if (isFirst) content = <div className="text-[11px] font-bold truncate">🚫 {ev.reason}</div>;
                            } else if (ev.status === 'pending') {
                              cls += 'bg-amber-100 border-amber-300 text-amber-900 ';
                              if (isFirst) content = <div className="text-[11px] font-bold truncate">⏳ {ev.reason}</div>;
                            } else {
                              cls += 'bg-indigo-50 border-indigo-200 text-indigo-900 hover:bg-indigo-100 ';
                              if (isFirst) content = <div className="text-[11px] font-bold truncate">{ev.reason}</div>;
                            }
                          } else if (isSel) {
                            cls += 'bg-indigo-200 border-indigo-500 text-indigo-900 ';
                            content = <div className="text-[10px] font-black text-center">點選結束</div>;
                          } else if (dayHol) {
                            cls += 'morandi-holiday-cell ';
                            if (slotIndex === 0 || slotIndex === 8 || slotIndex === 18) {
                              content = <div className="text-[10px] font-black text-rose-800 text-center truncate">🏮 放假｜{dayHol}</div>;
                            }
                          } else {
                            cls += 'bg-slate-50/50 border-slate-100 hover:bg-indigo-50/50 ';
                          }

                          return (
                            <td
                              key={`${day.dateStr}_${slotIndex}`}
                              onClick={() => handleSlotClick(singleTeacher.id, day.dateStr, slotIndex)}
                              className={cls}
                            >
                              {content}
                            </td>
                          );
                        }

                        const slotEvents = events.filter(
                          e => effectiveSelectedIds.includes(String(e?.teacherId)) &&
                            String(e?.date) === String(day.dateStr) &&
                            (e?.slotIndices || []).map(Number).includes(slotIndex)
                        );
                        const busyIds = new Set(slotEvents.map(e => String(e.teacherId)));
                        const freeTeachers = activeTeachers.filter(t => !busyIds.has(String(t.id)));
                        const allFree = slotEvents.length === 0;
                        const allBusy = freeTeachers.length === 0;

                        const openQuickAddForFree = () => {
                          const defaultFreeTeacher = freeTeachers[0] || activeTeachers[0];
                          if (!defaultFreeTeacher) return;
                          setAddModal({
                            isOpen: true,
                            date: String(day.dateStr),
                            teacherId: String(defaultFreeTeacher.id),
                            startIdx: slotIndex,
                            endIdx: slotIndex,
                            eventType: 'course',
                            reason: '',
                            isRepeat: false,
                            endDate: String(day.dateStr),
                            note: ''
                          });
                        };

                        return (
                          <td
                            key={`${day.dateStr}_${slotIndex}`}
                            onClick={() => {
                              if (freeTeachers.length > 0) openQuickAddForFree();
                            }}
                            className={`min-h-[42px] rounded-lg border p-1 align-top transition-all ${
                              dayHol
                                ? 'morandi-holiday-cell cursor-pointer'
                                : allFree
                                  ? 'bg-emerald-50/35 border-emerald-100/80 hover:bg-emerald-50 cursor-pointer'
                                  : allBusy
                                    ? 'bg-slate-100/80 border-slate-200'
                                    : 'bg-white border-slate-200 hover:border-indigo-300 cursor-pointer'
                            }`}
                          >
                            <div className="flex flex-col gap-1">
                              {slotEvents.map(ev => {
                                const tObj = teachers.find(t => String(t.id) === String(ev.teacherId));
                                const evSlots = (ev.slotIndices || []).map(Number).sort((a, b) => a - b);
                                const isFirst = evSlots[0] === slotIndex;
                                const pillCls = ev.type === 'unavailable'
                                  ? 'bg-slate-200 text-slate-700 border-slate-300'
                                  : ev.status === 'pending'
                                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                                    : isFirst
                                      ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
                                      : 'bg-indigo-50/70 text-indigo-700/80 border-indigo-100';
                                return (
                                  <div
                                    key={ev.id}
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleSlotClick(ev.teacherId, ev.date, slotIndex);
                                    }}
                                    title={`${tObj?.name || ''}｜${ev.reason}（點擊編輯）`}
                                    className={`px-1.5 py-0.5 rounded border text-[10px] font-bold truncate cursor-pointer hover:opacity-80 ${pillCls}`}
                                  >
                                    {ev.type === 'unavailable' ? '🚫 ' : ev.status === 'pending' ? '⏳ ' : ''}
                                    {tObj?.name || '未知'}：{isFirst ? ev.reason : '(上課中)'}
                                  </div>
                                );
                              })}

                              {allFree ? (
                                dayHol ? (
                                  <div className="text-[10px] font-black text-rose-800 text-center py-1">
                                    🏮 放假｜{dayHol}
                                  </div>
                                ) : (
                                  <div className="text-[10px] font-semibold text-emerald-700/70 text-center py-1">
                                    ✓ 全部空堂
                                  </div>
                                )
                              ) : freeTeachers.length > 0 ? (
                                <div className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded px-1 py-0.5 truncate">
                                  可排：{freeTeachers.map(t => t.name).join('、')}
                                </div>
                              ) : (
                                <div className="text-[9px] font-bold text-slate-400 text-center">已滿</div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-sm text-slate-400">
            請先至「系統管理」新增至少一位講師。
          </div>
        )}
      </div>
    );
  };

  // --- 視圖 2：線上課月曆 ---
  const renderCalendarView = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const todayStr = formatDateLocal(new Date());
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const monthHolidays = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hName = getHolidayName(dStr);
      if (hName) {
        monthHolidays.push({
          dateStr: dStr,
          display: `${month + 1}/${d} (週${DAY_LABELS[new Date(dStr).getDay()]})`,
          name: hName
        });
      }
    }

    const handleDropTeacherOnDate = async (dateStr, teacherId) => {
      if (!isAdmin || !teacherId) return;
      if (new Date(dateStr).getDay() === 0) {
        return showAlert('週日預設不排課！若需特殊調整請至「教師週課表」處理。');
      }
      const res = await submitBatchData({
        courseName: onlinePalette.courseName || '線上運動課',
        startDate: dateStr,
        endDate: dateStr,
        daysOfWeek: [new Date(dateStr).getDay()],
        startTime: onlinePalette.startTime,
        endTime: onlinePalette.endTime,
        eventType: 'course',
        note: '月曆拖曳排課'
      }, teacherId, null, null, null, null, true);
      if (!res.success) showAlert(res.msg);
    };

    const handleDropTeacherOnEvent = async (ev, newTeacherId) => {
      if (!isAdmin || !newTeacherId) return;
      if (String(ev.teacherId) === String(newTeacherId)) return;
      const isConflict = events.some(
        other => other.id !== ev.id &&
          String(other.teacherId) === String(newTeacherId) &&
          other.date === ev.date &&
          (other.slotIndices || []).some(idx => (ev.slotIndices || []).includes(idx))
      );
      if (isConflict) return showAlert('該老師於此時段已有其他課程衝堂，無法替換。');
      await setDoc(doc(db, 'events', ev.id), {
        ...ev,
        teacherId: String(newTeacherId),
        updatedAt: Date.now()
      });
    };

    const handleDropEventOnDate = async (eventId, targetDateStr) => {
      if (!isAdmin || !eventId) return;
      if (new Date(targetDateStr).getDay() === 0) {
        return showAlert('週日預設不排課，無法將課程移至週日！');
      }
      const ev = events.find(x => x.id === eventId);
      if (!ev || ev.date === targetDateStr) return;
      const isConflict = events.some(
        other => other.id !== ev.id &&
          String(other.teacherId) === String(ev.teacherId) &&
          other.date === targetDateStr &&
          (other.slotIndices || []).some(idx => (ev.slotIndices || []).includes(idx))
      );
      if (isConflict) return showAlert('目標日期的同時段已有衝堂，無法移動。');
      await setDoc(doc(db, 'events', ev.id), {
        ...ev,
        date: targetDateStr,
        updatedAt: Date.now()
      });
    };

    return (
      <div className="w-full max-w-7xl mx-auto space-y-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar size={18} className="text-indigo-600" />
              {year} 年 {month + 1} 月課表月曆
            </h2>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
              <input type="checkbox" checked={showOnlyOnline} onChange={e => setShowOnlyOnline(e.target.checked)} className="accent-indigo-600" />
              僅顯示含「線上」字樣課程
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  const defaultTId = teachers[0]?.id ? String(teachers[0].id) : '';
                  const monthFirstStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
                  const defStart = onlinePalette.startTime || '09:00';
                  const defEnd = onlinePalette.endTime || '10:00';
                  const initSchedules = {
                    1: { teacherId: defaultTId, startTime: defStart, endTime: defEnd },
                    2: { teacherId: teachers[1]?.id ? String(teachers[1].id) : defaultTId, startTime: defStart, endTime: defEnd },
                    3: { teacherId: defaultTId, startTime: defStart, endTime: defEnd },
                    4: { teacherId: teachers[1]?.id ? String(teachers[1].id) : defaultTId, startTime: defStart, endTime: defEnd },
                    5: { teacherId: teachers[2]?.id ? String(teachers[2].id) : defaultTId, startTime: defStart, endTime: defEnd },
                    6: { teacherId: teachers[3]?.id ? String(teachers[3].id) : defaultTId, startTime: defStart, endTime: defEnd }
                  };
                  const initItems = generateOnlineTermItems(monthFirstStr, 24, initSchedules, true, getHolidayName);
                  setOnlineTermModal({
                    isOpen: true,
                    courseName: onlinePalette.courseName || '線上運動課',
                    startDate: monthFirstStr,
                    totalSessions: 24,
                    defaultStartTime: defStart,
                    defaultEndTime: defEnd,
                    skipHolidays: true,
                    daySchedules: initSchedules,
                    items: initItems
                  });
                }}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Sparkles size={14} /> 一鍵排入整期線上課（週一～週六）
              </button>
            )}
            <button onClick={() => setCalendarMonth(new Date(year, month - 1, 1))} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50"><ChevronLeft size={16} /></button>
            <button onClick={() => setCalendarMonth(new Date())} className="px-3 py-1.5 text-xs font-bold bg-slate-100 rounded-xl">本月</button>
            <button onClick={() => setCalendarMonth(new Date(year, month + 1, 1))} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50"><ChevronRight size={16} /></button>
          </div>
        </div>

        {monthHolidays.length > 0 && (
          <div className="bg-rose-100 border-2 border-rose-300 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-black text-rose-800">
              <span className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white text-[11px]">🏮 {month + 1} 月放假停課日一覽</span>
              <span>本月共 {monthHolidays.length} 天國定假日／公休停課：</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {monthHolidays.map(h => (
                <span key={h.dateStr} className="px-2.5 py-0.5 rounded-lg bg-white border border-rose-300 text-rose-800 font-black">
                  {h.display} {h.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-indigo-100 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-bold text-slate-800 flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">拖曳排課區</span>
                <span className="text-slate-500 font-medium">將下方老師卡片「拖曳」至週一～週六格子即可排課；拖曳到既有課程上可直接替換老師！</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  list="course-names-list"
                  value={onlinePalette.courseName}
                  onChange={e => setOnlinePalette({ ...onlinePalette, courseName: e.target.value })}
                  placeholder="預設線上課名稱"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold text-slate-800 w-36"
                />
                <select
                  value={onlinePalette.startTime}
                  onChange={e => {
                    const nextStart = e.target.value;
                    const validEnds = getAvailableEndTimes(nextStart);
                    setOnlinePalette({
                      ...onlinePalette,
                      startTime: nextStart,
                      endTime: validEnds.includes(onlinePalette.endTime) ? onlinePalette.endTime : (validEnds[1] || validEnds[0] || '10:00')
                    });
                  }}
                  className="px-2 py-1.5 border border-slate-200 rounded-lg font-semibold bg-slate-50"
                >
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <span className="text-slate-400">~</span>
                <select
                  value={onlinePalette.endTime}
                  onChange={e => setOnlinePalette({ ...onlinePalette, endTime: e.target.value })}
                  className="px-2 py-1.5 border border-slate-200 rounded-lg font-semibold bg-slate-50"
                >
                  {getAvailableEndTimes(onlinePalette.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {teachers.map(t => (
                <div
                  key={t.id}
                  draggable
                  onDragStart={e => {
                    setDraggingTeacherId(String(t.id));
                    setDraggingEventId(null);
                    e.dataTransfer.setData('text/plain', `teacher:${t.id}`);
                  }}
                  onDragEnd={() => {
                    setDraggingTeacherId(null);
                    setDragOverDate(null);
                  }}
                  className={`px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 cursor-grab active:cursor-grabbing flex items-center gap-2 text-xs font-bold text-slate-800 select-none transition-all ${
                    draggingTeacherId === String(t.id) ? 'opacity-50 ring-2 ring-indigo-400' : ''
                  }`}
                >
                  <span className={`w-5 h-5 rounded-md ${t.avatar || 'bg-slate-700'} text-white text-[10px] flex items-center justify-center`}>
                    {String(t.name || '?')[0]}
                  </span>
                  <span>{t.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200 text-center py-2.5 text-xs font-bold text-slate-600">
              {DAY_LABELS.map((l, idx) => (
                <div key={l} className={idx === 0 ? 'text-slate-400' : ''}>
                  週{l}{idx === 0 && <span className="ml-1 text-[10px] font-normal">(不排課)</span>}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((dayNum, idx) => {
                if (!dayNum) return <div key={`empty_${idx}`} className="min-h-[108px] border-r border-b border-slate-100 bg-slate-50/40" />;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const isTodayCell = dateStr === todayStr;
                const isSunday = new Date(dateStr).getDay() === 0;
                const hol = getHolidayName(dateStr);
                const dayEvents = events.filter(ev => {
                  if (ev.date !== dateStr) return false;
                  if (!isAdmin && String(ev.teacherId) !== String(currentUser.teacherId)) return false;
                  if (showOnlyOnline && !String(ev.reason || '').includes('線上')) return false;
                  return true;
                }).sort((a, b) => Number(a.slotIndices?.[0] ?? 0) - Number(b.slotIndices?.[0] ?? 0));

                const isDragTarget = dragOverDate === dateStr && !isSunday;

                return (
                  <div
                    key={dateStr}
                    onDragOver={e => {
                      if (!isAdmin || isSunday) return;
                      e.preventDefault();
                      if (dragOverDate !== dateStr) setDragOverDate(dateStr);
                    }}
                    onDragLeave={() => {
                      if (dragOverDate === dateStr) setDragOverDate(null);
                    }}
                    onDrop={async e => {
                      e.preventDefault();
                      setDragOverDate(null);
                      if (!isAdmin) return;
                      const payload = e.dataTransfer.getData('text/plain') || '';
                      if (payload.startsWith('teacher:')) {
                        await handleDropTeacherOnDate(dateStr, payload.replace('teacher:', ''));
                      } else if (draggingTeacherId) {
                        await handleDropTeacherOnDate(dateStr, draggingTeacherId);
                      } else if (payload.startsWith('event:')) {
                        await handleDropEventOnDate(payload.replace('event:', ''), dateStr);
                      } else if (draggingEventId) {
                        await handleDropEventOnDate(draggingEventId, dateStr);
                      }
                      setDraggingTeacherId(null);
                      setDraggingEventId(null);
                    }}
                    onClick={() => {
                      if (isSunday) return;
                      setCalendarAddModal({
                        isOpen: true,
                        date: dateStr,
                        teacherId: isAdmin ? (teachers[0]?.id ? String(teachers[0].id) : '') : String(currentUser.teacherId || ''),
                        reason: onlinePalette.courseName || '線上運動課',
                        startTime: onlinePalette.startTime || '09:00',
                        endTime: onlinePalette.endTime || '10:00',
                        eventType: isAdmin ? 'course' : 'pending',
                        isRepeat: false,
                        endDate: dateStr,
                        note: ''
                      });
                    }}
                    className={`min-h-[108px] p-2 border-r border-b flex flex-col gap-1 transition-colors ${
                      isSunday
                        ? 'border-slate-100 bg-slate-100/70 text-slate-400 cursor-not-allowed'
                        : isDragTarget
                          ? 'border-indigo-400 bg-indigo-50 ring-2 ring-inset ring-indigo-400 cursor-copy'
                          : hol
                            ? 'morandi-holiday-cell border-2 cursor-pointer'
                            : isTodayCell
                              ? 'border-indigo-300 bg-indigo-50/50 ring-2 ring-inset ring-indigo-400 cursor-pointer'
                              : 'border-slate-100 hover:bg-slate-50/80 cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-1">
                      <div className="flex items-center gap-1">
                        <span className={`text-xs font-black ${
                          isSunday
                            ? 'text-slate-400'
                            : hol
                              ? 'text-rose-800'
                              : isTodayCell
                                ? 'px-1.5 py-0.5 rounded-md bg-indigo-600 text-white'
                                : 'text-slate-700'
                        }`}>
                          {dayNum}
                        </span>
                        {isTodayCell && (
                          <span className="text-[10px] font-black text-indigo-700">今天</span>
                        )}
                      </div>
                      {isSunday && <span className="text-[9px] font-semibold text-slate-400">休</span>}
                      {!isSunday && hol && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-600 text-white font-black truncate shadow-2xs">
                          🏮 {hol}
                        </span>
                      )}
                    </div>
                    {!isSunday && hol && dayEvents.length === 0 && (
                      <div className="my-auto text-center py-2 px-1 rounded-lg bg-white/75 border border-rose-300 text-[11px] font-black text-rose-800">
                        放假停課日
                      </div>
                    )}
                    {dayEvents.map(ev => {
                      const tObj = teachers.find(t => String(t.id) === String(ev.teacherId));
                      const tName = tObj?.name || '未指派';
                      const { startTime: evStart, endTime: evEnd } = getSlotStartEnd(ev.slotIndices);
                      return (
                        <div
                          key={ev.id}
                          draggable={isAdmin}
                          onDragStart={e => {
                            if (!isAdmin) return;
                            e.stopPropagation();
                            setDraggingEventId(ev.id);
                            setDraggingTeacherId(null);
                            e.dataTransfer.setData('text/plain', `event:${ev.id}`);
                          }}
                          onDragOver={e => {
                            if (!isAdmin || !draggingTeacherId) return;
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={async e => {
                            if (!isAdmin) return;
                            const payload = e.dataTransfer.getData('text/plain') || '';
                            if (payload.startsWith('teacher:') || draggingTeacherId) {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverDate(null);
                              const newTId = payload.startsWith('teacher:') ? payload.replace('teacher:', '') : draggingTeacherId;
                              await handleDropTeacherOnEvent(ev, newTId);
                              setDraggingTeacherId(null);
                            }
                          }}
                          onClick={e => {
                            e.stopPropagation();
                            handleSlotClick(ev.teacherId, ev.date, ev.slotIndices[0] || 0);
                          }}
                          title={isAdmin ? `${tName}｜${evStart}~${evEnd} ${ev.reason}（點擊編輯；或拖曳老師卡片到此處替換老師；或拖曳此課程到別天改期）` : `${tName}｜${evStart}~${evEnd} ${ev.reason}（點擊提出異動申請）`}
                          className={`px-1.5 py-1 rounded-lg border transition-colors ${
                            ev.status === 'pending'
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : 'bg-indigo-50 text-indigo-950 border-indigo-200 hover:bg-indigo-100'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 leading-tight">
                            <span className="flex items-center gap-1 min-w-0">
                              <span className={`w-3.5 h-3.5 rounded ${tObj?.avatar || 'bg-slate-700'} text-white text-[8px] font-black flex items-center justify-center shrink-0`}>
                                {String(tName)[0]}
                              </span>
                              <span className="text-[11px] font-black truncate">{tName}</span>
                            </span>
                            <span className="text-[9px] font-bold opacity-75 shrink-0">{evStart}</span>
                          </div>
                          <div className="text-[9px] font-medium opacity-80 truncate mt-0.5 leading-tight">
                            {ev.status === 'pending' ? '⏳ ' : ''}{ev.reason}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- 視圖 3：開課專案清單 (僅管理員可見) ---
  const renderCoursesView = () => {
    const filteredCourses = courses.filter(c => {
      if (courseShowArchived ? !c.archived : Boolean(c.archived)) return false;
      if (courseFilterTag !== 'ALL' && c.projectTag !== courseFilterTag) return false;
      const q = courseSearch.trim().toLowerCase();
      if (q && !String(c.name || '').toLowerCase().includes(q) && !String(c.organization || '').toLowerCase().includes(q)) return false;
      return true;
    });

    const activeCourseDetail = selectedCourseDetail
      ? (courses.find(c => c.id === selectedCourseDetail.id) || selectedCourseDetail)
      : null;

    const todayStr = formatDateLocal(new Date());
    const isEventLinkedToCourse = (ev, targetCourse) => {
      if (!ev || ev.type !== 'course' || !targetCourse) return false;
      const matched = findMatchingCourse(courses, ev.reason);
      if (matched) return String(matched.id) === String(targetCourse.id);
      return String(ev.reason || '').trim() === String(targetCourse.name || '').trim();
    };
    const linkedEventsForDetail = activeCourseDetail
      ? events
          .filter(ev => isEventLinkedToCourse(ev, activeCourseDetail))
          .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      : [];
    const upcomingEventsForDetail = linkedEventsForDetail.filter(ev => String(ev.date || '') >= todayStr);

    const buildUnitScheduleText = (course, evList, scopeLabel = '完整課表（含已上課）') => {
      const totalHours = evList.reduce((acc, ev) => acc + ((ev.slotIndices || []).length * 0.5), 0);
      const lines = [
        `【課程排程明細表｜${scopeLabel}】`,
        `合作單位：${course.organization || '-'}`,
        `課程名稱：${course.name}`,
        `專案期間：${course.startDate || '-'} ~ ${course.endDate || '-'}`,
        `本清單堂數：共 ${evList.length} 堂（累計 ${totalHours} 小時）`,
        `------------------------------------`,
        ...(evList.length > 0 ? evList.map((ev, i) => {
          const d = new Date(ev.date);
          const tName = teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未指派';
          const { startTime: startT, endTime: endT } = getSlotStartEnd(ev.slotIndices);
          const subLabel = String(ev.reason || '').trim() !== String(course.name || '').trim() ? ` [${ev.reason}]` : '';
          return `${String(i + 1).padStart(2, '0')}. ${ev.date} (週${DAY_LABELS[d.getDay()]}) ${startT}~${endT}${subLabel}｜講師：${tName}`;
        }) : ['（目前尚無符合此範圍的上課日期）']),
        `------------------------------------`,
        `如有任何時間調整需求，歡迎隨時與我們聯繫！`
      ];
      return lines.join('\n');
    };

    return (
      <div className="w-full max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">開課專案管理清單</h2>
            <p className="text-xs text-slate-500 mt-0.5">支援多時段與多位授課老師、主專案自動對應子班別（如「永春」對應「永春B/C/D」），以及一鍵產出單位專用課表明細</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setCourseShowArchived(false)}
                className={`px-3 py-1.5 rounded-lg font-bold ${!courseShowArchived ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'}`}
              >
                進行中 ({courses.filter(c => !c.archived).length})
              </button>
              <button
                onClick={() => setCourseShowArchived(true)}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 ${courseShowArchived ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
              >
                <Archive size={12} /> 已封存 ({courses.filter(c => c.archived).length})
              </button>
            </div>
            <button
              onClick={() => setCourseModal({
                isOpen: true,
                id: '',
                name: '',
                organization: '',
                projectTag: projectTags[0] || 'LOHAS',
                paymentType: '單位付款',
                startDate: formatDateLocal(new Date()),
                endDate: formatDateLocal(new Date(Date.now() + 60 * 86400000)),
                timeSlots: [{ dayOfWeek: 1, startTime: '09:30', endTime: '11:00', teacherId: teachers[0]?.id ? String(teachers[0].id) : '' }],
                excludeDates: [],
                autoSyncToSchedule: true,
                syncScope: 'all',
                hasCustomRate: false,
                customHourlyRate: 800,
                notes: '',
                archived: false
              })}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={15} /> 新增開課專案
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {['ALL', ...projectTags].map(tag => (
              <button
                key={tag}
                onClick={() => setCourseFilterTag(tag)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  courseFilterTag === tag
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tag === 'ALL' ? `全部專案 (${courses.filter(c => courseShowArchived ? Boolean(c.archived) : !Boolean(c.archived)).length})` : tag}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTagManagerModal({ isOpen: true, newTag: '', editingIndex: -1, editingValue: '' })}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-dashed border-indigo-300 text-indigo-700 bg-indigo-50/60 hover:bg-indigo-100 transition-all flex items-center gap-1"
            >
              <Edit3 size={13} /> 管理分類
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              value={courseSearch}
              onChange={e => setCourseSearch(e.target.value)}
              placeholder="搜尋課程或單位..."
              className="pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-white outline-none focus:border-indigo-500 w-52"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`${activeCourseDetail ? 'lg:col-span-7' : 'lg:col-span-12'} grid grid-cols-1 md:grid-cols-2 gap-4`}>
            {filteredCourses.length === 0 ? (
              <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
                目前沒有符合條件的開課專案
              </div>
            ) : filteredCourses.map(c => {
              const linkedCount = events.filter(ev => isEventLinkedToCourse(ev, c)).length;
              const isSelected = activeCourseDetail?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCourseDetail(c)}
                  className={`bg-white p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected ? 'border-indigo-500 ring-2 ring-indigo-100 shadow-md' : 'border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">{c.projectTag}</span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${c.paymentType === '學員自付' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                          {c.paymentType || '單位付款'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1.5">{c.name}</h3>
                      <p className="text-xs text-slate-500">{c.organization || '未填寫合作單位'}</p>
                    </div>

                    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          let resolvedSlots = Array.isArray(c.timeSlots) && c.timeSlots.length > 0
                            ? c.timeSlots.map(s => ({
                                dayOfWeek: Number(s.dayOfWeek),
                                startTime: String(s.startTime || '09:30'),
                                endTime: String(s.endTime || '11:00'),
                                teacherId: String(s.teacherId || '')
                              }))
                            : [];

                          if (resolvedSlots.length === 0) {
                            const matchedEvs = events.filter(ev => isEventLinkedToCourse(ev, c));
                            const seenSlotKeys = new Set();
                            matchedEvs.forEach(ev => {
                              const dow = new Date(ev.date).getDay();
                              const { startTime, endTime } = getSlotStartEnd(ev.slotIndices);
                              const tId = String(ev.teacherId || '');
                              const sKey = `${dow}_${startTime}_${endTime}_${tId}`;
                              if (!seenSlotKeys.has(sKey)) {
                                seenSlotKeys.add(sKey);
                                resolvedSlots.push({ dayOfWeek: dow, startTime, endTime, teacherId: tId });
                              }
                            });
                          }

                          if (resolvedSlots.length === 0) {
                            resolvedSlots = [{ dayOfWeek: 1, startTime: '09:30', endTime: '11:00', teacherId: teachers[0]?.id ? String(teachers[0].id) : '' }];
                          }

                          setCourseModal({
                            isOpen: true,
                            id: String(c.id || ''),
                            name: String(c.name || ''),
                            organization: String(c.organization || ''),
                            projectTag: String(c.projectTag || projectTags[0] || 'LOHAS'),
                            paymentType: String(c.paymentType || '單位付款'),
                            startDate: String(c.startDate || formatDateLocal(new Date())),
                            endDate: String(c.endDate || formatDateLocal(new Date(Date.now() + 60 * 86400000))),
                            timeSlots: resolvedSlots,
                            excludeDates: Array.isArray(c.excludeDates) ? [...c.excludeDates] : [],
                            autoSyncToSchedule: false,
                            syncScope: 'future',
                            hasCustomRate: Boolean(c.hasCustomRate),
                            customHourlyRate: Number(c.customHourlyRate || 800),
                            notes: String(c.notes || ''),
                            archived: Boolean(c.archived)
                          });
                        }}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                        title="編輯專案"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={async () => {
                          await setDoc(doc(db, 'courses', c.id), { ...c, archived: !c.archived });
                          if (selectedCourseDetail?.id === c.id) setSelectedCourseDetail(null);
                        }}
                        className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                        title={c.archived ? '解除封存' : '封存專案'}
                      >
                        {c.archived ? <RotateCcw size={15} /> : <Archive size={15} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteCourseModal({ isOpen: true, course: c, deleteEvents: true, deletePayroll: true })}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="刪除專案"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">開課期間</span>
                      <span className="font-bold text-slate-700">{c.startDate || '-'} ~ {c.endDate || '-'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">已排入課表 / 鐘點費</span>
                      <span className="font-bold text-indigo-700">
                        {linkedCount} 堂 · {c.hasCustomRate ? `自訂 $${c.customHourlyRate}/hr` : '系統講師預設'}
                      </span>
                    </div>
                  </div>

                  {Array.isArray(c.timeSlots) && c.timeSlots.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {c.timeSlots.map((slot, sIdx) => {
                        const tName = teachers.find(t => String(t.id) === String(slot.teacherId))?.name || '未指派';
                        return (
                          <span key={sIdx} className="px-2 py-1 rounded-lg bg-indigo-50/70 text-indigo-800 text-[11px] font-semibold border border-indigo-100">
                            週{DAY_LABELS[Number(slot.dayOfWeek)]} {slot.startTime}~{slot.endTime} ({tName})
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {c.notes && <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-2">{c.notes}</p>}
                </div>
              );
            })}
          </div>

          {activeCourseDetail && (
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-indigo-200 shadow-sm space-y-4 h-fit sticky top-20">
              <div className="flex justify-between items-start gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">{activeCourseDetail.projectTag}</span>
                  <h3 className="text-base font-black text-slate-900 mt-1">{activeCourseDetail.name}</h3>
                  <p className="text-xs text-slate-500">{activeCourseDetail.organization || '未填寫合作單位'}</p>
                </div>
                <button type="button" onClick={() => setSelectedCourseDetail(null)} className="text-slate-400 hover:text-slate-700">
                  <XCircle size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSafeCopyWithPreview(
                    buildUnitScheduleText(activeCourseDetail, upcomingEventsForDetail, `後續課程（${todayStr} 起）`),
                    `已產出「${activeCourseDetail.name}」後續待上課程明細（共 ${upcomingEventsForDetail.length} 堂）`
                  )}
                  className="py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Copy size={13} /> 僅複製之後課程 ({upcomingEventsForDetail.length} 堂)
                </button>
                <button
                  type="button"
                  onClick={() => handleSafeCopyWithPreview(
                    buildUnitScheduleText(activeCourseDetail, linkedEventsForDetail, '完整課表（含已上課）'),
                    `已產出「${activeCourseDetail.name}」完整課表明細（共 ${linkedEventsForDetail.length} 堂）`
                  )}
                  className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Copy size={13} /> 複製全部課表 ({linkedEventsForDetail.length} 堂)
                </button>
              </div>

              {Array.isArray(activeCourseDetail.timeSlots) && activeCourseDetail.timeSlots.length > 0 && (
                <button
                  type="button"
                  onClick={() => showConfirm(
                    `確定要依據「${activeCourseDetail.name}」目前設定的開課日期與時段，重新同步排入課表嗎？\n（系統會將此專案「今天起 (${todayStr})」的舊排程更新為最新設定，過去已上課紀錄不受影響）`,
                    async () => {
                      const cleanName = String(activeCourseDetail.name || '').trim();
                      const oldFutureEvents = events.filter(
                        ev => String(ev.reason || '').trim() === cleanName &&
                          ev.type === 'course' &&
                          String(ev.date || '') >= todayStr
                      );
                      const deletedIdSet = new Set(oldFutureEvents.map(ev => ev.id));
                      for (const ev of oldFutureEvents) {
                        await deleteDoc(doc(db, 'events', ev.id));
                      }

                      let syncedCount = 0;
                      const allConflicts = [];
                      const newlyCreated = [];
                      const effectiveStart = String(activeCourseDetail.startDate || '') < todayStr ? todayStr : String(activeCourseDetail.startDate || todayStr);

                      for (const slot of activeCourseDetail.timeSlots) {
                        if (!slot.teacherId) continue;
                        const tName = teachers.find(t => String(t.id) === String(slot.teacherId))?.name || '老師';
                        const res = await submitBatchData({
                          courseName: cleanName,
                          startDate: effectiveStart,
                          endDate: activeCourseDetail.endDate,
                          daysOfWeek: [Number(slot.dayOfWeek)],
                          startTime: slot.startTime,
                          endTime: slot.endTime,
                          eventType: 'course',
                          excludeDates: activeCourseDetail.excludeDates || [],
                          note: activeCourseDetail.notes || ''
                        }, slot.teacherId, null, null, null, null, false, newlyCreated, deletedIdSet);
                        if (res.success) {
                          syncedCount += res.count;
                          if (Array.isArray(res.createdEvents)) newlyCreated.push(...res.createdEvents);
                        }
                        if (Array.isArray(res.conflicts) && res.conflicts.length > 0) {
                          res.conflicts.forEach(cMsg => allConflicts.push(`${tName}：${cMsg}`));
                        }
                      }

                      const conflictText = allConflicts.length > 0
                        ? `\n\n⚠️ 以下 ${allConflicts.length} 筆因衝堂略過：\n${allConflicts.slice(0, 6).join('\n')}${allConflicts.length > 6 ? `\n...等共 ${allConflicts.length} 筆` : ''}`
                        : '';
                      showAlert(`已完成「${cleanName}」課表同步！共更新／排入 ${syncedCount} 堂後續課程。${conflictText}`);
                    }
                  )}
                  className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={13} /> 立即同步最新時段至老師課表
                </button>
              )}

              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                {linkedEventsForDetail.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">尚無排入課表的課程紀錄</div>
                ) : linkedEventsForDetail.map((ev, idx) => {
                  const tName = teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未指派';
                  const { startTime, endTime, hours } = getSlotStartEnd(ev.slotIndices);
                  const isPast = String(ev.date || '') < todayStr;
                  return (
                    <div key={ev.id} className={`p-2.5 flex justify-between items-center hover:bg-slate-50 ${isPast ? 'opacity-60' : ''}`}>
                      <div>
                        <span className="font-black text-slate-400 mr-2">#{idx + 1}</span>
                        <span className="font-bold text-slate-800">{ev.date}</span>
                        {String(ev.reason || '').trim() !== String(activeCourseDetail.name || '').trim() && (
                          <span className="ml-1.5 px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold">
                            {ev.reason}
                          </span>
                        )}
                        <span className="ml-2 text-slate-500">{startTime}~{endTime} ({hours}hr)</span>
                        {isPast && <span className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500">已上課</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-indigo-700">{tName}</span>
                        <button
                          type="button"
                          onClick={() => handleSlotClick(ev.teacherId, ev.date, ev.slotIndices[0] || 0)}
                          className="text-slate-400 hover:text-indigo-600"
                        >
                          <Edit3 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- 視圖 4：重訓學員專區 ---
  const renderPtView = () => {
    const visibleGroups = isAdmin
      ? ptGroups
      : ptGroups.filter(g => String(g.teacherId) === String(currentUser.teacherId));

    return (
      <div className="w-full max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Dumbbell size={20} className="text-indigo-600" /> 重訓學員專區
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">登記每堂上課日期與當堂實際場地費，儲存後自動同步至教練對應月份薪資明細</p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setPtModal({
                isOpen: true,
                id: '',
                name: '',
                teacherId: teachers[0]?.id ? String(teachers[0].id) : '',
                sessionFee: 1200,
                defaultVenueFee: 300,
                totalSessions: 8,
                notes: '',
                sessions: Array.from({ length: 8 }, (_, idx) => ({ index: idx + 1, date: '', hasVenueFee: true, venueFee: 300 }))
              })}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={15} /> 新增重訓學員組別
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleGroups.length === 0 ? (
            <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
              目前沒有重訓學員組別紀錄
            </div>
          ) : visibleGroups.map(g => {
            const coach = teachers.find(t => String(t.id) === String(g.teacherId));
            const sessions = Array.isArray(g.sessions) ? g.sessions : [];
            const completed = sessions.filter(s => Boolean(s.date));
            const totalSessions = Number(g.totalSessions) || sessions.length || 1;
            const progressPct = Math.min(100, Math.round((completed.length / totalSessions) * 100));

            return (
              <div key={g.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3.5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold">
                        負責教練：{coach?.name || '未指派'}
                      </span>
                      <h3 className="text-base font-black text-slate-900 mt-1.5">{g.name}</h3>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => showConfirm(`確定刪除重訓組別「${g.name}」嗎？`, async () => {
                          await deleteDoc(doc(db, 'pt_groups', g.id));
                          const linkedRecs = payrollRecords.filter(r => r.ptGroupId === g.id);
                          for (const r of linkedRecs) await deleteDoc(doc(db, 'payroll_records', r.id));
                        })}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">單堂教練課費</span>
                      <span className="font-black text-indigo-700">${Number(g.sessionFee || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">預設單堂場地費</span>
                      <span className="font-black text-amber-700">${Number(g.defaultVenueFee || 0).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-600">上課進度</span>
                      <span className="text-indigo-700">{completed.length} / {totalSessions} 堂 ({progressPct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>

                  {completed.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {completed.slice(-6).map(s => (
                        <span key={s.index} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          #{s.index} {String(s.date).slice(5)}{s.hasVenueFee && Number(s.venueFee) > 0 ? ` (場$${s.venueFee})` : ''}
                        </span>
                      ))}
                    </div>
                  )}

                  {g.notes && <p className="text-[11px] text-slate-500">{g.notes}</p>}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const count = Math.max(1, Number(g.totalSessions) || sessions.length || 8);
                    const normalized = Array.from({ length: count }, (_, idx) => {
                      const ex = sessions[idx];
                      return ex
                        ? { index: idx + 1, date: ex.date || '', hasVenueFee: Boolean(ex.hasVenueFee), venueFee: Number(ex.venueFee ?? g.defaultVenueFee ?? 0) }
                        : { index: idx + 1, date: '', hasVenueFee: true, venueFee: Number(g.defaultVenueFee || 0) };
                    });
                    setPtModal({
                      isOpen: true,
                      id: g.id,
                      name: g.name,
                      teacherId: String(g.teacherId || ''),
                      sessionFee: Number(g.sessionFee || 0),
                      defaultVenueFee: Number(g.defaultVenueFee || 0),
                      totalSessions: count,
                      notes: g.notes || '',
                      sessions: normalized
                    });
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Calendar size={14} /> 登記上課日期與場地費（連動薪資）
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- 視圖 5：薪資與請款總表 ---
  const renderPayrollView = () => {
    const visibleSummaries = isAdmin
      ? personSummaries
      : personSummaries.filter(s => s.payeeName === currentUser.name);

    const getCourseSortTitle = (desc) => {
      return String(desc || '')
        .replace(/^\[重訓\]\s*/, '')
        .split('(')[0]
        .split('｜')[0]
        .trim();
    };

    const cat0List = monthPayrollRecords.filter(r => r.category === '0');
    const cat1List = monthPayrollRecords.filter(r => r.category === '1');
    const cat2TeachingList = monthPayrollRecords
      .filter(r => r.category === '2' && !r.isAutoBonus)
      .sort((a, b) => {
        const idxA = teachers.findIndex(t => t.name === a.payeeName);
        const idxB = teachers.findIndex(t => t.name === b.payeeName);
        const orderA = idxA === -1 ? 999 : idxA;
        const orderB = idxB === -1 ? 999 : idxB;
        const courseA = getCourseSortTitle(a.description);
        const courseB = getCourseSortTitle(b.description);

        if (cat2SortBy === 'course') {
          const courseCmp = courseA.localeCompare(courseB, 'zh-Hant');
          if (courseCmp !== 0) return courseCmp;
          if (orderA !== orderB) return orderA - orderB;
          return String(a.payeeName || '').localeCompare(String(b.payeeName || ''), 'zh-Hant');
        }

        if (orderA !== orderB) return orderA - orderB;
        const nameCmp = String(a.payeeName || '').localeCompare(String(b.payeeName || ''), 'zh-Hant');
        if (nameCmp !== 0) return nameCmp;
        return courseA.localeCompare(courseB, 'zh-Hant');
      });
    const cat2BonusList = monthPayrollRecords.filter(r => r.category === '2' && Boolean(r.isAutoBonus));

    const totalPendingAll = visibleSummaries.reduce((sum, s) => sum + s.pendingTotal, 0);
    const totalCat0UnpaidAll = visibleSummaries.reduce((sum, s) => sum + s.cat0Unpaid, 0);
    const totalCat0PaidAll = visibleSummaries.reduce((sum, s) => sum + s.cat0Paid, 0);
    const totalCat1All = visibleSummaries.reduce((sum, s) => sum + s.cat1, 0);
    const totalCat2TeachingAll = visibleSummaries.reduce((sum, s) => sum + s.cat2Teaching, 0);
    const totalCat2BonusAll = visibleSummaries.reduce((sum, s) => sum + s.cat2Bonus, 0);

    const mySummary = !isAdmin ? visibleSummaries[0] : null;

    const handleDeletePayrollRecord = (rec) => {
      showConfirm(`確定刪除「${rec.payeeName} - ${rec.description}」嗎？`, async () => {
        await deleteDoc(doc(db, 'payroll_records', rec.id));
        if (rec.category === '2' && !rec.isAutoBonus) {
          const remaining = payrollRecords.filter(r => r.id !== rec.id);
          await syncMonthlyBonusForAllTeachers(rec.month, remaining);
        }
      });
    };

    const renderDetailTable = (title, badge, badgeCls, records, options = {}) => {
      const { isCat0 = false, groupByTeacher = false, groupByCourse = false, headerExtra = null } = options;
      const subtotalUnpaid = records.reduce((s, r) => s + (isCat0 && r.paidStatus === 'paid' ? 0 : (Number(r.amount) || 0)), 0);
      const subtotalPaid = isCat0 ? records.reduce((s, r) => s + (r.paidStatus === 'paid' ? (Number(r.amount) || 0) : 0), 0) : 0;

      return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center ${badgeCls}`}>{badge}</span>
              <h3 className="text-sm font-black text-slate-900">{title}</h3>
              <span className="text-xs font-semibold text-slate-400">({records.length} 筆)</span>
              {headerExtra}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-black text-slate-900">
                {isCat0 ? '尚未付款小計' : '小計'}：${subtotalUnpaid.toLocaleString()}
              </span>
              {isCat0 && subtotalPaid > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  ✓ 已先付款：${subtotalPaid.toLocaleString()}（不重複計入）
                </span>
              )}
              {isAdmin && !options.hideAdd && (
                <button
                  type="button"
                  onClick={() => setPayrollModal({
                    isOpen: true,
                    id: '',
                    month: selectedPayrollMonth,
                    category: options.defaultCategory || '0',
                    payeeName: teachers[0]?.name || '',
                    teacherId: teachers[0]?.id || '',
                    amount: 0,
                    handlerName: currentUser.name,
                    description: '',
                    hours: 0,
                    projectTag: projectTags[0] || 'LOHAS',
                    paidStatus: 'unpaid',
                    selectedTemplateId: ''
                  })}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg font-bold text-slate-700"
                >
                  + 新增明細
                </button>
              )}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/40 text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4 font-bold">領款人</th>
                  <th className="py-2.5 px-4 font-bold">專案分類</th>
                  <th className="py-2.5 px-4 font-bold">項目明細</th>
                  <th className="py-2.5 px-4 font-bold text-center">時數</th>
                  <th className="py-2.5 px-4 font-bold text-right">金額</th>
                  <th className="py-2.5 px-4 font-bold">來源 / 經手</th>
                  {isCat0 && <th className="py-2.5 px-4 font-bold text-center">付款狀態</th>}
                  {isAdmin && <th className="py-2.5 px-4 font-bold text-right">操作</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={isCat0 ? (isAdmin ? 8 : 7) : (isAdmin ? 7 : 6)} className="py-6 text-center text-slate-400">
                      本月無此類別明細
                    </td>
                  </tr>
                ) : records.map((r, idx) => {
                  const isPaidAdvance = isCat0 && r.paidStatus === 'paid';
                  const isNewTeacherGroup = groupByTeacher && idx > 0 && records[idx - 1].payeeName !== r.payeeName;
                  const isNewCourseGroup = groupByCourse && idx > 0 && getCourseSortTitle(records[idx - 1].description) !== getCourseSortTitle(r.description);
                  const hasGroupDivider = isNewTeacherGroup || isNewCourseGroup;
                  return (
                    <tr
                      key={r.id}
                      className={`hover:bg-slate-50/80 ${hasGroupDivider ? 'border-t-2 border-indigo-200' : ''} ${isPaidAdvance ? 'bg-emerald-50/20' : ''}`}
                    >
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{r.payeeName}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          !r.projectTag || r.projectTag === '未分類' || (!projectTags.includes(r.projectTag) && r.projectTag !== '線上課' && r.projectTag !== '重訓')
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {r.projectTag || '未分類'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {r.description}
                        {isPaidAdvance && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                            已先付款・不計入月底撥款
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500">{Number(r.hours) > 0 ? `${r.hours} hr` : '-'}</td>
                      <td className={`py-3 px-4 text-right font-black whitespace-nowrap ${isPaidAdvance ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                        ${Number(r.amount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{r.handlerName || '-'}</td>
                      {isCat0 && (
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await setDoc(doc(db, 'payroll_records', r.id), {
                                  ...r,
                                  paidStatus: r.paidStatus === 'paid' ? 'unpaid' : 'paid'
                                });
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                                isPaidAdvance
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                              }`}
                            >
                              {isPaidAdvance ? '✓ 已發放' : '未發放'}
                            </button>
                          ) : (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isPaidAdvance ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                              {isPaidAdvance ? '✓ 已先發放' : '待隨薪資撥款'}
                            </span>
                          )}
                        </td>
                      )}
                      {isAdmin && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setPayrollModal({
                              isOpen: true,
                              id: r.id,
                              month: r.month,
                              category: r.category,
                              payeeName: r.payeeName,
                              teacherId: r.teacherId || '',
                              amount: r.amount,
                              handlerName: r.handlerName || currentUser.name,
                              description: r.description,
                              hours: r.hours || 0,
                              projectTag: r.projectTag || 'LOHAS',
                              paidStatus: r.paidStatus || 'unpaid',
                              selectedTemplateId: ''
                            })}
                            className="p-1 text-slate-400 hover:text-indigo-600"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePayrollRecord(r)}
                            className="p-1 text-slate-400 hover:text-rose-600 ml-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    };

    return (
      <div className="w-full max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-black text-slate-900">
              {isAdmin ? '薪資與請款總表' : `${currentUser.name} 的個人薪資明細`}
            </h2>
            <input
              type="month"
              value={selectedPayrollMonth}
              onChange={e => setSelectedPayrollMonth(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-xs font-black text-indigo-700 shadow-2xs"
            />
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleAutoSyncPayrollFromSchedule}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Sparkles size={14} /> 從本月課表結算教課費 & Bonus
              </button>
              <button
                type="button"
                onClick={() => setDebugModalOpen(true)}
                className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 border transition-all ${
                  reconciliationReport.totalIssueCount > 0
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <AlertCircle size={14} /> 對帳與未分類偵錯
                {reconciliationReport.totalIssueCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                    {reconciliationReport.totalIssueCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleSafeCopyWithPreview(buildSalaryAnnouncementText(selectedPayrollMonth), `已備妥 ${selectedPayrollMonth} 群組對帳罐頭公告`)}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold flex items-center gap-1.5"
              >
                <Copy size={14} /> 複製群組對帳公告
              </button>
              <button
                type="button"
                onClick={() => setTemplateModal({ ...templateModal, isOpen: true })}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold"
              >
                固定薪資樣板
              </button>
              <button
                type="button"
                onClick={() => setPayrollModal({
                  isOpen: true,
                  id: '',
                  month: selectedPayrollMonth,
                  category: '0',
                  payeeName: teachers[0]?.name || '',
                  teacherId: teachers[0]?.id || '',
                  amount: 0,
                  handlerName: currentUser.name,
                  description: '',
                  hours: 0,
                  projectTag: projectTags[0] || 'LOHAS',
                  paidStatus: 'unpaid',
                  selectedTemplateId: ''
                })}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <Plus size={14} /> 新增請款 / 薪資
              </button>
            </div>
          )}
        </div>

        <div className="bg-purple-50/70 border border-purple-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-purple-900">
            <Award size={15} className="text-purple-600" />
            階梯時數達標 Bonus 規則（0.5 四捨五入取整數）：
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-purple-800">
            <span className="px-2 py-0.5 bg-white rounded-md border border-purple-200">0-32hr：0%</span>
            <span className="px-2 py-0.5 bg-white rounded-md border border-purple-200">33-40hr：3%</span>
            <span className="px-2 py-0.5 bg-white rounded-md border border-purple-200">41-50hr：5%</span>
            <span className="px-2 py-0.5 bg-white rounded-md border border-purple-200">51-60hr：8%</span>
            <span className="px-2 py-0.5 bg-white rounded-md border border-purple-200">61-70hr：12%</span>
            <span className="px-2 py-0.5 bg-white rounded-md border border-purple-200">71hr+：16%</span>
          </div>
        </div>

        {isAdmin && reconciliationReport.durationAnomalies.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2.5">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2 text-sm font-black text-amber-900">
                <AlertCircle size={17} className="text-amber-600 shrink-0" />
                警示：偵測到 {reconciliationReport.durationAnomalies.length} 個專案出現「同專案單堂時數不一致」（跨老師代課或誤改時長）
              </div>
              <button
                type="button"
                onClick={() => setDebugModalOpen(true)}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold"
              >
                開啟偵錯中心檢視全部
              </button>
            </div>
            <div className="space-y-1.5 text-xs">
              {reconciliationReport.durationAnomalies.map(item => (
                <div key={item.courseName} className="bg-white/90 p-2.5 rounded-xl border border-amber-200 flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <span className="font-black text-slate-900">「{item.courseName}」</span>
                    <span className="ml-2 text-amber-800 font-semibold">
                      標準參考 {item.expectedHoursList.join('/')} hr，異常堂次：
                      {item.outlierSessions.map(s => `${s.date} ${s.teacherName} (${s.hours}hr)`).join('、')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.outlierSessions[0] && (
                      <button
                        type="button"
                        onClick={() => handleSlotClick(
                          item.outlierSessions[0].event.teacherId,
                          item.outlierSessions[0].event.date,
                          item.outlierSessions[0].event.slotIndices[0] || 0
                        )}
                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold"
                      >
                        ✏️ 修正時段
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDismissAnomalyKeys(
                        item.outlierSessions.map(s => `${selectedPayrollMonth}__${s.event.id}__${s.hours}`)
                      )}
                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-bold"
                      title="確認此堂數調整正確無誤，隱藏此警示"
                    >
                      ✓ 確認無誤
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-slate-900 text-white p-4 rounded-2xl">
            <div className="text-[11px] text-slate-300 font-semibold">本月實際待撥總額</div>
            <div className="text-2xl font-black mt-1">${totalPendingAll.toLocaleString()}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <div className="text-[11px] text-amber-700 font-bold">0. 代墊款（未付）</div>
            <div className="text-xl font-black text-slate-900 mt-1">${totalCat0UnpaidAll.toLocaleString()}</div>
            {totalCat0PaidAll > 0 && <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">已先付 ${totalCat0PaidAll.toLocaleString()}</div>}
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <div className="text-[11px] text-slate-500 font-bold">1. 行政與專案費用</div>
            <div className="text-xl font-black text-slate-900 mt-1">${totalCat1All.toLocaleString()}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <div className="text-[11px] text-indigo-700 font-bold">2. 教課鐘點費</div>
            <div className="text-xl font-black text-indigo-900 mt-1">${totalCat2TeachingAll.toLocaleString()}</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200">
            <div className="text-[11px] text-purple-700 font-bold">🌟 階梯達標 Bonus</div>
            <div className="text-xl font-black text-purple-900 mt-1">${totalCat2BonusAll.toLocaleString()}</div>
          </div>
        </div>

        {!isAdmin && mySummary && (
          <div className="bg-white p-4 rounded-2xl border border-indigo-200 flex flex-wrap justify-between items-center gap-3 text-xs">
            <div>
              <div className="font-black text-slate-900 text-sm">
                本月教課累計 {mySummary.totalHours.toFixed(1)} hr（採計 {mySummary.bonusInfo.roundedHours} hr · Bonus 級距 {mySummary.bonusInfo.label}）
              </div>
              <div className="text-slate-500 mt-0.5">
                目前核對狀態：
                {mySummary.confirmation.status === 'confirmed'
                  ? <span className="font-bold text-emerald-700">✓ 您已確認明細無誤</span>
                  : mySummary.confirmation.status === 'issue'
                    ? <span className="font-bold text-rose-600">⚠️ 已回報疑問：{mySummary.confirmation.note}</span>
                    : <span className="font-bold text-amber-700">尚未點擊確認</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTeacherNoteModal({ isOpen: true, month: selectedPayrollMonth, note: mySummary.confirmation.note || '' })}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold"
              >
                明細有疑問
              </button>
              <button
                type="button"
                onClick={async () => {
                  const confId = `conf_${selectedPayrollMonth}_${currentUser.name}`;
                  await setDoc(doc(db, 'payroll_confirmations', confId), {
                    id: confId,
                    month: selectedPayrollMonth,
                    payeeName: currentUser.name,
                    status: 'confirmed',
                    confirmedAt: Date.now(),
                    note: ''
                  });
                  showAlert('已記錄您的確認！管理員將為您安排後續撥款作業。');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <CheckCircle2 size={14} /> 確認明細無誤
              </button>
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">全體人員薪資結構總覽表（{selectedPayrollMonth}）</h3>
              <span className="text-[11px] text-slate-400">點選「對帳明細」可展開個人專屬對帳單與複製確認公告</span>
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-bold">領款人</th>
                    <th className="py-3 px-3 font-bold text-right">0. 代墊（未付/已付）</th>
                    <th className="py-3 px-3 font-bold text-right">1. 行政費</th>
                    <th className="py-3 px-3 font-bold text-right">2. 教課費 (時數)</th>
                    <th className="py-3 px-3 font-bold text-right">🌟 Bonus</th>
                    <th className="py-3 px-4 font-bold text-right">實領待撥總額</th>
                    <th className="py-3 px-3 font-bold text-center">確認狀態</th>
                    <th className="py-3 px-4 font-bold text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {personSummaries.map(s => {
                    const base = Math.max(1, s.pendingTotal);
                    const pctTeach = Math.round(((s.cat2Teaching + s.cat2Bonus) / base) * 100);
                    const pctAdmin = Math.round((s.cat1 / base) * 100);
                    const pctAdv = Math.max(0, 100 - pctTeach - pctAdmin);
                    const st = s.confirmation.status;

                    return (
                      <tr key={s.payeeName} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <div className="font-black text-slate-900">{s.payeeName}</div>
                          {s.pendingTotal > 0 && (
                            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden flex mt-1">
                              <div className="bg-indigo-500 h-full" style={{ width: `${pctTeach}%` }} title={`教課+Bonus ${pctTeach}%`} />
                              <div className="bg-slate-500 h-full" style={{ width: `${pctAdmin}%` }} title={`行政 ${pctAdmin}%`} />
                              <div className="bg-amber-400 h-full" style={{ width: `${pctAdv}%` }} title={`代墊 ${pctAdv}%`} />
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="font-bold text-amber-800">${s.cat0Unpaid.toLocaleString()}</div>
                          {s.cat0Paid > 0 && <div className="text-[10px] text-emerald-700">已付 ${s.cat0Paid.toLocaleString()}</div>}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-slate-700">${s.cat1.toLocaleString()}</td>
                        <td className="py-3 px-3 text-right">
                          <div className="font-bold text-indigo-800">${s.cat2Teaching.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400">{s.totalHours.toFixed(1)} hr</div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="font-bold text-purple-800">${s.cat2Bonus.toLocaleString()}</div>
                          <div className="text-[10px] text-purple-500">{s.bonusInfo.label}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-sm text-slate-900">${s.pendingTotal.toLocaleString()}</td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextStatus = st === 'confirmed' ? 'none' : 'confirmed';
                              const confId = `conf_${selectedPayrollMonth}_${s.payeeName}`;
                              await setDoc(doc(db, 'payroll_confirmations', confId), {
                                id: confId,
                                month: selectedPayrollMonth,
                                payeeName: s.payeeName,
                                status: nextStatus,
                                confirmedAt: nextStatus === 'confirmed' ? Date.now() : null,
                                note: s.confirmation.note || ''
                              });
                            }}
                            title="點擊手動切換確認狀態"
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              st === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : st === 'issue'
                                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                                  : st === 'sent'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    : 'bg-slate-50 text-slate-500 border-slate-200'
                            }`}
                          >
                            {st === 'confirmed' ? '✓ 已確認' : st === 'issue' ? '⚠️ 有疑問' : st === 'sent' ? '✉️ 已寄信' : '未確認'}
                          </button>
                          {st === 'issue' && s.confirmation.note && (
                            <div className="text-[10px] text-rose-600 mt-0.5 max-w-[140px] truncate" title={s.confirmation.note}>{s.confirmation.note}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setStatementModal({ isOpen: true, personName: s.payeeName })}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                            >
                              對帳明細
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendSalaryConfirmationEmail(s)}
                              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold"
                            >
                              寄信
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select value={payrollFilterPerson} onChange={e => setPayrollFilterPerson(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white font-semibold">
              <option value="ALL">篩選人員：全部人員</option>
              {personSummaries.map(s => <option key={s.payeeName} value={s.payeeName}>{s.payeeName}</option>)}
            </select>
            <select value={payrollFilterProject} onChange={e => setPayrollFilterProject(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white font-semibold">
              <option value="ALL">篩選專案：全部分類</option>
              {Array.from(new Set([...projectTags, '線上課', '重訓'])).map(tag => <option key={tag} value={tag}>{tag}</option>)}
              <option value="未分類">⚠️ 僅看未分類</option>
            </select>
          </div>
        )}

        <div className="space-y-4">
          {renderDetailTable('代墊款與多退少補調整', '0', 'bg-amber-500 text-white', cat0List, { isCat0: true, defaultCategory: '0' })}
          {renderDetailTable('行政與專案費用', '1', 'bg-slate-700 text-white', cat1List, { defaultCategory: '1' })}
          {renderDetailTable(
            cat2SortBy === 'teacher' ? '教課鐘點費用明細（依講師排序）' : '教課鐘點費用明細（依課程排序）',
            '2',
            'bg-indigo-600 text-white',
            cat2TeachingList,
            {
              defaultCategory: '2',
              groupByTeacher: cat2SortBy === 'teacher',
              groupByCourse: cat2SortBy === 'course',
              headerExtra: (
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCat2SortBy('teacher')}
                    className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                      cat2SortBy === 'teacher'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    依講師排序
                  </button>
                  <button
                    type="button"
                    onClick={() => setCat2SortBy('course')}
                    className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                      cat2SortBy === 'course'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    依課程排序
                  </button>
                </div>
              )
            }
          )}
          {renderDetailTable('階梯時數達標 Bonus 獎金明細', '★', 'bg-purple-600 text-white', cat2BonusList, { hideAdd: true })}
        </div>
      </div>
    );
  };

  // --- 視圖 6：系統管理 ---
  const renderAdminSettingsView = () => {
    const todayStr = formatDateLocal(new Date());
    const pendingGroups = groupedEvents.filter(g => g?.status === 'pending' && !g?.archived);
    const activeTotalCount = groupedEvents.filter(g => !g?.archived).length;
    const archivedTotalCount = groupedEvents.filter(g => Boolean(g?.archived)).length;
    const expiredUnarchivedGroups = groupedEvents.filter(g => {
      if (g?.archived) return false;
      const endDateStr = String(g.isBatch ? g.endDate : g.date);
      return endDateStr < todayStr;
    });

    const filteredGroups = groupedEvents
      .filter(g => {
        if (historyShowArchived ? !g.archived : Boolean(g.archived)) return false;
        if (historyFilter.teacherId && String(g.teacherId) !== String(historyFilter.teacherId)) return false;
        if (historyFilter.type === 'pending' && g.status !== 'pending') return false;
        if (historyFilter.type === 'course' && (g.type !== 'course' || g.status === 'pending')) return false;
        if (historyFilter.type === 'unavailable' && g.type !== 'unavailable') return false;
        const q = String(historyFilter.search || '').trim().toLowerCase();
        if (q) {
          const dateInfo = g.isBatch ? `${g.startDate} ${g.endDate}` : String(g.date || '');
          if (!String(g.reason || '').toLowerCase().includes(q) && !dateInfo.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.updateTime || 0) - (a.updateTime || 0));

    const categorizedBuckets = (() => {
      if (historyGroupBy === 'flat') {
        return filteredGroups.length > 0 ? [{ key: 'all', title: '全部排程', subtitle: '', items: filteredGroups }] : [];
      }
      const map = {};
      filteredGroups.forEach(g => {
        const tName = teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未知老師';
        const key = historyGroupBy === 'teacher' ? `t_${g.teacherId}` : `c_${g.reason}`;
        const title = historyGroupBy === 'teacher' ? tName : (g.reason || '未命名課程');
        if (!map[key]) map[key] = { key, title, items: [], totalSessions: 0, pendingNum: 0 };
        map[key].items.push(g);
        map[key].totalSessions += g.events.length;
        if (g.status === 'pending') map[key].pendingNum++;
      });
      return Object.values(map).map(b => ({
        ...b,
        subtitle: `共 ${b.items.length} 組 / ${b.totalSessions} 堂${b.pendingNum > 0 ? ` · ${b.pendingNum} 筆待審核` : ''}`
      }));
    })();

    return (
      <div className="w-full max-w-7xl mx-auto space-y-6">
        {pendingGroups.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-black text-amber-900 flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-600" /> 待審核異動與代課申請 ({pendingGroups.length})
            </h3>
            <div className="divide-y divide-amber-200/70 bg-white rounded-xl border border-amber-200 overflow-hidden">
              {pendingGroups.map(g => {
                const tName = teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未知老師';
                const firstEv = g.events[0] || {};
                const isSubRequest = Boolean(firstEv.originalTeacherId) || String(g.note || '').includes('代課申請');
                const { startTime, endTime } = getSlotStartEnd(g.slotIndices);

                return (
                  <div key={g.id} className="p-3.5 flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isSubRequest && <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-black text-[10px]">🔄 代課申請</span>}
                        <span className="font-black text-slate-900">{tName}</span>
                        <span className="font-bold text-indigo-700">{g.reason}</span>
                        <span className="text-slate-500">{g.isBatch ? `${g.startDate} ~ ${g.endDate}` : g.date} · {startTime}~{endTime}</span>
                      </div>
                      {g.note && <div className="text-slate-600 font-medium">{g.note}</div>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          for (const ev of g.events) {
                            await setDoc(doc(db, 'events', ev.id), {
                              ...ev,
                              status: 'approved',
                              originalTeacherId: null,
                              originalNote: '',
                              updatedAt: Date.now()
                            });
                          }
                          showAlert('已核准此筆排程異動！');
                        }}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
                      >
                        ✓ 核准
                      </button>
                      <button
                        type="button"
                        onClick={() => showConfirm(
                          isSubRequest
                            ? '確定駁回此代課申請，並自動恢復為原授課老師上課嗎？'
                            : '確定駁回並刪除此筆排程申請嗎？',
                          async () => {
                            for (const ev of g.events) {
                              if (isSubRequest && ev.originalTeacherId) {
                                await setDoc(doc(db, 'events', ev.id), {
                                  ...ev,
                                  teacherId: String(ev.originalTeacherId),
                                  note: String(ev.originalNote || ''),
                                  status: 'approved',
                                  originalTeacherId: null,
                                  originalNote: '',
                                  updatedAt: Date.now()
                                });
                              } else {
                                await deleteDoc(doc(db, 'events', ev.id));
                              }
                            }
                            showAlert(isSubRequest ? '已駁回代課申請，並恢復為原授課老師！' : '已駁回並移除該筆申請。');
                          }
                        )}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold"
                      >
                        {isSubRequest ? '駁回恢復' : '駁回刪除'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Users size={18} className="text-indigo-600" /> 講師名單、信箱、時薪與登入密碼設定</h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-60 overflow-y-auto">
              {teachers.map(t => (
                <div key={t.id} className="p-3 flex justify-between items-center text-xs hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-900">
                      {t.name}
                      <span className="ml-2 text-indigo-700 font-semibold">${t.defaultRate || 800}/hr</span>
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]">
                        🔑 密碼：{t.passcode || '0000'}
                      </span>
                    </div>
                    <div className="text-slate-400">{t.email || '尚未設定 Email'}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setTeacherEditModal({ isOpen: true, teacher: t, name: t.name, email: t.email || '', defaultRate: t.defaultRate || 800, passcode: t.passcode || '' })}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => showConfirm(`確定刪除講師「${t.name}」嗎？`, () => deleteDoc(doc(db, 'teachers', String(t.id))))}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={async e => {
                e.preventDefault();
                if (!newTeacherForm.name.trim()) return;
                const newId = String(Date.now());
                await setDoc(doc(db, 'teachers', newId), {
                  id: newId,
                  name: newTeacherForm.name.trim(),
                  email: newTeacherForm.email.trim(),
                  defaultRate: Number(newTeacherForm.defaultRate) || 800,
                  passcode: String(newTeacherForm.passcode || '').trim() || '0000',
                  avatar: ['bg-[#7A848D]', 'bg-[#976666]', 'bg-[#A9B7AA]', 'bg-[#93939B]', 'bg-[#999EA2]', 'bg-[#C09D9B]'][teachers.length % 6]
                });
                setNewTeacherForm({ name: '', email: '', defaultRate: 800, passcode: '' });
                showAlert('新增講師成功！');
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"
            >
              <input required value={newTeacherForm.name} onChange={e => setNewTeacherForm({ ...newTeacherForm, name: e.target.value })} placeholder="講師姓名" className="p-2.5 border border-slate-200 rounded-xl" />
              <input value={newTeacherForm.email} onChange={e => setNewTeacherForm({ ...newTeacherForm, email: e.target.value })} placeholder="Email 信箱" className="p-2.5 border border-slate-200 rounded-xl" />
              <input value={newTeacherForm.passcode} onChange={e => setNewTeacherForm({ ...newTeacherForm, passcode: e.target.value })} placeholder="登入密碼（如身分證後4碼，預設0000）" className="p-2.5 border border-slate-200 rounded-xl" />
              <div className="flex gap-1.5">
                <input type="number" value={newTeacherForm.defaultRate} onChange={e => setNewTeacherForm({ ...newTeacherForm, defaultRate: e.target.value })} placeholder="時薪" className="w-24 p-2.5 border border-slate-200 rounded-xl" />
                <button type="submit" className="flex-1 bg-slate-900 text-white font-bold rounded-xl">新增講師</button>
              </div>
            </form>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><CheckSquare size={18} className="text-indigo-600" /> 快速批次排課 / 鎖定無法排課</h3>
            <form
              onSubmit={async e => {
                e.preventDefault();
                const tId = adminBatch.teacherId || teachers[0]?.id;
                if (!tId) return showAlert('請先選擇講師。');
                const res = await submitBatchData(adminBatch, tId);
                if (!res.success) return showAlert(res.msg);
                showAlert(`批次排課成功！共建立 ${res.count} 筆紀錄${res.overlapCount ? `（略過 ${res.overlapCount} 筆衝堂）` : ''}。`);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdminBatch({ ...adminBatch, eventType: 'course' })}
                  className={`py-2 rounded-xl font-bold border ${adminBatch.eventType === 'course' ? 'bg-indigo-50 border-indigo-400 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >
                  📘 安排課程
                </button>
                <button
                  type="button"
                  onClick={() => setAdminBatch({ ...adminBatch, eventType: 'unavailable' })}
                  className={`py-2 rounded-xl font-bold border ${adminBatch.eventType === 'unavailable' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >
                  🚫 無法排課
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={adminBatch.teacherId || teachers[0]?.id || ''}
                  onChange={e => setAdminBatch({ ...adminBatch, teacherId: e.target.value })}
                  className="p-2.5 border border-slate-200 rounded-xl font-semibold bg-white"
                >
                  {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                </select>
                <input
                  list="course-names-list"
                  required={adminBatch.eventType === 'course'}
                  value={adminBatch.courseName}
                  onChange={e => setAdminBatch({ ...adminBatch, courseName: e.target.value })}
                  placeholder={adminBatch.eventType === 'course' ? '課程名稱（可下拉選擇專案）' : '原因（選填，例如：公休）'}
                  className="p-2.5 border border-slate-200 rounded-xl font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">開始日期</label>
                  <input type="date" required value={adminBatch.startDate} onChange={e => setAdminBatch({ ...adminBatch, startDate: e.target.value })} className="w-full p-2 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">結束日期</label>
                  <input type="date" required value={adminBatch.endDate} onChange={e => setAdminBatch({ ...adminBatch, endDate: e.target.value })} className="w-full p-2 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={adminBatch.startTime}
                  onChange={e => {
                    const nextS = e.target.value;
                    const validEnds = getAvailableEndTimes(nextS);
                    setAdminBatch({
                      ...adminBatch,
                      startTime: nextS,
                      endTime: validEnds.includes(adminBatch.endTime) ? adminBatch.endTime : (validEnds[1] || validEnds[0] || '21:00')
                    });
                  }}
                  className="p-2.5 border border-slate-200 rounded-xl bg-white"
                >
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select
                  value={adminBatch.endTime}
                  onChange={e => setAdminBatch({ ...adminBatch, endTime: e.target.value })}
                  className="p-2.5 border border-slate-200 rounded-xl bg-white"
                >
                  {getAvailableEndTimes(adminBatch.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 font-semibold mr-1">重複星期：</span>
                {[1, 2, 3, 4, 5, 6, 0].map(d => {
                  const active = (adminBatch.daysOfWeek || []).includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setAdminBatch(prev => ({
                        ...prev,
                        daysOfWeek: active ? prev.daysOfWeek.filter(x => x !== d) : [...prev.daysOfWeek, d]
                      }))}
                      className={`w-8 h-8 rounded-lg font-bold transition-all ${active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                      {DAY_LABELS[d]}
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(adminBatch.skipHolidays)}
                  onChange={e => setAdminBatch({ ...adminBatch, skipHolidays: e.target.checked })}
                  className="accent-indigo-600"
                />
                自動跳過國定假日與自訂停課日
              </label>

              <input
                value={adminBatch.note}
                onChange={e => setAdminBatch({ ...adminBatch, note: e.target.value })}
                placeholder="備註說明（選填）"
                className="w-full p-2.5 border border-slate-200 rounded-xl"
              />

              <button
                type="submit"
                className={`w-full py-2.5 text-white font-bold rounded-xl transition-all ${
                  adminBatch.eventType === 'unavailable' ? 'bg-slate-800 hover:bg-slate-900' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {adminBatch.eventType === 'unavailable' ? '🚫 批次鎖定無法排課' : '✨ 確認批次排課'}
              </button>
            </form>
          </div>
        </div>

        {/* 管理員帳號、密碼與功能權限管理（僅最高管理員可見與修改） */}
        {isSuperAdmin && (
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Shield size={18} className="text-indigo-600" /> 管理員帳號、密碼與功能權限管理
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  僅最高管理員可見與修改：可為其他子管理員自由設定可檢視與操作的功能模組，修改後即時生效
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">
                共 {admins.length} 組管理員帳號
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-7 divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-72 overflow-y-auto">
                {admins.map(a => {
                  const isItemSuper = Boolean(a.isSuper) || String(a.id) === 'admin_1' || String(a.username) === 'pp';
                  const isSelf = String(currentUser?.id || '') === String(a.id);
                  const permKeys = isItemSuper
                    ? ALL_ADMIN_PERMISSION_KEYS
                    : (Array.isArray(a.permissions) ? a.permissions : DEFAULT_SUB_ADMIN_PERMISSIONS);
                  return (
                    <div key={a.id} className="p-3 flex justify-between items-start gap-2 hover:bg-slate-50">
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                          <span>{a.name}</span>
                          {isItemSuper && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-black">最高管理員</span>
                          )}
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">目前登入中</span>
                          )}
                        </div>
                        <div className="text-slate-500 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                          <span>帳號：<strong className="text-slate-800">{a.username}</strong></span>
                          <span>密碼：<strong className="text-slate-800">{a.password}</strong></span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {isItemSuper ? (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              ✓ 擁有全系統最高權限
                            </span>
                          ) : permKeys.length === 0 ? (
                            <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold">
                              尚未開放任何功能
                            </span>
                          ) : (
                            ADMIN_PERMISSION_MODULES.filter(m => permKeys.includes(m.key)).map(m => (
                              <span key={m.key} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                {m.label.split('（')[0].split(' / ')[0]}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isSuperAdmin) return;
                            setAdminAccountModal({
                              isOpen: true,
                              admin: a,
                              name: String(a.name || ''),
                              username: String(a.username || ''),
                              password: String(a.password || ''),
                              permissions: [...permKeys]
                            });
                          }}
                          className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold flex items-center gap-1"
                          title="修改管理員帳號、密碼與權限"
                        >
                          <Edit3 size={13} /> {isItemSuper ? '修改帳密' : '帳密與權限'}
                        </button>
                        {!isItemSuper && !isSelf && admins.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!isSuperAdmin) return;
                              showConfirm(`確定刪除管理員「${a.name} (${a.username})」嗎？`, () => deleteDoc(doc(db, 'admins', String(a.id))));
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                            title="刪除管理員"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={async e => {
                  e.preventDefault();
                  if (!isSuperAdmin) return showAlert('僅最高管理員可新增或修改管理員權限！');
                  const cleanName = String(newAdminForm.name || '').trim();
                  const cleanUser = String(newAdminForm.username || '').trim();
                  const cleanPwd = String(newAdminForm.password || '').trim();
                  const chosenPerms = Array.isArray(newAdminForm.permissions) ? newAdminForm.permissions : [];
                  if (!cleanName || !cleanUser || !cleanPwd) {
                    return showAlert('請完整填寫管理員名稱、登入帳號與密碼。');
                  }
                  if (chosenPerms.length === 0) {
                    return showAlert('請至少勾選一項開放給此管理員的功能權限！');
                  }
                  if (admins.some(a => String(a.username) === cleanUser)) {
                    return showAlert(`登入帳號「${cleanUser}」已被使用，請更換其他帳號。`);
                  }
                  const newId = `admin_${Date.now()}`;
                  await setDoc(doc(db, 'admins', newId), {
                    id: newId,
                    name: cleanName,
                    username: cleanUser,
                    password: cleanPwd,
                    isSuper: false,
                    permissions: chosenPerms
                  });
                  setNewAdminForm({ name: '', username: '', password: '', permissions: DEFAULT_SUB_ADMIN_PERMISSIONS });
                  showAlert(`已新增管理員「${cleanName}」（帳號：${cleanUser}），並套用指定的功能權限！`);
                }}
                className="lg:col-span-5 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5"
              >
                <div className="font-bold text-slate-800">新增子管理員帳號與權限</div>
                <input
                  required
                  value={newAdminForm.name}
                  onChange={e => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                  placeholder="管理員顯示名稱（如：行政小幫手）"
                  className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={newAdminForm.username}
                    onChange={e => setNewAdminForm({ ...newAdminForm, username: e.target.value })}
                    placeholder="登入帳號"
                    className="p-2.5 border border-slate-200 rounded-xl bg-white font-mono"
                  />
                  <input
                    required
                    value={newAdminForm.password}
                    onChange={e => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                    placeholder="登入密碼"
                    className="p-2.5 border border-slate-200 rounded-xl bg-white font-mono"
                  />
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-600">勾選開放的功能分頁：</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {ADMIN_PERMISSION_MODULES.map(mod => {
                      const checked = (newAdminForm.permissions || []).includes(mod.key);
                      return (
                        <label key={mod.key} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => {
                              const cur = newAdminForm.permissions || [];
                              const next = e.target.checked
                                ? Array.from(new Set([...cur, mod.key]))
                                : cur.filter(k => k !== mod.key);
                              setNewAdminForm({ ...newAdminForm, permissions: next });
                            }}
                            className="accent-indigo-600"
                          />
                          <span className="truncate">{mod.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl">
                  + 新增子管理員
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 國定假日與公休停課日管理 */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarDays size={18} className="text-rose-600" /> 國定假日與公休停課日管理
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                新增的停課日會自動顯示在週課表與月曆上，並在批次排課、整期線上課及開課專案中支援一鍵跳過停課
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
              自訂停課日：{customHolidays.length} 天
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setHolidayInputMode('single')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${holidayInputMode === 'single' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  單日 / 連假區間
                </button>
                <button
                  type="button"
                  onClick={() => setHolidayInputMode('bulk')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${holidayInputMode === 'bulk' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  📋 批次貼上日期清單
                </button>
              </div>

              {holidayInputMode === 'single' ? (
                <form
                  onSubmit={async e => {
                    e.preventDefault();
                    const name = String(newHoliday.name || '').trim();
                    if (!newHoliday.startDate || !name) return showAlert('請選擇停課日期並輸入假日／停課名稱。');
                    const startD = new Date(newHoliday.startDate);
                    const endD = new Date(newHoliday.endDate || newHoliday.startDate);
                    if (isNaN(startD.getTime()) || isNaN(endD.getTime()) || startD > endD) {
                      return showAlert('結束日期不可早於開始日期。');
                    }

                    const targetDates = [];
                    for (let d = new Date(startD); d <= endD && targetDates.length < 60; d.setDate(d.getDate() + 1)) {
                      targetDates.push(formatDateLocal(d));
                    }

                    for (const dStr of targetDates) {
                      await setDoc(doc(db, 'holidays', dStr), { date: dStr, name });
                    }

                    let clearedCount = 0;
                    if (newHoliday.clearExistingCourses) {
                      const targetSet = new Set(targetDates);
                      const toDelete = events.filter(ev => targetSet.has(String(ev.date || '')) && ev.type === 'course');
                      for (const ev of toDelete) {
                        await deleteDoc(doc(db, 'events', ev.id));
                      }
                      clearedCount = toDelete.length;
                    }

                    setNewHoliday(prev => ({ ...prev, name: '', clearExistingCourses: false }));
                    showAlert(
                      `已新增 ${targetDates.length} 天停課日「${name}」` +
                      (newHoliday.clearExistingCourses ? `，並同步清除該區間已排入的 ${clearedCount} 堂課程！` : '！')
                    );
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">開始日期</label>
                      <input
                        type="date"
                        required
                        value={newHoliday.startDate}
                        onChange={e => {
                          const val = e.target.value;
                          setNewHoliday(prev => ({
                            ...prev,
                            startDate: val,
                            endDate: prev.endDate < val ? val : prev.endDate
                          }));
                        }}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">結束日期（單日填同天）</label>
                      <input
                        type="date"
                        required
                        value={newHoliday.endDate}
                        onChange={e => setNewHoliday(prev => ({ ...prev, endDate: e.target.value }))}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white font-semibold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">假日 / 停課名稱 *</label>
                    <input
                      required
                      value={newHoliday.name}
                      onChange={e => setNewHoliday(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="例如：春節連假停課、颱風假、場地維護停課"
                      className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <label className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-50/70 border border-rose-200 text-rose-800 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(newHoliday.clearExistingCourses)}
                      onChange={e => setNewHoliday(prev => ({ ...prev, clearExistingCourses: e.target.checked }))}
                      className="accent-rose-600 mt-0.5"
                    />
                    <span>若上述日期課表已有排課，一併刪除該日正式課程（設為停課）</span>
                  </label>
                  <button type="submit" className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl">
                    + 新增停課日
                  </button>
                </form>
              ) : (() => {
                const parsedBulkList = parseBulkHolidayText(bulkHolidayText, bulkHolidayDefaultName || '國定假日停課');
                return (
                  <form
                    onSubmit={async e => {
                      e.preventDefault();
                      if (parsedBulkList.length === 0) {
                        return showAlert('尚未偵測到有效日期，請依「2027/01/01 元旦」或「2027/02/06~2027/02/14 春節」格式貼上！');
                      }
                      for (const item of parsedBulkList) {
                        await setDoc(doc(db, 'holidays', item.date), { date: item.date, name: item.name });
                      }
                      let clearedCount = 0;
                      if (bulkHolidayClearCourses) {
                        const dateSet = new Set(parsedBulkList.map(x => x.date));
                        const toDelete = events.filter(ev => dateSet.has(String(ev.date || '')) && ev.type === 'course');
                        for (const ev of toDelete) await deleteDoc(doc(db, 'events', ev.id));
                        clearedCount = toDelete.length;
                      }
                      setBulkHolidayText('');
                      setBulkHolidayClearCourses(false);
                      showAlert(
                        `已一次匯入 ${parsedBulkList.length} 天停課日！` +
                        (bulkHolidayClearCourses ? `並同步清除這些日期原有的 ${clearedCount} 堂正式課程。` : '')
                      );
                    }}
                    className="space-y-2.5"
                  >
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        直接貼上多個日期（一行一筆，支援連假區間與備註名稱）
                      </label>
                      <textarea
                        rows={5}
                        value={bulkHolidayText}
                        onChange={e => setBulkHolidayText(e.target.value)}
                        placeholder={'範例：\n2027/01/01 元旦停課\n2027/02/06~2027/02/14 春節連假\n2027-02-28 和平紀念日\n2027/04/04 清明節'}
                        className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-mono text-[11px] outline-none focus:border-rose-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">未寫名稱時的預設標註</label>
                      <input
                        value={bulkHolidayDefaultName}
                        onChange={e => setBulkHolidayDefaultName(e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white font-semibold"
                      />
                    </div>
                    {parsedBulkList.length > 0 && (
                      <div className="p-2 rounded-lg bg-white border border-rose-200 max-h-24 overflow-y-auto space-y-1">
                        <div className="text-[10px] font-bold text-rose-700">✓ 已解析出 {parsedBulkList.length} 天停課日：</div>
                        <div className="flex flex-wrap gap-1">
                          {parsedBulkList.map(item => (
                            <span key={item.date} className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold">
                              {item.date} {item.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <label className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-50/70 border border-rose-200 text-rose-800 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(bulkHolidayClearCourses)}
                        onChange={e => setBulkHolidayClearCourses(e.target.checked)}
                        className="accent-rose-600 mt-0.5"
                      />
                      <span>同步清除以上所有停課日已排入的正式課程</span>
                    </label>
                    <button
                      type="submit"
                      disabled={parsedBulkList.length === 0}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-bold rounded-xl"
                    >
                      一鍵匯入 {parsedBulkList.length} 天停課日
                    </button>
                  </form>
                );
              })()}
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="font-bold text-slate-800">已新增的自訂停課日清單</div>
              <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                {customHolidays.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    目前尚未新增自訂停課日（系統已內建基本國定假日）
                  </div>
                ) : [...customHolidays]
                  .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
                  .map(h => {
                    const dObj = new Date(h.date);
                    const dowStr = isNaN(dObj.getTime()) ? '' : `週${DAY_LABELS[dObj.getDay()]}`;
                    const existingOnDay = events.filter(ev => ev.date === h.date && ev.type === 'course');
                    return (
                      <div key={h.date} className="p-2.5 px-3.5 flex flex-wrap justify-between items-center gap-2 hover:bg-slate-50">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-slate-800">{h.date}</span>
                          {dowStr && <span className="text-[10px] font-bold text-slate-400">({dowStr})</span>}
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">{h.name}</span>
                          {existingOnDay.length > 0 && (
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                              當日仍有 {existingOnDay.length} 堂課
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {existingOnDay.length > 0 && (
                            <button
                              type="button"
                              onClick={() => showConfirm(`確定要清除 ${h.date}（${h.name}）當日已排入的 ${existingOnDay.length} 堂正式課程嗎？`, async () => {
                                for (const ev of existingOnDay) await deleteDoc(doc(db, 'events', ev.id));
                                showAlert(`已清除 ${h.date} 當日的 ${existingOnDay.length} 堂課程！`);
                              })}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-bold text-[11px]"
                            >
                              清除當日課程
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => showConfirm(`確定移除停課日「${h.date} ${h.name}」嗎？`, () => deleteDoc(doc(db, 'holidays', h.date)))}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                            title="移除停課日"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-600 text-[11px]">系統內建國定假日（可直接於上方新增其他連假或補休停課日）：</div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(TAIWAN_HOLIDAYS).map(([dStr, hName]) => (
                    <span key={dStr} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                      {dStr} {hName}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 排程異動與批次管理清單 */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <History size={18} className="text-slate-600" /> 排程異動與批次管理清單 ({filteredGroups.length})
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">已過期課程可一鍵封存隱藏（封存僅隱藏清單，不影響歷史課表與薪資計算）</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => { setHistoryShowArchived(false); setSelectedGroups([]); }}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${!historyShowArchived ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'}`}
                >
                  未封存 ({activeTotalCount})
                </button>
                <button
                  type="button"
                  onClick={() => { setHistoryShowArchived(true); setSelectedGroups([]); }}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${historyShowArchived ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                >
                  <Archive size={12} /> 已封存 ({archivedTotalCount})
                </button>
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                <button type="button" onClick={() => setHistoryGroupBy('teacher')} className={`px-2.5 py-1 rounded-lg font-bold ${historyGroupBy === 'teacher' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'}`}>依講師</button>
                <button type="button" onClick={() => setHistoryGroupBy('course')} className={`px-2.5 py-1 rounded-lg font-bold ${historyGroupBy === 'course' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'}`}>依課程</button>
                <button type="button" onClick={() => setHistoryGroupBy('flat')} className={`px-2.5 py-1 rounded-lg font-bold ${historyGroupBy === 'flat' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'}`}>展開</button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <div className="flex flex-wrap items-center gap-2">
              <select value={historyFilter.teacherId} onChange={e => setHistoryFilter({ ...historyFilter, teacherId: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white font-semibold">
                <option value="">全部老師</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select value={historyFilter.type} onChange={e => setHistoryFilter({ ...historyFilter, type: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white font-semibold">
                <option value="">全部狀態類型</option>
                <option value="pending">⏳ 僅顯示待審核</option>
                <option value="course">📘 正式課程</option>
                <option value="unavailable">🚫 無法排課</option>
              </select>
              <input
                value={historyFilter.search || ''}
                onChange={e => setHistoryFilter({ ...historyFilter, search: e.target.value })}
                placeholder="搜尋課程名稱或日期..."
                className="p-2 border border-slate-200 rounded-lg bg-white w-44"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!historyShowArchived && expiredUnarchivedGroups.length > 0 && (
                <button
                  type="button"
                  onClick={() => showConfirm(`確定要一鍵封存全部 ${expiredUnarchivedGroups.length} 組「今天 (${todayStr}) 以前已結束」的過期排程嗎？`, async () => {
                    for (const grp of expiredUnarchivedGroups) {
                      for (const ev of grp.events) await setDoc(doc(db, 'events', ev.id), { ...ev, archived: true });
                    }
                    setSelectedGroups([]);
                    showAlert(`已成功封存 ${expiredUnarchivedGroups.length} 組已過期排程！`);
                  })}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-bold flex items-center gap-1"
                >
                  <Archive size={13} /> 一鍵封存已過期 ({expiredUnarchivedGroups.length})
                </button>
              )}

              {selectedGroups.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => showConfirm(`確定要${historyShowArchived ? '解除封存' : '封存'}勾選的 ${selectedGroups.length} 組排程紀錄嗎？`, async () => {
                      const targetGroups = filteredGroups.filter(g => selectedGroups.includes(g.id));
                      const nextArchived = !historyShowArchived;
                      for (const grp of targetGroups) {
                        for (const ev of grp.events) await setDoc(doc(db, 'events', ev.id), { ...ev, archived: nextArchived });
                      }
                      setSelectedGroups([]);
                      showAlert(nextArchived ? '已完成批次封存！' : '已解除封存！');
                    })}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold flex items-center gap-1"
                  >
                    {historyShowArchived ? <RotateCcw size={13} /> : <Archive size={13} />}
                    {historyShowArchived ? `批次解除封存 (${selectedGroups.length})` : `批次封存 (${selectedGroups.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => showConfirm(`確定要永久刪除勾選的 ${selectedGroups.length} 組排程紀錄嗎？`, async () => {
                      const targetGroups = filteredGroups.filter(g => selectedGroups.includes(g.id));
                      for (const grp of targetGroups) {
                        for (const ev of grp.events) await deleteDoc(doc(db, 'events', ev.id));
                      }
                      setSelectedGroups([]);
                      showAlert('已完成批次刪除！');
                    })}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold flex items-center gap-1"
                  >
                    <Trash2 size={13} /> 批次刪除 ({selectedGroups.length})
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto space-y-2.5 pr-1">
            {categorizedBuckets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                {historyShowArchived ? '目前沒有已封存的排程紀錄' : '沒有符合篩選條件的排程紀錄'}
              </div>
            ) : categorizedBuckets.map(bucket => {
              const isExpanded = historyGroupBy === 'flat' || Boolean(expandedHistoryKeys[bucket.key]);
              return (
                <div key={bucket.key} className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {historyGroupBy !== 'flat' && (
                    <button
                      type="button"
                      onClick={() => setExpandedHistoryKeys(prev => ({ ...prev, [bucket.key]: !prev[bucket.key] }))}
                      className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/80 flex justify-between items-center text-left"
                    >
                      <div>
                        <span className="font-bold text-sm text-slate-900">{bucket.title}</span>
                        <span className="ml-2.5 text-xs text-slate-500">{bucket.subtitle}</span>
                      </div>
                      <span className="text-xs font-bold text-indigo-600">{isExpanded ? '收合 ▲' : '展開明細 ▼'}</span>
                    </button>
                  )}

                  {isExpanded && (
                    <div className="divide-y divide-slate-100">
                      {bucket.items.map(g => {
                        const tName = teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未知老師';
                        const isChecked = selectedGroups.includes(g.id);
                        const endDateStr = String(g.isBatch ? g.endDate : g.date);
                        const isExpired = endDateStr < todayStr;
                        return (
                          <div key={g.id} className="p-3 flex justify-between items-center text-xs hover:bg-slate-50 gap-2">
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={e => setSelectedGroups(prev => e.target.checked ? [...prev, g.id] : prev.filter(id => id !== g.id))}
                                className="w-3.5 h-3.5 accent-indigo-600 rounded"
                              />
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-slate-900">{tName}</span>
                                  <span className="font-semibold text-indigo-700">{g.reason}</span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${g.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                                    {g.isBatch ? `批次 ${g.events.length} 堂` : '單堂'}
                                  </span>
                                  {isExpired && !g.archived && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-600">已過期</span>
                                  )}
                                </div>
                                <div className="text-slate-500 mt-0.5">
                                  {g.isBatch ? `${g.startDate} ~ ${g.endDate}` : g.date} · {getSlotStartEnd(g.slotIndices).startTime}~{getSlotStartEnd(g.slotIndices).endTime}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  const nextArchived = !Boolean(g.archived);
                                  for (const ev of g.events) await setDoc(doc(db, 'events', ev.id), { ...ev, archived: nextArchived });
                                }}
                                className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                                title={g.archived ? '解除封存' : '封存此排程'}
                              >
                                {g.archived ? <RotateCcw size={15} /> : <Archive size={15} />}
                              </button>
                              <button
                                type="button"
                                onClick={() => showConfirm('確定永久刪除此筆排程紀錄嗎？', async () => {
                                  for (const ev of g.events) await deleteDoc(doc(db, 'events', ev.id));
                                })}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                                title="永久刪除"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const previewOccurrences = courseModal.isOpen
    ? generateCourseOccurrenceList(courseModal.startDate, courseModal.endDate, courseModal.timeSlots)
    : [];

  const statementSummary = statementModal.isOpen
    ? personSummaries.find(s => s.payeeName === statementModal.personName)
    : null;

  // ==========================================
  // 9. 主框架與所有 Modals
  // ==========================================
  return (
    <div className="morandi-app min-h-screen bg-slate-50 text-slate-900 font-sans pb-14">
      <MorandiThemeStyle />

      {/* 莫蘭迪深霧霾藍灰頂部導覽列 */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md w-full">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <CalendarDays size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wide leading-tight">LOHAS 營運管理中心</h1>
              <p className="text-[10px] text-slate-300 leading-tight">排課 · 專案 · 重訓 · 薪資整合</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 text-xs">
            {[
              { key: 'home', label: isAdmin ? '教師週課表' : '我的週課表', show: isAdmin ? canAdminAccess('home') : true },
              { key: 'calendar', label: '線上課月曆', show: isAdmin ? canAdminAccess('calendar') : true },
              { key: 'courses', label: '開課專案清單', show: isAdmin && canAdminAccess('courses') },
              { key: 'pt', label: '重訓學員專區', show: isAdmin ? canAdminAccess('pt') : true },
              { key: 'payroll', label: isAdmin ? '薪資與請款總表' : '我的薪資明細', show: isAdmin ? canAdminAccess('payroll') : true },
              { key: 'admin', label: '系統管理', show: isAdmin && canAdminAccess('admin'), badge: pendingCount }
            ].filter(item => item.show).map(item => (
              <button
                key={item.key}
                type="button"
                onClick={() => setCurrentView(item.key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                  currentView === item.key
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-black">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold">
              {currentUser.role === 'admin' ? '🛡️ ' : '👤 '}{currentUser.name}
            </span>
            <button
              type="button"
              onClick={() => {
                setCurrentUser(null);
                setSelectedTeacher(null);
                setSelection(null);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white font-bold flex items-center gap-1 transition-colors"
            >
              <LogOut size={13} /> 登出
            </button>
          </div>
        </div>
      </header>

      {/* 供全站課程輸入框使用的自動補齊清單 */}
      <datalist id="course-names-list">
        {courses.map(c => <option key={c.id} value={c.name} />)}
      </datalist>

      {/* 主內容區 */}
      <main className="w-full px-3 sm:px-6 py-4 sm:py-6">
        {isAdmin && !canAdminAccess(currentView) ? (
          <div className="max-w-lg mx-auto bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3 shadow-2xs">
            <Shield size={32} className="mx-auto text-slate-400" />
            <h3 className="text-base font-black text-slate-900">尚未開放此功能權限</h3>
            <p className="text-xs text-slate-500">請從上方導覽列切換至已開放的功能分頁，或聯繫主管理員調整權限。</p>
          </div>
        ) : (
          <>
            {currentView === 'home' && renderHomeOrScheduleView()}
            {currentView === 'calendar' && renderCalendarView()}
            {currentView === 'courses' && isAdmin && renderCoursesView()}
            {currentView === 'pt' && renderPtView()}
            {currentView === 'payroll' && renderPayrollView()}
            {currentView === 'admin' && isAdmin && renderAdminSettingsView()}
          </>
        )}
      </main>

      {/* 對帳偵錯中心 Modal */}
      {debugModalOpen && isAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/60 z-[135] p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-5 border border-slate-200">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-black">對帳偵錯中心</span>
                  <span className="text-xs font-bold text-slate-400">檢查月份：{selectedPayrollMonth}</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">開課專案 · 線上課 · 重訓 vs. 教練薪資對帳檢查</h3>
              </div>
              <button type="button" onClick={() => setDebugModalOpen(false)} className="text-slate-400 hover:text-slate-700"><XCircle size={22} /></button>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  1. 教練「課表時數 / 重訓堂數」vs. 薪資總表差異
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${reconciliationReport.teacherDiffs.length > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {reconciliationReport.teacherDiffs.length} 位異常
                  </span>
                </h4>
                <button
                  type="button"
                  onClick={handleAutoSyncPayrollFromSchedule}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <Sparkles size={13} /> 立即重新結算本月課表
                </button>
              </div>

              {reconciliationReport.teacherDiffs.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  ✅ 本月所有教練的課表時數與重訓堂數皆已與薪資總表完全對齊！
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-rose-200 rounded-xl overflow-hidden text-xs">
                  {reconciliationReport.teacherDiffs.map(d => (
                    <div key={d.teacherId} className="p-3 bg-white flex flex-wrap justify-between items-center gap-2">
                      <span className="font-black text-slate-900">{d.teacherName}</span>
                      <div className="flex flex-wrap items-center gap-3">
                        {Math.abs(d.schedDiff) > 0.01 && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                            課表 {d.schedHours} hr vs. 薪資 {d.payrollSchedHours} hr（差 {d.schedDiff > 0 ? `+${d.schedDiff}` : d.schedDiff} hr）
                          </span>
                        )}
                        {d.ptDiff !== 0 && (
                          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">
                            重訓 {d.tPtSessions} 堂 vs. 薪資 {d.payrollPtSessions} 堂（差 {d.ptDiff > 0 ? `+${d.ptDiff}` : d.ptDiff} 堂）
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                2. 本月課表「未對應到開課專案 / 重訓組別」的課程名稱
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${reconciliationReport.unmatchedScheduleGroups.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                  {reconciliationReport.unmatchedScheduleGroups.length} 組
                </span>
                <span className="text-[11px] font-normal text-slate-400">（已自動忽略線上課程，並支援主專案如「永春」自動對應「永春B/C/D」）</span>
              </h4>

              {reconciliationReport.unmatchedScheduleGroups.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  ✅ 本月課表所有課程皆已正確對應至「開課專案清單」或「重訓學員專區」！
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  {reconciliationReport.unmatchedScheduleGroups.map(g => {
                    const selectedTarget = debugCourseMapping[g.courseName] || '';
                    return (
                      <div key={g.courseName} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div>
                            <span className="font-black text-slate-900 text-sm">「{g.courseName}」</span>
                            <span className="ml-2 text-slate-500">
                              {g.teacherList.join('、')} · 共 {g.eventIds.length} 堂 ({g.totalHours} hr)
                            </span>
                          </div>
                          {g.isPtHint ? (
                            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold text-[10px]">🏋️ 含「重訓/PT」字樣，結算將自動歸為『重訓』</span>
                          ) : g.isOnlineHint ? (
                            <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 font-bold text-[10px]">含「線上」字樣，結算將自動歸為『線上課』</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">⚠️ 未建檔，結算會標為『未分類』</span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <select
                            value={selectedTarget}
                            onChange={e => setDebugCourseMapping(prev => ({ ...prev, [g.courseName]: e.target.value }))}
                            className="flex-1 min-w-[200px] p-2 border border-slate-200 rounded-lg bg-white font-semibold"
                          >
                            <option value="">-- 選擇要歸併至哪一個「開課專案」或「重訓組別」 --</option>
                            <optgroup label="📁 開課專案清單（進行中）">
                              {courses.filter(c => !c.archived).map(c => (
                                <option key={`c_${c.id}`} value={`course::${c.name}`}>[{c.projectTag}] {c.name}</option>
                              ))}
                            </optgroup>
                            {courses.some(c => c.archived) && (
                              <optgroup label="📦 已封存專案">
                                {courses.filter(c => c.archived).map(c => (
                                  <option key={`ca_${c.id}`} value={`course::${c.name}`}>[已封存·{c.projectTag}] {c.name}</option>
                                ))}
                              </optgroup>
                            )}
                            <optgroup label="🏋️ 重訓學員組別">
                              {ptGroups.map(pt => (
                                <option key={`pt_${pt.id}`} value={`pt::${pt.name}`}>[重訓] {pt.name}</option>
                              ))}
                            </optgroup>
                          </select>
                          <button
                            type="button"
                            disabled={!selectedTarget}
                            onClick={async () => {
                              const isPtTarget = selectedTarget.startsWith('pt::');
                              const targetName = selectedTarget.replace(/^(course::|pt::)/, '');
                              const matchedCourse = !isPtTarget ? courses.find(c => String(c.name || '').trim() === targetName) : null;
                              const resolvedTag = isPtTarget ? '重訓' : (matchedCourse?.projectTag || projectTags[0] || 'LOHAS');

                              for (const evId of g.eventIds) {
                                const evObj = events.find(x => x.id === evId);
                                if (evObj) {
                                  await setDoc(doc(db, 'events', evId), {
                                    ...evObj,
                                    reason: targetName,
                                    updatedAt: Date.now()
                                  });
                                }
                              }

                              const linkedPayroll = payrollRecords.filter(
                                r => r.month === selectedPayrollMonth &&
                                  r.category === '2' &&
                                  !r.isAutoBonus &&
                                  (String(r.description || '').startsWith(`${g.courseName} (`) || String(r.description || '').trim() === g.courseName)
                              );
                              for (const rec of linkedPayroll) {
                                await setDoc(doc(db, 'payroll_records', rec.id), {
                                  ...rec,
                                  description: String(rec.description || '').replace(g.courseName, targetName),
                                  projectTag: resolvedTag
                                });
                              }

                              setDebugCourseMapping(prev => {
                                const next = { ...prev };
                                delete next[g.courseName];
                                return next;
                              });
                              showAlert(`已將「${g.courseName}」全部 ${g.eventIds.length} 堂課歸併至「${targetName}」（分類：${resolvedTag}）！`);
                            }}
                            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-lg font-bold"
                          >
                            歸併至所選項目
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const newCId = `course_${Date.now()}`;
                              await setDoc(doc(db, 'courses', newCId), {
                                id: newCId,
                                name: g.courseName,
                                organization: g.isOnlineHint ? '線上課程' : '待補充單位',
                                projectTag: g.isOnlineHint ? '線上課' : (projectTags[0] || 'LOHAS'),
                                paymentType: '單位付款',
                                startDate: `${selectedPayrollMonth}-01`,
                                endDate: `${selectedPayrollMonth}-28`,
                                timeSlots: [],
                                excludeDates: [],
                                hasCustomRate: false,
                                customHourlyRate: 800,
                                notes: '由對帳偵錯中心快速建檔',
                                archived: false
                              });
                              showAlert(`已將「${g.courseName}」建立至開課專案清單！`);
                            }}
                            className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold"
                          >
                            + 建為開課專案
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const newPtId = `pt_${Date.now()}`;
                              const firstEv = events.find(x => x.id === g.eventIds[0]);
                              const coachId = firstEv?.teacherId || teachers[0]?.id || '';
                              await setDoc(doc(db, 'pt_groups', newPtId), {
                                id: newPtId,
                                name: g.courseName,
                                teacherId: String(coachId),
                                sessionFee: 1200,
                                defaultVenueFee: 300,
                                totalSessions: Math.max(8, g.eventIds.length),
                                notes: '由對帳偵錯中心快速建檔',
                                sessions: Array.from({ length: Math.max(8, g.eventIds.length) }, (_, idx) => ({
                                  index: idx + 1,
                                  date: '',
                                  hasVenueFee: true,
                                  venueFee: 300
                                }))
                              });
                              for (const r of payrollRecords.filter(x => x.month === selectedPayrollMonth && String(x.description || '').includes(g.courseName))) {
                                await setDoc(doc(db, 'payroll_records', r.id), { ...r, projectTag: '重訓' });
                              }
                              showAlert(`已將「${g.courseName}」建立至「重訓學員專區」並歸類為『重訓』！`);
                            }}
                            className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg font-bold"
                          >
                            🏋️ 建為重訓組別
                          </button>
                          <button
                            type="button"
                            onClick={() => showConfirm(
                              `確定要同步刪除本月課表中「${g.courseName}」的全部 ${g.eventIds.length} 堂排課嗎？\n（老師的週課表、月曆以及本月對應的薪資明細都會一併刪除，並自動重算 Bonus）`,
                              async () => {
                                for (const evId of g.eventIds) {
                                  await deleteDoc(doc(db, 'events', evId));
                                }
                                const linkedPayroll = payrollRecords.filter(
                                  r => r.month === selectedPayrollMonth &&
                                    r.category === '2' &&
                                    !r.isAutoBonus &&
                                    !r.ptGroupId &&
                                    (String(r.description || '').startsWith(`${g.courseName} (`) || String(r.description || '').trim() === g.courseName)
                                );
                                const deletedIds = new Set(linkedPayroll.map(r => r.id));
                                for (const rec of linkedPayroll) {
                                  await deleteDoc(doc(db, 'payroll_records', rec.id));
                                }
                                if (linkedPayroll.length > 0) {
                                  const remaining = payrollRecords.filter(r => !deletedIds.has(r.id));
                                  await syncMonthlyBonusForAllTeachers(selectedPayrollMonth, remaining);
                                }
                                showAlert(`已同步刪除「${g.courseName}」共 ${g.eventIds.length} 堂老師課表排程${linkedPayroll.length > 0 ? `，並移除 ${linkedPayroll.length} 筆對應薪資明細與重算 Bonus` : ''}！`);
                              }
                            )}
                            className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold flex items-center gap-1"
                          >
                            <Trash2 size={13} /> 同步刪除課表
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  3. 薪資明細「尚未被分類 / 分類已失效」清單
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${reconciliationReport.uncategorizedPayroll.length > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {reconciliationReport.uncategorizedPayroll.length} 筆
                  </span>
                </h4>
                {reconciliationReport.uncategorizedPayroll.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      let fixedCount = 0;
                      for (const r of reconciliationReport.uncategorizedPayroll) {
                        const rawTitle = String(r.description || '').split('(')[0].trim();
                        const matchedC = findMatchingCourse(courses, rawTitle);
                        if (matchedC?.projectTag) {
                          await setDoc(doc(db, 'payroll_records', r.id), { ...r, projectTag: matchedC.projectTag });
                          fixedCount++;
                        }
                      }
                      if (fixedCount > 0) {
                        showAlert(`已自動比對開課專案並修復 ${fixedCount} 筆薪資分類！`);
                      } else {
                        showAlert('目前開課專案清單中尚無可自動對應的「永春」專案，請先至「開課專案清單」建立「永春」專案，或直接於下方下拉選單手動指定分類！');
                      }
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold"
                  >
                    ✨ 自動比對專案並修復分類
                  </button>
                )}
              </div>

              {reconciliationReport.uncategorizedPayroll.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  ✅ 本月所有薪資與請款明細皆已歸類至有效專案分類！
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-rose-200 rounded-xl overflow-hidden text-xs">
                  {reconciliationReport.uncategorizedPayroll.map(r => (
                    <div key={r.id} className="p-3 bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <span className="font-black text-slate-900">{r.payeeName}</span>
                        <span className="ml-2 text-slate-600">{r.description}</span>
                        <span className="ml-2 font-bold text-indigo-700">${Number(r.amount || 0).toLocaleString()}</span>
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">目前：{r.projectTag || '空白'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          defaultValue=""
                          onChange={async e => {
                            const newTag = e.target.value;
                            if (!newTag) return;
                            await setDoc(doc(db, 'payroll_records', r.id), { ...r, projectTag: newTag });
                          }}
                          className="p-1.5 border border-indigo-300 rounded-lg bg-indigo-50/50 font-bold text-indigo-800"
                        >
                          <option value="" disabled>選擇正確分類立即修復...</option>
                          {projectTags.map(t => <option key={t} value={t}>歸類為：{t}</option>)}
                        </select>
                        <button
                          type="button"
                          onClick={() => showConfirm(`確定刪除此筆未分類薪資明細「${r.payeeName} - ${r.description}」嗎？`, async () => {
                            await deleteDoc(doc(db, 'payroll_records', r.id));
                            if (r.category === '2' && !r.isAutoBonus) {
                              const remaining = payrollRecords.filter(x => x.id !== r.id);
                              await syncMonthlyBonusForAllTeachers(r.month, remaining);
                            }
                          })}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg"
                          title="刪除此筆明細"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  4. 同專案「單堂時數不一致」異常檢查
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${reconciliationReport.durationAnomalies.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                    {reconciliationReport.durationAnomalies.length} 個專案異常
                  </span>
                </h4>
                {reconciliationReport.dismissedDurationCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleResetDismissedAnomaliesForMonth(selectedPayrollMonth)}
                    className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 underline"
                  >
                    本月已確認忽略 {reconciliationReport.dismissedDurationCount} 筆調整（點此恢復顯示）
                  </button>
                )}
              </div>

              {reconciliationReport.durationAnomalies.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  ✅ 本月所有專案的每堂課時數皆一致（或已確認調整無誤）！
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {reconciliationReport.durationAnomalies.map(item => (
                    <div key={item.courseName} className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/40 space-y-2">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div>
                          <span className="font-black text-slate-900 text-sm">「{item.courseName}」</span>
                          <span className="ml-2 text-slate-500">本月共 {item.totalSessions} 堂</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[11px]">
                            標準參考：{item.expectedHoursList.join(' / ')} hr · 實際出現：{item.distinctDurations.join(' hr / ')} hr
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDismissAnomalyKeys(
                              item.outlierSessions.map(s => `${selectedPayrollMonth}__${s.event.id}__${s.hours}`)
                            )}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                          >
                            ✓ 全部確認無誤（隱藏）
                          </button>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden">
                        {item.allSessions.map(s => {
                          const dismissKey = `${selectedPayrollMonth}__${s.event.id}__${s.hours}`;
                          const isRawOutlier = !item.expectedHoursList.includes(s.hours);
                          const isDismissed = isRawOutlier && dismissedAnomalyKeys.includes(dismissKey);
                          const isOutlier = isRawOutlier && !isDismissed;
                          return (
                            <div key={s.event.id} className={`p-2.5 flex flex-wrap justify-between items-center gap-2 ${isOutlier ? 'bg-rose-50/70' : ''}`}>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                                  isOutlier
                                    ? 'bg-rose-600 text-white'
                                    : isDismissed
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : 'bg-slate-100 text-slate-500'
                                }`}>
                                  {isOutlier ? '⚠️ 時數異常' : isDismissed ? '✓ 已確認調整' : '正常'}
                                </span>
                                <span className="font-bold text-slate-800">{s.date}</span>
                                <span className="font-semibold text-indigo-700">{s.teacherName}</span>
                                <span className="text-slate-500">{s.startTime}~{s.endTime}</span>
                                <span className={`font-black ${isOutlier ? 'text-rose-700' : 'text-slate-700'}`}>({s.hours} hr)</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {isOutlier && (
                                  <button
                                    type="button"
                                    onClick={() => handleDismissAnomalyKeys([dismissKey])}
                                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-bold"
                                  >
                                    ✓ 確認正常
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDebugModalOpen(false);
                                    handleSlotClick(s.event.teacherId, s.event.date, s.event.slotIndices[0] || 0);
                                  }}
                                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold"
                                >
                                  ✏️ 立即修正
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setDebugModalOpen(false)} className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold">
                關閉偵錯中心
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. 新增 / 編輯開課專案 Modal */}
      {courseModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[100] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              try {
                const cleanName = String(courseModal.name || '').trim();
                const cleanOrg = String(courseModal.organization || '').trim();
                if (!cleanName) return showAlert('請輸入專案名稱。');

                const existingCourse = courseModal.id ? courses.find(c => c.id === courseModal.id) : null;
                const oldName = existingCourse ? String(existingCourse.name || '').trim() : '';
                const oldTag = existingCourse ? String(existingCourse.projectTag || '') : '';

                const cId = courseModal.id || `course_${Date.now()}`;
                const normalizedSlots = (Array.isArray(courseModal.timeSlots) ? courseModal.timeSlots : []).map(s => ({
                  dayOfWeek: Number(s.dayOfWeek),
                  startTime: String(s.startTime || '09:30'),
                  endTime: String(s.endTime || '11:00'),
                  teacherId: String(s.teacherId || '')
                }));
                const payload = {
                  id: cId,
                  name: cleanName,
                  organization: cleanOrg,
                  projectTag: String(courseModal.projectTag || projectTags[0] || 'LOHAS'),
                  paymentType: String(courseModal.paymentType || '單位付款'),
                  startDate: String(courseModal.startDate || formatDateLocal(new Date())),
                  endDate: String(courseModal.endDate || formatDateLocal(new Date())),
                  timeSlots: normalizedSlots,
                  excludeDates: Array.isArray(courseModal.excludeDates) ? courseModal.excludeDates : [],
                  hasCustomRate: Boolean(courseModal.hasCustomRate),
                  customHourlyRate: Number(courseModal.customHourlyRate) || 800,
                  notes: String(courseModal.notes || ''),
                  archived: Boolean(courseModal.archived)
                };
                await setDoc(doc(db, 'courses', cId), payload);

                let renamedEventsCount = 0;
                const updatedEventsShadow = [];
                if (existingCourse && oldName && oldName !== cleanName) {
                  const matchedEvs = events.filter(
                    ev => String(ev.reason || '').trim() === oldName && ev.type === 'course'
                  );
                  for (const ev of matchedEvs) {
                    const updatedEv = { ...ev, reason: cleanName, updatedAt: Date.now() };
                    await setDoc(doc(db, 'events', ev.id), updatedEv);
                    updatedEventsShadow.push(updatedEv);
                  }
                  renamedEventsCount = matchedEvs.length;

                  const matchedPayroll = payrollRecords.filter(
                    r => r.category === '2' && !r.isAutoBonus && !r.ptGroupId &&
                      (String(r.description || '').startsWith(`${oldName} (`) || String(r.description || '').trim() === oldName)
                  );
                  for (const rec of matchedPayroll) {
                    await setDoc(doc(db, 'payroll_records', rec.id), {
                      ...rec,
                      description: String(rec.description || '').replace(oldName, cleanName),
                      projectTag: payload.projectTag
                    });
                  }
                } else if (existingCourse && oldTag && oldTag !== payload.projectTag) {
                  const matchedPayroll = payrollRecords.filter(
                    r => r.category === '2' && !r.isAutoBonus && !r.ptGroupId &&
                      (String(r.description || '').startsWith(`${cleanName} (`) || String(r.description || '').trim() === cleanName)
                  );
                  for (const rec of matchedPayroll) {
                    await setDoc(doc(db, 'payroll_records', rec.id), { ...rec, projectTag: payload.projectTag });
                  }
                }

                let syncedCount = 0;
                const allConflicts = [];
                if (courseModal.autoSyncToSchedule) {
                  const missingTeacherIdx = payload.timeSlots.findIndex(s => !s.teacherId);
                  if (missingTeacherIdx !== -1) {
                    return showAlert(`第 ${missingTeacherIdx + 1} 堂上課時段尚未選擇授課老師，請先選擇老師再同步排入課表！`);
                  }

                  const todayStr = formatDateLocal(new Date());
                  const syncScope = existingCourse ? (courseModal.syncScope || 'future') : 'all';
                  const replacedIds = new Set();

                  if (existingCourse) {
                    const namesToMatch = new Set([cleanName, oldName].filter(Boolean));
                    const eventsToReplace = events.filter(ev => {
                      if (ev.type !== 'course') return false;
                      if (!namesToMatch.has(String(ev.reason || '').trim())) return false;
                      if (syncScope === 'future' && String(ev.date || '') < todayStr) return false;
                      return true;
                    });
                    for (const oldEv of eventsToReplace) {
                      replacedIds.add(oldEv.id);
                      await deleteDoc(doc(db, 'events', oldEv.id));
                    }
                  }

                  const effectiveStartDate = (existingCourse && syncScope === 'future' && payload.startDate < todayStr)
                    ? todayStr
                    : payload.startDate;

                  const newlyCreatedInLoop = updatedEventsShadow.filter(ev => !replacedIds.has(ev.id));
                  for (const slot of payload.timeSlots) {
                    if (!slot.teacherId) continue;
                    const tName = teachers.find(t => String(t.id) === String(slot.teacherId))?.name || '老師';
                    const res = await submitBatchData({
                      courseName: payload.name,
                      startDate: effectiveStartDate,
                      endDate: payload.endDate,
                      daysOfWeek: [Number(slot.dayOfWeek)],
                      startTime: slot.startTime,
                      endTime: slot.endTime,
                      eventType: 'course',
                      excludeDates: payload.excludeDates,
                      note: payload.notes
                    }, slot.teacherId, null, null, null, null, false, newlyCreatedInLoop, replacedIds);
                    if (res.success) {
                      syncedCount += res.count;
                      if (Array.isArray(res.createdEvents)) {
                        newlyCreatedInLoop.push(...res.createdEvents);
                      }
                    }
                    if (Array.isArray(res.conflicts) && res.conflicts.length > 0) {
                      res.conflicts.forEach(cMsg => allConflicts.push(`${tName}：${cMsg}`));
                    }
                  }
                }

                setCourseModal(prev => ({ ...prev, isOpen: false }));
                const msgs = ['已儲存開課專案'];
                if (renamedEventsCount > 0) msgs.push(`已同步將 ${renamedEventsCount} 堂既有排課更名為「${cleanName}」（不重複產生）`);
                if (courseModal.autoSyncToSchedule) msgs.push(`同步排入 ${syncedCount} 堂課`);
                const conflictDetails = allConflicts.length > 0
                  ? `\n\n⚠️ 注意：以下 ${allConflicts.length} 堂因老師同時段已有其他排程而略過：\n${allConflicts.slice(0, 6).join('\n')}${allConflicts.length > 6 ? `\n...等共 ${allConflicts.length} 筆` : ''}`
                  : '';
                showAlert(`${msgs.join('，')}！${conflictDetails}`);
              } catch (err) {
                console.error('Save course error:', err);
                showAlert(`儲存專案時發生錯誤：${err?.message || '請稍後再試'}`);
              }
            }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 border border-slate-200"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">{courseModal.id ? '編輯開課專案' : '新增開課專案'}</h3>
              <button type="button" onClick={() => setCourseModal({ ...courseModal, isOpen: false })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">課程 / 專案名稱 *</label>
                <input required value={courseModal.name} onChange={e => setCourseModal({ ...courseModal, name: e.target.value })} placeholder="例如：永春（可自動對應永春B/C/D）" className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">合作單位</label>
                <input value={courseModal.organization} onChange={e => setCourseModal({ ...courseModal, organization: e.target.value })} placeholder="例如：大安區樂齡據點" className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-slate-600">專案分類</label>
                  <button
                    type="button"
                    onClick={() => setTagManagerModal({ isOpen: true, newTag: '', editingIndex: -1, editingValue: '' })}
                    className="text-[11px] font-bold text-indigo-600 hover:underline"
                  >
                    + 管理分類
                  </button>
                </div>
                <select value={courseModal.projectTag} onChange={e => setCourseModal({ ...courseModal, projectTag: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-semibold">
                  {projectTags.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">付費方式</label>
                <select value={courseModal.paymentType} onChange={e => setCourseModal({ ...courseModal, paymentType: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-semibold">
                  <option value="單位付款">單位付款</option>
                  <option value="學員自付">學員自付</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">專案開始日期</label>
                <input type="date" value={courseModal.startDate} onChange={e => setCourseModal({ ...courseModal, startDate: e.target.value, autoSyncToSchedule: true })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">專案結束日期</label>
                <input type="date" value={courseModal.endDate} onChange={e => setCourseModal({ ...courseModal, endDate: e.target.value, autoSyncToSchedule: true })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800">上課時段與授課講師設定（可新增多堂時段）</span>
                <button
                  type="button"
                  onClick={() => setCourseModal(prev => ({
                    ...prev,
                    autoSyncToSchedule: true,
                    timeSlots: [...(prev.timeSlots || []), { dayOfWeek: 4, startTime: '14:00', endTime: '15:30', teacherId: teachers[0]?.id ? String(teachers[0].id) : '' }]
                  }))}
                  className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-bold"
                >
                  + 新增上課時段
                </button>
              </div>

              {courseModal.timeSlots.map((slot, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-700">第 {idx + 1} 堂上課時段</span>
                    {courseModal.timeSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setCourseModal(prev => ({ ...prev, autoSyncToSchedule: true, timeSlots: prev.timeSlots.filter((_, i) => i !== idx) }))}
                        className="text-rose-500 font-bold"
                      >
                        移除
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select
                      value={slot.dayOfWeek}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setCourseModal(prev => {
                          const next = [...prev.timeSlots];
                          next[idx] = { ...next[idx], dayOfWeek: val };
                          return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                        });
                      }}
                      className="p-2 border border-slate-200 rounded-lg font-semibold"
                    >
                      {[1, 2, 3, 4, 5, 6, 0].map(d => <option key={d} value={d}>每週{DAY_LABELS[d]}</option>)}
                    </select>
                    <select
                      value={slot.startTime}
                      onChange={e => {
                        const nextS = e.target.value;
                        const validEnds = getAvailableEndTimes(nextS);
                        setCourseModal(prev => {
                          const next = [...prev.timeSlots];
                          const curEnd = next[idx].endTime;
                          next[idx] = {
                            ...next[idx],
                            startTime: nextS,
                            endTime: validEnds.includes(curEnd) ? curEnd : (validEnds[1] || validEnds[0] || '21:00')
                          };
                          return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                        });
                      }}
                      className="p-2 border border-slate-200 rounded-lg"
                    >
                      {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select
                      value={slot.endTime}
                      onChange={e => {
                        const val = e.target.value;
                        setCourseModal(prev => {
                          const next = [...prev.timeSlots];
                          next[idx] = { ...next[idx], endTime: val };
                          return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                        });
                      }}
                      className="p-2 border border-slate-200 rounded-lg"
                    >
                      {getAvailableEndTimes(slot.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select
                      value={slot.teacherId}
                      onChange={e => {
                        const val = String(e.target.value);
                        setCourseModal(prev => {
                          const next = [...prev.timeSlots];
                          next[idx] = { ...next[idx], teacherId: val };
                          return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                        });
                      }}
                      className="p-2 border border-slate-200 rounded-lg font-semibold"
                    >
                      <option value="">選擇老師</option>
                      {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                    </select>
                  </div>
                </div>
              ))}

              {previewOccurrences.length > 0 && (
                <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="font-bold text-slate-800">
                      預計上課日期清單：共 {previewOccurrences.length} 堂（停課 {(courseModal.excludeDates || []).length} 天，實際排課 {previewOccurrences.filter(o => !(courseModal.excludeDates || []).includes(o.dateStr)).length} 堂）
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const holidayDates = previewOccurrences
                            .filter(o => Boolean(getHolidayName(o.dateStr)))
                            .map(o => o.dateStr);
                          if (holidayDates.length === 0) {
                            return showAlert('此開課期間內沒有遇到已設定的國定假日或停課日。');
                          }
                          setCourseModal(prev => ({
                            ...prev,
                            autoSyncToSchedule: true,
                            excludeDates: Array.from(new Set([...(prev.excludeDates || []), ...holidayDates]))
                          }));
                        }}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold text-[11px]"
                      >
                        一鍵勾選假日停課
                      </button>
                      {(courseModal.excludeDates || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCourseModal(prev => ({ ...prev, autoSyncToSchedule: true, excludeDates: [] }))}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-bold text-[11px]"
                        >
                          清除勾選
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-36 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {previewOccurrences.map(occ => {
                      const isExcluded = (courseModal.excludeDates || []).includes(occ.dateStr);
                      const hol = getHolidayName(occ.dateStr);
                      return (
                        <label key={occ.key} className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border cursor-pointer ${isExcluded ? 'bg-rose-50 border-rose-200 text-rose-700 line-through' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                          <span className="truncate">
                            {occ.dateStr} (週{occ.dayLabel}) {occ.startTime}~{occ.endTime}
                            {hol && <span className="ml-1 text-[10px] font-bold text-rose-600">[{hol}]</span>}
                          </span>
                          <span className="flex items-center gap-1 shrink-0 ml-2 font-bold">
                            <input
                              type="checkbox"
                              checked={isExcluded}
                              onChange={e => {
                                const cur = courseModal.excludeDates || [];
                                const next = e.target.checked
                                  ? Array.from(new Set([...cur, occ.dateStr]))
                                  : cur.filter(d => d !== occ.dateStr);
                                setCourseModal({ ...courseModal, autoSyncToSchedule: true, excludeDates: next });
                              }}
                              className="accent-rose-600"
                            />
                            停課
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-1 space-y-2">
                <label className="flex items-center gap-2 font-bold text-indigo-800 cursor-pointer">
                  <input type="checkbox" checked={Boolean(courseModal.autoSyncToSchedule)} onChange={e => setCourseModal({ ...courseModal, autoSyncToSchedule: e.target.checked })} className="accent-indigo-600" />
                  儲存專案時，同步將以上實際上課時段與講師自動排入課表
                </label>
                {courseModal.id && courseModal.autoSyncToSchedule && (
                  <div className="flex flex-wrap items-center gap-3 pl-5 text-[11px] text-slate-600">
                    <span className="font-bold">同步範圍：</span>
                    <label className="flex items-center gap-1 cursor-pointer font-semibold">
                      <input
                        type="radio"
                        name="courseSyncScope"
                        checked={courseModal.syncScope !== 'all'}
                        onChange={() => setCourseModal({ ...courseModal, syncScope: 'future' })}
                        className="accent-indigo-600"
                      />
                      僅更新今天以後（保留過去已上課紀錄）
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer font-semibold">
                      <input
                        type="radio"
                        name="courseSyncScope"
                        checked={courseModal.syncScope === 'all'}
                        onChange={() => setCourseModal({ ...courseModal, syncScope: 'all' })}
                        className="accent-indigo-600"
                      />
                      全部期間重新同步
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input type="checkbox" checked={Boolean(courseModal.hasCustomRate)} onChange={e => setCourseModal({ ...courseModal, hasCustomRate: e.target.checked })} className="accent-indigo-600" />
                  此專案的講師鐘點費有不一樣（勾選後自訂費率）
                </label>
                {!courseModal.hasCustomRate && (
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold text-[10px]">自動抓取系統講師預設時薪</span>
                )}
              </div>
              {courseModal.hasCustomRate && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-slate-600 font-semibold">自訂每小時鐘點費 ($)：</span>
                  <input type="number" value={courseModal.customHourlyRate} onChange={e => setCourseModal({ ...courseModal, customHourlyRate: e.target.value })} className="w-28 p-2 border border-indigo-300 rounded-lg font-bold" />
                </div>
              )}
            </div>

            <div className="text-xs">
              <label className="font-semibold text-slate-600 block mb-1">專案備註</label>
              <input value={courseModal.notes} onChange={e => setCourseModal({ ...courseModal, notes: e.target.value })} placeholder="場地與聯絡注意事項..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
            </div>

            <div className="flex gap-2 pt-2">
              {courseModal.id && (
                <button
                  type="button"
                  onClick={() => {
                    const targetObj = courses.find(x => x.id === courseModal.id) || courseModal;
                    setDeleteCourseModal({ isOpen: true, course: targetObj, deleteEvents: true, deletePayroll: true });
                  }}
                  className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                  title="刪除此專案"
                >
                  <Trash2 size={15} /> 刪除
                </button>
              )}
              <button type="button" onClick={() => setCourseModal({ ...courseModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">儲存專案</button>
            </div>
          </form>
        </div>
      )}

      {/* 2. 重訓學員組別 Modal */}
      {ptModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[105] p-3 sm:p-4 backdrop-blur-xs">
          <form onSubmit={handleSavePtGroup} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">{ptModal.id ? '重訓課程登記與編輯' : '新增重訓學員組別'}</h3>
              <button type="button" onClick={() => setPtModal({ ...ptModal, isOpen: false })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">學員 / 組別名稱 *</label>
                <input required disabled={!isAdmin} value={ptModal.name} onChange={e => setPtModal({ ...ptModal, name: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold disabled:bg-slate-50" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">負責教練</label>
                <select disabled={!isAdmin} value={ptModal.teacherId} onChange={e => setPtModal({ ...ptModal, teacherId: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-semibold disabled:bg-slate-50">
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">單堂教練課費 ($)</label>
                <input type="number" disabled={!isAdmin} value={ptModal.sessionFee} onChange={e => setPtModal({ ...ptModal, sessionFee: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-indigo-700 disabled:bg-slate-50" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">預設單堂場地費 ($)</label>
                <input type="number" disabled={!isAdmin} value={ptModal.defaultVenueFee} onChange={e => setPtModal({ ...ptModal, defaultVenueFee: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-amber-700 disabled:bg-slate-50" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">購課總堂數</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  disabled={!isAdmin}
                  value={ptModal.totalSessions}
                  onChange={e => {
                    const nextCount = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                    const nextSessions = Array.from({ length: nextCount }, (_, idx) => {
                      const ex = ptModal.sessions[idx];
                      return ex || { index: idx + 1, date: '', hasVenueFee: true, venueFee: Number(ptModal.defaultVenueFee || 0) };
                    });
                    setPtModal({ ...ptModal, totalSessions: nextCount, sessions: nextSessions });
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">備註</label>
                <input value={ptModal.notes} onChange={e => setPtModal({ ...ptModal, notes: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-800">逐堂上課日期與場地費紀錄（填寫日期後，儲存即自動跳入對應月份薪資）</div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {ptModal.sessions.map((s, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70">
                    <span className="font-bold text-slate-700 w-14">第 {idx + 1} 堂</span>
                    <input
                      type="date"
                      value={s.date}
                      onChange={e => {
                        const next = [...ptModal.sessions];
                        next[idx] = { ...next[idx], date: e.target.value };
                        setPtModal({ ...ptModal, sessions: next });
                      }}
                      className="p-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
                    />
                    <label className="flex items-center gap-1 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(s.hasVenueFee)}
                        onChange={e => {
                          const next = [...ptModal.sessions];
                          next[idx] = { ...next[idx], hasVenueFee: e.target.checked };
                          setPtModal({ ...ptModal, sessions: next });
                        }}
                        className="accent-amber-600"
                      />
                      場地費 $
                    </label>
                    <input
                      type="number"
                      disabled={!s.hasVenueFee}
                      value={s.venueFee}
                      onChange={e => {
                        const next = [...ptModal.sessions];
                        next[idx] = { ...next[idx], venueFee: Number(e.target.value) || 0 };
                        setPtModal({ ...ptModal, sessions: next });
                      }}
                      className="w-20 p-1.5 border border-slate-200 rounded-lg bg-white font-bold text-amber-700 disabled:opacity-40"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setPtModal({ ...ptModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">儲存並同步薪資</button>
            </div>
          </form>
        </div>
      )}

      {/* 3. 新增 / 編輯薪資請款項目 Modal */}
      {payrollModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[110] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const recId = payrollModal.id || `pr_${Date.now()}`;
              const teacher = teachers.find(t => t.name === payrollModal.payeeName);
              const payload = {
                id: recId,
                month: payrollModal.month || selectedPayrollMonth,
                category: payrollModal.category,
                payeeName: payrollModal.payeeName.trim(),
                teacherId: teacher ? String(teacher.id) : (payrollModal.teacherId || ''),
                amount: Number(payrollModal.amount) || 0,
                handlerName: payrollModal.handlerName || currentUser.name,
                description: payrollModal.description.trim(),
                hours: Number(payrollModal.hours) || 0,
                projectTag: payrollModal.projectTag,
                paidStatus: payrollModal.paidStatus || 'unpaid',
                createdAt: Date.now()
              };
              await setDoc(doc(db, 'payroll_records', recId), payload);
              if (payload.category === '2') {
                const merged = [...payrollRecords.filter(r => r.id !== recId), payload];
                await syncMonthlyBonusForAllTeachers(payload.month, merged);
              }
              setPayrollModal({ ...payrollModal, isOpen: false });
            }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">{payrollModal.id ? '編輯請款 / 薪資明細' : '新增請款 / 薪資明細'}</h3>
              <button type="button" onClick={() => setPayrollModal({ ...payrollModal, isOpen: false })} className="text-slate-400"><XCircle size={20} /></button>
            </div>

            {!payrollModal.id && payrollTemplates.length > 0 && (
              <div className="bg-indigo-50/70 p-3 rounded-xl border border-indigo-100">
                <label className="font-bold text-indigo-800 block mb-1">從常用項目樣板快速帶入</label>
                <select
                  value={payrollModal.selectedTemplateId}
                  onChange={e => {
                    const tpl = payrollTemplates.find(t => t.id === e.target.value);
                    if (tpl) {
                      setPayrollModal({
                        ...payrollModal,
                        selectedTemplateId: tpl.id,
                        category: tpl.category,
                        payeeName: tpl.payeeName,
                        teacherId: tpl.teacherId || '',
                        amount: tpl.amount,
                        description: tpl.description,
                        projectTag: tpl.projectTag
                      });
                    }
                  }}
                  className="w-full p-2 border border-indigo-200 rounded-lg bg-white font-semibold"
                >
                  <option value="">-- 選擇常用薪資 / 請款樣板 --</option>
                  {payrollTemplates.map(tpl => (
                    <option key={tpl.id} value={tpl.id}>
                      [{tpl.category === '0' ? '代墊' : '行政'}] {tpl.payeeName} - {tpl.description} (${tpl.amount})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">類別</label>
                <select value={payrollModal.category} onChange={e => setPayrollModal({ ...payrollModal, category: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold">
                  <option value="0">0. 代墊款與調整</option>
                  <option value="1">1. 行政費用</option>
                  <option value="2">2. 教課費用</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">專案分類</label>
                <select value={payrollModal.projectTag} onChange={e => setPayrollModal({ ...payrollModal, projectTag: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl">
                  {projectTags.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">領款人 *</label>
                <input list="teacher-names-list" required value={payrollModal.payeeName} onChange={e => setPayrollModal({ ...payrollModal, payeeName: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
                <datalist id="teacher-names-list">
                  {teachers.map(t => <option key={t.id} value={t.name} />)}
                </datalist>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">金額 ($，扣回請填負數) *</label>
                <input type="number" required value={payrollModal.amount} onChange={e => setPayrollModal({ ...payrollModal, amount: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-black" />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">項目明細說明 *</label>
              <input required value={payrollModal.description} onChange={e => setPayrollModal({ ...payrollModal, description: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
            </div>

            {payrollModal.category === '2' && (
              <div>
                <label className="font-semibold text-slate-600 block mb-1">教課時數 (hr，計入階梯 Bonus)</label>
                <input type="number" step="0.5" value={payrollModal.hours} onChange={e => setPayrollModal({ ...payrollModal, hours: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            )}

            {payrollModal.category === '0' && (
              <label className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payrollModal.paidStatus === 'paid'}
                  onChange={e => setPayrollModal({ ...payrollModal, paidStatus: e.target.checked ? 'paid' : 'unpaid' })}
                  className="accent-emerald-600"
                />
                已先發放 / 提前匯款給老師（保留明細註記，不計入月底待撥款總額）
              </label>
            )}

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setPayrollModal({ ...payrollModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-bold">儲存明細</button>
            </div>
          </form>
        </div>
      )}

      {/* 4. 固定薪資與常用項目樣板管理 Modal */}
      {templateModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[115] p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-slate-200 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">固定薪資與常用項目樣板</h3>
                <p className="text-[11px] text-slate-400">勾選「每月自動跳出」會在切換月份時自動產生；不勾選則可在新增明細時快速點選</p>
              </div>
              <button onClick={() => setTemplateModal({ ...templateModal, isOpen: false })} className="text-slate-400"><XCircle size={20} /></button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-52 overflow-y-auto">
              {payrollTemplates.map(tpl => (
                <div key={tpl.id} className="p-3 flex justify-between items-center gap-2 hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-900">
                      {tpl.payeeName} · {tpl.description} (${Number(tpl.amount).toLocaleString()})
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {tpl.category === '0' ? '代墊款' : '行政費'} · {tpl.projectTag} · {tpl.autoGenerateMonthly ? '✓ 每月自動跳出' : '手動快速選取'}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteDoc(doc(db, 'payroll_templates', tpl.id))}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={async e => {
                e.preventDefault();
                if (!templateModal.payeeName.trim() || !templateModal.description.trim()) return;
                const tplId = `tpl_${Date.now()}`;
                await setDoc(doc(db, 'payroll_templates', tplId), {
                  id: tplId,
                  category: templateModal.category,
                  payeeName: templateModal.payeeName.trim(),
                  amount: Number(templateModal.amount) || 0,
                  description: templateModal.description.trim(),
                  projectTag: templateModal.projectTag,
                  autoGenerateMonthly: Boolean(templateModal.autoGenerateMonthly)
                });
                setTemplateModal({ ...templateModal, description: '', amount: 0 });
              }}
              className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200"
            >
              <div className="font-bold text-slate-800">新增樣板</div>
              <div className="grid grid-cols-2 gap-2">
                <select value={templateModal.category} onChange={e => setTemplateModal({ ...templateModal, category: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white">
                  <option value="1">1. 行政費用</option>
                  <option value="0">0. 代墊款</option>
                </select>
                <select value={templateModal.projectTag} onChange={e => setTemplateModal({ ...templateModal, projectTag: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white">
                  {projectTags.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="領款人姓名" value={templateModal.payeeName} onChange={e => setTemplateModal({ ...templateModal, payeeName: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white" />
                <input type="number" required placeholder="金額" value={templateModal.amount} onChange={e => setTemplateModal({ ...templateModal, amount: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white" />
              </div>
              <input required placeholder="項目說明（如：每月固定行政薪資）" value={templateModal.description} onChange={e => setTemplateModal({ ...templateModal, description: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg bg-white" />
              <label className="flex items-center gap-2 font-bold text-indigo-800 cursor-pointer">
                <input type="checkbox" checked={Boolean(templateModal.autoGenerateMonthly)} onChange={e => setTemplateModal({ ...templateModal, autoGenerateMonthly: e.target.checked })} className="accent-indigo-600" />
                每月切換月份時自動跳出（固定薪資）
              </label>
              <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-xl font-bold">加入樣板清單</button>
            </form>
          </div>
        </div>
      )}

      {/* 5. 個人專屬薪資對帳單 Modal */}
      {statementModal.isOpen && statementSummary && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[120] p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 uppercase">個人薪資對帳明細單</span>
                <h3 className="text-lg font-black text-slate-900">{statementSummary.payeeName} 老師｜{selectedPayrollMonth} 月份</h3>
              </div>
              <button type="button" onClick={() => setStatementModal({ isOpen: false, personName: '' })} className="text-slate-400 hover:text-slate-700">
                <XCircle size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="bg-slate-900 text-white p-3 rounded-xl">
                <div className="text-slate-300">實際待撥總額</div>
                <div className="text-lg font-black mt-0.5">${statementSummary.pendingTotal.toLocaleString()}</div>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                <div className="text-amber-700">未付代墊款</div>
                <div className="text-base font-black text-amber-800 mt-0.5">${statementSummary.cat0Unpaid.toLocaleString()}</div>
                {statementSummary.cat0Paid > 0 && <div className="text-[10px] text-emerald-700">已先付 ${statementSummary.cat0Paid.toLocaleString()}</div>}
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-slate-500">行政費用</div>
                <div className="text-base font-black text-slate-900 mt-0.5">${statementSummary.cat1.toLocaleString()}</div>
              </div>
              <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                <div className="text-indigo-700">教課費 ({statementSummary.totalHours.toFixed(1)}hr)</div>
                <div className="text-base font-black text-indigo-900 mt-0.5">${statementSummary.cat2Teaching.toLocaleString()}</div>
              </div>
              <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                <div className="text-purple-700">🌟 Bonus ({statementSummary.bonusInfo.label})</div>
                <div className="text-base font-black text-purple-900 mt-0.5">${statementSummary.cat2Bonus.toLocaleString()}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {statementSummary.records.map(r => (
                <div key={r.id} className="p-2.5 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div>
                    <span className={`px-1.5 py-0.5 rounded font-bold mr-2 ${r.isAutoBonus ? 'bg-purple-100 text-purple-800' : 'bg-slate-100'}`}>
                      {r.isAutoBonus ? '🌟 Bonus' : r.category === '0' ? '代墊' : r.category === '1' ? '行政' : '教課'}
                    </span>
                    <span className="font-semibold text-slate-800">{r.description}</span>
                    {r.category === '0' && r.paidStatus === 'paid' && <span className="ml-2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">已先付款</span>}
                  </div>
                  <span className={`font-black ${r.category === '0' && r.paidStatus === 'paid' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    ${Number(r.amount).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={() => handleSafeCopyWithPreview(buildPersonalStatementText(statementSummary), `${statementSummary.payeeName} 對帳明細（含確認公告）已備妥`)}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Copy size={14} /> 複製文字對帳單（含罐頭公告）
              </button>
              {isAdmin && (
                <button
                  onClick={() => handleSendSalaryConfirmationEmail(statementSummary)}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Mail size={14} /> 寄出薪資確認信
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. 專案分類管理 Modal */}
      {tagManagerModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[130] p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">管理專案分類</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">新增、修改或刪除專案分類，修改名稱會自動同步現有專案與薪資紀錄</p>
              </div>
              <button type="button" onClick={() => setTagManagerModal({ isOpen: false, newTag: '', editingIndex: -1, editingValue: '' })} className="text-slate-400 hover:text-slate-700">
                <XCircle size={20} />
              </button>
            </div>

            <form
              onSubmit={async e => {
                e.preventDefault();
                const trimmed = tagManagerModal.newTag.trim();
                if (!trimmed) return;
                if (projectTags.includes(trimmed)) return showAlert(`分類「${trimmed}」已經存在！`);
                const nextTags = [...projectTags, trimmed];
                await setDoc(doc(db, 'settings', 'project_tags'), { tags: nextTags });
                setTagManagerModal({ ...tagManagerModal, newTag: '' });
              }}
              className="flex gap-2 text-xs"
            >
              <input
                value={tagManagerModal.newTag}
                onChange={e => setTagManagerModal({ ...tagManagerModal, newTag: e.target.value })}
                placeholder="輸入新專案分類名稱（如：企業包班）"
                className="flex-1 p-2.5 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
              />
              <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shrink-0">新增</button>
            </form>

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {projectTags.map((tag, idx) => {
                const isEditing = tagManagerModal.editingIndex === idx;
                return (
                  <div key={`${tag}_${idx}`} className="p-2.5 flex items-center justify-between gap-2 text-xs hover:bg-slate-50">
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-1.5">
                        <input
                          autoFocus
                          value={tagManagerModal.editingValue}
                          onChange={e => setTagManagerModal({ ...tagManagerModal, editingValue: e.target.value })}
                          className="flex-1 px-2.5 py-1.5 border border-indigo-400 rounded-lg font-bold outline-none"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const newVal = tagManagerModal.editingValue.trim();
                            if (!newVal) return;
                            if (newVal !== tag && projectTags.includes(newVal)) return showAlert(`分類「${newVal}」已經存在！`);
                            const nextTags = projectTags.map((t, i) => (i === idx ? newVal : t));
                            await setDoc(doc(db, 'settings', 'project_tags'), { tags: nextTags });
                            if (newVal !== tag) {
                              for (const c of courses.filter(x => x.projectTag === tag)) await setDoc(doc(db, 'courses', c.id), { ...c, projectTag: newVal });
                              for (const r of payrollRecords.filter(x => x.projectTag === tag)) await setDoc(doc(db, 'payroll_records', r.id), { ...r, projectTag: newVal });
                              for (const tpl of payrollTemplates.filter(x => x.projectTag === tag)) await setDoc(doc(db, 'payroll_templates', tpl.id), { ...tpl, projectTag: newVal });
                              if (courseModal.projectTag === tag) setCourseModal(prev => ({ ...prev, projectTag: newVal }));
                              if (courseFilterTag === tag) setCourseFilterTag(newVal);
                            }
                            setTagManagerModal({ ...tagManagerModal, editingIndex: -1, editingValue: '' });
                          }}
                          className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg font-bold"
                        >
                          儲存
                        </button>
                        <button type="button" onClick={() => setTagManagerModal({ ...tagManagerModal, editingIndex: -1, editingValue: '' })} className="px-2.5 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-bold">取消</button>
                      </div>
                    ) : (
                      <>
                        <span className="font-bold text-slate-800 px-1">{tag}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => setTagManagerModal({ ...tagManagerModal, editingIndex: idx, editingValue: tag })} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg"><Edit3 size={14} /></button>
                          <button
                            type="button"
                            onClick={() => {
                              if (projectTags.length <= 1) return showAlert('至少需保留一個專案分類！');
                              showConfirm(`確定要刪除分類「${tag}」嗎？`, async () => {
                                const nextTags = projectTags.filter((_, i) => i !== idx);
                                await setDoc(doc(db, 'settings', 'project_tags'), { tags: nextTags });
                                if (courseFilterTag === tag) setCourseFilterTag('ALL');
                                if (courseModal.projectTag === tag) setCourseModal(prev => ({ ...prev, projectTag: nextTags[0] }));
                              });
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <button type="button" onClick={() => setTagManagerModal({ isOpen: false, newTag: '', editingIndex: -1, editingValue: '' })} className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold">完成</button>
          </div>
        </div>
      )}

      {/* 7. 課表單筆新增 / 月曆新增 / 編輯排程 / 講師編輯 / 疑問回報 Modals */}
      {addModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[120] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const res = await submitBatchData({
                courseName: addModal.reason,
                startDate: addModal.date,
                endDate: addModal.isRepeat ? addModal.endDate : addModal.date,
                daysOfWeek: [new Date(addModal.date).getDay()],
                startTime: TIMES[addModal.startIdx],
                endTime: END_TIMES[addModal.endIdx + 1] || '21:00',
                eventType: addModal.eventType,
                note: addModal.note
              }, addModal.teacherId, null, null, null, null, !addModal.isRepeat);
              if (!res.success) return showAlert(res.msg);
              setAddModal({ ...addModal, isOpen: false });
              setSelection(null);
              if (res.isPending) showAlert('已送出排課申請，等待管理員審核確認！');
            }}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">新增時段排程</h3>
              <button type="button" onClick={() => { setAddModal({ ...addModal, isOpen: false }); setSelection(null); }} className="text-slate-400"><XCircle size={20} /></button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl space-y-2 border border-slate-200/80">
              <div className="font-bold text-slate-700">日期：{addModal.date}</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">開始時間</label>
                  <select
                    value={TIMES[addModal.startIdx] || '09:00'}
                    onChange={e => {
                      const nextStartIdx = TIMES.indexOf(e.target.value);
                      if (nextStartIdx >= 0) {
                        setAddModal(prev => ({
                          ...prev,
                          startIdx: nextStartIdx,
                          endIdx: Math.max(nextStartIdx, prev.endIdx)
                        }));
                      }
                    }}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold text-slate-800"
                  >
                    {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">結束時間</label>
                  <select
                    value={END_TIMES[addModal.endIdx + 1] || '21:00'}
                    onChange={e => {
                      const endPos = END_TIMES.indexOf(e.target.value);
                      if (endPos > 0) {
                        setAddModal(prev => ({ ...prev, endIdx: endPos - 1 }));
                      }
                    }}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold text-slate-800"
                  >
                    {getAvailableEndTimes(TIMES[addModal.startIdx] || '08:00').map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {isAdmin && (
              <div>
                <label className="font-semibold text-slate-600 block mb-1">指派授課老師</label>
                <select
                  value={addModal.teacherId}
                  onChange={e => setAddModal({ ...addModal, teacherId: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white"
                >
                  {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAddModal({ ...addModal, eventType: isAdmin ? 'course' : 'pending' })}
                className={`py-2 rounded-xl font-bold border ${addModal.eventType !== 'unavailable' ? 'bg-indigo-50 border-indigo-400 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
              >
                📘 安排課程
              </button>
              <button
                type="button"
                onClick={() => setAddModal({ ...addModal, eventType: 'unavailable' })}
                className={`py-2 rounded-xl font-bold border ${addModal.eventType === 'unavailable' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
              >
                🚫 無法排課
              </button>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">課程名稱 / 原因</label>
              <input
                list="course-names-list"
                required={addModal.eventType !== 'unavailable'}
                value={addModal.reason}
                onChange={e => setAddModal({ ...addModal, reason: e.target.value })}
                placeholder={addModal.eventType === 'unavailable' ? '原因（選填，例如：事假）' : '輸入或下拉選擇開課專案名稱'}
                className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(addModal.isRepeat)} onChange={e => setAddModal({ ...addModal, isRepeat: e.target.checked })} className="accent-indigo-600" />
                每週固定重複排課直到指定日期
              </label>
              {addModal.isRepeat && (
                <input type="date" value={addModal.endDate} onChange={e => setAddModal({ ...addModal, endDate: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              )}
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">備註（選填）</label>
              <input value={addModal.note} onChange={e => setAddModal({ ...addModal, note: e.target.value })} placeholder="備註說明..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => { setAddModal({ ...addModal, isOpen: false }); setSelection(null); }} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">確認新增</button>
            </div>
          </form>
        </div>
      )}

      {calendarAddModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[122] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const res = await submitBatchData({
                courseName: calendarAddModal.reason,
                startDate: calendarAddModal.date,
                endDate: calendarAddModal.isRepeat ? calendarAddModal.endDate : calendarAddModal.date,
                daysOfWeek: [new Date(calendarAddModal.date).getDay()],
                startTime: calendarAddModal.startTime,
                endTime: calendarAddModal.endTime,
                eventType: calendarAddModal.eventType,
                note: calendarAddModal.note
              }, calendarAddModal.teacherId, null, null, null, null, !calendarAddModal.isRepeat);
              if (!res.success) return showAlert(res.msg);
              setCalendarAddModal({ ...calendarAddModal, isOpen: false });
              if (res.isPending) showAlert('已送出排課申請，等待管理員審核確認！');
            }}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">月曆新增排程（{calendarAddModal.date}）</h3>
              <button type="button" onClick={() => setCalendarAddModal({ ...calendarAddModal, isOpen: false })} className="text-slate-400"><XCircle size={20} /></button>
            </div>

            {isAdmin && (
              <div>
                <label className="font-semibold text-slate-600 block mb-1">授課老師</label>
                <select value={calendarAddModal.teacherId} onChange={e => setCalendarAddModal({ ...calendarAddModal, teacherId: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold">
                  {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                </select>
              </div>
            )}

            <div>
              <label className="font-semibold text-slate-600 block mb-1">課程名稱</label>
              <input list="course-names-list" required value={calendarAddModal.reason} onChange={e => setCalendarAddModal({ ...calendarAddModal, reason: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={calendarAddModal.startTime}
                onChange={e => {
                  const nextS = e.target.value;
                  const validEnds = getAvailableEndTimes(nextS);
                  setCalendarAddModal({
                    ...calendarAddModal,
                    startTime: nextS,
                    endTime: validEnds.includes(calendarAddModal.endTime) ? calendarAddModal.endTime : (validEnds[1] || validEnds[0] || '21:00')
                  });
                }}
                className="p-2.5 border border-slate-200 rounded-xl"
              >
                {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={calendarAddModal.endTime} onChange={e => setCalendarAddModal({ ...calendarAddModal, endTime: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl">
                {getAvailableEndTimes(calendarAddModal.startTime).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => setCalendarAddModal({ ...calendarAddModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">新增排程</button>
            </div>
          </form>
        </div>
      )}

      {adminEditModal.isOpen && adminEditModal.group && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[124] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              let targetTeacherId = adminEditModal.teacherId;
              let finalNote = String(adminEditModal.note || '').trim();
              let originalTeacherId = null;
              let originalNote = '';

              if (!isAdmin && adminEditModal.isSubstitute) {
                if (!adminEditModal.substituteTeacherId) {
                  return showAlert('請選擇要請哪一位老師代課！');
                }
                const subName = teachers.find(t => String(t.id) === String(adminEditModal.substituteTeacherId))?.name || '其他老師';
                originalTeacherId = String(adminEditModal.group.teacherId || currentUser.teacherId || '');
                originalNote = String(adminEditModal.group.note || '');
                targetTeacherId = String(adminEditModal.substituteTeacherId);
                const subTag = `[代課申請：原 ${currentUser.name} → 請 ${subName} 代課]`;
                if (!finalNote.includes('代課申請')) {
                  finalNote = finalNote ? `${subTag} ${finalNote}` : subTag;
                }
              }

              const res = await submitBatchData({
                courseName: adminEditModal.reason,
                startDate: adminEditModal.startDate,
                endDate: adminEditModal.endDate,
                daysOfWeek: adminEditModal.group.isBatch ? adminEditModal.daysOfWeek : [parseLocalDate(adminEditModal.startDate).getDay()],
                startTime: adminEditModal.startTime,
                endTime: adminEditModal.endTime,
                eventType: isAdmin ? adminEditModal.type : 'pending',
                note: finalNote,
                originalTeacherId,
                originalNote
              }, targetTeacherId, adminEditModal.group.isBatch ? adminEditModal.group.id : null, adminEditModal.group.sortTime, adminEditModal.group.createdBy, adminEditModal.group.isBatch ? null : adminEditModal.group.id, !adminEditModal.group.isBatch);
              if (!res.success) return showAlert(res.msg);
              setAdminEditModal({ ...adminEditModal, isOpen: false });
              if (res.isPending) {
                showAlert(adminEditModal.isSubstitute ? '已送出代課申請，等待管理員審核確認！' : '已送出修改申請，等待管理員審核確認！');
              }
            }}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">編輯排程紀錄</h3>
              <button type="button" onClick={() => setAdminEditModal({ ...adminEditModal, isOpen: false })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            {isAdmin && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">授課老師</label>
                  <select value={adminEditModal.teacherId} onChange={e => setAdminEditModal({ ...adminEditModal, teacherId: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white">
                    {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">類型</label>
                  <select value={adminEditModal.type} onChange={e => setAdminEditModal({ ...adminEditModal, type: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white">
                    <option value="course">📘 正式課程</option>
                    <option value="unavailable">🚫 無法排課</option>
                    <option value="pending">⏳ 待審核</option>
                  </select>
                </div>
              </div>
            )}

            {!isAdmin && adminEditModal.group.type !== 'unavailable' && (
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                <label className="flex items-center gap-2 font-bold text-indigo-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(adminEditModal.isSubstitute)}
                    onChange={e => setAdminEditModal({ ...adminEditModal, isSubstitute: e.target.checked })}
                    className="accent-indigo-600"
                  />
                  🔄 本堂課需要請其他老師代課
                </label>
                {adminEditModal.isSubstitute && (
                  <select
                    required
                    value={adminEditModal.substituteTeacherId}
                    onChange={e => setAdminEditModal({ ...adminEditModal, substituteTeacherId: e.target.value })}
                    className="w-full p-2 border border-indigo-300 rounded-lg bg-white font-bold text-slate-800"
                  >
                    <option value="">-- 請選擇代課老師 --</option>
                    {teachers.filter(t => String(t.id) !== String(currentUser.teacherId)).map(t => (
                      <option key={t.id} value={String(t.id)}>{t.name}</option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div>
              <label className="font-semibold text-slate-600 block mb-1">課程名稱 / 原因</label>
              <input
                list="course-names-list"
                required={adminEditModal.type !== 'unavailable'}
                value={adminEditModal.reason}
                onChange={e => setAdminEditModal({ ...adminEditModal, reason: e.target.value })}
                className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="date"
                value={adminEditModal.startDate}
                onChange={e => setAdminEditModal({ ...adminEditModal, startDate: e.target.value, endDate: adminEditModal.group.isBatch ? adminEditModal.endDate : e.target.value })}
                className="p-2.5 border border-slate-200 rounded-xl font-semibold"
              />
              <select
                value={adminEditModal.startTime}
                onChange={e => {
                  const nextS = e.target.value;
                  const validEnds = getAvailableEndTimes(nextS);
                  setAdminEditModal({
                    ...adminEditModal,
                    startTime: nextS,
                    endTime: validEnds.includes(adminEditModal.endTime) ? adminEditModal.endTime : (validEnds[0] || '21:00')
                  });
                }}
                className="p-2.5 border border-slate-200 rounded-xl bg-white"
              >
                {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select
                value={adminEditModal.endTime}
                onChange={e => setAdminEditModal({ ...adminEditModal, endTime: e.target.value })}
                className="p-2.5 border border-slate-200 rounded-xl bg-white"
              >
                {getAvailableEndTimes(adminEditModal.startTime).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">備註（選填）</label>
              <input
                value={adminEditModal.note}
                onChange={e => setAdminEditModal({ ...adminEditModal, note: e.target.value })}
                placeholder="備註說明..."
                className="w-full p-2.5 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex gap-2 pt-1">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => showConfirm('確定刪除此筆排程紀錄嗎？', async () => {
                    for (const ev of adminEditModal.group.events) await deleteDoc(doc(db, 'events', ev.id));
                    setAdminEditModal({ ...adminEditModal, isOpen: false });
                  })}
                  className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold flex items-center gap-1"
                >
                  <Trash2 size={15} /> 刪除
                </button>
              )}
              <button type="button" onClick={() => setAdminEditModal({ ...adminEditModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">
                {isAdmin ? '儲存變更' : (adminEditModal.isSubstitute ? '送出代課申請' : '送出修改申請')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7.65 編輯管理員帳號、密碼與功能權限 Modal */}
      {adminAccountModal.isOpen && adminAccountModal.admin && isSuperAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[133] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              if (!isSuperAdmin) return showAlert('僅最高管理員可修改管理員帳號、密碼與功能權限！');
              const cleanName = String(adminAccountModal.name || '').trim();
              const cleanUser = String(adminAccountModal.username || '').trim();
              const cleanPwd = String(adminAccountModal.password || '').trim();
              if (!cleanName || !cleanUser || !cleanPwd) {
                return showAlert('管理員名稱、帳號與密碼皆不可為空白。');
              }
              const target = adminAccountModal.admin;
              const isTargetSuper = Boolean(target.isSuper) || String(target.id) === 'admin_1' || String(target.username) === 'pp';
              const nextPerms = isTargetSuper
                ? ALL_ADMIN_PERMISSION_KEYS
                : (Array.isArray(adminAccountModal.permissions) ? adminAccountModal.permissions : []);
              if (!isTargetSuper && nextPerms.length === 0) {
                return showAlert('請至少勾選一項開放的功能權限！');
              }
              const isDup = admins.some(a => String(a.id) !== String(target.id) && String(a.username) === cleanUser);
              if (isDup) {
                return showAlert(`登入帳號「${cleanUser}」已被其他管理員使用，請更換帳號。`);
              }
              await setDoc(doc(db, 'admins', String(target.id)), {
                ...target,
                name: cleanName,
                username: cleanUser,
                password: cleanPwd,
                isSuper: isTargetSuper,
                permissions: nextPerms
              });
              if (String(currentUser?.id || '') === String(target.id)) {
                setCurrentUser(prev => prev ? { ...prev, name: cleanName } : prev);
              }
              setAdminAccountModal({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS });
              showAlert('已成功更新管理員帳號、密碼與權限設定！');
            }}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-sm w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                <Shield size={16} className="text-indigo-600" /> {(Boolean(adminAccountModal.admin.isSuper) || String(adminAccountModal.admin.id) === 'admin_1' || String(adminAccountModal.admin.username) === 'pp') ? '修改最高管理員帳密' : '修改子管理員帳密與權限'}
              </h3>
              <button
                type="button"
                onClick={() => setAdminAccountModal({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS })}
                className="text-slate-400 hover:text-slate-700"
              >
                <XCircle size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">管理員顯示名稱 *</label>
                <input
                  required
                  value={adminAccountModal.name}
                  onChange={e => setAdminAccountModal({ ...adminAccountModal, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">登入帳號 *</label>
                <input
                  required
                  value={adminAccountModal.username}
                  onChange={e => setAdminAccountModal({ ...adminAccountModal, username: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">登入密碼 *</label>
                <input
                  required
                  value={adminAccountModal.password}
                  onChange={e => setAdminAccountModal({ ...adminAccountModal, password: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              {!(Boolean(adminAccountModal.admin.isSuper) || String(adminAccountModal.admin.id) === 'admin_1' || String(adminAccountModal.admin.username) === 'pp') && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-700">開放給此管理員的功能分頁：</div>
                  <div className="space-y-1.5">
                    {ADMIN_PERMISSION_MODULES.map(mod => {
                      const checked = (adminAccountModal.permissions || []).includes(mod.key);
                      return (
                        <label key={mod.key} className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => {
                              const cur = adminAccountModal.permissions || [];
                              const next = e.target.checked
                                ? Array.from(new Set([...cur, mod.key]))
                                : cur.filter(k => k !== mod.key);
                              setAdminAccountModal({ ...adminAccountModal, permissions: next });
                            }}
                            className="accent-indigo-600"
                          />
                          <span>{mod.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAdminAccountModal({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS })}
                className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600"
              >
                取消
              </button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">
                儲存設定
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7.5 一鍵排入整期線上課 Modal */}
      {onlineTermModal.isOpen && isAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[128] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const activeItems = (onlineTermModal.items || []).filter(item => !item.skip && item.teacherId && item.dateStr);
              if (activeItems.length === 0) return showAlert('目前沒有可排入的堂次（請確認至少指派一位老師且未全部略過）。');

              const termBatchId = `batch_online_${Date.now()}`;
              const now = Date.now();
              const toCreate = [];
              let overlapCount = 0;

              for (let idx = 0; idx < activeItems.length; idx++) {
                const item = activeItems[idx];
                const { sMins, eMins, indices } = timeToSlotRange(item.startTime, item.endTime);
                if (sMins >= eMins || indices.length === 0) continue;

                const isConflict = events.some(
                  ev => String(ev.teacherId) === String(item.teacherId) &&
                    ev.date === item.dateStr &&
                    (ev.slotIndices || []).some(slot => indices.includes(slot))
                );
                if (isConflict) {
                  overlapCount++;
                  continue;
                }

                toCreate.push({
                  id: `ev_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
                  batchId: termBatchId,
                  teacherId: String(item.teacherId),
                  date: item.dateStr,
                  slotIndices: indices,
                  reason: String(onlineTermModal.courseName || '線上運動課').trim(),
                  type: 'course',
                  status: 'approved',
                  note: '整期線上課自動排入',
                  createdBy: `管理員：${currentUser?.name || ''}`,
                  createdAt: now,
                  updatedAt: now,
                  archived: false
                });
              }

              if (toCreate.length === 0) {
                return showAlert('無法排入課程（可能皆有衝堂或時間設定不正確）。');
              }

              for (const ev of toCreate) {
                await setDoc(doc(db, 'events', ev.id), ev);
              }
              setOnlineTermModal({ ...onlineTermModal, isOpen: false });
              showAlert(`已成功排入整期線上課共 ${toCreate.length} 堂${overlapCount ? `（另略過 ${overlapCount} 筆衝堂）` : ''}！`);
            }}
            className="bg-white p-4 sm:p-6 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">⚡ 一鍵排入整期線上課（週一～週六每日獨立時段）</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">可為週一～週六各自設定不同時間與老師，下方即時列出所有日期讓您逐堂微調！</p>
              </div>
              <button type="button" onClick={() => setOnlineTermModal({ ...onlineTermModal, isOpen: false })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">課程名稱（需含「線上」字樣）</label>
                <input
                  required
                  value={onlineTermModal.courseName}
                  onChange={e => setOnlineTermModal({ ...onlineTermModal, courseName: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">一期總堂數（堂）</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={onlineTermModal.totalSessions}
                  onChange={e => {
                    const nextTotal = e.target.value;
                    const nextItems = generateOnlineTermItems(onlineTermModal.startDate, nextTotal, onlineTermModal.daySchedules, onlineTermModal.skipHolidays, getHolidayName);
                    setOnlineTermModal({ ...onlineTermModal, totalSessions: nextTotal, items: nextItems });
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-black text-indigo-700"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">開始日期</label>
                <input
                  type="date"
                  required
                  value={onlineTermModal.startDate}
                  onChange={e => {
                    const nextDate = e.target.value;
                    const nextItems = generateOnlineTermItems(nextDate, onlineTermModal.totalSessions, onlineTermModal.daySchedules, onlineTermModal.skipHolidays, getHolidayName);
                    setOnlineTermModal({ ...onlineTermModal, startDate: nextDate, items: nextItems });
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-slate-800">每週一～週六預設老師與上課時段（週日自動不排課）</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">快速套用時段：</span>
                  <select
                    value={onlineTermModal.defaultStartTime}
                    onChange={e => {
                      const nextS = e.target.value;
                      const validEnds = getAvailableEndTimes(nextS);
                      const nextE = validEnds.includes(onlineTermModal.defaultEndTime) ? onlineTermModal.defaultEndTime : (validEnds[1] || validEnds[0] || '10:00');
                      setOnlineTermModal({ ...onlineTermModal, defaultStartTime: nextS, defaultEndTime: nextE });
                    }}
                    className="p-1 border border-slate-200 rounded-lg bg-white"
                  >
                    {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span>~</span>
                  <select
                    value={onlineTermModal.defaultEndTime}
                    onChange={e => setOnlineTermModal({ ...onlineTermModal, defaultEndTime: e.target.value })}
                    className="p-1 border border-slate-200 rounded-lg bg-white"
                  >
                    {getAvailableEndTimes(onlineTermModal.defaultStartTime).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const nextScheds = { ...onlineTermModal.daySchedules };
                      [1, 2, 3, 4, 5, 6].forEach(dow => {
                        nextScheds[dow] = {
                          ...(nextScheds[dow] || { teacherId: '' }),
                          startTime: onlineTermModal.defaultStartTime,
                          endTime: onlineTermModal.defaultEndTime
                        };
                      });
                      const nextItems = generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName);
                      setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: nextItems });
                    }}
                    className="px-2 py-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg font-bold"
                  >
                    套用全部
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {[1, 2, 3, 4, 5, 6].map(dow => {
                  const cfg = onlineTermModal.daySchedules?.[dow] || { teacherId: '', startTime: '09:00', endTime: '10:00' };
                  return (
                    <div key={dow} className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-indigo-700">每週{DAY_LABELS[dow]}</span>
                        <select
                          value={cfg.teacherId || ''}
                          onChange={e => {
                            const nextScheds = {
                              ...onlineTermModal.daySchedules,
                              [dow]: { ...cfg, teacherId: e.target.value }
                            };
                            const nextItems = generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName);
                            setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: nextItems });
                          }}
                          className="p-1 border border-slate-200 rounded-lg font-semibold bg-slate-50 max-w-[120px]"
                        >
                          <option value="">（不排課）</option>
                          {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                      <div className="flex items-center gap-1">
                        <select
                          disabled={!cfg.teacherId}
                          value={cfg.startTime}
                          onChange={e => {
                            const nextS = e.target.value;
                            const validEnds = getAvailableEndTimes(nextS);
                            const nextE = validEnds.includes(cfg.endTime) ? cfg.endTime : (validEnds[1] || validEnds[0] || '10:00');
                            const nextScheds = {
                              ...onlineTermModal.daySchedules,
                              [dow]: { ...cfg, startTime: nextS, endTime: nextE }
                            };
                            const nextItems = generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName);
                            setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: nextItems });
                          }}
                          className="flex-1 p-1 border border-slate-200 rounded-lg bg-slate-50 disabled:opacity-40"
                        >
                          {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <span className="text-slate-400">~</span>
                        <select
                          disabled={!cfg.teacherId}
                          value={cfg.endTime}
                          onChange={e => {
                            const nextScheds = {
                              ...onlineTermModal.daySchedules,
                              [dow]: { ...cfg, endTime: e.target.value }
                            };
                            const nextItems = generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName);
                            setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: nextItems });
                          }}
                          className="flex-1 p-1 border border-slate-200 rounded-lg bg-slate-50 disabled:opacity-40"
                        >
                          {getAvailableEndTimes(cfg.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>

              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(onlineTermModal.skipHolidays)}
                  onChange={e => {
                    const nextSkip = e.target.checked;
                    const nextItems = generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, onlineTermModal.daySchedules, nextSkip, getHolidayName);
                    setOnlineTermModal({ ...onlineTermModal, skipHolidays: nextSkip, items: nextItems });
                  }}
                  className="accent-indigo-600"
                />
                自動跳過國定假日與自訂假日
              </label>
            </div>

            <div className="bg-white p-4 rounded-xl border border-indigo-200 space-y-2.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-slate-900">
                  📋 已抓出上課日期清單：共 {(onlineTermModal.items || []).length} 堂（將實際排入 {(onlineTermModal.items || []).filter(i => !i.skip).length} 堂，已略過 {(onlineTermModal.items || []).filter(i => i.skip).length} 堂）
                </span>
                <span className="text-[11px] text-indigo-600 font-semibold">可直接微調任一堂的日期、老師或時段</span>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {(onlineTermModal.items || []).length === 0 ? (
                  <div className="p-6 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    請先於上方指派至少一天的預設老師以產生日期清單
                  </div>
                ) : (onlineTermModal.items || []).map((item, idx) => {
                  const dObj = new Date(item.dateStr);
                  const dowLabel = isNaN(dObj.getTime()) ? '-' : DAY_LABELS[dObj.getDay()];
                  const hol = getHolidayName(item.dateStr);
                  return (
                    <div
                      key={item.key}
                      className={`p-2 rounded-xl border flex flex-wrap items-center gap-2 ${
                        item.skip ? 'bg-rose-50/70 border-rose-200 opacity-65' : 'bg-slate-50/80 border-slate-200'
                      }`}
                    >
                      <span className="font-black text-slate-400 w-6 text-center">#{idx + 1}</span>
                      <input
                        type="date"
                        value={item.dateStr}
                        onChange={e => {
                          const next = [...onlineTermModal.items];
                          next[idx] = { ...next[idx], dateStr: e.target.value };
                          setOnlineTermModal({ ...onlineTermModal, items: next });
                        }}
                        className="p-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
                      />
                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">週{dowLabel}</span>
                      {hol && <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">{hol}</span>}

                      <select
                        value={item.teacherId}
                        onChange={e => {
                          const next = [...onlineTermModal.items];
                          next[idx] = { ...next[idx], teacherId: e.target.value };
                          setOnlineTermModal({ ...onlineTermModal, items: next });
                        }}
                        className="p-1.5 border border-slate-200 rounded-lg bg-white font-bold text-slate-800"
                      >
                        {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>

                      <div className="flex items-center gap-1">
                        <select
                          value={item.startTime}
                          onChange={e => {
                            const nextS = e.target.value;
                            const validEnds = getAvailableEndTimes(nextS);
                            const nextE = validEnds.includes(item.endTime) ? item.endTime : (validEnds[0] || '21:00');
                            const next = [...onlineTermModal.items];
                            next[idx] = { ...next[idx], startTime: nextS, endTime: nextE };
                            setOnlineTermModal({ ...onlineTermModal, items: next });
                          }}
                          className="p-1.5 border border-slate-200 rounded-lg bg-white"
                        >
                          {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <span className="text-slate-400">~</span>
                        <select
                          value={item.endTime}
                          onChange={e => {
                            const next = [...onlineTermModal.items];
                            next[idx] = { ...next[idx], endTime: e.target.value };
                            setOnlineTermModal({ ...onlineTermModal, items: next });
                          }}
                          className="p-1.5 border border-slate-200 rounded-lg bg-white"
                        >
                          {getAvailableEndTimes(item.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>

                      <label className="ml-auto flex items-center gap-1 font-bold text-rose-600 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={Boolean(item.skip)}
                          onChange={e => {
                            const next = [...onlineTermModal.items];
                            next[idx] = { ...next[idx], skip: e.target.checked };
                            setOnlineTermModal({ ...onlineTermModal, items: next });
                          }}
                          className="accent-rose-600"
                        />
                        略過
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOnlineTermModal({ ...onlineTermModal, isOpen: false })}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-600"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold"
              >
                確認排入月曆（{(onlineTermModal.items || []).filter(i => !i.skip).length} 堂）
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7.6 編輯講師資料與登入密碼 Modal */}
      {teacherEditModal.isOpen && teacherEditModal.teacher && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[132] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              if (!teacherEditModal.name.trim()) return showAlert('請輸入講師姓名。');
              const t = teacherEditModal.teacher;
              await setDoc(doc(db, 'teachers', String(t.id)), {
                ...t,
                name: teacherEditModal.name.trim(),
                email: teacherEditModal.email.trim(),
                defaultRate: Number(teacherEditModal.defaultRate) || 800,
                passcode: String(teacherEditModal.passcode || '').trim() || '0000'
              });
              setTeacherEditModal({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '' });
              showAlert('已更新講師資料與登入密碼！');
            }}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-sm w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">編輯講師資料</h3>
              <button
                type="button"
                onClick={() => setTeacherEditModal({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '' })}
                className="text-slate-400 hover:text-slate-700"
              >
                <XCircle size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">講師姓名 *</label>
                <input
                  required
                  value={teacherEditModal.name}
                  onChange={e => setTeacherEditModal({ ...teacherEditModal, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Email 信箱</label>
                <input
                  type="email"
                  value={teacherEditModal.email}
                  onChange={e => setTeacherEditModal({ ...teacherEditModal, email: e.target.value })}
                  placeholder="example@email.com"
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">預設時薪 ($)</label>
                  <input
                    type="number"
                    required
                    value={teacherEditModal.defaultRate}
                    onChange={e => setTeacherEditModal({ ...teacherEditModal, defaultRate: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">登入密碼 (預設 0000)</label>
                  <input
                    value={teacherEditModal.passcode}
                    onChange={e => setTeacherEditModal({ ...teacherEditModal, passcode: e.target.value })}
                    placeholder="身分證後四碼"
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTeacherEditModal({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '' })}
                className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600"
              >
                取消
              </button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">
                儲存變更
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7.7 講師回報薪資明細疑問 Modal */}
      {teacherNoteModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[134] p-3 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={async e => {
              e.preventDefault();
              if (!teacherNoteModal.note.trim()) return showAlert('請輸入您的疑問或需修正的項目說明。');
              const targetMonth = teacherNoteModal.month || selectedPayrollMonth;
              const confId = `conf_${targetMonth}_${currentUser.name}`;
              await setDoc(doc(db, 'payroll_confirmations', confId), {
                id: confId,
                month: targetMonth,
                payeeName: currentUser.name,
                status: 'issue',
                note: teacherNoteModal.note.trim(),
                confirmedAt: Date.now()
              });
              setTeacherNoteModal({ isOpen: false, month: '', note: '' });
              showAlert('已將您的疑問回報給管理員，管理員確認後將為您調整！');
            }}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">回報薪資明細疑問</h3>
              <button
                type="button"
                onClick={() => setTeacherNoteModal({ isOpen: false, month: '', note: '' })}
                className="text-slate-400 hover:text-slate-700"
              >
                <XCircle size={20} />
              </button>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">請說明有疑問的日期、課程或金額 *</label>
              <textarea
                required
                rows={4}
                value={teacherNoteModal.note}
                onChange={e => setTeacherNoteModal({ ...teacherNoteModal, note: e.target.value })}
                placeholder="例如：12/10 大安班實際上課為 2 小時，目前顯示 1.5 小時..."
                className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTeacherNoteModal({ isOpen: false, month: '', note: '' })}
                className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600"
              >
                取消
              </button>
              <button type="submit" className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold">
                送出疑問回報
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7.8 刪除開課專案連動確認 Modal */}
      {deleteCourseModal.isOpen && deleteCourseModal.course && (() => {
        const c = deleteCourseModal.course;
        const cName = String(c.name || '').trim();
        const linkedEvCount = events.filter(ev => String(ev.reason || '').trim() === cName && ev.type === 'course').length;
        const linkedPrCount = payrollRecords.filter(
          r => r.category === '2' &&
            !r.isAutoBonus &&
            !r.ptGroupId &&
            (String(r.description || '').startsWith(`${cName} (`) || String(r.description || '').trim() === cName)
        ).length;

        return (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/60 z-[150] p-3 sm:p-4 backdrop-blur-xs">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <Trash2 size={16} />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-slate-900">刪除開課專案</h3>
                    <p className="text-[11px] text-slate-500">「{cName}」</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true })}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <div className="space-y-2.5">
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(deleteCourseModal.deleteEvents)}
                    onChange={e => setDeleteCourseModal(prev => ({ ...prev, deleteEvents: e.target.checked }))}
                    className="accent-rose-600 mt-0.5 w-4 h-4 shrink-0"
                  />
                  <div>
                    <div className="font-bold text-slate-900">同步刪除課表中所有相關排程（共 {linkedEvCount} 堂）</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">勾選後，週課表與月曆上的課程將一併移除，未來也不會再結算薪資。</div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(deleteCourseModal.deletePayroll)}
                    onChange={e => setDeleteCourseModal(prev => ({ ...prev, deletePayroll: e.target.checked }))}
                    className="accent-rose-600 mt-0.5 w-4 h-4 shrink-0"
                  />
                  <div>
                    <div className="font-bold text-slate-900">同步移除薪資總表中的相關教課明細（共 {linkedPrCount} 筆）</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">勾選後，將移除已產生的教課薪資紀錄並自動重算該月階梯 Bonus。</div>
                  </div>
                </label>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-medium flex items-start gap-2">
                  <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                  <span>若此專案是<strong>已正常結案</strong>且需保留課表與薪資紀錄，請點下方「改為封存」即可隱藏，不要刪除！</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {!c.archived && (
                  <button
                    type="button"
                    onClick={async () => {
                      await setDoc(doc(db, 'courses', c.id), { ...c, archived: true });
                      if (selectedCourseDetail?.id === c.id) setSelectedCourseDetail(null);
                      if (courseModal.isOpen && courseModal.id === c.id) setCourseModal(prev => ({ ...prev, isOpen: false }));
                      setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true });
                      showAlert(`已將「${cName}」封存（歷史課表與薪資皆完整保留）。`);
                    }}
                    className="px-3 py-2.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl font-bold flex items-center gap-1"
                  >
                    <Archive size={14} /> 改為封存
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true })}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteCourse}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold"
                >
                  確認刪除
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 8. 通用提示、確認與安全複製文字預覽對話框 */}
      {dialog.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[200] p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 space-y-4">
            <p className="text-sm font-bold text-slate-800 whitespace-pre-line">{dialog.message}</p>
            {dialog.copyText && (
              <div className="space-y-2">
                <textarea
                  readOnly
                  rows={8}
                  value={dialog.copyText}
                  onFocus={e => e.target.select()}
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-700 outline-none"
                />
                <button
                  type="button"
                  onClick={() => safeCopyText(dialog.copyText)}
                  className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Copy size={13} /> 再次複製以上文字
                </button>
              </div>
            )}
            <div className="flex gap-2">
              {dialog.type === 'confirm' && (
                <button type="button" onClick={closeDialog} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600">取消</button>
              )}
              <button
                type="button"
                onClick={() => {
                  const fn = dialog.onConfirm;
                  closeDialog();
                  if (fn) fn();
                }}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
              >
                確定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
