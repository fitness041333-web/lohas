import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Calendar, Clock, ChevronLeft, ChevronRight, CalendarDays,
  Trash2, Edit3, Plus, CheckSquare, Shield, LogOut, AlertCircle,
  Users, CheckCircle2, XCircle, Copy, Archive, RotateCcw,
  History, Dumbbell, Award, Search, Send, Layers, Sparkles, Video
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

// 莫蘭迪色票主題樣式（色票 11~20 + Vercel 全裝置左右防裁切保護，保留 sticky 定位）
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
        overflow-x: clip;
        box-sizing: border-box;
      }
      *, *::before, *::after { box-sizing: border-box; }
      .morandi-app {
        --m-11: #999EA2;
        --m-12: #93939B;
        --m-13: #CCD2CC;
        --m-14: #DBD2C9;
        --m-15: #976666;
        --m-16: #C09D9B;
        --m-17: #BEBEBE;
        --m-18: #7A848D;
        --m-19: #A9B7AA;
        --m-20: #DBD4C6;
        width: 100%;
        max-width: 100vw;
        overflow-x: clip;
        background-color: #F4F1EC !important;
        color: #42484F !important;
      }
      .morandi-app .bg-white { background-color: #FCFBF9 !important; }
      .morandi-app .bg-slate-50,
      .morandi-app .bg-slate-50\\/50,
      .morandi-app .bg-slate-50\\/70,
      .morandi-app .bg-slate-50\\/80,
      .morandi-app .bg-slate-50\\/40 { background-color: #F4F1EC !important; }
      .morandi-app .bg-slate-100,
      .morandi-app .bg-slate-100\\/70,
      .morandi-app .bg-slate-100\\/80 { background-color: #EAE5DD !important; }
      .morandi-app .bg-slate-200 { background-color: #DBD2C9 !important; }
      .morandi-app .bg-slate-700 { background-color: #7A848D !important; }
      .morandi-app .bg-slate-800 { background-color: #6B757E !important; }
      .morandi-app .bg-slate-900 { background-color: #5C656E !important; }
      .morandi-app .hover\\:bg-slate-800:hover { background-color: #4E565E !important; }
      .morandi-app .hover\\:bg-slate-700:hover { background-color: #7A848D !important; }
      .morandi-app .hover\\:bg-slate-200:hover { background-color: #DBD2C9 !important; }
      .morandi-app .hover\\:bg-slate-100:hover,
      .morandi-app .hover\\:bg-slate-100\\/80:hover { background-color: #E3DDD4 !important; }
      .morandi-app .hover\\:bg-slate-50:hover,
      .morandi-app .hover\\:bg-slate-50\\/80:hover { background-color: #F0ECE5 !important; }
      .morandi-app .text-slate-900 { color: #3D434A !important; }
      .morandi-app .text-slate-800 { color: #4A5158 !important; }
      .morandi-app .text-slate-700 { color: #5C646C !important; }
      .morandi-app .text-slate-600 { color: #6E767E !important; }
      .morandi-app .text-slate-500 { color: #7A848D !important; }
      .morandi-app .text-slate-400 { color: #999EA2 !important; }
      .morandi-app .text-slate-300 { color: #DBD4C6 !important; }
      .morandi-app .border-slate-300 { border-color: #BEBEBE !important; }
      .morandi-app .border-slate-200,
      .morandi-app .border-slate-200\\/80 { border-color: #DBD2C9 !important; }
      .morandi-app .border-slate-100 { border-color: #EAE4DC !important; }
      .morandi-app .divide-slate-100 > :not([hidden]) ~ :not([hidden]) { border-color: #EAE4DC !important; }
      .morandi-app .bg-indigo-600 { background-color: #7A848D !important; }
      .morandi-app .hover\\:bg-indigo-700:hover { background-color: #656F78 !important; }
      .morandi-app .bg-indigo-500 { background-color: #999EA2 !important; }
      .morandi-app .bg-indigo-200 { background-color: #C7CDD2 !important; }
      .morandi-app .bg-indigo-100 { background-color: #E3E7EA !important; }
      .morandi-app .bg-indigo-50,
      .morandi-app .bg-indigo-50\\/50,
      .morandi-app .bg-indigo-50\\/60,
      .morandi-app .bg-indigo-50\\/70,
      .morandi-app .bg-indigo-50\\/80 { background-color: #EEF1F3 !important; }
      .morandi-app .hover\\:bg-indigo-100:hover { background-color: #DCE1E5 !important; }
      .morandi-app .hover\\:bg-indigo-50:hover,
      .morandi-app .hover\\:bg-indigo-50\\/50:hover,
      .morandi-app .hover\\:bg-indigo-50\\/60:hover { background-color: #E7ECEF !important; }
      .morandi-app .text-indigo-950,
      .morandi-app .text-indigo-900 { color: #434C54 !important; }
      .morandi-app .text-indigo-800,
      .morandi-app .text-indigo-700,
      .morandi-app .text-indigo-600 { color: #5E6A75 !important; }
      .morandi-app .border-indigo-500,
      .morandi-app .border-indigo-400 { border-color: #7A848D !important; }
      .morandi-app .border-indigo-300,
      .morandi-app .border-indigo-200 { border-color: #B8C0C7 !important; }
      .morandi-app .border-indigo-100 { border-color: #D5DCE1 !important; }
      .morandi-app .ring-indigo-100 { --tw-ring-color: #DDE3E7 !important; }
      .morandi-app .ring-indigo-400 { --tw-ring-color: #999EA2 !important; }
      .morandi-app .accent-indigo-600 { accent-color: #7A848D !important; }
      .morandi-app .bg-emerald-600 { background-color: #7D907F !important; }
      .morandi-app .hover\\:bg-emerald-700:hover { background-color: #6B7D6D !important; }
      .morandi-app .bg-emerald-100 { background-color: #CCD2CC !important; }
      .morandi-app .bg-emerald-50,
      .morandi-app .bg-emerald-50\\/70,
      .morandi-app .bg-emerald-50\\/40,
      .morandi-app .bg-emerald-50\\/35,
      .morandi-app .bg-emerald-50\\/20 { background-color: #EBF0EB !important; }
      .morandi-app .hover\\:bg-emerald-100:hover { background-color: #CCD2CC !important; }
      .morandi-app .hover\\:bg-emerald-50:hover { background-color: #E2E9E2 !important; }
      .morandi-app .text-emerald-800,
      .morandi-app .text-emerald-700 { color: #4E6050 !important; }
      .morandi-app .text-emerald-400 { color: #A9B7AA !important; }
      .morandi-app .border-emerald-300,
      .morandi-app .border-emerald-200,
      .morandi-app .border-emerald-200\\/80 { border-color: #A9B7AA !important; }
      .morandi-app .border-emerald-100,
      .morandi-app .border-emerald-100\\/80 { border-color: #CCD2CC !important; }
      .morandi-app .accent-emerald-600 { accent-color: #7D907F !important; }
      .morandi-app .bg-rose-600 { background-color: #976666 !important; }
      .morandi-app .hover\\:bg-rose-700:hover { background-color: #7F5353 !important; }
      .morandi-app .bg-rose-100,
      .morandi-app .bg-rose-100\\/70,
      .morandi-app .bg-rose-100\\/80 { background-color: #EBDADA !important; }
      .morandi-app .bg-rose-50,
      .morandi-app .bg-rose-50\\/70,
      .morandi-app .bg-rose-50\\/50 { background-color: #F6ECEB !important; }
      .morandi-app .hover\\:bg-rose-100:hover,
      .morandi-app .hover\\:bg-rose-100\\/80:hover { background-color: #E4CDCB !important; }
      .morandi-app .hover\\:bg-rose-50:hover { background-color: #F2E4E3 !important; }
      .morandi-app .text-rose-800,
      .morandi-app .text-rose-700,
      .morandi-app .text-rose-600,
      .morandi-app .text-rose-500 { color: #8A5757 !important; }
      .morandi-app .hover\\:text-rose-600:hover { color: #976666 !important; }
      .morandi-app .border-rose-300,
      .morandi-app .border-rose-200 { border-color: #C09D9B !important; }
      .morandi-app .accent-rose-600 { accent-color: #976666 !important; }
      .morandi-app .bg-amber-600,
      .morandi-app .bg-amber-500 { background-color: #A9957E !important; }
      .morandi-app .hover\\:bg-amber-700:hover { background-color: #927E68 !important; }
      .morandi-app .bg-amber-400 { background-color: #C4B39D !important; }
      .morandi-app .bg-amber-100 { background-color: #DBD4C6 !important; }
      .morandi-app .bg-amber-50,
      .morandi-app .bg-amber-50\\/40 { background-color: #F4EFE6 !important; }
      .morandi-app .hover\\:bg-amber-200:hover { background-color: #CFC6B6 !important; }
      .morandi-app .hover\\:bg-amber-100:hover { background-color: #E3DBCD !important; }
      .morandi-app .hover\\:bg-amber-50:hover { background-color: #EFE9DE !important; }
      .morandi-app .text-amber-900,
      .morandi-app .text-amber-800,
      .morandi-app .text-amber-700,
      .morandi-app .text-amber-600 { color: #6F5E4B !important; }
      .morandi-app .border-amber-300,
      .morandi-app .border-amber-200 { border-color: #CBBFAF !important; }
      .morandi-app .border-amber-100 { border-color: #DBD4C6 !important; }
      .morandi-app .accent-amber-600 { accent-color: #9E8A74 !important; }
      .morandi-app .bg-purple-600 { background-color: #84848F !important; }
      .morandi-app .hover\\:bg-purple-700:hover { background-color: #70707A !important; }
      .morandi-app .bg-purple-100 { background-color: #E4E4EA !important; }
      .morandi-app .bg-purple-50,
      .morandi-app .bg-purple-50\\/70 { background-color: #F1F1F5 !important; }
      .morandi-app .hover\\:bg-purple-100:hover { background-color: #DCDBE3 !important; }
      .morandi-app .text-purple-900,
      .morandi-app .text-purple-800,
      .morandi-app .text-purple-700,
      .morandi-app .text-purple-600,
      .morandi-app .text-purple-500 { color: #5E5E69 !important; }
      .morandi-app .border-purple-200,
      .morandi-app .border-purple-100 { border-color: #C7C7CF !important; }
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
      .morandi-app .morandi-holiday-cell:hover { background-color: #E4CDCB !important; }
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

const ADMIN_PERMISSION_MODULES = [
  { key: 'home', label: '教師週課表 / 課程總表' },
  { key: 'calendar', label: '線上課月曆' },
  { key: 'courses', label: '開課專案清單' },
  { key: 'pt', label: '重訓學員專區' },
  { key: 'notify', label: '課程提醒通知（LINE）' },
  { key: 'payroll', label: '薪資與請款總表' },
  { key: 'admin', label: '系統管理（審核 / 講師 / 假日）' }
];
const ALL_ADMIN_PERMISSION_KEYS = ADMIN_PERMISSION_MODULES.map(m => m.key);
const DEFAULT_SUB_ADMIN_PERMISSIONS = ['home', 'calendar', 'courses', 'pt'];
const DEFAULT_PROJECT_TAGS = ['LOHAS', '社會局', '衛生局', '運動部', '企業專案', '線上課', '重訓'];

const TIMES = [];
for (let h = 8; h < 21; h++) {
  TIMES.push(`${String(h).padStart(2, '0')}:00`);
  TIMES.push(`${String(h).padStart(2, '0')}:30`);
}
const END_TIMES = [...TIMES, '21:00'];
const DAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];
const ONLINE_WEEKDAYS = [1, 2, 3, 4, 5, 6];

const TAIWAN_HOLIDAYS = {
  '2025-01-01': '元旦', '2025-01-28': '除夕', '2025-01-29': '春節',
  '2026-01-01': '元旦', '2026-02-16': '除夕', '2026-02-17': '春節',
  '2026-02-28': '和平紀念日', '2026-04-04': '兒童節', '2026-04-05': '清明節',
  '2026-05-01': '勞動節', '2026-06-19': '端午節', '2026-09-25': '中秋節', '2026-10-10': '國慶日',
  '2027-01-01': '元旦'
};

// 安全日期與課表時段工具函式
const formatDateLocal = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const parseLocalDate = (dateStr) => {
  if (dateStr instanceof Date) {
    return new Date(dateStr.getFullYear(), dateStr.getMonth(), dateStr.getDate());
  }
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

const getTomorrowDateStr = () => formatDateLocal(new Date(Date.now() + 86400000));

const getNextDateForWeekday = (targetDow, baseDateStr = getTomorrowDateStr()) => {
  const base = parseLocalDate(baseDateStr);
  if (isNaN(base.getTime())) return getTomorrowDateStr();
  const diff = (Number(targetDow) - base.getDay() + 7) % 7;
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + diff);
  return formatDateLocal(d);
};

const getCurrentWeek = (baseDate) => {
  const curr = new Date(baseDate);
  const first = curr.getDate() - curr.getDay() + (curr.getDay() === 0 ? -6 : 1);
  return ['一', '二', '三', '四', '五', '六', '日'].map((dayName, i) => {
    const d = new Date(curr.getFullYear(), curr.getMonth(), first + i);
    return {
      dateStr: formatDateLocal(d),
      displayDate: `${d.getMonth() + 1}/${d.getDate()}`,
      dayName
    };
  });
};

const getAvailableEndTimes = (startTime) => END_TIMES.filter(t => t > startTime);

const timeToSlotRange = (startTime, endTime) => {
  const sP = String(startTime || '08:00').split(':');
  const eP = String(endTime || '09:00').split(':');
  const sMins = parseInt(sP[0], 10) * 60 + parseInt(sP[1], 10);
  const eMins = parseInt(eP[0], 10) * 60 + parseInt(eP[1], 10);
  const startIdx = Math.max(0, Math.floor((sMins - 480) / 30));
  const endIdx = Math.min(TIMES.length - 1, Math.ceil((eMins - 480) / 30) - 1);
  const indices = [];
  for (let i = startIdx; i <= endIdx; i++) indices.push(i);
  return { sMins, eMins, indices };
};

const getSlotStartEnd = (slotIndices) => {
  if (!Array.isArray(slotIndices) || slotIndices.length === 0) {
    return { startTime: '09:00', endTime: '10:00', hours: 1 };
  }
  const sorted = [...slotIndices].map(Number).sort((a, b) => a - b);
  return {
    startTime: TIMES[sorted[0]] || '09:00',
    endTime: END_TIMES[sorted[sorted.length - 1] + 1] || '21:00',
    hours: sorted.length * 0.5
  };
};

// 階梯式獎金級距計算（0.5 四捨五入取整數）
const getBonusRateByHours = (rawHours) => {
  const r = Math.round(Number(rawHours) || 0);
  if (r >= 71) return { rate: 0.16, label: '16%', roundedHours: r };
  if (r >= 61) return { rate: 0.12, label: '12%', roundedHours: r };
  if (r >= 51) return { rate: 0.08, label: '8%', roundedHours: r };
  if (r >= 41) return { rate: 0.05, label: '5%', roundedHours: r };
  if (r >= 33) return { rate: 0.03, label: '3%', roundedHours: r };
  return { rate: 0, label: '0%', roundedHours: r };
};

// 全半形正規化與主專案／子班別智慧對應
const normalizeCourseKey = (str) => String(str || '')
  .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
  .replace(/\u3000/g, ' ')
  .replace(/\s+/g, '')
  .toLowerCase()
  .trim();

const findMatchingCourse = (courseList, rawReason) => {
  const cleanReason = String(rawReason || '').trim();
  if (!cleanReason || !Array.isArray(courseList) || courseList.length === 0) return null;
  const exact = courseList.find(c => String(c.name || '').trim() === cleanReason);
  if (exact) return exact;
  const normReason = normalizeCourseKey(cleanReason);
  if (!normReason) return null;
  const normExact = courseList.find(c => normalizeCourseKey(c.name) === normReason);
  if (normExact) return normExact;
  let bestMatch = null;
  let bestLen = 0;
  courseList.forEach(c => {
    const normC = normalizeCourseKey(c.name);
    if (!normC) return;
    [normC, normC.replace(/(班|專案|課程)$/, '')]
      .filter(k => k.length >= 2)
      .forEach(prefix => {
        if (normReason.startsWith(prefix) && prefix.length > bestLen) {
          bestMatch = c;
          bestLen = prefix.length;
        }
      });
  });
  return bestMatch;
};

const buildSlotCourseTitle = (projectName, classLabel) => {
  const base = String(projectName || '').trim();
  const cls = String(classLabel || '').trim();
  return cls ? `${base}-${cls}` : base;
};

// 代墊 (+) / 代收 (-) 判斷與金額符號顯示工具
const isCollectionRecord = (r) =>
  r?.category === '0' && (r.entryType === 'collect' || Number(r.amount) < 0);

const formatSignedCurrency = (val) => {
  const n = Number(val) || 0;
  if (n < 0) return `-$${Math.abs(n).toLocaleString()}`;
  if (n > 0) return `+$${n.toLocaleString()}`;
  return '$0';
};

// 各分班獨立點名名單識別碼與課表分班擷取工具
const getRosterDocId = (courseId, classLabel) => {
  const cid = String(courseId || '').trim().replace(/[\/\s]+/g, '_');
  const cls = String(classLabel || '').trim().replace(/[\/\s]+/g, '_');
  return cls ? `${cid}__cls_${cls}` : `${cid}__main`;
};

const getEventClassLabel = (ev, course) => {
  if (!ev || !course) return '';
  const rr = String(ev.reason || '').trim();
  const bc = String(course.name || '').trim();
  if (!bc || rr === bc) return '';
  if (rr.startsWith(`${bc}-`) || rr.startsWith(`${bc}–`) || rr.startsWith(`${bc}—`)) {
    return rr.slice(bc.length + 1).trim();
  }
  if (rr.toLowerCase().startsWith(bc.toLowerCase())) {
    return rr.slice(bc.length).replace(/^[-–—\s]+/, '').trim();
  }
  return '';
};

const getCourseClassOptions = (course, eventsList = []) => {
  if (!course) return [];
  const labelSet = new Set();
  const cName = String(course.name || '').trim();

  (Array.isArray(course.timeSlots) ? course.timeSlots : []).forEach(slot => {
    labelSet.add(String(slot?.classLabel || '').trim());
  });
  (Array.isArray(eventsList) ? eventsList : []).forEach(ev => {
    if (!ev || ev.type !== 'course') return;
    const matched = findMatchingCourse([course], ev.reason);
    const rr = String(ev.reason || '').trim();
    if (matched || (cName && (rr === cName || rr.startsWith(`${cName}-`)))) {
      labelSet.add(getEventClassLabel(ev, course));
    }
  });

  if (labelSet.size === 0) labelSet.add('');
  const labels = Array.from(labelSet).sort((a, b) => {
    if (a === '' && b !== '') return -1;
    if (b === '' && a !== '') return 1;
    return a.localeCompare(b, 'zh-Hant');
  });

  return labels.map(cls => ({
    classLabel: cls,
    displayLabel: cls ? `${cls} 班` : (labels.length > 1 ? '預設班' : '單一班級'),
    rosterId: getRosterDocId(course.id, cls)
  }));
};

// 動態產生薪資發放確認公告（提示老師透過 LINE 直接回覆確認）
const buildSalaryAnnouncementText = (monthStr) => {
  const parts = String(monthStr || getCurrentMonthStr()).split('-');
  const year = parseInt(parts[0], 10) || new Date().getFullYear();
  const month = parseInt(parts[1], 10) || (new Date().getMonth() + 1);
  const nextMonth = month === 12 ? 1 : month + 1;
  return [
    `夥伴們辛苦了！這是一則【${year}/${String(month).padStart(2, '0')}月份薪資發放確認】訊息 💰✨`,
    `為了順利發放薪資，請大家幫忙協助以下步驟：`,
    `1️⃣ 確認明細：請先幫我核對下方個人薪資明細是否正確。`,
    `2️⃣ LINE 直接回覆：確認無誤請直接在本聊天室回覆「確認薪資」；如有疑問請回覆「薪資疑問 您的說明」，系統會自動同步回後台！`,
    `3️⃣ 留意入帳：確認後我會安排做帳（再留意 Simpany 確認信件），預計會在 ${nextMonth}/5 前完成撥款，屆時再麻煩大家至帳戶確認是否入帳。`
  ].join('\n');
};

const safeCopyText = (text) => {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
};

const generateCourseOccurrenceList = (startDate, endDate, timeSlots) => {
  if (!startDate || !endDate || !Array.isArray(timeSlots) || timeSlots.length === 0) return [];
  const startD = parseLocalDate(startDate);
  const endD = parseLocalDate(endDate);
  if (isNaN(startD.getTime()) || isNaN(endD.getTime()) || startD > endD) return [];
  const list = [];
  let count = 0;
  for (let d = new Date(startD); d <= endD && count < 400; d.setDate(d.getDate() + 1)) {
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
          classLabel: String(slot.classLabel || '').trim(),
          slotIndex: idx
        });
      }
    });
  }
  return list;
};

const generateOnlineTermItems = (startDateStr, totalSessions, daySchedules, skipHolidays, holidayLookupFn) => {
  const targetCount = Math.max(1, Math.min(120, Number(totalSessions) || 1));
  const startD = parseLocalDate(startDateStr);
  if (isNaN(startD.getTime()) || !daySchedules) return [];
  const items = [];
  for (let step = 0; step < 400 && items.length < targetCount; step++) {
    const d = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate() + step);
    const dow = d.getDay();
    if (dow === 0) continue; // 週日預設不排課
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

const parseBulkHolidayText = (rawText, defaultName = '公休停課') => {
  const resultMap = {};
  const pad2 = (n) => String(parseInt(n, 10)).padStart(2, '0');
  const normDate = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
  String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(line => {
    const rangeRe = /(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})\s*(?:~|～|－|至|到|-)\s*(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})/;
    const rm = line.match(rangeRe);
    if (rm) {
      const startD = parseLocalDate(normDate(rm[1], rm[2], rm[3]));
      const endD = parseLocalDate(normDate(rm[4], rm[5], rm[6]));
      const restName = line.replace(rangeRe, '').replace(/^[\s,、:：-]+|[\s,、:：-]+$/g, '').trim() || defaultName;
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
    const singleRe = /(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})/g;
    const ms = [...line.matchAll(singleRe)];
    if (ms.length > 0) {
      const restName = line.replace(singleRe, '').replace(/^[\s,、:：-]+|[\s,、:：-]+$/g, '').trim() || defaultName;
      ms.forEach(m => {
        const dStr = normDate(m[1], m[2], m[3]);
        if (!isNaN(parseLocalDate(dStr).getTime())) {
          resultMap[dStr] = { date: dStr, name: restName };
        }
      });
    }
  });
  return Object.values(resultMap).sort((a, b) => a.date.localeCompare(b.date));
};

// 解析批次貼上的學員姓名清單（支援換行、逗號、頓號、Tab，並自動清除接龍編號與重複姓名）
const parseBulkStudentNames = (rawText) => {
  const seen = new Set();
  const names = [];
  String(rawText || '')
    .split(/[\r\n\t、，,;；]+/)
    .forEach(part => {
      const cleaned = part
        .replace(/\u3000/g, ' ')
        .trim()
        // 移除常見接龍編號與項目符號（如 "1. "、"2、"、"(3) "、"• "、"- "）
        .replace(/^(?:(?:\(\d+\)|（\d+）)\s*|\d+[.、)）\s\-–—]+|[•・▪●○◆◇▶★☆\-–—*+]\s*)+/, '')
        .trim();
      // 略過空白、純數字（如 Excel 序號欄）與本批重複姓名
      if (!cleaned || /^\d+$/.test(cleaned) || seen.has(cleaned)) return;
      seen.add(cleaned);
      names.push(cleaned);
    });
  return names;
};

// ==========================================
// 1.5 LINE 課程提醒通知常數、規則判定與文案產生器
// ==========================================
const DEFAULT_LINE_EQUIPMENTS = ['瑜珈墊', '彈力帶', '彈力球', '小啞鈴/寶特瓶', '毛巾', '瑜珈磚', '水壺', '無須器材'];
const DEFAULT_LINE_GREETINGS = [
  '大家晚上好～明天的課程預告來囉！',
  '大哥大姐下午好！😊',
  '大家早安～明天的運動時光準備好囉！',
  '各位同學大家好！明天的課程小提醒來囉～'
];
const DEFAULT_LINE_DRESS_PRESETS = [
  { label: '標準安全版', text: '請穿著好活動的運動服與運動鞋，避免牛仔褲、拖鞋及硬底鞋哦！' },
  { label: '瑜珈伸展版', text: '建議穿著透氣有彈性的衣褲，方便伸展與地面動作哦！' },
  { label: '戶外課程版', text: '請穿著吸汗運動服與防滑運動鞋，建議搭配帽子並加強防曬與補水！' },
  { label: '長輩班溫暖版', text: '請穿著寬鬆好伸展的衣褲與止滑運動鞋，記得不要穿牛仔褲或硬底鞋哦！' },
  { label: '簡潔俐落版', text: '請穿著輕便運動服裝與運動鞋。' }
];
const DEFAULT_LINE_TOPIC_PROMOS = {
  '肌力平衡': '一起來練習肌力與平衡，讓日常步伐更穩定、更有力量 😊',
  '核心瑜珈': '透過呼吸與核心控制，溫柔打開身體的空間與穩定度 🧘',
  '有氧燃脂': '跟著節奏動起來，流點汗讓精神與心肺一起充飽電 🔥',
  '伸展放鬆': '把累積的緊繃交給溫柔的伸展，讓身心回到輕鬆自在的狀態 ✨',
  '銀髮肌力': '用安全又有效率的肌力練習，存下每天輕鬆行動的本錢 💪'
};
const DEFAULT_LINE_CONFIG = {
  sendMode: 'push_teacher',
  autoSendTime: '18:00',
  gasWebAppUrl: '',
  adminReminderTime: '14:00',
  websiteUrl: '',
  defaultOnlineGreeting: '大家晚上好～明天的課程預告來囉！',
  defaultOnlineMeetFooter: '🔗 Google Meet 上課連結將於課前 10 分鐘發送至本群組，並保留於對話中方便點擊。邀請大家提早幾分鐘上線暖身，明天見囉！',
  defaultPhysicalGreeting: '大哥大姐下午好！😊',
  defaultPhysicalCarry: '毛巾、水壺',
  defaultPhysicalDress: '請穿著好活動的運動服與運動鞋，避免牛仔褲、拖鞋及硬底鞋哦！',
  defaultPhysicalClosing: '有任何問題都歡迎隨時在群組發問，老師們會馬上協助您～大哥大姐我們明天見囉！☺',
  defaultHolidayGreeting: '各位同學大家好！😊',
  defaultHolidayClosing: '休息的日子也別忘了適度伸展、多補充水分，祝大家順心平安～我們下堂課見！😊',
  greetings: DEFAULT_LINE_GREETINGS,
  equipments: DEFAULT_LINE_EQUIPMENTS,
  topicPromos: DEFAULT_LINE_TOPIC_PROMOS,
  projectOverrides: {},
  // 新增：同專案依「老師」個別設定器材／貼心攜帶／問候語／服裝／結尾語（key: `${courseId}__${teacherId}`）
  projectTeacherOverrides: {},
  // 新增：線上課專屬通知區（不需綁開課專案模組）
  onlineTeacherDefaults: {}, // key: `${teacherId}` -> { topic, promo, displayTime, equipments, greeting, extraNote, meetFooter }
  onlineWeeklyRules: {}      // key: `${dow}_${teacherId}` -> { topic, promo, displayTime, equipments, greeting, extraNote, meetFooter }
};

const hasAnyOverrideValue = (obj) => {
  if (!obj || typeof obj !== 'object') return false;
  return Object.values(obj).some(v => Array.isArray(v) ? v.length > 0 : Boolean(String(v || '').trim()));
};

const formatShortDateWithDay = (dateStr) => {
  const d = parseLocalDate(dateStr);
  return isNaN(d.getTime()) ? String(dateStr || '') : `${d.getMonth() + 1}/${d.getDate()}（${DAY_LABELS[d.getDay()]}）`;
};

const normalizeDisplayTimeRange = (raw) => String(raw || '').replace(/\s*[~～-]\s*/g, '–').trim();

const isOnlineCourseEvent = (ev, matchedCourse) =>
  String(ev?.reason || '').includes('線上') || matchedCourse?.projectTag === '線上課';

// 取得線上課專屬通知規則（優先順序：單堂設定 → 老師×星期幾規則 → 該老師通用預設 → 主題宣傳庫／全站預設）
const resolveOnlineNotificationFields = ({ ev, lineConfig, teacherId, teacherName, dow, scheduleTime, matchedCourse, extraNoteInput }) => {
  const weeklyKey = `${dow}_${teacherId}`;
  const weeklyRule = lineConfig.onlineWeeklyRules?.[weeklyKey] || {};
  const teacherDef = lineConfig.onlineTeacherDefaults?.[String(teacherId)] || {};
  const projOv = (matchedCourse && lineConfig.projectOverrides?.[matchedCourse.id]) || {};

  const hasWeeklyRule = hasAnyOverrideValue(weeklyRule);
  const hasTeacherDef = hasAnyOverrideValue(teacherDef);
  const evTopic = String(ev?.courseTopic || '').trim();
  const evPromo = String(ev?.coursePromo || '').trim();
  const evTime = String(ev?.displayTime || '').trim();
  const evEquips = Array.isArray(ev?.equipments) ? ev.equipments.filter(Boolean) : [];
  const hasEvOverride = Boolean(evTopic || evPromo || evTime || evEquips.length > 0);

  const ruleTopic = String(weeklyRule.topic || teacherDef.topic || '').trim();
  const fallbackReasonTopic = String(ev?.reason || '').replace(/線上(運動)?課?[-–—\s]*/g, '').trim();
  const topic = evTopic || ruleTopic || fallbackReasonTopic || '肌力平衡';

  const rulePromo = String(weeklyRule.promo || teacherDef.promo || '').trim();
  const isTopicChangedThisSession = Boolean(evTopic && ruleTopic && evTopic !== ruleTopic);
  const promo = evPromo
    || (!isTopicChangedThisSession && rulePromo ? rulePromo : '')
    || lineConfig.topicPromos?.[topic]
    || `一起來跟著${teacherName}動起來，讓身體更穩定、更有活力 😊`;

  const displayTime = evTime || String(weeklyRule.displayTime || teacherDef.displayTime || '').trim() || scheduleTime;
  const equipments = evEquips.length > 0
    ? evEquips
    : (Array.isArray(weeklyRule.equipments) && weeklyRule.equipments.length > 0)
      ? weeklyRule.equipments
      : (Array.isArray(teacherDef.equipments) && teacherDef.equipments.length > 0)
        ? teacherDef.equipments
        : [];

  const greeting = String(weeklyRule.greeting || teacherDef.greeting || projOv.greeting || lineConfig.defaultOnlineGreeting).trim();
  const meetFooter = String(weeklyRule.meetFooter || teacherDef.meetFooter || projOv.meetFooter || lineConfig.defaultOnlineMeetFooter).trim();
  const ruleExtraNote = String(weeklyRule.extraNote || teacherDef.extraNote || '').trim();
  const combinedExtraNote = [ruleExtraNote, String(extraNoteInput || '').trim()].filter(Boolean).join('\n');

  let sourceLabel = '';
  if (hasEvOverride) sourceLabel = '✏️ 單堂已客製';
  else if (hasWeeklyRule) sourceLabel = `🎯 週${DAY_LABELS[dow]}專屬模板`;
  else if (hasTeacherDef) sourceLabel = `🎯 ${teacherName}通用模板`;

  return {
    topic,
    promo,
    displayTime,
    equipments,
    greeting,
    meetFooter,
    ruleExtraNote,
    combinedExtraNote,
    sourceLabel,
    hasWeeklyRule,
    hasTeacherDef,
    hasEvOverride
  };
};

// 尋找該老師最近一次（優先同星期幾）填過主題／器材的線上課，方便一鍵套用上週內容
const findLastOnlineEventForTeacher = (events, courses, teacherId, currentDateStr, currentEventId) => {
  const curD = parseLocalDate(currentDateStr);
  const curDow = curD.getDay();
  const candidates = events.filter(ev => {
    if (!ev || ev.id === currentEventId || ev.type !== 'course') return false;
    if (String(ev.teacherId) !== String(teacherId)) return false;
    if (String(ev.date || '') >= String(currentDateStr || '')) return false;
    if (!isOnlineCourseEvent(ev, findMatchingCourse(courses, ev.reason))) return false;
    const hasTopic = Boolean(String(ev.courseTopic || '').trim());
    const hasPromo = Boolean(String(ev.coursePromo || '').trim());
    const hasEq = Array.isArray(ev.equipments) && ev.equipments.length > 0;
    return hasTopic || hasPromo || hasEq;
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)));

  if (candidates.length === 0) return null;
  const sameDowRecent = candidates.find(ev => {
    const diffDays = (curD - parseLocalDate(ev.date)) / 86400000;
    return parseLocalDate(ev.date).getDay() === curDow && diffDays <= 28;
  });
  return sameDowRecent || candidates[0];
};

const buildOnlineClassBubbleText = ({ dateStr, teacherName, displayTime, topic, promo, equipments, greeting, meetFooter, extraNote }) => {
  const lines = [
    String(greeting || DEFAULT_LINE_CONFIG.defaultOnlineGreeting).trim(),
    '',
    String(promo || `${teacherName}要來帶大家啦！一起輕鬆動一動，讓身體更穩定、更有活力 😊`).trim(),
    '',
    `📅 日期時間｜${formatShortDateWithDay(dateStr)} ${normalizeDisplayTimeRange(displayTime)}`,
    `👤 授課老師｜@${teacherName}${String(topic || '').trim() ? `（${String(topic).trim()}）` : ''}`,
    `🎒 準備器材｜${Array.isArray(equipments) && equipments.length > 0 ? equipments.join('、') : '無須器材'}`
  ];
  if (String(extraNote || '').trim()) {
    lines.push('', String(extraNote).trim());
  }
  lines.push('', '────────────', String(meetFooter || DEFAULT_LINE_CONFIG.defaultOnlineMeetFooter).trim());
  return lines.join('\n');
};

const buildPhysicalProjectBubbleText = ({ dateStr, title, greeting, sessions, carryItems, dressNote, closing, extraNote }) => {
  const lines = [
    `📣【${title}】`,
    '',
    String(greeting || DEFAULT_LINE_CONFIG.defaultPhysicalGreeting).trim(),
    `提醒各位同學，明天 ${formatShortDateWithDay(dateStr)} 的課程安排如下：`,
    ''
  ];
  const rawCarry = String(carryItems || '').trim();
  const baseCarryList = (rawCarry === '無' || rawCarry === '無須' || rawCarry === '無須攜帶' || rawCarry === '無須器材')
    ? []
    : rawCarry.split(/[、,，]/).map(x => x.trim()).filter(Boolean);
  const sessionEquipList = [];
  const distinctEquipSigs = new Set();

  sessions.forEach(s => {
    const usable = (Array.isArray(s.equipments) ? s.equipments : [])
      .map(x => String(x || '').trim())
      .filter(x => x && x !== '無須器材');
    distinctEquipSigs.add(usable.join('、'));
    usable.forEach(eq => {
      if (!sessionEquipList.includes(eq)) sessionEquipList.push(eq);
    });
  });

  // 多堂且每堂器材不相同時，保留各時段後方小括號區分
  const showEquipPerSession = sessions.length > 1 && distinctEquipSigs.size > 1;
  sessions.forEach(s => {
    const usable = (Array.isArray(s.equipments) ? s.equipments : [])
      .map(x => String(x || '').trim())
      .filter(x => x && x !== '無須器材');
    lines.push(
      `▪ ${normalizeDisplayTimeRange(s.displayTime)}${s.subLabel ? ` ${s.subLabel}` : ''}${showEquipPerSession && usable.length > 0 ? `（${usable.join('、')}）` : ''}`
    );
  });

  if (String(extraNote || '').trim()) lines.push('', String(extraNote).trim());
  lines.push('', '────────────');

  // 將單堂/該老師專屬器材自動去重合併進「貼心攜帶」
  const mergedCarry = [...baseCarryList];
  sessionEquipList.forEach(eq => {
    if (!mergedCarry.includes(eq)) mergedCarry.push(eq);
  });
  if (mergedCarry.length > 0) {
    lines.push(`🎒 貼心攜帶：${mergedCarry.join('、')}`);
  } else if (sessions.some(s => Array.isArray(s.equipments) && s.equipments.includes('無須器材')) || rawCarry === '無須器材' || rawCarry === '無') {
    lines.push(`🎒 貼心攜帶：無須器材`);
  }

  if (String(dressNote || '').trim()) lines.push(`👟 服裝提醒：${String(dressNote).trim()}`);
  if (String(closing || '').trim()) lines.push('', String(closing).trim());
  return lines.join('\n');
};

const buildHolidayCancelBubbleText = ({ dateStr, title, greeting, reason, extraNote, closing }) => {
  const lines = [
    `📣【${title}｜停課提醒】`,
    '',
    String(greeting || DEFAULT_LINE_CONFIG.defaultHolidayGreeting).trim(),
    `提醒各位同學，${formatShortDateWithDay(dateStr)} 因【${reason || '公休停課'}】，本次課程暫停一次哦！`
  ];
  if (String(extraNote || '').trim()) lines.push('', String(extraNote).trim());
  lines.push('', String(closing || DEFAULT_LINE_CONFIG.defaultHolidayClosing).trim());
  return lines.join('\n');
};

const buildTeacherOverviewBubbleText = ({ teacherName, dateStr, groups }) => {
  const numIcons = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
  const summaryLines = groups.map((g, i) => {
    const icon = numIcons[i] || `${i + 1}.`;
    if (g.isHolidayCancel) {
      return `${icon} ${g.shortName}：停課一次（${g.events?.[0]?.cancelReason || g.holidayName || '停課'}）`;
    }
    if (g.isOnline) {
      const timeStr = normalizeDisplayTimeRange(g.sessions[0]?.displayTime || '');
      return `${icon} 線上課：${timeStr}${g.sessions[0]?.topic ? `（${g.sessions[0].topic}）` : ''}`;
    }
    const startTimes = g.sessions.map(s => normalizeDisplayTimeRange(s.displayTime).split('–')[0].trim()).filter(Boolean).join('、');
    return `${icon} ${g.shortName}（實體）：${startTimes}（共 ${g.sessions.length} 堂）`;
  });
  return [
    `${teacherName}辛苦了！提醒您明天 ${formatShortDateWithDay(dateStr)} 的授課安排 ✨`,
    '',
    ...summaryLines,
    '',
    '👇 以下已為您分開整理好各班通知，請直接長按對應泡泡「轉傳」至該課程群組即可！若有異動請盡早通知團隊哦 😊'
  ].join('\n');
};

const splitTeacherBubblesIntoRequests = (overviewText, forwardBubbleTexts) => {
  const all = [overviewText, ...forwardBubbleTexts].filter(t => String(t || '').trim().length > 0);
  const chunks = [];
  for (let i = 0; i < all.length; i += 5) chunks.push(all.slice(i, i + 5));
  return chunks;
};

const buildTeacherBindingAnnouncementText = () => [
  '各位老師辛苦了！為了讓大家更方便收到明日上課提醒，並能直接一鍵長按轉傳給學生群組，請幫忙完成一次性 LINE 綁定 ✨',
  '',
  '1️⃣ 加入本官方帳號為好友：https://lin.ee/59XQNos',
  '2️⃣ 在聊天室直接傳送：綁定 您的名字',
  '   （例如：綁定 彥廷老師）',
  '3️⃣ 看到「✅ 綁定成功」就完成囉！',
  '',
  '💡 小技巧：之後只要隨時傳送「今日課表」或「明日課表」，系統就會免費整理好上課時間與轉傳文案給您哦！'
].join('\n');

// ==========================================
// 1.8 React 錯誤邊界保護（避免局部異常導致整個白畫面）
// ==========================================
class SectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: String(error?.message || '畫面載入異常') };
  }
  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl border border-rose-200 text-center space-y-3 my-8">
          <p className="text-sm font-black text-rose-700">此區塊發生暫時性顯示錯誤</p>
          <p className="text-xs text-slate-500 break-all">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            重新載入畫面
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ==========================================
// 2. 主應用程式 App
// ==========================================
export default function App() {
  const [fbUser, setFbUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('home');

  // Firebase 核心資料集合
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
  const [lineConfig, setLineConfig] = useState(DEFAULT_LINE_CONFIG);
  const [lineNotifyDrafts, setLineNotifyDrafts] = useState([]);
  const [lineNotifyLogs, setLineNotifyLogs] = useState([]);
  const [courseRosters, setCourseRosters] = useState([]);
  const [courseAttendance, setCourseAttendance] = useState([]);

  // 防連擊寫入 Firestore（大幅減少編輯模板時的寫入額度消耗）
  const lineSaveTimerRef = useRef(null);
  const latestLineConfigRef = useRef(DEFAULT_LINE_CONFIG);
  const isLineConfigDirtyRef = useRef(false);

  // 課表與月曆視圖狀態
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

  const [onlinePalette, setOnlinePalette] = useState({ courseName: '線上運動課', startTime: '09:00', endTime: '10:00' });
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

  // 開課專案、重訓與薪資篩選狀態
  const [courseFilterTag, setCourseFilterTag] = useState('ALL');
  const [courseShowArchived, setCourseShowArchived] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);
  const [courseDetailClassFilter, setCourseDetailClassFilter] = useState('ALL');
  const [attendanceSubTab, setAttendanceSubTab] = useState('rollcall'); // 'rollcall' | 'stats'
  const [attendanceCourseId, setAttendanceCourseId] = useState('');
  const [attendanceClassLabel, setAttendanceClassLabel] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(formatDateLocal(new Date()));
  const [attendanceDraftRecords, setAttendanceDraftRecords] = useState({});
  const [attendanceDraftNote, setAttendanceDraftNote] = useState('');
  const [attendanceNewStudentName, setAttendanceNewStudentName] = useState('');
  const [attendanceShowArchived, setAttendanceShowArchived] = useState(false);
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
    timeSlots: [{ dayOfWeek: 1, startTime: '09:30', endTime: '11:00', teacherId: '', classLabel: '' }],
    excludeDates: [],
    autoSyncToSchedule: true,
    syncScope: 'future',
    hasCustomRate: false,
    customHourlyRate: 800,
    notes: '',
    archived: false
  });

  const [ptModal, setPtModal] = useState({
    isOpen: false, id: '', name: '', teacherId: '', sessionFee: 1200, defaultVenueFee: 300, totalSessions: 8, notes: '', sessions: []
  });

  const [selectedPayrollMonth, setSelectedPayrollMonth] = useState(getCurrentMonthStr());
  const [payrollFilterPerson, setPayrollFilterPerson] = useState('ALL');
  const [payrollFilterProject, setPayrollFilterProject] = useState('ALL');
  const [cat2SortBy, setCat2SortBy] = useState('teacher');
  const [statementModal, setStatementModal] = useState({ isOpen: false, personName: '' });
  const [debugModalOpen, setDebugModalOpen] = useState(false);
  const [debugCourseMapping, setDebugCourseMapping] = useState({});
  const [payrollModal, setPayrollModal] = useState({
    isOpen: false, id: '', month: getCurrentMonthStr(), category: '0', entryType: 'advance', payeeName: '', teacherId: '',
    amount: 0, handlerName: '高級管理員', description: '', hours: 0, projectTag: 'LOHAS', paidStatus: 'unpaid', selectedTemplateId: ''
  });
  const [templateModal, setTemplateModal] = useState({
    isOpen: false, id: '', category: '1', payeeName: '', teacherId: '', amount: 0, description: '', projectTag: 'LOHAS', autoGenerateMonthly: true
  });
  const [teacherNoteModal, setTeacherNoteModal] = useState({ isOpen: false, month: '', note: '' });

  // 系統管理表單狀態
  const [newTeacherForm, setNewTeacherForm] = useState({ name: '', email: '', defaultRate: 800, passcode: '' });
  const [newAdminForm, setNewAdminForm] = useState({ name: '', username: '', password: '', permissions: DEFAULT_SUB_ADMIN_PERMISSIONS });
  const [newHoliday, setNewHoliday] = useState({ startDate: formatDateLocal(new Date()), endDate: formatDateLocal(new Date()), name: '', clearExistingCourses: false });
  const [holidayInputMode, setHolidayInputMode] = useState('single');
  const [bulkHolidayText, setBulkHolidayText] = useState('');
  const [bulkHolidayDefaultName, setBulkHolidayDefaultName] = useState('國定假日停課');
  const [bulkHolidayClearCourses, setBulkHolidayClearCourses] = useState(false);
  const [adminBatch, setAdminBatch] = useState({
    teacherId: '', courseName: '', startDate: formatDateLocal(new Date()), endDate: formatDateLocal(new Date()),
    daysOfWeek: [1, 3], startTime: '09:00', endTime: '10:30', eventType: 'course', skipHolidays: true, note: ''
  });
  const [historyFilter, setHistoryFilter] = useState({ teacherId: '', type: '', search: '' });
  const [historyGroupBy, setHistoryGroupBy] = useState('teacher');
  const [historyShowArchived, setHistoryShowArchived] = useState(false);
  const [expandedHistoryKeys, setExpandedHistoryKeys] = useState({});
  const [selectedGroups, setSelectedGroups] = useState([]);

  // LINE 通知視圖狀態
  const [notifyDate, setNotifyDate] = useState(getTomorrowDateStr());
  const [notifySubTab, setNotifySubTab] = useState('preview'); // 'preview' | 'online' | 'templates' | 'bindings' | 'logs'
  const [notifyPreviewFilter, setNotifyPreviewFilter] = useState('all'); // 'all' | 'online' | 'physical'
  const [notifyApiSecret, setNotifyApiSecret] = useState(() => {
    try { return sessionStorage.getItem('lohas_notify_secret') || ''; } catch (e) { return ''; }
  });
  const [notifySendingKey, setNotifySendingKey] = useState('');
  const [notifyCustomTexts, setNotifyCustomTexts] = useState({});
  const [notifySkipGroups, setNotifySkipGroups] = useState({});
  const [notifyHolidayModeGroups, setNotifyHolidayModeGroups] = useState({});
  const [notifyExtraNotes, setNotifyExtraNotes] = useState({});
  const [notifySelectedProjectId, setNotifySelectedProjectId] = useState('');
  const [notifyProjectTeacherId, setNotifyProjectTeacherId] = useState('__shared__');
  const [notifyAddExtraTeacherId, setNotifyAddExtraTeacherId] = useState('');
  const [notifyProjEquipInput, setNotifyProjEquipInput] = useState('');
  const [notifyOnlineTeacherId, setNotifyOnlineTeacherId] = useState('');
  const [notifyOnlineWeekday, setNotifyOnlineWeekday] = useState('default'); // 'default' | 1..6
  const [notifyOnlineEquipInput, setNotifyOnlineEquipInput] = useState('');
  const [newEquipTag, setNewEquipTag] = useState('');
  const [newGreetingText, setNewGreetingText] = useState('');
  const [newTopicForm, setNewTopicForm] = useState({ name: '', promo: '' });
  const [notifyEventEditModal, setNotifyEventEditModal] = useState({
    isOpen: false,
    event: null,
    isOnline: false,
    courseId: '',
    courseName: '',
    teacherId: '',
    teacherName: '',
    displayTime: '',
    courseTopic: '',
    coursePromo: '',
    equipments: [],
    extraEquip: '',
    note: '',
    saveAsDefault: false
  });

  // 通用與編輯 Modals 狀態
  const [dialog, setDialog] = useState({ isOpen: false, type: 'alert', message: '', copyText: '', onConfirm: null });
  const [addModal, setAddModal] = useState({
    isOpen: false, date: '', teacherId: '', startIdx: 0, endIdx: 0, eventType: 'course', reason: '', isRepeat: false, endDate: '', note: ''
  });
  const [calendarAddModal, setCalendarAddModal] = useState({
    isOpen: false, date: '', teacherId: '', reason: '線上運動課', startTime: '09:00', endTime: '10:00', eventType: 'course', isRepeat: false, endDate: '', note: ''
  });
  const [adminEditModal, setAdminEditModal] = useState({
    isOpen: false, group: null, teacherId: '', reason: '', startTime: '', endTime: '', daysOfWeek: [], startDate: '', endDate: '',
    type: 'course', createdBy: '', note: '', isSubstitute: false, substituteTeacherId: '', displayTime: '', courseTopic: '', equipments: [], extraEquip: ''
  });
  const [teacherEditModal, setTeacherEditModal] = useState({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '', lineUserId: '' });
  const [adminAccountModal, setAdminAccountModal] = useState({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS });
  const [teacherLoginModal, setTeacherLoginModal] = useState({ isOpen: false, teacher: null, password: '', error: '' });

  // ==========================================
  // 3. Firebase 認證與資料即時監聽
  // ==========================================
  useEffect(() => {
    signInAnonymously(auth).catch(e => {
      console.error('Auth error:', e);
      setIsLoading(false);
    });
    return onAuthStateChanged(auth, setFbUser);
  }, []);

  useEffect(() => {
    latestLineConfigRef.current = lineConfig;
  }, [lineConfig]);

  useEffect(() => () => {
    if (lineSaveTimerRef.current) {
      clearTimeout(lineSaveTimerRef.current);
      if (isLineConfigDirtyRef.current) {
        setDoc(doc(db, 'settings', 'line_notify_config'), latestLineConfigRef.current).catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    if (!fbUser) return;
    const onErr = (label) => (err) => {
      console.error(`Snapshot ${label}:`, err);
      setIsLoading(false);
    };
    const unsubs = [
      onSnapshot(collection(db, 'teachers'), snap => {
        if (snap.empty) {
          INITIAL_TEACHERS.forEach(t => setDoc(doc(db, 'teachers', String(t.id)), t));
          setTeachers(INITIAL_TEACHERS);
        } else {
          setTeachers(snap.docs.map(d => d.data()));
        }
        setIsLoading(false);
      }, onErr('teachers')),
      onSnapshot(collection(db, 'admins'), snap => {
        if (snap.empty) {
          INITIAL_ADMINS.forEach(a => setDoc(doc(db, 'admins', String(a.id)), a));
          setAdmins(INITIAL_ADMINS);
        } else {
          setAdmins(snap.docs.map(d => d.data()));
        }
      }, onErr('admins')),
      onSnapshot(collection(db, 'events'), snap => setEvents(snap.docs.map(d => d.data())), onErr('events')),
      onSnapshot(collection(db, 'holidays'), snap => setCustomHolidays(snap.docs.map(d => d.data())), onErr('holidays')),
      onSnapshot(collection(db, 'courses'), snap => setCourses(snap.docs.map(d => d.data())), onErr('courses')),
      onSnapshot(collection(db, 'payroll_records'), snap => setPayrollRecords(snap.docs.map(d => d.data())), onErr('payroll_records')),
      onSnapshot(collection(db, 'payroll_confirmations'), snap => setPayrollConfirmations(snap.docs.map(d => d.data())), onErr('payroll_confirmations')),
      onSnapshot(collection(db, 'payroll_templates'), snap => setPayrollTemplates(snap.docs.map(d => d.data())), onErr('payroll_templates')),
      onSnapshot(collection(db, 'pt_groups'), snap => setPtGroups(snap.docs.map(d => d.data())), onErr('pt_groups')),
      onSnapshot(doc(db, 'settings', 'project_tags'), snap => {
        if (snap.exists() && Array.isArray(snap.data()?.tags) && snap.data().tags.length > 0) {
          setProjectTags(snap.data().tags);
        } else {
          setDoc(doc(db, 'settings', 'project_tags'), { tags: DEFAULT_PROJECT_TAGS });
          setProjectTags(DEFAULT_PROJECT_TAGS);
        }
      }, onErr('project_tags')),
      onSnapshot(doc(db, 'settings', 'payroll_autogen_log'), snap => {
        if (snap.exists()) setAutoGenLog(snap.data() || {});
      }, onErr('payroll_autogen_log')),
      onSnapshot(doc(db, 'settings', 'debug_dismissed_anomalies'), snap => {
        setDismissedAnomalyKeys(snap.exists() && Array.isArray(snap.data()?.keys) ? snap.data().keys : []);
      }, onErr('debug_dismissed_anomalies')),
      onSnapshot(doc(db, 'settings', 'line_notify_config'), snap => {
        if (snap.exists() && !lineSaveTimerRef.current) {
          const data = snap.data() || {};
          setLineConfig({
            ...DEFAULT_LINE_CONFIG,
            ...data,
            greetings: Array.isArray(data.greetings) && data.greetings.length > 0 ? data.greetings : DEFAULT_LINE_CONFIG.greetings,
            equipments: Array.isArray(data.equipments) && data.equipments.length > 0 ? data.equipments : DEFAULT_LINE_CONFIG.equipments,
            topicPromos: data.topicPromos && typeof data.topicPromos === 'object' ? { ...DEFAULT_LINE_CONFIG.topicPromos, ...data.topicPromos } : DEFAULT_LINE_CONFIG.topicPromos,
            projectOverrides: data.projectOverrides && typeof data.projectOverrides === 'object' ? data.projectOverrides : {},
            projectTeacherOverrides: data.projectTeacherOverrides && typeof data.projectTeacherOverrides === 'object' ? data.projectTeacherOverrides : {},
            onlineTeacherDefaults: data.onlineTeacherDefaults && typeof data.onlineTeacherDefaults === 'object' ? data.onlineTeacherDefaults : {},
            onlineWeeklyRules: data.onlineWeeklyRules && typeof data.onlineWeeklyRules === 'object' ? data.onlineWeeklyRules : {}
          });
        }
      }, onErr('line_notify_config')),
      onSnapshot(collection(db, 'line_notify_drafts'), snap => setLineNotifyDrafts(snap.docs.map(d => d.data())), onErr('line_notify_drafts')),
      onSnapshot(collection(db, 'line_notify_logs'), snap => setLineNotifyLogs(snap.docs.map(d => d.data())), onErr('line_notify_logs')),
      onSnapshot(collection(db, 'course_rosters'), snap => setCourseRosters(snap.docs.map(d => d.data())), onErr('course_rosters')),
      onSnapshot(collection(db, 'course_attendance'), snap => setCourseAttendance(snap.docs.map(d => d.data())), onErr('course_attendance'))
    ];
    return () => unsubs.forEach(fn => fn());
  }, [fbUser]);

  // 切換月份時自動產生固定薪資／代墊項目（每月每個樣板只會產生一次）
  useEffect(() => {
    if (!fbUser || currentUser?.role !== 'admin' || payrollTemplates.length === 0) return;
    const monthlyTemplates = payrollTemplates.filter(t => Boolean(t.autoGenerateMonthly));
    if (monthlyTemplates.length === 0) return;
    const generatedForMonth = Array.isArray(autoGenLog[selectedPayrollMonth]) ? autoGenLog[selectedPayrollMonth] : [];
    const toCreate = monthlyTemplates.filter(
      tpl => !generatedForMonth.includes(tpl.id) && !payrollRecords.some(r => r.month === selectedPayrollMonth && r.templateId === tpl.id)
    );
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

  // 切換點名專案／分班／日期時，自動載入已儲存的點名紀錄與課堂備註
  const activeRosterIdForSync = attendanceCourseId ? getRosterDocId(attendanceCourseId, attendanceClassLabel) : '';
  const activeAttDocForSync = activeRosterIdForSync
    ? courseAttendance.find(a => a.id === `${activeRosterIdForSync}__${attendanceDate}` || (a.rosterId === activeRosterIdForSync && a.date === attendanceDate))
    : null;
  const activeAttSig = activeAttDocForSync
    ? `${activeAttDocForSync.id}__${activeAttDocForSync.updatedAt || 0}`
    : `${activeRosterIdForSync}__${attendanceDate}__none`;

  useEffect(() => {
    if (!attendanceCourseId) {
      setAttendanceDraftRecords({});
      setAttendanceDraftNote('');
      return;
    }
    if (activeAttDocForSync) {
      setAttendanceDraftRecords(activeAttDocForSync.records && typeof activeAttDocForSync.records === 'object' ? { ...activeAttDocForSync.records } : {});
      setAttendanceDraftNote(String(activeAttDocForSync.note || ''));
    } else {
      setAttendanceDraftRecords({});
      setAttendanceDraftNote('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAttSig]);

  // 進入點名分頁時，若尚未選取專案或已無權限，自動預設為第一個可見專案／分班
  useEffect(() => {
    if (currentView !== 'attendance' || !currentUser) return;
    const isAdminNow = currentUser.role === 'admin';
    const myTid = String(currentUser.teacherId || '');
    const pool = courses.filter(c => (isAdminNow && attendanceShowArchived) ? Boolean(c.archived) : !Boolean(c.archived));
    const entries = pool.map(c => {
      const opts = getCourseClassOptions(c, events).filter(opt => {
        if (isAdminNow) return true;
        const inSlots = (Array.isArray(c.timeSlots) ? c.timeSlots : []).some(
          s => String(s.teacherId) === myTid && String(s.classLabel || '').trim() === opt.classLabel
        );
        const inEvents = events.some(ev => {
          if (!ev || ev.type !== 'course' || ev.isCancelled || String(ev.teacherId) !== myTid) return false;
          const m = findMatchingCourse(courses, ev.reason);
          return m && String(m.id) === String(c.id) && getEventClassLabel(ev, c) === opt.classLabel;
        });
        return inSlots || inEvents;
      });
      return { course: c, classOptions: opts };
    }).filter(e => e.classOptions.length > 0);

    if (entries.length === 0) {
      if (attendanceCourseId) {
        setAttendanceCourseId('');
        setAttendanceClassLabel('');
      }
      return;
    }
    const matchedEntry = entries.find(e => String(e.course.id) === String(attendanceCourseId));
    if (!matchedEntry) {
      setAttendanceCourseId(String(entries[0].course.id));
      setAttendanceClassLabel(entries[0].classOptions[0].classLabel);
    } else if (!matchedEntry.classOptions.some(o => o.classLabel === attendanceClassLabel)) {
      setAttendanceClassLabel(matchedEntry.classOptions[0].classLabel);
    }
  }, [currentView, currentUser, courses, events, attendanceShowArchived, attendanceCourseId, attendanceClassLabel]);

  // 通用通知與輔助工具（全面取代原生 alert / confirm）
  const showAlert = (message, copyText = '') =>
    setDialog({ isOpen: true, type: 'alert', message: String(message || ''), copyText: String(copyText || ''), onConfirm: null });
  const showConfirm = (message, onConfirm) =>
    setDialog({ isOpen: true, type: 'confirm', message: String(message || ''), copyText: '', onConfirm });
  const closeDialog = () =>
    setDialog({ isOpen: false, type: 'alert', message: '', copyText: '', onConfirm: null });

  const getHolidayName = (dateStr) =>
    customHolidays.find(h => String(h?.date || '') === String(dateStr))?.name || TAIWAN_HOLIDAYS[dateStr];

  const isEventLinkedToCourse = (ev, targetCourse) => {
    if (!ev || ev.type !== 'course' || !targetCourse) return false;
    const matched = findMatchingCourse(courses, ev.reason);
    if (matched) return String(matched.id) === String(targetCourse.id);
    const r = String(ev.reason || '').trim();
    const cName = String(targetCourse.name || '').trim();
    return Boolean(cName) && (r === cName || r.startsWith(`${cName}-`));
  };

  const handleDismissAnomalyKeys = async (keysToAdd) =>
    setDoc(doc(db, 'settings', 'debug_dismissed_anomalies'), {
      keys: Array.from(new Set([...dismissedAnomalyKeys, ...keysToAdd]))
    });

  const handleResetDismissedAnomaliesForMonth = async (monthStr) =>
    setDoc(doc(db, 'settings', 'debug_dismissed_anomalies'), {
      keys: dismissedAnomalyKeys.filter(k => !String(k).startsWith(`${monthStr}__`))
    });

  const handleSafeCopyWithPreview = (text, titleMsg) =>
    showAlert(
      safeCopyText(text)
        ? `${titleMsg}（已複製到剪貼簿，也可直接由下方文字框全選複製）`
        : `${titleMsg}（請直接從下方文字框全選複製）`,
      text
    );

  // ==========================================
  // 4. 排課與分組核心計算
  // ==========================================
  const groupedEvents = useMemo(() => {
    const groups = [];
    const processedBatchIds = new Set();
    [...events]
      .sort((a, b) => (b?.updatedAt || b?.createdAt || 0) - (a?.updatedAt || a?.createdAt || 0))
      .forEach(ev => {
        if (!ev) return;
        if (ev.batchId) {
          if (!processedBatchIds.has(ev.batchId)) {
            processedBatchIds.add(ev.batchId);
            const batchEvents = events
              .filter(e => e.batchId === ev.batchId)
              .sort((a, b) => String(a.date).localeCompare(String(b.date)));
            if (batchEvents.length > 0) {
              const first = batchEvents[0];
              const last = batchEvents[batchEvents.length - 1];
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
                daysOfWeek: Array.from(new Set(batchEvents.map(e => parseLocalDate(e.date).getDay()))),
                sortTime: first.createdAt || 0,
                updateTime: Math.max(...batchEvents.map(e => e.updatedAt || e.createdAt || 0)),
                createdBy: first.createdBy,
                note: String(first.note || ''),
                status: String(first.status || 'approved'),
                archived: batchEvents.every(e => Boolean(e.archived))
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
            daysOfWeek: [parseLocalDate(ev.date).getDay()],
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

  const submitBatchData = async (
    batchData,
    targetTeacherId,
    existingBatchId = null,
    existingCreatedAt = null,
    creatorInfo = null,
    existingEventId = null,
    isSingle = false,
    extraEventsForConflict = [],
    ignoreEventIds = null
  ) => {
    const { sMins, eMins, indices } = timeToSlotRange(batchData?.startTime, batchData?.endTime);
    if (sMins >= eMins || indices.length === 0) return { success: false, msg: '結束時間必須晚於開始時間。' };

    const startD = parseLocalDate(batchData?.startDate || formatDateLocal(new Date()));
    const endD = parseLocalDate(batchData?.endDate || formatDateLocal(new Date()));
    const newEvents = [];
    const conflicts = [];
    let overlapCount = 0;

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
      if (!daysOfWeek.includes(d.getDay())) continue;
      const dStr = formatDateLocal(d);
      if (excludeDates.includes(dStr) || (skipHolidays && getHolidayName(dStr))) continue;

      const conflictEv = allExistingEvents.find(ev => {
        if (String(ev?.teacherId || '') !== String(targetTeacherId) || String(ev?.date || '') !== dStr) return false;
        if (!(ev?.slotIndices || []).map(Number).some(idx => indices.includes(idx))) return false;
        if (existingBatchId) return String(ev?.batchId || '') !== String(existingBatchId);
        if (existingEventId) return String(ev?.id || '') !== String(existingEventId);
        return true;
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
        displayTime: String(batchData?.displayTime || '').trim(),
        courseTopic: String(batchData?.courseTopic || '').trim(),
        coursePromo: String(batchData?.coursePromo || '').trim(),
        equipments: Array.isArray(batchData?.equipments) ? batchData.equipments : [],
        isCancelled: Boolean(batchData?.isCancelled),
        cancelReason: String(batchData?.cancelReason || '').trim(),
        originalTeacherId: batchData?.originalTeacherId || null,
        originalNote: batchData?.originalNote || '',
        createdBy,
        createdAt: creationTime,
        updatedAt: currentTime,
        archived: false
      });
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
      for (const old of events.filter(e => e.batchId === existingBatchId)) {
        await deleteDoc(doc(db, 'events', old.id));
      }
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
    const isAdminRole = currentUser?.role === 'admin';
    if (!isAdminRole && !(currentUser?.role === 'teacher' && String(currentUser?.teacherId) === String(teacherId))) return;
    const targetSlotNum = Number(slotIndex);
    const existing = events.find(
      e => String(e?.teacherId) === String(teacherId) &&
        String(e?.date) === String(dayDateStr) &&
        (e?.slotIndices || []).map(Number).includes(targetSlotNum)
    );
    if (existing) {
      const { startTime: rs, endTime: re } = getSlotStartEnd(existing.slotIndices);
      const groupFormat = {
        isBatch: false,
        id: existing.id,
        teacherId: existing.teacherId,
        type: existing.type,
        reason: existing.reason,
        date: existing.date,
        slotIndices: (existing.slotIndices || []).map(Number),
        events: [existing],
        daysOfWeek: [parseLocalDate(existing.date).getDay()],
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
        startTime: rs,
        endTime: re,
        daysOfWeek: groupFormat.daysOfWeek,
        startDate: String(existing.date || ''),
        endDate: String(existing.date || ''),
        type: existing.status === 'pending' ? 'pending' : String(existing.type || 'course'),
        createdBy: String(existing.createdBy || ''),
        note: String(existing.note || ''),
        isSubstitute: false,
        substituteTeacherId: '',
        displayTime: String(existing.displayTime || ''),
        courseTopic: String(existing.courseTopic || ''),
        equipments: Array.isArray(existing.equipments) ? [...existing.equipments] : [],
        extraEquip: ''
      });
      setSelection(null);
      return;
    }

    if (!selection || String(selection.date) !== String(dayDateStr) || String(selection.teacherId) !== String(teacherId)) {
      setSelection({ date: dayDateStr, teacherId, startIndex: targetSlotNum });
      return;
    }

    const start = Math.min(selection.startIndex, targetSlotNum);
    const end = Math.max(selection.startIndex, targetSlotNum);
    const indices = [];
    for (let i = start; i <= end; i++) indices.push(i);
    if (events.some(
      e => String(e?.teacherId) === String(teacherId) &&
        String(e?.date) === String(dayDateStr) &&
        (e?.slotIndices || []).map(Number).some(idx => indices.includes(idx))
    )) {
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
  };

  // ==========================================
  // 5. 薪資連動、階梯 Bonus、重訓與專案刪除引擎
  // ==========================================
  const syncMonthlyBonusForAllTeachers = async (targetMonth, baseRecordsSnapshot = null) => {
    const monthRecords = (baseRecordsSnapshot || payrollRecords).filter(r => r.month === targetMonth);
    const teacherMap = {};
    monthRecords.forEach(r => {
      if (r.category === '2' && !r.isAutoBonus) {
        if (!teacherMap[r.payeeName]) {
          teacherMap[r.payeeName] = { payeeName: r.payeeName, teacherId: r.teacherId || '', hours: 0, amount: 0 };
        }
        teacherMap[r.payeeName].hours += Number(r.hours) || 0;
        teacherMap[r.payeeName].amount += Number(r.amount) || 0;
      }
    });

    for (const bRec of monthRecords.filter(r => r.isAutoBonus)) {
      const stats = teacherMap[bRec.payeeName];
      if (!stats || getBonusRateByHours(stats.hours).rate <= 0) {
        await deleteDoc(doc(db, 'payroll_records', bRec.id));
      }
    }

    let cnt = 0;
    for (const key of Object.keys(teacherMap)) {
      const stats = teacherMap[key];
      const { rate, label, roundedHours } = getBonusRateByHours(stats.hours);
      if (rate > 0 && stats.amount > 0) {
        const bonusId = `pr_bonus_${targetMonth}_${stats.teacherId || key}`;
        await setDoc(doc(db, 'payroll_records', bonusId), {
          id: bonusId,
          month: targetMonth,
          category: '2',
          payeeName: stats.payeeName,
          teacherId: stats.teacherId,
          amount: Math.round(stats.amount * rate),
          handlerName: '系統自動計算',
          description: `🌟 月教課時數達標獎金 (${stats.hours.toFixed(1)} hr → 採計 ${roundedHours} hr，級距 ${label} × $${stats.amount.toLocaleString()})`,
          hours: 0,
          projectTag: 'LOHAS',
          paidStatus: 'unpaid',
          isAutoBonus: true,
          createdAt: Date.now()
        });
        cnt++;
      }
    }
    return cnt;
  };

  const handleSavePtGroup = async (e) => {
    e.preventDefault();
    if (!ptModal.name.trim() || !ptModal.teacherId) return showAlert('請填寫組別名稱並選擇負責教練。');
    const teacherName = teachers.find(t => String(t.id) === String(ptModal.teacherId))?.name || '未知教練';
    const groupId = ptModal.id || `pt_${Date.now()}`;
    const normalizedSessions = Array.from({ length: Math.max(1, Number(ptModal.totalSessions) || 1) }, (_, idx) => {
      const ex = ptModal.sessions[idx];
      return {
        index: idx + 1,
        date: ex?.date || '',
        hasVenueFee: ex ? Boolean(ex.hasVenueFee) : true,
        venueFee: ex !== undefined ? Number(ex.venueFee || 0) : Number(ptModal.defaultVenueFee || 0)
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
    for (const oldRec of payrollRecords.filter(r => r.ptGroupId === groupId)) {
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

    const mergedSnapshot = [...payrollRecords.filter(r => r.ptGroupId !== groupId), ...newRecords];
    for (const m of touchedMonths) await syncMonthlyBonusForAllTeachers(m, mergedSnapshot);
    setPtModal({ ...ptModal, isOpen: false });
    showAlert(`已儲存「${payload.name}」，並自動同步 ${normalizedSessions.filter(s => s.date).length} 堂已上課紀錄與場地費至教練薪資明細！`);
  };

  const handleConfirmDeleteCourse = async () => {
    const targetCourse = deleteCourseModal.course;
    if (!targetCourse) return;
    const courseName = String(targetCourse.name || '').trim();
    await deleteDoc(doc(db, 'courses', targetCourse.id));

    let deletedEventsCount = 0;
    let deletedPayrollCount = 0;
    if (deleteCourseModal.deleteEvents && courseName) {
      const linkedEvents = events.filter(ev => isEventLinkedToCourse(ev, targetCourse));
      for (const ev of linkedEvents) await deleteDoc(doc(db, 'events', ev.id));
      deletedEventsCount = linkedEvents.length;
    }

    if (deleteCourseModal.deletePayroll && courseName) {
      const normBase = normalizeCourseKey(courseName);
      const linkedPayroll = payrollRecords.filter(r => {
        if (r.category !== '2' || r.isAutoBonus || r.ptGroupId) return false;
        const title = String(r.description || '').split('(')[0].split('｜')[0].trim();
        return title === courseName || title.startsWith(`${courseName}-`) || (normBase.length >= 2 && normalizeCourseKey(title).startsWith(normBase));
      });
      const deletedIds = new Set(linkedPayroll.map(r => r.id));
      const touchedMonths = new Set();
      for (const rec of linkedPayroll) {
        touchedMonths.add(rec.month);
        await deleteDoc(doc(db, 'payroll_records', rec.id));
      }
      deletedPayrollCount = linkedPayroll.length;
      if (touchedMonths.size > 0) {
        const remaining = payrollRecords.filter(r => !deletedIds.has(r.id));
        for (const m of touchedMonths) await syncMonthlyBonusForAllTeachers(m, remaining);
      }
    }

    if (selectedCourseDetail?.id === targetCourse.id) setSelectedCourseDetail(null);
    if (courseModal.isOpen && courseModal.id === targetCourse.id) setCourseModal(p => ({ ...p, isOpen: false }));
    setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true });

    const parts = [`已刪除開課專案「${courseName}」`];
    if (deleteCourseModal.deleteEvents) parts.push(`同步刪除 ${deletedEventsCount} 堂課表排程`);
    if (deleteCourseModal.deletePayroll) parts.push(`同步移除 ${deletedPayrollCount} 筆薪資明細並重算 Bonus`);
    showAlert(`${parts.join('，')}。`);
  };

  // ==========================================
  // 6. 薪資結構彙整與全能對帳偵錯引擎
  // ==========================================
  const monthPayrollRecords = useMemo(() => payrollRecords.filter(r => {
    if (r.month !== selectedPayrollMonth) return false;
    if (currentUser?.role === 'teacher' && r.payeeName !== currentUser.name) return false;
    if (currentUser?.role === 'admin' && payrollFilterPerson !== 'ALL' && r.payeeName !== payrollFilterPerson) return false;
    if (payrollFilterProject !== 'ALL' && r.projectTag !== payrollFilterProject) return false;
    return true;
  }), [payrollRecords, selectedPayrollMonth, currentUser, payrollFilterPerson, payrollFilterProject]);

  const personSummaries = useMemo(() => {
    const map = {};
    teachers.forEach(t => {
      map[t.name] = {
        payeeName: t.name,
        teacherId: String(t.id),
        email: t.email || '',
        lineUserId: String(t.lineUserId || '').trim(),
        cat0AdvanceUnpaid: 0, cat0AdvancePaid: 0,
        cat0CollectUnpaid: 0, cat0CollectPaid: 0,
        cat0Unpaid: 0, cat0Paid: 0,
        cat1: 0, cat2Teaching: 0, cat2Bonus: 0, cat2: 0,
        totalHours: 0, pendingTotal: 0, records: []
      };
    });
    payrollRecords.filter(r => r.month === selectedPayrollMonth).forEach(r => {
      const name = r.payeeName || '未命名';
      if (!map[name]) {
        const matchedT = teachers.find(t => t.name === name || (r.teacherId && String(t.id) === String(r.teacherId)));
        map[name] = {
          payeeName: name,
          teacherId: r.teacherId || (matchedT ? String(matchedT.id) : ''),
          email: matchedT?.email || '',
          lineUserId: String(matchedT?.lineUserId || '').trim(),
          cat0AdvanceUnpaid: 0, cat0AdvancePaid: 0,
          cat0CollectUnpaid: 0, cat0CollectPaid: 0,
          cat0Unpaid: 0, cat0Paid: 0,
          cat1: 0, cat2Teaching: 0, cat2Bonus: 0, cat2: 0,
          totalHours: 0, pendingTotal: 0, records: []
        };
      }
      const amt = Number(r.amount) || 0;
      map[name].records.push(r);
      if (r.category === '0') {
        const isCol = isCollectionRecord(r);
        if (r.paidStatus === 'paid') {
          map[name].cat0Paid += amt;
          if (isCol) map[name].cat0CollectPaid += amt;
          else map[name].cat0AdvancePaid += amt;
        } else {
          map[name].cat0Unpaid += amt;
          if (isCol) map[name].cat0CollectUnpaid += amt;
          else map[name].cat0AdvanceUnpaid += amt;
        }
      } else if (r.category === '1') {
        map[name].cat1 += amt;
      } else if (r.category === '2') {
        map[name].cat2 += amt;
        if (r.isAutoBonus) map[name].cat2Bonus += amt;
        else {
          map[name].cat2Teaching += amt;
          map[name].totalHours += Number(r.hours) || 0;
        }
      }
    });
    return Object.values(map).map(item => ({
      ...item,
      isLineBound: Boolean(String(item.lineUserId || '').trim()),
      pendingTotal: item.cat0Unpaid + item.cat1 + item.cat2Teaching + item.cat2Bonus,
      bonusInfo: getBonusRateByHours(item.totalHours),
      confirmation: payrollConfirmations.find(
        c => c.month === selectedPayrollMonth && (c.payeeName === item.payeeName || (item.teacherId && String(c.teacherId || '') === String(item.teacherId)))
      ) || { status: 'none', note: '', sentAt: null, confirmedAt: null }
    }));
  }, [payrollRecords, selectedPayrollMonth, teachers, payrollConfirmations]);

  const reconciliationReport = useMemo(() => {
    const monthApprovedEvents = events.filter(
      ev => String(ev?.date || '').startsWith(selectedPayrollMonth) && ev?.type === 'course' && ev?.status === 'approved' && !ev?.isCancelled
    );
    const monthAllPayroll = payrollRecords.filter(r => r.month === selectedPayrollMonth);
    const ptGroupNameSet = new Set(ptGroups.map(g => normalizeCourseKey(g.name)));

    // 0. 同老師、同日期重複排課 / 重疊偵測
    const byTeacherDate = {};
    monthApprovedEvents.forEach(ev => {
      const k = `${ev.teacherId}__${ev.date}`;
      (byTeacherDate[k] = byTeacherDate[k] || []).push(ev);
    });
    const duplicateScheduleGroups = [];
    const redundantExactEventIds = [];
    Object.entries(byTeacherDate).forEach(([k, evList]) => {
      if (evList.length < 2) return;
      const seenSig = new Set();
      const overlapIds = new Set();
      const sorted = [...evList].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      sorted.forEach(ev => {
        const sig = `${normalizeCourseKey(ev.reason)}__${[...(ev.slotIndices || [])].map(Number).sort((a, b) => a - b).join(',')}`;
        if (seenSig.has(sig)) redundantExactEventIds.push(ev.id);
        else seenSig.add(sig);
      });
      for (let i = 0; i < sorted.length; i++) {
        for (let j = i + 1; j < sorted.length; j++) {
          if ((sorted[i].slotIndices || []).map(Number).some(idx => (sorted[j].slotIndices || []).map(Number).includes(idx))) {
            overlapIds.add(sorted[i].id);
            overlapIds.add(sorted[j].id);
          }
        }
      }
      if (overlapIds.size > 0) {
        const [teacherId, date] = k.split('__');
        duplicateScheduleGroups.push({
          key: k,
          teacherId,
          date,
          teacherName: teachers.find(t => String(t.id) === String(teacherId))?.name || '未知老師',
          items: sorted.filter(ev => overlapIds.has(ev.id)).map(ev => ({ event: ev, ...getSlotStartEnd(ev.slotIndices) }))
        });
      }
    });

    // 全期間（跨所有月份）殘留未建檔課程清理
    const orphanMap = {};
    events.filter(ev => ev?.type === 'course').forEach(ev => {
      const cName = String(ev.reason || '').trim();
      if (
        !cName ||
        cName.includes('線上') ||
        cName.includes('重訓') ||
        cName.toUpperCase().includes('PT') ||
        findMatchingCourse(courses, cName) ||
        ptGroupNameSet.has(normalizeCourseKey(cName))
      ) return;
      if (!orphanMap[cName]) {
        orphanMap[cName] = { courseName: cName, eventIds: [], teacherNames: new Set(), minDate: ev.date, maxDate: ev.date };
      }
      orphanMap[cName].eventIds.push(ev.id);
      if (ev.date < orphanMap[cName].minDate) orphanMap[cName].minDate = ev.date;
      if (ev.date > orphanMap[cName].maxDate) orphanMap[cName].maxDate = ev.date;
      orphanMap[cName].teacherNames.add(teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未知老師');
    });
    const allPeriodOrphanGroups = Object.values(orphanMap)
      .map(o => ({ ...o, teacherList: Array.from(o.teacherNames) }))
      .sort((a, b) => b.eventIds.length - a.eventIds.length);

    // 1. 教練時數 / 重訓堂數差異
    const teacherDiffs = [];
    teachers.forEach(t => {
      const tId = String(t.id);
      const schedHours = monthApprovedEvents
        .filter(ev => String(ev.teacherId) === tId)
        .reduce((s, ev) => s + ((ev.slotIndices || []).length * 0.5), 0);
      const tPtSessions = ptGroups
        .filter(g => String(g.teacherId) === tId)
        .reduce((s, g) => s + (Array.isArray(g.sessions) ? g.sessions.filter(x => String(x.date || '').startsWith(selectedPayrollMonth)).length : 0), 0);
      const tPayroll = monthAllPayroll.filter(r => r.payeeName === t.name || String(r.teacherId) === tId);
      const payrollSchedHours = tPayroll.filter(r => r.category === '2' && r.isFromSchedule).reduce((s, r) => s + (Number(r.hours) || 0), 0);
      const payrollPtSessions = tPayroll.filter(r => r.category === '2' && Boolean(r.ptGroupId)).length;
      const schedDiff = Number((schedHours - payrollSchedHours).toFixed(1));
      const ptDiff = tPtSessions - payrollPtSessions;
      if (Math.abs(schedDiff) > 0.01 || ptDiff !== 0) {
        teacherDiffs.push({ teacherId: tId, teacherName: t.name, schedHours, payrollSchedHours, schedDiff, tPtSessions, payrollPtSessions, ptDiff });
      }
    });

    // 2. 本月未對應到專案的課程
    const unmatchedMap = {};
    monthApprovedEvents.forEach(ev => {
      const cName = String(ev.reason || '一般課程').trim();
      if (cName.includes('線上') || findMatchingCourse(courses, cName) || ptGroupNameSet.has(normalizeCourseKey(cName))) return;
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
      unmatchedMap[cName].teacherNames.add(teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未知老師');
    });
    const unmatchedScheduleGroups = Object.values(unmatchedMap).map(i => ({ ...i, teacherList: Array.from(i.teacherNames) }));

    // 3. 薪資明細未分類
    const uncategorizedPayroll = monthAllPayroll.filter(
      r => !r.projectTag || r.projectTag === '未分類' || (!projectTags.includes(r.projectTag) && !['線上課', '重訓'].includes(r.projectTag))
    );

    // 4. 同專案單堂時數不一致
    const courseEventsMap = {};
    monthApprovedEvents.forEach(ev => {
      const cn = String(ev.reason || '一般課程').trim();
      (courseEventsMap[cn] = courseEventsMap[cn] || []).push(ev);
    });
    const durationAnomalies = [];
    let dismissedDurationCount = 0;
    Object.entries(courseEventsMap).forEach(([courseName, evList]) => {
      const mc = findMatchingCourse(courses, courseName);
      const cfgDurs = new Set();
      if (mc && Array.isArray(mc.timeSlots)) {
        mc.timeSlots.forEach(slot => {
          const { indices } = timeToSlotRange(slot.startTime, slot.endTime);
          if (indices.length > 0) cfgDurs.add(indices.length * 0.5);
        });
      }
      const durCnt = {};
      const sessionsWithInfo = evList.map(ev => {
        const info = getSlotStartEnd(ev.slotIndices);
        durCnt[info.hours] = (durCnt[info.hours] || 0) + 1;
        return { event: ev, date: ev.date, teacherName: teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未知老師', ...info };
      }).sort((a, b) => String(a.date).localeCompare(String(b.date)));

      const distinct = Object.keys(durCnt).map(Number).sort((a, b) => a - b);
      if (distinct.length > 1 || (cfgDurs.size > 0 && distinct.some(d => !cfgDurs.has(d)))) {
        let expected = Array.from(cfgDurs).sort((a, b) => a - b);
        if (expected.length === 0) {
          let mode = distinct[0];
          let maxC = -1;
          distinct.forEach(d => {
            if ((durCnt[d] || 0) > maxC) { maxC = durCnt[d]; mode = d; }
          });
          expected = [mode];
        }
        const rawOut = sessionsWithInfo.filter(s => !expected.includes(s.hours));
        const activeOut = rawOut.filter(s => !dismissedAnomalyKeys.includes(`${selectedPayrollMonth}__${s.event.id}__${s.hours}`));
        dismissedDurationCount += (rawOut.length - activeOut.length);
        if (activeOut.length > 0) {
          durationAnomalies.push({
            courseName,
            expectedHoursList: expected,
            distinctDurations: distinct,
            totalSessions: sessionsWithInfo.length,
            outlierSessions: activeOut,
            allSessions: sessionsWithInfo
          });
        }
      }
    });

    const criticalUnmatchedCount = unmatchedScheduleGroups.filter(g => !g.isOnlineHint && !g.isPtHint).length;
    return {
      duplicateScheduleGroups,
      redundantExactEventIds,
      allPeriodOrphanGroups,
      unmatchedScheduleGroups,
      uncategorizedPayroll,
      teacherDiffs,
      durationAnomalies,
      dismissedDurationCount,
      totalIssueCount: duplicateScheduleGroups.length + allPeriodOrphanGroups.length + criticalUnmatchedCount + uncategorizedPayroll.length + teacherDiffs.length + durationAnomalies.length
    };
  }, [events, courses, payrollRecords, ptGroups, teachers, projectTags, selectedPayrollMonth, dismissedAnomalyKeys]);

  const handleCleanExactDuplicateEvents = async () => {
    const ids = reconciliationReport.redundantExactEventIds;
    if (ids.length === 0) return showAlert('目前沒有完全重複的排課紀錄需要清除。');
    for (const id of ids) await deleteDoc(doc(db, 'events', id));
    showAlert(`已自動清除 ${ids.length} 筆重複排課紀錄！\n請接著點擊「從本月課表結算教課費 & Bonus」重新更新正確時數。`);
  };

  const handleAutoSyncPayrollFromSchedule = async () => {
    const monthEvents = events.filter(
      ev => String(ev?.date || '').startsWith(selectedPayrollMonth) && ev?.type === 'course' && ev?.status === 'approved' && !ev?.isCancelled
    );
    if (monthEvents.length === 0) return showAlert(`${selectedPayrollMonth} 月份目前沒有已核准的上課排程可供結算。`);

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
    const oldIds = new Set(oldScheduleRecords.map(r => r.id));
    for (const oldRec of oldScheduleRecords) await deleteDoc(doc(db, 'payroll_records', oldRec.id));

    const grouped = {};
    monthEvents.forEach(ev => {
      const t = teachers.find(x => String(x.id) === String(ev.teacherId));
      const tName = t?.name || '未知老師';
      const cName = String(ev.reason || '一般課程').trim();
      const key = `${ev.teacherId}__${cName}`;
      const mc = findMatchingCourse(courses, cName);
      const isPt = ptGroups.some(g => normalizeCourseKey(g.name) === normalizeCourseKey(cName)) || cName.includes('重訓') || cName.toUpperCase().includes('PT');
      const rate = (mc && mc.hasCustomRate) ? (Number(mc.customHourlyRate) || 800) : (Number(t?.defaultRate) || 800);
      const tag = mc?.projectTag ? mc.projectTag : (isPt ? '重訓' : (cName.includes('線上') ? '線上課' : '未分類'));
      if (!grouped[key]) {
        grouped[key] = { teacherId: String(ev.teacherId), teacherName: tName, courseName: cName, projectTag: tag, hourlyRate: rate, totalHours: 0, dates: [] };
      }
      grouped[key].totalHours += ((ev.slotIndices || []).length) * 0.5;
      grouped[key].dates.push(String(ev.date || '').slice(5).replace('-', '/'));
    });

    const newRecs = [];
    for (const key of Object.keys(grouped)) {
      const g = grouped[key];
      const recId = `pr_sched_${selectedPayrollMonth}_${g.teacherId}_${g.courseName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '')}`;
      const rec = {
        id: recId,
        month: selectedPayrollMonth,
        category: '2',
        payeeName: g.teacherName,
        teacherId: g.teacherId,
        amount: Math.round(g.totalHours * g.hourlyRate),
        handlerName: '課表自動結算',
        description: `${g.courseName} (${g.dates.sort().join(', ')})｜$${g.hourlyRate}/hr × ${g.totalHours}hr`,
        hours: g.totalHours,
        projectTag: g.projectTag,
        paidStatus: 'unpaid',
        isFromSchedule: true,
        createdAt: Date.now()
      };
      await setDoc(doc(db, 'payroll_records', recId), rec);
      newRecs.push(rec);
    }

    const bonusCount = await syncMonthlyBonusForAllTeachers(
      selectedPayrollMonth,
      [...payrollRecords.filter(r => !oldIds.has(r.id) && !newRecs.some(nr => nr.id === r.id)), ...newRecs]
    );
    const warns = [];
    if (reconciliationReport.duplicateScheduleGroups.length > 0) warns.push(`偵測到 ${reconciliationReport.duplicateScheduleGroups.length} 天有重複排課`);
    if (reconciliationReport.durationAnomalies.length > 0) warns.push(`偵測到 ${reconciliationReport.durationAnomalies.length} 個專案單堂時數不一致`);
    showAlert(
      `已完成 ${selectedPayrollMonth} 教課費結算！清理 ${oldScheduleRecords.length} 筆舊紀錄、更新 ${newRecs.length} 筆教課明細，同步核算 ${bonusCount} 位達標老師的 Bonus。` +
      (warns.length ? `\n\n⚠️ 注意：${warns.join('、')}，建議開啟「對帳與未分類偵錯」確認！` : '')
    );
  };

  const buildPersonalStatementText = (s) => {
    const unpaid0 = s.records.filter(r => r.category === '0' && r.paidStatus !== 'paid');
    const paid0 = s.records.filter(r => r.category === '0' && r.paidStatus === 'paid');
    const c1 = s.records.filter(r => r.category === '1');
    const c2T = s.records.filter(r => r.category === '2' && !r.isAutoBonus);
    const c2B = s.records.filter(r => r.category === '2' && Boolean(r.isAutoBonus));
    return [
      buildSalaryAnnouncementText(selectedPayrollMonth),
      '',
      '====================================',
      `【${s.payeeName} 老師｜${selectedPayrollMonth} 個人薪資明細】`,
      '------------------------------------',
      `■ 0. 代墊 / 代收（計入本次撥款淨額）：${formatSignedCurrency(s.cat0Unpaid)}（代墊 ${formatSignedCurrency(s.cat0AdvanceUnpaid)} / 代收 ${formatSignedCurrency(s.cat0CollectUnpaid)}）`,
      ...(unpaid0.length ? unpaid0.map(r => {
        const isCol = isCollectionRecord(r);
        return `  • [${isCol ? '代收 -' : '代墊 +'}] ${r.description}：${formatSignedCurrency(r.amount)}`;
      }) : ['  （無）']),
      ...(paid0.length ? [
        '',
        `■ 0-已結清. 已先發放代墊 / 已繳回代收（不重複計入本次撥款）：${formatSignedCurrency(s.cat0Paid)}`,
        ...paid0.map(r => {
          const isCol = isCollectionRecord(r);
          return `  ✓ [${isCol ? '已繳回代收' : '已發放代墊'}] ${r.description}：${formatSignedCurrency(r.amount)}`;
        })
      ] : []),
      '',
      `■ 1. 行政與專案費用：$${s.cat1.toLocaleString()}`,
      ...(c1.length ? c1.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      '',
      `■ 2. 教課鐘點費用：$${s.cat2Teaching.toLocaleString()}（本月累計 ${s.totalHours.toFixed(1)} hr）`,
      ...(c2T.length ? c2T.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      '',
      `■ 🌟 階梯時數達標 Bonus 獎金：$${s.cat2Bonus.toLocaleString()}（獎金級距 ${s.bonusInfo.label}）`,
      ...(c2B.length ? c2B.map(r => `  • ${r.description}：$${Number(r.amount).toLocaleString()}`) : ['  （無）']),
      '------------------------------------',
      `💰 本月實際待撥款總金額：$${s.pendingTotal.toLocaleString()}`,
      '===================================='
    ].join('\n');
  };

  // ==========================================
  // 6.5 LINE 課程提醒通知多泡泡分組與推播邏輯
  //     （支援「線上課專屬區」＋「同專案依老師個別器材／提醒」）
  // ==========================================
  const notifyHolidayName = getHolidayName(notifyDate);
  const notifyPendingEvents = useMemo(
    () => events.filter(ev => ev?.date === notifyDate && ev?.status === 'pending'),
    [events, notifyDate]
  );

  const notifyTeacherBundles = useMemo(() => {
    const dayApproved = events
      .filter(ev => ev?.date === notifyDate && ev?.type === 'course' && ev?.status === 'approved')
      .sort((a, b) => Number(a.slotIndices?.[0] ?? 0) - Number(b.slotIndices?.[0] ?? 0));
    const byTeacher = {};
    dayApproved.forEach(ev => {
      const tId = String(ev.teacherId || '');
      (byTeacher[tId] = byTeacher[tId] || []).push(ev);
    });
    const dow = parseLocalDate(notifyDate).getDay();
    const dowLabel = DAY_LABELS[dow] || '';

    return Object.keys(byTeacher).sort((a, b) => {
      const iA = teachers.findIndex(t => String(t.id) === a);
      const iB = teachers.findIndex(t => String(t.id) === b);
      return (iA === -1 ? 999 : iA) - (iB === -1 ? 999 : iB);
    }).map(teacherId => {
      const teacher = teachers.find(t => String(t.id) === teacherId) || { id: teacherId, name: '未指派老師', lineUserId: '' };
      const teacherName = String(teacher.name || '未指派老師');
      const forwardGroups = [];
      const physicalGroupMap = {};

      byTeacher[teacherId].forEach(ev => {
        const mc = findMatchingCourse(courses, ev.reason);
        const { startTime, endTime } = getSlotStartEnd(ev.slotIndices);
        const scheduleTime = `${startTime}–${endTime}`;

        if (isOnlineCourseEvent(ev, mc)) {
          const bubbleKey = `online_${ev.id}`;
          const stateKey = `${notifyDate}_${teacherId}_${bubbleKey}`;
          const resolved = resolveOnlineNotificationFields({
            ev,
            lineConfig,
            teacherId,
            teacherName,
            dow,
            scheduleTime,
            matchedCourse: mc,
            extraNoteInput: notifyExtraNotes[stateKey] || ''
          });
          const lastOnlineEv = findLastOnlineEventForTeacher(events, courses, teacherId, notifyDate, ev.id);

          const isHolidayCancel = notifyHolidayModeGroups[stateKey] !== undefined
            ? Boolean(notifyHolidayModeGroups[stateKey])
            : Boolean(ev.isCancelled);
          const defaultTitle = ev.reason || '線上課';
          const defaultText = isHolidayCancel
            ? buildHolidayCancelBubbleText({
                dateStr: notifyDate,
                title: defaultTitle,
                greeting: lineConfig.defaultHolidayGreeting,
                reason: ev.cancelReason || notifyHolidayName || '公休停課',
                extraNote: notifyExtraNotes[stateKey] || '',
                closing: lineConfig.defaultHolidayClosing
              })
            : buildOnlineClassBubbleText({
                dateStr: notifyDate,
                teacherName,
                displayTime: resolved.displayTime,
                topic: resolved.topic,
                promo: resolved.promo,
                equipments: resolved.equipments,
                greeting: resolved.greeting,
                meetFooter: resolved.meetFooter,
                extraNote: resolved.combinedExtraNote
              });

          forwardGroups.push({
            bubbleKey,
            stateKey,
            isOnline: true,
            isHolidayCancel,
            holidayName: notifyHolidayName || '',
            courseId: mc?.id || '',
            shortName: '線上課',
            title: defaultTitle,
            events: [ev],
            sourceBadge: resolved.sourceLabel,
            hasTeacherOverride: resolved.hasWeeklyRule || resolved.hasTeacherDef,
            lastOnlineEv,
            sessions: [{
              event: ev,
              displayTime: resolved.displayTime,
              equipments: resolved.equipments,
              topic: resolved.topic,
              promo: resolved.promo,
              subLabel: ''
            }],
            defaultText,
            hasCustomText: notifyCustomTexts[stateKey] !== undefined,
            finalText: notifyCustomTexts[stateKey] !== undefined ? notifyCustomTexts[stateKey] : defaultText,
            isSkipped: Boolean(notifySkipGroups[stateKey])
          });
        } else {
          const gk = mc ? `course_${mc.id}` : `raw_${normalizeCourseKey(ev.reason)}`;
          const projOv = (mc && lineConfig.projectOverrides?.[mc.id]) || {};
          const teacherOv = (mc && lineConfig.projectTeacherOverrides?.[`${mc.id}__${teacherId}`]) || {};
          const defaultTeacherEquips = (Array.isArray(teacherOv.equipments) && teacherOv.equipments.length > 0)
            ? teacherOv.equipments
            : (Array.isArray(projOv.equipments) && projOv.equipments.length > 0)
              ? projOv.equipments
              : [];

          const displayTime = String(ev.displayTime || '').trim() || scheduleTime;
          const evEquips = Array.isArray(ev.equipments) ? ev.equipments.filter(Boolean) : [];
          const resolvedEquips = evEquips.length > 0 ? evEquips : defaultTeacherEquips;

          if (!physicalGroupMap[gk]) {
            physicalGroupMap[gk] = {
              groupKey: gk,
              matchedCourse: mc,
              projOv,
              teacherOv,
              baseName: mc?.name || String(ev.reason || '實體課程').replace(/[-–—][A-Za-z0-9]+$/, '').trim(),
              sessions: [],
              events: []
            };
          }
          const bc = physicalGroupMap[gk].baseName;
          const rr = String(ev.reason || '').trim();
          const subLabel = rr.startsWith(`${bc}-`) ? rr.slice(bc.length + 1) : (rr !== bc && rr.startsWith(bc) ? rr.slice(bc.length).trim() : '');
          physicalGroupMap[gk].sessions.push({
            event: ev,
            displayTime,
            equipments: resolvedEquips,
            topic: ev.courseTopic || '',
            promo: '',
            subLabel
          });
          physicalGroupMap[gk].events.push(ev);
        }
      });

      Object.values(physicalGroupMap).forEach(pg => {
        const ov = pg.projOv || {};
        const tOv = pg.teacherOv || {};
        const hasTeacherCustom = hasAnyOverrideValue(tOv);
        const bubbleKey = `phys_${pg.groupKey}`;
        const stateKey = `${notifyDate}_${teacherId}_${bubbleKey}`;
        const isHolidayCancel = notifyHolidayModeGroups[stateKey] !== undefined
          ? Boolean(notifyHolidayModeGroups[stateKey])
          : (pg.events.length > 0 && pg.events.every(ev => Boolean(ev.isCancelled)));

        const resolvedTitle = String(tOv.title || '').trim() || String(ov.title || '').trim() || `週${dowLabel}${pg.baseName}課程提醒`;
        const resolvedGreeting = String(tOv.greeting || '').trim() || String(ov.greeting || '').trim() || lineConfig.defaultPhysicalGreeting;
        const resolvedCarry = String(tOv.carryItems || '').trim()
          ? tOv.carryItems
          : (String(ov.carryItems || '').trim() ? ov.carryItems : lineConfig.defaultPhysicalCarry);
        const resolvedDress = String(tOv.dressNote || '').trim() || String(ov.dressNote || '').trim() || lineConfig.defaultPhysicalDress;
        const resolvedClosing = String(tOv.closing || '').trim() || String(ov.closing || '').trim() || lineConfig.defaultPhysicalClosing;

        const defaultText = isHolidayCancel
          ? buildHolidayCancelBubbleText({
              dateStr: notifyDate,
              title: resolvedTitle,
              greeting: lineConfig.defaultHolidayGreeting,
              reason: pg.events.find(ev => ev.cancelReason)?.cancelReason || notifyHolidayName || '公休停課',
              extraNote: notifyExtraNotes[stateKey] || '',
              closing: lineConfig.defaultHolidayClosing
            })
          : buildPhysicalProjectBubbleText({
              dateStr: notifyDate,
              title: resolvedTitle,
              greeting: resolvedGreeting,
              sessions: pg.sessions,
              carryItems: resolvedCarry,
              dressNote: resolvedDress,
              closing: resolvedClosing,
              extraNote: notifyExtraNotes[stateKey] || ''
            });

        forwardGroups.push({
          bubbleKey,
          stateKey,
          isOnline: false,
          isHolidayCancel,
          holidayName: notifyHolidayName || '',
          courseId: pg.matchedCourse?.id || '',
          shortName: pg.baseName,
          title: resolvedTitle,
          events: pg.events,
          sourceBadge: hasTeacherCustom ? `👤 ${teacherName}專屬設定` : '',
          hasTeacherOverride: hasTeacherCustom,
          lastOnlineEv: null,
          sessions: pg.sessions,
          defaultText,
          hasCustomText: notifyCustomTexts[stateKey] !== undefined,
          finalText: notifyCustomTexts[stateKey] !== undefined ? notifyCustomTexts[stateKey] : defaultText,
          isSkipped: Boolean(notifySkipGroups[stateKey])
        });
      });

      const activeGroups = forwardGroups.filter(g => !g.isSkipped);
      const overviewStateKey = `${notifyDate}_${teacherId}__overview`;
      const defaultOverviewText = activeGroups.length > 0 ? buildTeacherOverviewBubbleText({ teacherName, dateStr: notifyDate, groups: activeGroups }) : '';
      const overviewText = notifyCustomTexts[overviewStateKey] !== undefined ? notifyCustomTexts[overviewStateKey] : defaultOverviewText;
      const requestChunks = activeGroups.length > 0 ? splitTeacherBubblesIntoRequests(overviewText, activeGroups.map(g => g.finalText)) : [];
      const draftId = `${notifyDate}_${teacherId}`;

      return {
        teacher,
        teacherId,
        teacherName,
        draftId,
        isBound: Boolean(String(teacher.lineUserId || '').trim()),
        forwardGroups,
        activeGroups,
        overviewStateKey,
        defaultOverviewText,
        hasCustomOverview: notifyCustomTexts[overviewStateKey] !== undefined,
        overviewText,
        requestChunks,
        estimatedQuota: requestChunks.length,
        savedDraft: lineNotifyDrafts.find(d => d.id === draftId) || null,
        latestLog: lineNotifyLogs
          .filter(l => l.date === notifyDate && String(l.teacherId) === teacherId)
          .sort((a, b) => (b.sentAt || 0) - (a.sentAt || 0))[0] || null
      };
    });
  }, [events, courses, teachers, notifyDate, notifyHolidayName, lineConfig, lineNotifyDrafts, lineNotifyLogs, notifyCustomTexts, notifySkipGroups, notifyHolidayModeGroups, notifyExtraNotes]);

  const monthlyPushQuotaUsed = useMemo(() => {
    const mp = String(notifyDate || getTomorrowDateStr()).slice(0, 7);
    return lineNotifyLogs
      .filter(l => String(l.date || '').startsWith(mp) && l.mode === 'push' && l.status === 'sent')
      .reduce((s, l) => s + (Number(l.quotaUsed) || 0), 0);
  }, [lineNotifyLogs, notifyDate]);

  const saveLineConfig = async (nextConfig, options = {}) => {
    const { immediate = true } = options;
    setLineConfig(nextConfig);
    latestLineConfigRef.current = nextConfig;
    isLineConfigDirtyRef.current = true;
    if (lineSaveTimerRef.current) {
      clearTimeout(lineSaveTimerRef.current);
      lineSaveTimerRef.current = null;
    }
    if (immediate) {
      isLineConfigDirtyRef.current = false;
      await setDoc(doc(db, 'settings', 'line_notify_config'), nextConfig);
    } else {
      lineSaveTimerRef.current = setTimeout(() => {
        lineSaveTimerRef.current = null;
        isLineConfigDirtyRef.current = false;
        setDoc(doc(db, 'settings', 'line_notify_config'), latestLineConfigRef.current).catch(err => console.error('Save line config error:', err));
      }, 450);
    }
  };

  const handleApplyLastOnlineSession = async (ev, lastOnlineEv) => {
    if (!ev || !lastOnlineEv) return;
    await setDoc(doc(db, 'events', ev.id), {
      ...ev,
      courseTopic: String(lastOnlineEv.courseTopic || '').trim(),
      coursePromo: String(lastOnlineEv.coursePromo || '').trim(),
      equipments: Array.isArray(lastOnlineEv.equipments) ? [...lastOnlineEv.equipments] : [],
      updatedAt: Date.now()
    });
    setNotifyCustomTexts(prev => {
      const next = { ...prev };
      const prefix = `${ev.date}_`;
      Object.keys(next).forEach(k => { if (k.startsWith(prefix)) delete next[k]; });
      return next;
    });
    showAlert(`已套用上次線上課（${lastOnlineEv.date}）的主題與器材！`);
  };

  const invokeGasPush = async (payload) => {
    const gasUrl = String(lineConfig.gasWebAppUrl || '').trim();
    if (!gasUrl) throw new Error('尚未填入「GAS 網頁應用程式網址（/exec）」，請先到「課程提醒通知 → 綁定與部署」貼上網址後再發送！');
    if (gasUrl.includes('/dev')) throw new Error('目前貼上的是測試網址（/dev），請改貼「部署 → 網頁應用程式」的正式網址（結尾須為 /exec）！');
    if (!/\/exec(\?.*)?$/i.test(gasUrl)) throw new Error('GAS 網址格式似乎不正確（正式部署網址結尾通常為 /exec），請重新確認。');

    const res = await fetch(gasUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const rawText = await res.text();
    let data = null;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      if (rawText.trim().startsWith('<')) {
        throw new Error('Google Apps Script 回傳了網頁而非資料！請確認部署權限「誰可以存取」已設為「所有人」，且修改程式後有「管理部署作業 → 版本選『新版本』」重新部署。');
      }
      throw new Error(`回傳格式異常（HTTP ${res.status}）：${rawText.slice(0, 120)}`);
    }
    if (!res.ok || data?.ok !== true) throw new Error(data?.error || `發送失敗（HTTP ${res.status}）`);
    return data;
  };

  const handleSendLineTestMessage = async (roleLabel, targetId, targetName, lineUserId) => {
    const uid = String(lineUserId || '').trim();
    if (!uid) return showAlert(`「${targetName}」尚未綁定 LINE 官方帳號，無法測試發送！`);
    setNotifySendingKey(`test_${roleLabel}_${targetId}`);
    try {
      const data = await invokeGasPush({
        mode: 'immediate',
        secret: notifyApiSecret.trim(),
        date: notifyDate,
        teacherId: String(targetId),
        teacherName: String(targetName),
        lineUserId: uid,
        bubbles: [`✅【LOHAS 課程提醒測試訊息】\n${targetName}您好！看到這則訊息代表網站與 LINE 官方帳號的直連推播已經成功打通囉 😊`]
      });
      const quotaUsed = Number(data?.quotaUsed) || 1;
      const logId = `lnlog_test_${Date.now()}_${targetId}`;
      await setDoc(doc(db, 'line_notify_logs', logId), {
        id: logId,
        date: formatDateLocal(new Date()),
        teacherId: String(targetId),
        teacherName: `${targetName}（測試）`,
        mode: 'push',
        status: 'sent',
        bubbleCount: 1,
        quotaUsed,
        sentBy: currentUser?.name || '管理員',
        sentAt: Date.now(),
        error: ''
      });
      showAlert(`✅ 測試訊息已成功發送給「${targetName}」（扣 ${quotaUsed} 則額度）！請查看手機 LINE 是否收到。`);
    } catch (err) {
      showAlert(`測試發送失敗：${err?.message || '無法連線至 Google Apps Script'}`);
    } finally {
      setNotifySendingKey('');
    }
  };

  const handleToggleNotifyCancelGroup = async (group, nextCancelled) => {
    if (!group) return;
    const cancelReason = notifyHolidayName || '停課';
    setNotifyHolidayModeGroups(p => ({ ...p, [group.stateKey]: Boolean(nextCancelled) }));
    setNotifyCustomTexts(p => {
      const n = { ...p };
      delete n[group.stateKey];
      const prefix = `${notifyDate}_`;
      Object.keys(n).forEach(k => { if (k.startsWith(prefix) && k.endsWith('__overview')) delete n[k]; });
      return n;
    });
    for (const ev of (group.events || [])) {
      await setDoc(doc(db, 'events', ev.id), {
        ...ev,
        isCancelled: Boolean(nextCancelled),
        cancelReason: nextCancelled ? (ev.cancelReason || cancelReason) : '',
        updatedAt: Date.now()
      });
    }
  };

  const handleSaveNotifyDraft = async (bundle, targetStatus = 'scheduled', silent = false) => {
    if (!bundle) return;
    if (bundle.activeGroups.length === 0) {
      await setDoc(doc(db, 'line_notify_drafts', bundle.draftId), {
        id: bundle.draftId, date: notifyDate, teacherId: bundle.teacherId, teacherName: bundle.teacherName,
        status: 'skipped', autoPush: false, overviewText: '', forwardBubbles: [], allBubbles: [],
        requestChunksCount: 0, updatedBy: currentUser?.name || '管理員', updatedAt: Date.now()
      });
      if (!silent) showAlert(`已將「${bundle.teacherName}」標記為明日略過不發送。`);
      return;
    }
    const autoPush = targetStatus === 'scheduled' && lineConfig.sendMode === 'push_teacher';
    await setDoc(doc(db, 'line_notify_drafts', bundle.draftId), {
      id: bundle.draftId,
      date: notifyDate,
      teacherId: bundle.teacherId,
      teacherName: bundle.teacherName,
      status: targetStatus,
      autoPush,
      overviewText: bundle.overviewText,
      forwardBubbles: bundle.activeGroups.map(g => ({ key: g.bubbleKey, title: g.title, isOnline: g.isOnline, text: g.finalText })),
      allBubbles: [bundle.overviewText, ...bundle.activeGroups.map(g => g.finalText)],
      requestChunksCount: bundle.estimatedQuota,
      updatedBy: currentUser?.name || '管理員',
      updatedAt: Date.now()
    });
    if (!silent) {
      showAlert(
        autoPush
          ? `已核准！Google Apps Script 排程抓到您已確認後，將自動推播給 ${bundle.teacherName}（預估扣 ${bundle.estimatedQuota} 則）`
          : `已儲存至雲端！當 ${bundle.teacherName} 傳送「明日課表」時即可免費領取（0 元不扣額度）`
      );
    }
  };

  const handlePushTeacherNotify = async (bundle, skipConfirm = false) => {
    if (!bundle) return;
    if (!bundle.isBound) {
      return showAlert(`「${bundle.teacherName}」尚未綁定 LINE 官方帳號！\n請先引導老師加好友並傳送「綁定 ${bundle.teacherName}」，或先改用「複製全部」傳送。`);
    }
    if (bundle.activeGroups.length === 0) return showAlert(`「${bundle.teacherName}」目前沒有啟用要發送的課程泡泡。`);

    const executePush = async () => {
      setNotifySendingKey(bundle.draftId);
      const allBubbles = [bundle.overviewText, ...bundle.activeGroups.map(g => g.finalText)].filter(t => String(t || '').trim());
      try {
        await handleSaveNotifyDraft(bundle, 'ready_reply', true);
        const data = await invokeGasPush({
          mode: 'immediate',
          secret: notifyApiSecret.trim(),
          date: notifyDate,
          teacherId: bundle.teacherId,
          teacherName: bundle.teacherName,
          lineUserId: bundle.teacher.lineUserId,
          bubbles: allBubbles
        });
        const quotaUsed = Number(data?.quotaUsed) || bundle.estimatedQuota;
        const logId = `lnlog_${Date.now()}_${bundle.teacherId}`;
        await setDoc(doc(db, 'line_notify_logs', logId), {
          id: logId, date: notifyDate, teacherId: bundle.teacherId, teacherName: bundle.teacherName,
          mode: 'push', status: 'sent', bubbleCount: allBubbles.length, quotaUsed,
          sentBy: currentUser?.name || '管理員', sentAt: Date.now(), error: ''
        });
        await setDoc(doc(db, 'line_notify_drafts', bundle.draftId), {
          id: bundle.draftId,
          date: notifyDate,
          teacherId: bundle.teacherId,
          teacherName: bundle.teacherName,
          status: 'sent',
          autoPush: false,
          overviewText: bundle.overviewText,
          forwardBubbles: bundle.activeGroups.map(g => ({ key: g.bubbleKey, title: g.title, isOnline: g.isOnline, text: g.finalText })),
          allBubbles,
          requestChunksCount: quotaUsed,
          updatedBy: currentUser?.name || '管理員',
          updatedAt: Date.now(),
          sentAt: Date.now()
        });
        showAlert(`✅ 已成功發送給 ${bundle.teacherName}（共 ${allBubbles.length} 個泡泡，消耗 ${quotaUsed} 則額度）！`);
      } catch (err) {
        const logId = `lnlog_${Date.now()}_${bundle.teacherId}`;
        await setDoc(doc(db, 'line_notify_logs', logId), {
          id: logId, date: notifyDate, teacherId: bundle.teacherId, teacherName: bundle.teacherName,
          mode: 'push', status: 'error', bubbleCount: allBubbles.length, quotaUsed: 0,
          sentBy: currentUser?.name || '管理員', sentAt: Date.now(), error: String(err?.message || '發送失敗')
        });
        showAlert(
          `發送失敗：${err?.message || '無法連線至 Google Apps Script'}\n\n可先複製下方文字手動傳送給老師：`,
          allBubbles.join('\n\n──────────\n\n')
        );
      } finally {
        setNotifySendingKey('');
      }
    };

    if (!skipConfirm && bundle.savedDraft?.status === 'sent') {
      showConfirm(`「${bundle.teacherName}」在 ${notifyDate} 已推播過，確定重新發送嗎？（將再扣 ${bundle.estimatedQuota} 則）`, executePush);
    } else {
      await executePush();
    }
  };

  // ==========================================
  // 6.6 LINE 薪資最終確認推播函式
  // ==========================================
  const buildSalaryLineBubbleText = (summary) => [
    buildPersonalStatementText(summary),
    '',
    '━━━━━━━━━━',
    '✅ 核對無誤請直接回覆：確認薪資',
    '❓ 明細有疑問請回覆：薪資疑問 您的說明',
    '（例如：薪資疑問 12/10 永春班實際為 2 小時）'
  ].join('\n');

  const pushSalaryConfirmationToLine = async (summary) => {
    const matchedTeacher = teachers.find(t => String(t.id) === String(summary.teacherId) || t.name === summary.payeeName);
    const uid = String(summary.lineUserId || matchedTeacher?.lineUserId || '').trim();
    if (!uid) throw new Error(`「${summary.payeeName}」尚未綁定 LINE 官方帳號`);

    const bubbleText = buildSalaryLineBubbleText(summary);
    const data = await invokeGasPush({
      mode: 'immediate',
      secret: notifyApiSecret.trim(),
      date: `${selectedPayrollMonth}-01`,
      teacherId: String(summary.teacherId || matchedTeacher?.id || ''),
      teacherName: String(summary.payeeName),
      lineUserId: uid,
      bubbles: [bubbleText]
    });
    const quotaUsed = Number(data?.quotaUsed) || 1;
    const confId = `conf_${selectedPayrollMonth}_${summary.payeeName}`;
    await setDoc(doc(db, 'payroll_confirmations', confId), {
      id: confId,
      month: selectedPayrollMonth,
      payeeName: summary.payeeName,
      teacherId: String(summary.teacherId || matchedTeacher?.id || ''),
      lineUserId: uid,
      status: 'sent',
      channel: 'line',
      sentAt: Date.now(),
      note: ''
    });

    const logId = `lnlog_sal_${Date.now()}_${summary.teacherId || Math.random().toString(36).slice(2, 6)}`;
    await setDoc(doc(db, 'line_notify_logs', logId), {
      id: logId,
      date: formatDateLocal(new Date()),
      teacherId: String(summary.teacherId || ''),
      teacherName: `${summary.payeeName}（${selectedPayrollMonth} 薪資確認）`,
      mode: 'push',
      status: 'sent',
      bubbleCount: 1,
      quotaUsed,
      sentBy: currentUser?.name || '管理員',
      sentAt: Date.now(),
      error: ''
    });
    return quotaUsed;
  };

  const handleSendSalaryConfirmationLine = async (summary, skipConfirm = false) => {
    const matchedTeacher = teachers.find(t => String(t.id) === String(summary.teacherId) || t.name === summary.payeeName);
    const uid = String(summary.lineUserId || matchedTeacher?.lineUserId || '').trim();
    const bubbleText = buildSalaryLineBubbleText(summary);
    if (!uid) {
      return handleSafeCopyWithPreview(
        bubbleText,
        `「${summary.payeeName}」尚未綁定 LINE 官方帳號！請先引導老師傳送「綁定 ${summary.payeeName}」，或直接複製下方明細傳送`
      );
    }

    const executeSend = async () => {
      setNotifySendingKey(`salary_${selectedPayrollMonth}_${summary.payeeName}`);
      try {
        const quotaUsed = await pushSalaryConfirmationToLine(summary);
        showAlert(`✅ 已透過 LINE 推播 ${selectedPayrollMonth} 薪資確認明細給「${summary.payeeName}」（扣 ${quotaUsed} 則額度）！\n老師在 LINE 回覆「確認薪資」或「薪資疑問 ...」後，網站狀態會自動更新。`);
      } catch (err) {
        const logId = `lnlog_sal_err_${Date.now()}_${summary.teacherId || Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'line_notify_logs', logId), {
          id: logId,
          date: formatDateLocal(new Date()),
          teacherId: String(summary.teacherId || ''),
          teacherName: `${summary.payeeName}（${selectedPayrollMonth} 薪資確認）`,
          mode: 'push',
          status: 'error',
          bubbleCount: 1,
          quotaUsed: 0,
          sentBy: currentUser?.name || '管理員',
          sentAt: Date.now(),
          error: String(err?.message || '發送失敗')
        });
        showAlert(`LINE 推播失敗：${err?.message || '無法連線至 Google Apps Script'}\n\n可先複製下方文字手動傳送給老師：`, bubbleText);
      } finally {
        setNotifySendingKey('');
      }
    };

    const st = summary.confirmation?.status;
    if (!skipConfirm && (st === 'sent' || st === 'confirmed')) {
      showConfirm(
        `「${summary.payeeName}」的 ${selectedPayrollMonth} 薪資明細目前為「${st === 'confirmed' ? '已確認' : '已發送'}」，確定要再次透過 LINE 推播嗎？（將再扣 1 則額度）`,
        executeSend
      );
    } else {
      await executeSend();
    }
  };

  const handleBatchSendSalaryConfirmationLine = async (targets) => {
    const gasUrl = String(lineConfig.gasWebAppUrl || '').trim();
    if (!gasUrl || gasUrl.includes('/dev') || !/\/exec(\?.*)?$/i.test(gasUrl)) {
      return showAlert('請先至「課程提醒通知 → 綁定與部署」填妥正確的 Google Apps Script 正式網址（結尾為 /exec），再進行批次 LINE 推播！');
    }
    if (!Array.isArray(targets) || targets.length === 0) return showAlert('目前沒有待發送的已綁定老師。');

    showConfirm(
      `確定透過 LINE 官方帳號推播 ${selectedPayrollMonth} 薪資確認明細給以下 ${targets.length} 位老師嗎？（共預估扣除 ${targets.length} 則額度）\n\n${targets.map(t => t.payeeName).join('、')}`,
      async () => {
        setNotifySendingKey('salary_batch');
        let okCount = 0;
        const failList = [];
        try {
          for (const s of targets) {
            try {
              await pushSalaryConfirmationToLine(s);
              okCount++;
            } catch (err) {
              failList.push(`${s.payeeName}：${err?.message || '發送失敗'}`);
            }
          }
          showAlert(
            `已完成 ${selectedPayrollMonth} 薪資 LINE 推播！\n✅ 成功：${okCount} 位` +
            (failList.length ? `\n❌ 失敗 ${failList.length} 位：\n${failList.join('\n')}` : '')
          );
        } finally {
          setNotifySendingKey('');
        }
      }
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
  const canAdminAccess = (vk) =>
    isAdmin && (
      isSuperAdmin ||
      (currentAdminObj && Array.isArray(currentAdminObj.permissions)
        ? (vk === 'attendance' ? currentAdminObj.permissions.includes('courses') : currentAdminObj.permissions.includes(vk))
        : DEFAULT_SUB_ADMIN_PERMISSIONS.includes(vk === 'attendance' ? 'courses' : vk))
    );
  const canViewSalary = isSuperAdmin || canAdminAccess('payroll');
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
            <p className="text-xs text-slate-500">排課排程 · 開課專案 · 重訓紀錄 · 薪資請款 · LINE 通知</p>
          </div>
          <form onSubmit={e => {
            e.preventDefault();
            const u = String(e.target.username.value || '').trim();
            const p = String(e.target.password.value || '').trim();
            const found = admins.find(a => String(a.username) === u && String(a.password) === p);
            if (found) {
              const isSup = Boolean(found.isSuper) || String(found.id) === 'admin_1' || String(found.username) === 'pp';
              const allowed = isSup ? ALL_ADMIN_PERMISSION_KEYS : (Array.isArray(found.permissions) && found.permissions.length > 0 ? found.permissions : DEFAULT_SUB_ADMIN_PERMISSIONS);
              setCurrentUser({ role: 'admin', name: String(found.name), id: String(found.id), username: String(found.username), isSuper: isSup });
              setCurrentView(allowed[0] || 'home');
            } else if (u === 'pp' && p === '1234' && !admins.some(a => String(a.username) === 'pp')) {
              setDoc(doc(db, 'admins', 'admin_pp'), { id: 'admin_pp', name: '最高管理員', username: 'pp', password: '1234', isSuper: true, permissions: ALL_ADMIN_PERMISSION_KEYS });
              setCurrentUser({ role: 'admin', name: '最高管理員', id: 'admin_pp', username: 'pp', isSuper: true });
              setCurrentView('home');
            } else {
              showAlert('管理員帳號或密碼不正確，請重新確認。');
            }
          }} className="space-y-3 text-xs">
            <div className="font-bold text-slate-700 flex items-center gap-1.5">
              <Shield size={14} className="text-indigo-600" /> 管理員登入
            </div>
            <input name="username" placeholder="請輸入管理員帳號" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-semibold" />
            <input name="password" type="password" placeholder="請輸入密碼" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-semibold" />
            <button type="submit" className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl">管理員登入系統</button>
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
                  onClick={() => setTeacherLoginModal({ isOpen: true, teacher: t, password: '', error: '' })}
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

        {teacherLoginModal.isOpen && teacherLoginModal.teacher && (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[180] p-4 backdrop-blur-sm">
            <form onSubmit={e => {
              e.preventDefault();
              if (String(teacherLoginModal.password || '').trim() === String(teacherLoginModal.teacher.passcode || '0000').trim()) {
                const t = teacherLoginModal.teacher;
                setTeacherLoginModal({ isOpen: false, teacher: null, password: '', error: '' });
                setCurrentUser({ role: 'teacher', name: String(t.name), teacherId: String(t.id) });
                setSelectedTeacher(t);
                setCurrentView('payroll');
              } else {
                setTeacherLoginModal(prev => ({ ...prev, error: '密碼錯誤，請確認您的身分證後四碼或洽管理員查詢。' }));
              }
            }} className="bg-white p-6 rounded-2xl shadow-2xl max-w-xs w-full border border-slate-200 space-y-4">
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
                <button type="button" onClick={() => setTeacherLoginModal({ isOpen: false, teacher: null, password: '', error: '' })} className="text-slate-400">
                  <XCircle size={18} />
                </button>
              </div>
              <input
                autoFocus
                type="password"
                inputMode="numeric"
                value={teacherLoginModal.password}
                onChange={e => setTeacherLoginModal(p => ({ ...p, password: e.target.value, error: '' }))}
                placeholder="請輸入身分證後四碼"
                className="w-full p-3 border border-slate-200 rounded-xl text-center text-sm font-bold tracking-widest outline-none focus:border-indigo-500"
              />
              {teacherLoginModal.error && <p className="text-[11px] font-bold text-rose-600 text-center">{teacherLoginModal.error}</p>}
              <div className="flex gap-2">
                <button type="button" onClick={() => setTeacherLoginModal({ isOpen: false, teacher: null, password: '', error: '' })} className="flex-1 py-2.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">取消</button>
                <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">確認登入</button>
              </div>
            </form>
          </div>
        )}

        {dialog.isOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[200] p-4">
            <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full border border-slate-200 space-y-4">
              <p className="text-sm font-bold text-slate-800">{dialog.message}</p>
              <button type="button" onClick={closeDialog} className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold">確定</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 8. 各分頁視圖渲染
  // ==========================================
  const renderHomeOrScheduleView = () => {
    const effectiveSelectedIds = (() => {
      if (!isAdmin) return currentUser?.teacherId ? [String(currentUser.teacherId)] : [];
      const validIds = selectedTeacherIds.filter(id => teachers.some(t => String(t.id) === String(id)));
      if (validIds.length > 0) return validIds;
      if (selectedTeacher && teachers.some(t => String(t.id) === String(selectedTeacher.id))) return [String(selectedTeacher.id)];
      return teachers[0]?.id ? [String(teachers[0].id)] : [];
    })();
    const activeTeachers = teachers.filter(t => effectiveSelectedIds.includes(String(t.id)));
    const isMultiTeacherMode = isAdmin && activeTeachers.length > 1;
    const singleTeacher = activeTeachers[0] || null;
    const toggleTeacherSelection = (tid) => {
      const idStr = String(tid);
      setSelection(null);
      if (effectiveSelectedIds.includes(idStr)) {
        if (effectiveSelectedIds.length > 1) setSelectedTeacherIds(effectiveSelectedIds.filter(x => x !== idStr));
      } else {
        setSelectedTeacherIds([...effectiveSelectedIds, idStr]);
      }
    };

    const renderCourseOverviewBoard = () => {
      const now = new Date();
      const todayStr = formatDateLocal(now);
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const baseD = parseLocalDate(overviewDate);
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

      const matchedEvents = events.filter(ev => {
        if (!ev?.date || (overviewHideUnavailable && ev.type === 'unavailable') || (effectiveSelectedIds.length > 0 && !effectiveSelectedIds.includes(String(ev.teacherId)))) return false;
        return overviewRange === 'day'
          ? ev.date === overviewDateStr
          : overviewRange === 'week'
            ? (ev.date >= overviewWeekDays[0].dateStr && ev.date <= overviewWeekDays[6].dateStr)
            : String(ev.date).startsWith(overviewMonthPrefix);
      }).map(ev => {
        const { startTime, endTime, hours } = getSlotStartEnd(ev.slotIndices);
        const { sMins, eMins } = timeToSlotRange(startTime, endTime);
        const mc = findMatchingCourse(courses, ev.reason);
        const liveState = ev.date < todayStr ? 'finished' : ev.date > todayStr ? 'upcoming' : (nowMins >= sMins && nowMins < eMins ? 'ongoing' : nowMins >= eMins ? 'finished' : 'upcoming');
        return {
          ev,
          startTime,
          endTime,
          hours,
          sMins,
          teacher: teachers.find(t => String(t.id) === String(ev.teacherId)),
          liveState,
          projectTag: mc?.projectTag || (String(ev.reason || '').includes('線上') ? '線上課' : (String(ev.reason || '').includes('重訓') ? '重訓' : ''))
        };
      }).sort((a, b) => String(a.ev.date).localeCompare(String(b.ev.date)) || a.sMins - b.sMins);

      const ongoingCount = matchedEvents.filter(i => i.liveState === 'ongoing' && i.ev.type === 'course' && !i.ev.isCancelled).length;
      const totalHours = matchedEvents.filter(i => i.ev.type === 'course' && !i.ev.isCancelled).reduce((s, i) => s + i.hours, 0);
      const activeCoachCount = new Set(matchedEvents.filter(i => !i.ev.isCancelled).map(i => String(i.ev.teacherId))).size;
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
                {[{ key: 'day', label: '當日課程' }, { key: 'week', label: '當週課程' }, { key: 'month', label: '當月課程' }].map(tab => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setOverviewRange(tab.key)}
                    className={`px-3 py-1.5 rounded-lg font-bold ${overviewRange === tab.key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => shiftOverviewDate(-1)} className="p-2 border border-slate-200 rounded-xl"><ChevronLeft size={15} /></button>
                <span className="px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-black text-slate-800 min-w-[130px] text-center">{rangeLabel}</span>
                <button type="button" onClick={() => setOverviewDate(new Date())} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold">今天</button>
                <button type="button" onClick={() => shiftOverviewDate(1)} className="p-2 border border-slate-200 rounded-xl"><ChevronRight size={15} /></button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <input type="date" value={overviewDateStr} onChange={e => e.target.value && setOverviewDate(parseLocalDate(e.target.value))} className="px-2.5 py-1.5 border border-slate-200 rounded-xl font-semibold bg-slate-50" />
              <label className="flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer">
                <input type="checkbox" checked={overviewHideUnavailable} onChange={e => setOverviewHideUnavailable(e.target.checked)} className="accent-indigo-600" />
                僅顯示正式課程
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-900 text-white p-4 rounded-2xl">
              <div className="text-[11px] text-slate-300 font-semibold">區間總堂數</div>
              <div className="text-2xl font-black mt-0.5">{matchedEvents.filter(i => !i.ev.isCancelled).length} 堂</div>
            </div>
            <div className={`p-4 rounded-2xl border ${ongoingCount > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-slate-200'}`}>
              <div className={`text-[11px] font-bold ${ongoingCount > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>此刻正在進行</div>
              <div className={`text-2xl font-black mt-0.5 ${ongoingCount > 0 ? 'text-emerald-700' : 'text-slate-800'}`}>{ongoingCount} 堂</div>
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
          ) : groupedByDate.map(group => {
            const hol = getHolidayName(group.date);
            const isTodayGroup = group.date === todayStr;
            return (
              <div key={group.date} className={`bg-white rounded-2xl border overflow-hidden shadow-sm ${hol ? 'border-rose-300' : 'border-slate-200'}`}>
                <div className={`px-4 sm:px-5 py-3 border-b flex justify-between items-center ${hol ? 'morandi-holiday-cell border-rose-300' : isTodayGroup ? 'bg-indigo-50/80 border-slate-200' : 'bg-slate-50/70 border-slate-200'}`}>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-black ${hol ? 'text-rose-800' : 'text-slate-900'}`}>
                      {group.date} (週{DAY_LABELS[parseLocalDate(group.date).getDay()]})
                    </span>
                    {isTodayGroup && <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-black">今天</span>}
                    {hol && <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">🏮 放假｜{hol}</span>}
                  </div>
                  <span className="text-xs font-bold text-slate-500">共 {group.items.length} 堂</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {group.items.map(({ ev, startTime, endTime, hours, teacher, projectTag, liveState }) => (
                    <div key={ev.id} className={`px-4 sm:px-5 py-3.5 flex flex-wrap justify-between items-center gap-3 text-xs hover:bg-slate-50/80 ${liveState === 'ongoing' && !ev.isCancelled ? 'bg-emerald-50/40' : ''}`}>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="w-20 shrink-0">
                          {ev.isCancelled ? <span className="px-2 py-1 rounded-lg bg-rose-100 text-rose-700 border border-rose-300 font-bold text-[10px]">🚫 已停課</span>
                            : ev.type === 'unavailable' ? <span className="px-2 py-1 rounded-lg bg-slate-200 text-slate-600 font-bold text-[10px]">🚫 無法排課</span>
                            : liveState === 'ongoing' ? <span className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-black text-[10px]">● 進行中</span>
                            : liveState === 'upcoming' ? <span className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[10px]">⏳ 待上課</span>
                            : <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-500 font-semibold text-[10px]">✓ 已結束</span>}
                        </div>
                        <div className="w-28 shrink-0">
                          <div className="font-black text-slate-900">{ev.displayTime || `${startTime} ~ ${endTime}`}</div>
                          <div className="text-[10px] text-slate-400">{hours} hr</div>
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`font-black text-sm ${ev.isCancelled ? 'text-rose-700 line-through' : 'text-slate-900'}`}>{ev.reason}</span>
                            {projectTag && <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold">{projectTag}</span>}
                            {ev.status === 'pending' && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">⏳ 待審核</span>}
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
                          onClick={() => handleSlotClick(ev.teacherId, ev.date, (ev.slotIndices || [])[0] || 0)}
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
      );
    };

    return (
      <div className="w-full max-w-7xl mx-auto space-y-4">
        {isAdmin && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setScheduleViewMode('weekly')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    scheduleViewMode === 'weekly' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <CalendarDays size={14} /> 教師週課表（可多選整合）
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleViewMode('overview')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    scheduleViewMode === 'overview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers size={14} /> 課程總表（當日 / 當週 / 當月）
                </button>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => { setSelectedTeacherIds(teachers.map(t => String(t.id))); setSelection(null); }}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"
                >
                  全選所有老師 ({teachers.length})
                </button>
                {effectiveSelectedIds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => { setSelectedTeacherIds([effectiveSelectedIds[0]]); setSelection(null); }}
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
                        isSel ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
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
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            {(() => {
              const weekHolidays = weekDays.map(d => ({ ...d, holName: getHolidayName(d.dateStr) })).filter(d => Boolean(d.holName));
              if (weekHolidays.length === 0) return null;
              return (
                <div className="mb-3 px-4 py-2.5 rounded-xl bg-rose-100 border-2 border-rose-300 flex flex-wrap items-center justify-between gap-2 text-xs min-w-[760px]">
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

            <div className="flex flex-wrap justify-between items-center gap-3 mb-4 min-w-[760px]">
              <div className="flex items-center gap-2.5">
                {isMultiTeacherMode ? (
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-sm"><Users size={18} /></div>
                ) : (
                  <div className={`w-9 h-9 rounded-xl ${singleTeacher.avatar || 'bg-slate-800'} text-white font-black flex items-center justify-center text-sm`}>
                    {String(singleTeacher.name || '?')[0]}
                  </div>
                )}
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {isMultiTeacherMode ? `多位老師整合課表（${activeTeachers.map(t => t.name).join('、')}）` : `${singleTeacher.name} 的每週課表`}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {isMultiTeacherMode
                      ? '綠色「可排」標記代表該時段還有空堂老師可直接排課，點擊空堂可立即指派排課'
                      : isAdmin ? '管理員可直接排課與修改' : '您可點擊時段新增或異動排程（送出後將轉為待審核）'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { const d = new Date(viewDate); d.setDate(d.getDate() - 7); setViewDate(d); setSelection(null); }} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50">
                  <ChevronLeft size={16} />
                </button>
                <span className="px-3.5 py-1.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-800">
                  {weekDays[0].displayDate} ~ {weekDays[6].displayDate}
                </span>
                <button type="button" onClick={() => { setViewDate(new Date()); setSelection(null); }} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100">
                  本週
                </button>
                <button type="button" onClick={() => { const d = new Date(viewDate); d.setDate(d.getDate() + 7); setViewDate(d); setSelection(null); }} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <table className="w-full min-w-[760px] border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="w-16 text-[11px] font-bold text-slate-400 py-2">時間</th>
                  {weekDays.map(d => {
                    const hol = getHolidayName(d.dateStr);
                    const isToday = d.dateStr === formatDateLocal(new Date());
                    return (
                      <th
                        key={d.dateStr}
                        className={`py-2.5 px-1 rounded-xl text-xs font-bold transition-colors ${
                          hol ? 'bg-rose-600 text-white shadow-sm'
                            : isToday ? 'bg-indigo-600 text-white'
                            : (d.dayName === '六' || d.dayName === '日') ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div>
                          {d.displayDate} (週{d.dayName})
                          {isToday && hol && <span className="ml-1 text-[10px] underline">今天</span>}
                        </div>
                        {hol && <div className="text-[10px] font-black mt-0.5 px-1.5 py-0.5 rounded bg-white/20 inline-block">🏮 {hol}</div>}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {TIMES.map((time, slotIndex) => (
                  <tr key={time}>
                    <td className="text-center text-[11px] font-semibold text-slate-500 align-top pt-1.5 leading-tight">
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
                          if (ev.isCancelled) {
                            cls += 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100 ';
                            if (isFirst) content = <div className="text-[11px] font-bold truncate line-through">🚫 {ev.reason}</div>;
                          } else if (ev.type === 'unavailable') {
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
                          <td key={`${day.dateStr}_${slotIndex}`} onClick={() => handleSlotClick(singleTeacher.id, day.dateStr, slotIndex)} className={cls}>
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
                          onClick={() => { if (freeTeachers.length > 0) openQuickAddForFree(); }}
                          className={`min-h-[42px] rounded-lg border p-1 align-top transition-all ${
                            dayHol ? 'morandi-holiday-cell cursor-pointer'
                              : allFree ? 'bg-emerald-50/35 border-emerald-100/80 hover:bg-emerald-50 cursor-pointer'
                              : allBusy ? 'bg-slate-100/80 border-slate-200'
                              : 'bg-white border-slate-200 hover:border-indigo-300 cursor-pointer'
                          }`}
                        >
                          <div className="flex flex-col gap-1">
                            {slotEvents.map(ev => {
                              const tObj = teachers.find(t => String(t.id) === String(ev.teacherId));
                              const evSlots = (ev.slotIndices || []).map(Number).sort((a, b) => a - b);
                              const isFirst = evSlots[0] === slotIndex;
                              const pillCls = ev.isCancelled ? 'bg-rose-50 text-rose-700 border-rose-300 line-through'
                                : ev.type === 'unavailable' ? 'bg-slate-200 text-slate-700 border-slate-300'
                                : ev.status === 'pending' ? 'bg-amber-100 text-amber-900 border-amber-300'
                                : isFirst ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
                                : 'bg-indigo-50/70 text-indigo-700/80 border-indigo-100';
                              return (
                                <div
                                  key={ev.id}
                                  onClick={e => { e.stopPropagation(); handleSlotClick(ev.teacherId, ev.date, slotIndex); }}
                                  title={`${tObj?.name || ''}｜${ev.reason}（點擊編輯）`}
                                  className={`px-1.5 py-0.5 rounded border text-[10px] font-bold truncate cursor-pointer hover:opacity-80 ${pillCls}`}
                                >
                                  {ev.isCancelled ? '🚫 ' : ev.type === 'unavailable' ? '🚫 ' : ev.status === 'pending' ? '⏳ ' : ''}
                                  {tObj?.name || '未知'}：{isFirst ? ev.reason : '(上課中)'}
                                </div>
                              );
                            })}
                            {allFree ? (
                              dayHol ? <div className="text-[10px] font-black text-rose-800 text-center py-1">🏮 放假｜{dayHol}</div>
                                : <div className="text-[10px] font-semibold text-emerald-700/70 text-center py-1">✓ 全部空堂</div>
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
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-sm text-slate-400">
            請先至「系統管理」新增至少一位講師。
          </div>
        )}
      </div>
    );
  };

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
      if (hName) monthHolidays.push({ dateStr: dStr, display: `${month + 1}/${d} (週${DAY_LABELS[parseLocalDate(dStr).getDay()]})`, name: hName });
    }

    const handleDropTeacherOnDate = async (dateStr, teacherId) => {
      if (!isAdmin || !teacherId) return;
      if (parseLocalDate(dateStr).getDay() === 0) return showAlert('週日預設不排課！');
      const res = await submitBatchData({
        courseName: onlinePalette.courseName || '線上運動課',
        startDate: dateStr,
        endDate: dateStr,
        daysOfWeek: [parseLocalDate(dateStr).getDay()],
        startTime: onlinePalette.startTime,
        endTime: onlinePalette.endTime,
        eventType: 'course',
        note: '月曆拖曳排課'
      }, teacherId, null, null, null, null, true);
      if (!res.success) showAlert(res.msg);
    };

    const handleDropTeacherOnEvent = async (ev, newTeacherId) => {
      if (!isAdmin || !newTeacherId || String(ev.teacherId) === String(newTeacherId)) return;
      if (events.some(o => o.id !== ev.id && String(o.teacherId) === String(newTeacherId) && o.date === ev.date && (o.slotIndices || []).some(idx => (ev.slotIndices || []).includes(idx)))) {
        return showAlert('該老師此時段已有其他課程衝堂，無法替換。');
      }
      await setDoc(doc(db, 'events', ev.id), { ...ev, teacherId: String(newTeacherId), updatedAt: Date.now() });
    };

    const handleDropEventOnDate = async (eventId, targetDateStr) => {
      if (!isAdmin || !eventId) return;
      if (parseLocalDate(targetDateStr).getDay() === 0) return showAlert('週日預設不排課！');
      const ev = events.find(x => x.id === eventId);
      if (!ev || ev.date === targetDateStr) return;
      if (events.some(o => o.id !== ev.id && String(o.teacherId) === String(ev.teacherId) && o.date === targetDateStr && (o.slotIndices || []).some(idx => (ev.slotIndices || []).includes(idx)))) {
        return showAlert('目標日期同時段已有衝堂，無法移動。');
      }
      await setDoc(doc(db, 'events', ev.id), { ...ev, date: targetDateStr, updatedAt: Date.now() });
    };

    return (
      <div className="w-full max-w-7xl mx-auto space-y-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar size={18} className="text-indigo-600" /> {year} 年 {month + 1} 月課表月曆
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
                  const d0 = teachers[0]?.id ? String(teachers[0].id) : '';
                  const mf = `${year}-${String(month + 1).padStart(2, '0')}-01`;
                  const ds = onlinePalette.startTime || '09:00';
                  const de = onlinePalette.endTime || '10:00';
                  const initS = {
                    1: { teacherId: d0, startTime: ds, endTime: de },
                    2: { teacherId: teachers[1]?.id ? String(teachers[1].id) : d0, startTime: ds, endTime: de },
                    3: { teacherId: d0, startTime: ds, endTime: de },
                    4: { teacherId: teachers[1]?.id ? String(teachers[1].id) : d0, startTime: ds, endTime: de },
                    5: { teacherId: teachers[2]?.id ? String(teachers[2].id) : d0, startTime: ds, endTime: de },
                    6: { teacherId: teachers[3]?.id ? String(teachers[3].id) : d0, startTime: ds, endTime: de }
                  };
                  setOnlineTermModal({
                    isOpen: true,
                    courseName: onlinePalette.courseName || '線上運動課',
                    startDate: mf,
                    totalSessions: 24,
                    defaultStartTime: ds,
                    defaultEndTime: de,
                    skipHolidays: true,
                    daySchedules: initS,
                    items: generateOnlineTermItems(mf, 24, initS, true, getHolidayName)
                  });
                }}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Sparkles size={14} /> 一鍵排入整期線上課（週一～週六）
              </button>
            )}
            <button type="button" onClick={() => setCalendarMonth(new Date(year, month - 1, 1))} className="p-2 border border-slate-200 rounded-xl"><ChevronLeft size={16} /></button>
            <button type="button" onClick={() => setCalendarMonth(new Date())} className="px-3 py-1.5 text-xs font-bold bg-slate-100 rounded-xl">本月</button>
            <button type="button" onClick={() => setCalendarMonth(new Date(year, month + 1, 1))} className="p-2 border border-slate-200 rounded-xl"><ChevronRight size={16} /></button>
          </div>
        </div>

        {monthHolidays.length > 0 && (
          <div className="bg-rose-100 border-2 border-rose-300 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-black text-rose-800">
              <span className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white text-[11px]">🏮 {month + 1} 月放假停課日一覽</span>
              <span>本月共 {monthHolidays.length} 天：</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {monthHolidays.map(h => (
                <span key={h.dateStr} className="px-2.5 py-0.5 rounded-lg bg-white border border-rose-300 text-rose-800 font-black">{h.display} {h.name}</span>
              ))}
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-indigo-100 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-bold text-slate-800 flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">拖曳排課區</span>
                <span className="text-slate-500 font-medium">將老師拖曳至週一～週六格子即可排課；拖曳到既有課程可替換老師！</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input list="course-names-list" value={onlinePalette.courseName} onChange={e => setOnlinePalette({ ...onlinePalette, courseName: e.target.value })} placeholder="預設線上課名稱" className="px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold w-36" />
                <select
                  value={onlinePalette.startTime}
                  onChange={e => {
                    const ns = e.target.value;
                    const ve = getAvailableEndTimes(ns);
                    setOnlinePalette({ ...onlinePalette, startTime: ns, endTime: ve.includes(onlinePalette.endTime) ? onlinePalette.endTime : (ve[1] || ve[0] || '10:00') });
                  }}
                  className="px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-semibold"
                >
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <span>~</span>
                <select value={onlinePalette.endTime} onChange={e => setOnlinePalette({ ...onlinePalette, endTime: e.target.value })} className="px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-semibold">
                  {getAvailableEndTimes(onlinePalette.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {teachers.map(t => (
                <div
                  key={t.id}
                  draggable
                  onDragStart={e => { setDraggingTeacherId(String(t.id)); setDraggingEventId(null); e.dataTransfer.setData('text/plain', `teacher:${t.id}`); }}
                  onDragEnd={() => { setDraggingTeacherId(null); setDragOverDate(null); }}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 cursor-grab flex items-center gap-2 text-xs font-bold select-none"
                >
                  <span className={`w-5 h-5 rounded-md ${t.avatar || 'bg-slate-700'} text-white text-[10px] flex items-center justify-center`}>{String(t.name || '?')[0]}</span>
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
                const isSunday = parseLocalDate(dateStr).getDay() === 0;
                const hol = getHolidayName(dateStr);
                const dayEvents = events
                  .filter(ev => ev.date === dateStr && (isAdmin || String(ev.teacherId) === String(currentUser.teacherId)) && (!showOnlyOnline || String(ev.reason || '').includes('線上')))
                  .sort((a, b) => Number(a.slotIndices?.[0] ?? 0) - Number(b.slotIndices?.[0] ?? 0));

                return (
                  <div
                    key={dateStr}
                    onDragOver={e => { if (!isAdmin || isSunday) return; e.preventDefault(); if (dragOverDate !== dateStr) setDragOverDate(dateStr); }}
                    onDragLeave={() => { if (dragOverDate === dateStr) setDragOverDate(null); }}
                    onDrop={async e => {
                      e.preventDefault();
                      setDragOverDate(null);
                      if (!isAdmin) return;
                      const p = e.dataTransfer.getData('text/plain') || '';
                      if (p.startsWith('teacher:')) await handleDropTeacherOnDate(dateStr, p.replace('teacher:', ''));
                      else if (draggingTeacherId) await handleDropTeacherOnDate(dateStr, draggingTeacherId);
                      else if (p.startsWith('event:')) await handleDropEventOnDate(p.replace('event:', ''), dateStr);
                      else if (draggingEventId) await handleDropEventOnDate(draggingEventId, dateStr);
                      setDraggingTeacherId(null);
                      setDraggingEventId(null);
                    }}
                    onClick={() => {
                      if (!isSunday) {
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
                      }
                    }}
                    className={`min-h-[108px] p-2 border-r border-b flex flex-col gap-1 transition-colors ${
                      isSunday ? 'border-slate-100 bg-slate-100/70 text-slate-400 cursor-not-allowed'
                        : (dragOverDate === dateStr && !isSunday) ? 'border-indigo-400 bg-indigo-50 ring-2 ring-inset ring-indigo-400'
                        : hol ? 'morandi-holiday-cell border-2 cursor-pointer'
                        : isTodayCell ? 'border-indigo-300 bg-indigo-50/50 ring-2 ring-inset ring-indigo-400 cursor-pointer'
                        : 'border-slate-100 hover:bg-slate-50/80 cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-1">
                      <div className="flex items-center gap-1">
                        <span className={`text-xs font-black ${isSunday ? 'text-slate-400' : hol ? 'text-rose-800' : isTodayCell ? 'px-1.5 py-0.5 rounded-md bg-indigo-600 text-white' : 'text-slate-700'}`}>
                          {dayNum}
                        </span>
                        {isTodayCell && <span className="text-[10px] font-black text-indigo-700">今天</span>}
                      </div>
                      {isSunday && <span className="text-[9px] text-slate-400">休</span>}
                      {!isSunday && hol && <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-600 text-white font-black truncate">🏮 {hol}</span>}
                    </div>
                    {!isSunday && hol && dayEvents.length === 0 && (
                      <div className="my-auto text-center py-2 px-1 rounded-lg bg-white/75 border border-rose-300 text-[11px] font-black text-rose-800">
                        放假停課日
                      </div>
                    )}
                    {dayEvents.map(ev => {
                      const tObj = teachers.find(t => String(t.id) === String(ev.teacherId));
                      const tName = tObj?.name || '未指派';
                      const { startTime: evS } = getSlotStartEnd(ev.slotIndices);
                      return (
                        <div
                          key={ev.id}
                          draggable={isAdmin}
                          onDragStart={e => { if (!isAdmin) return; e.stopPropagation(); setDraggingEventId(ev.id); setDraggingTeacherId(null); e.dataTransfer.setData('text/plain', `event:${ev.id}`); }}
                          onDragOver={e => { if (isAdmin && draggingTeacherId) { e.preventDefault(); e.stopPropagation(); } }}
                          onDrop={async e => {
                            if (!isAdmin) return;
                            const p = e.dataTransfer.getData('text/plain') || '';
                            if (p.startsWith('teacher:') || draggingTeacherId) {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverDate(null);
                              await handleDropTeacherOnEvent(ev, p.startsWith('teacher:') ? p.replace('teacher:', '') : draggingTeacherId);
                              setDraggingTeacherId(null);
                            }
                          }}
                          onClick={e => { e.stopPropagation(); handleSlotClick(ev.teacherId, ev.date, (ev.slotIndices || [])[0] || 0); }}
                          className={`px-1.5 py-1 rounded-lg border ${ev.isCancelled ? 'bg-rose-50 text-rose-700 border-rose-300 line-through' : ev.status === 'pending' ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-indigo-50 text-indigo-950 border-indigo-200 hover:bg-indigo-100'}`}
                        >
                          <div className="flex items-center justify-between gap-1 leading-tight">
                            <span className="flex items-center gap-1 min-w-0">
                              <span className={`w-3.5 h-3.5 rounded ${tObj?.avatar || 'bg-slate-700'} text-white text-[8px] font-black flex items-center justify-center shrink-0`}>
                                {String(tName)[0]}
                              </span>
                              <span className="text-[11px] font-black truncate">{tName}</span>
                            </span>
                            <span className="text-[9px] font-bold opacity-75 shrink-0">{ev.displayTime ? ev.displayTime.split(/[–~-]/)[0] : evS}</span>
                          </div>
                          <div className="text-[9px] opacity-80 truncate mt-0.5">{ev.isCancelled ? '🚫 停課｜' : ev.status === 'pending' ? '⏳ ' : ''}{ev.reason}</div>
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

  const renderCoursesView = () => {
    const filteredCourses = courses.filter(c => {
      if (courseShowArchived ? !c.archived : Boolean(c.archived)) return false;
      if (courseFilterTag !== 'ALL' && c.projectTag !== courseFilterTag) return false;
      const q = courseSearch.trim().toLowerCase();
      return !q || String(c.name || '').toLowerCase().includes(q) || String(c.organization || '').toLowerCase().includes(q);
    });
    const activeCourseDetail = selectedCourseDetail ? (courses.find(c => c.id === selectedCourseDetail.id) || selectedCourseDetail) : null;
    const todayStr = formatDateLocal(new Date());
    const linkedEventsForDetail = activeCourseDetail
      ? events.filter(ev => isEventLinkedToCourse(ev, activeCourseDetail)).sort((a, b) => String(a.date).localeCompare(String(b.date)))
      : [];
    const detailSubClassNames = activeCourseDetail
      ? Array.from(new Set(linkedEventsForDetail.map(ev => String(ev.reason || '').trim()))).sort((a, b) => a.localeCompare(b, 'zh-Hant'))
      : [];
    const filteredEventsForDetail = (courseDetailClassFilter !== 'ALL' && detailSubClassNames.includes(courseDetailClassFilter))
      ? linkedEventsForDetail.filter(ev => String(ev.reason || '').trim() === courseDetailClassFilter)
      : linkedEventsForDetail;
    const upcomingEventsForDetail = filteredEventsForDetail.filter(ev => String(ev.date || '') >= todayStr);

    const buildUnitScheduleText = (course, evList, scopeLabel) => [
      `【課程排程明細表｜${scopeLabel}】`,
      `合作單位：${course.organization || '-'}`,
      `課程名稱：${courseDetailClassFilter !== 'ALL' ? courseDetailClassFilter : course.name}`,
      `專案期間：${course.startDate || '-'} ~ ${course.endDate || '-'}`,
      `本清單堂數：共 ${evList.length} 堂（累計 ${evList.reduce((a, ev) => a + ((ev.slotIndices || []).length * 0.5), 0)} 小時）`,
      '------------------------------------',
      ...(evList.length ? evList.map((ev, i) => {
        const tName = teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未指派';
        const { startTime, endTime } = getSlotStartEnd(ev.slotIndices);
        return `${String(i + 1).padStart(2, '0')}. ${ev.date} (週${DAY_LABELS[parseLocalDate(ev.date).getDay()]}) ${ev.displayTime || `${startTime}~${endTime}`}${String(ev.reason || '').trim() !== String(course.name || '').trim() ? ` [${ev.reason}]` : ''}${ev.isCancelled ? ' [停課]' : ''}｜講師：${tName}`;
      }) : ['（目前尚無符合此範圍的上課日期）']),
      '------------------------------------',
      '如有任何時間調整需求，歡迎隨時與我們聯繫！'
    ].join('\n');

    return (
      <div className="w-full max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">開課專案管理清單</h2>
            <p className="text-xs text-slate-500 mt-0.5">支援同專案內 A/B/C/D 分班、主專案自動對應子班別，以及一鍵產出單位專用課表明細</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button type="button" onClick={() => setCourseShowArchived(false)} className={`px-3 py-1.5 rounded-lg font-bold ${!courseShowArchived ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>
                進行中 ({courses.filter(c => !c.archived).length})
              </button>
              <button type="button" onClick={() => setCourseShowArchived(true)} className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 ${courseShowArchived ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
                <Archive size={12} /> 已封存 ({courses.filter(c => c.archived).length})
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCourseModal({
                isOpen: true, id: '', name: '', organization: '', projectTag: projectTags[0] || 'LOHAS', paymentType: '單位付款',
                startDate: formatDateLocal(new Date()), endDate: formatDateLocal(new Date(Date.now() + 60 * 86400000)),
                timeSlots: [{ dayOfWeek: 1, startTime: '09:30', endTime: '11:00', teacherId: teachers[0]?.id ? String(teachers[0].id) : '', classLabel: '' }],
                excludeDates: [], autoSyncToSchedule: true, syncScope: 'all', hasCustomRate: false, customHourlyRate: 800, notes: '', archived: false
              })}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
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
                type="button"
                onClick={() => setCourseFilterTag(tag)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${courseFilterTag === tag ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
              >
                {tag === 'ALL' ? `全部專案 (${courses.filter(c => courseShowArchived ? Boolean(c.archived) : !Boolean(c.archived)).length})` : tag}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTagManagerModal({ isOpen: true, newTag: '', editingIndex: -1, editingValue: '' })}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-dashed border-indigo-300 text-indigo-700 bg-indigo-50/60 flex items-center gap-1"
            >
              <Edit3 size={13} /> 管理分類
            </button>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input value={courseSearch} onChange={e => setCourseSearch(e.target.value)} placeholder="搜尋課程或單位..." className="pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-white w-52" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`${activeCourseDetail ? 'lg:col-span-7' : 'lg:col-span-12'} grid grid-cols-1 md:grid-cols-2 gap-4`}>
            {filteredCourses.length === 0 ? (
              <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
                目前沒有符合條件的開課專案
              </div>
            ) : filteredCourses.map(c => (
              <div
                key={c.id}
                onClick={() => { setSelectedCourseDetail(c); setCourseDetailClassFilter('ALL'); }}
                className={`bg-white p-5 rounded-2xl border cursor-pointer space-y-3 ${activeCourseDetail?.id === c.id ? 'border-indigo-500 ring-2 ring-indigo-100 shadow-md' : 'border-slate-200 hover:border-slate-300 shadow-sm'}`}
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
                      type="button"
                      onClick={() => {
                        let slots = Array.isArray(c.timeSlots) && c.timeSlots.length > 0
                          ? c.timeSlots.map(s => ({
                              dayOfWeek: Number(s.dayOfWeek),
                              startTime: String(s.startTime || '09:30'),
                              endTime: String(s.endTime || '11:00'),
                              teacherId: String(s.teacherId || ''),
                              classLabel: String(s.classLabel || '')
                            }))
                          : [];
                        if (!slots.length) {
                          const seen = new Set();
                          const bc = String(c.name || '').trim();
                          events.filter(ev => isEventLinkedToCourse(ev, c)).forEach(ev => {
                            const dow = parseLocalDate(ev.date).getDay();
                            const { startTime, endTime } = getSlotStartEnd(ev.slotIndices);
                            const rr = String(ev.reason || '').trim();
                            const lbl = rr.startsWith(`${bc}-`) ? rr.slice(bc.length + 1) : (rr !== bc && rr.startsWith(bc) ? rr.slice(bc.length) : '');
                            const sk = `${dow}_${startTime}_${endTime}_${ev.teacherId}_${lbl}`;
                            if (!seen.has(sk)) {
                              seen.add(sk);
                              slots.push({ dayOfWeek: dow, startTime, endTime, teacherId: String(ev.teacherId || ''), classLabel: lbl });
                            }
                          });
                        }
                        if (!slots.length) slots = [{ dayOfWeek: 1, startTime: '09:30', endTime: '11:00', teacherId: teachers[0]?.id ? String(teachers[0].id) : '', classLabel: '' }];
                        setCourseModal({
                          isOpen: true, id: String(c.id || ''), name: String(c.name || ''), organization: String(c.organization || ''),
                          projectTag: String(c.projectTag || projectTags[0] || 'LOHAS'), paymentType: String(c.paymentType || '單位付款'),
                          startDate: String(c.startDate || formatDateLocal(new Date())), endDate: String(c.endDate || formatDateLocal(new Date(Date.now() + 60 * 86400000))),
                          timeSlots: slots, excludeDates: Array.isArray(c.excludeDates) ? [...c.excludeDates] : [],
                          autoSyncToSchedule: false, syncScope: 'future', hasCustomRate: Boolean(c.hasCustomRate),
                          customHourlyRate: Number(c.customHourlyRate || 800), notes: String(c.notes || ''), archived: Boolean(c.archived)
                        });
                      }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={async () => { await setDoc(doc(db, 'courses', c.id), { ...c, archived: !c.archived }); if (selectedCourseDetail?.id === c.id) setSelectedCourseDetail(null); }}
                      className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg"
                    >
                      {c.archived ? <RotateCcw size={15} /> : <Archive size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCourseModal({ isOpen: true, course: c, deleteEvents: true, deletePayroll: true })}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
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
                    <span className="text-slate-400 block text-[10px]">已排入課表{canViewSalary ? ' / 鐘點費' : ''}</span>
                    <span className="font-bold text-indigo-700">
                      {events.filter(ev => isEventLinkedToCourse(ev, c)).length} 堂{canViewSalary ? ` · ${c.hasCustomRate ? `自訂 $${c.customHourlyRate}/hr` : '系統講師預設'}` : ''}
                    </span>
                  </div>
                </div>

                {Array.isArray(c.timeSlots) && c.timeSlots.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {c.timeSlots.map((slot, sIdx) => (
                      <span key={sIdx} className="px-2 py-1 rounded-lg bg-indigo-50/70 text-indigo-800 text-[11px] font-semibold border border-indigo-100">
                        {slot.classLabel ? <strong className="mr-1 text-slate-900">[{slot.classLabel}]</strong> : null}
                        週{DAY_LABELS[Number(slot.dayOfWeek)]} {slot.startTime}~{slot.endTime} ({teachers.find(t => String(t.id) === String(slot.teacherId))?.name || '未指派'})
                      </span>
                    ))}
                  </div>
                )}
                {c.notes && <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-2">{c.notes}</p>}
              </div>
            ))}
          </div>

          {activeCourseDetail && (
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-indigo-200 shadow-sm space-y-4 h-fit sticky top-20">
              <div className="flex justify-between items-start gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">{activeCourseDetail.projectTag}</span>
                  <h3 className="text-base font-black text-slate-900 mt-1">{activeCourseDetail.name}</h3>
                  <p className="text-xs text-slate-500">{activeCourseDetail.organization || '未填寫合作單位'}</p>
                </div>
                <button type="button" onClick={() => setSelectedCourseDetail(null)} className="text-slate-400"><XCircle size={20} /></button>
              </div>

              {detailSubClassNames.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs bg-slate-50 p-2 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 px-1">分班篩選：</span>
                  <button type="button" onClick={() => setCourseDetailClassFilter('ALL')} className={`px-2.5 py-1 rounded-lg font-bold ${courseDetailClassFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
                    全部 ({linkedEventsForDetail.length}堂)
                  </button>
                  {detailSubClassNames.map(ct => (
                    <button key={ct} type="button" onClick={() => setCourseDetailClassFilter(ct)} className={`px-2.5 py-1 rounded-lg font-bold ${courseDetailClassFilter === ct ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'}`}>
                      {ct.startsWith(`${activeCourseDetail.name}-`) ? ct.slice(activeCourseDetail.name.length + 1) : ct} ({linkedEventsForDetail.filter(ev => String(ev.reason || '').trim() === ct).length}堂)
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const classOpts = getCourseClassOptions(activeCourseDetail, events);
                  const pickedLabel = courseDetailClassFilter !== 'ALL' && courseDetailClassFilter.startsWith(`${activeCourseDetail.name}-`)
                    ? courseDetailClassFilter.slice(activeCourseDetail.name.length + 1).trim()
                    : (classOpts[0]?.classLabel || '');
                  setAttendanceCourseId(String(activeCourseDetail.id));
                  setAttendanceClassLabel(pickedLabel);
                  setAttendanceShowArchived(Boolean(activeCourseDetail.archived));
                  setAttendanceSubTab('stats');
                  setCurrentView('attendance');
                }}
                className="w-full py-2 px-3 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Users size={13} /> 管理此專案學員名單與出缺席統計
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSafeCopyWithPreview(buildUnitScheduleText(activeCourseDetail, upcomingEventsForDetail, `後續課程（${todayStr} 起）`), `已產出後續待上課程明細（${upcomingEventsForDetail.length} 堂）`)}
                  className="py-2 px-3 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Copy size={13} /> 複製之後課程 ({upcomingEventsForDetail.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleSafeCopyWithPreview(buildUnitScheduleText(activeCourseDetail, filteredEventsForDetail, '完整課表（含已上課）'), `已產出完整課表明細（${filteredEventsForDetail.length} 堂）`)}
                  className="py-2 px-3 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Copy size={13} /> 複製全部課表 ({filteredEventsForDetail.length})
                </button>
              </div>

              {Array.isArray(activeCourseDetail.timeSlots) && activeCourseDetail.timeSlots.length > 0 && (
                <button
                  type="button"
                  onClick={() => showConfirm(`確定將「${activeCourseDetail.name}」今天起 (${todayStr}) 的課表重新同步為最新時段與分班設定嗎？`, async () => {
                    const cleanName = String(activeCourseDetail.name || '').trim();
                    const oldFuture = events.filter(ev => isEventLinkedToCourse(ev, activeCourseDetail) && String(ev.date || '') >= todayStr);
                    const deletedIdSet = new Set(oldFuture.map(ev => ev.id));
                    for (const ev of oldFuture) await deleteDoc(doc(db, 'events', ev.id));
                    let syncedCount = 0;
                    const allConflicts = [];
                    const newlyCreated = [];
                    const effStart = String(activeCourseDetail.startDate || '') < todayStr ? todayStr : String(activeCourseDetail.startDate || todayStr);
                    for (const slot of activeCourseDetail.timeSlots) {
                      if (!slot.teacherId) continue;
                      const tName = teachers.find(t => String(t.id) === String(slot.teacherId))?.name || '老師';
                      const res = await submitBatchData({
                        courseName: buildSlotCourseTitle(cleanName, slot.classLabel),
                        startDate: effStart,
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
                      if (Array.isArray(res.conflicts)) res.conflicts.forEach(m => allConflicts.push(`${tName}：${m}`));
                    }
                    showAlert(`已完成「${cleanName}」同步！更新 ${syncedCount} 堂課程。${allConflicts.length ? `\n\n⚠️ ${allConflicts.length} 筆衝堂略過：\n${allConflicts.slice(0, 6).join('\n')}` : ''}`);
                  })}
                  className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={13} /> 立即同步最新時段至老師課表
                </button>
              )}

              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                {!filteredEventsForDetail.length ? (
                  <div className="p-6 text-center text-slate-400">尚無排入課表的課程紀錄</div>
                ) : filteredEventsForDetail.map((ev, idx) => {
                  const { startTime, endTime, hours } = getSlotStartEnd(ev.slotIndices);
                  return (
                    <div key={ev.id} className={`p-2.5 flex justify-between items-center hover:bg-slate-50 ${String(ev.date || '') < todayStr ? 'opacity-60' : ''} ${ev.isCancelled ? 'bg-rose-50/50' : ''}`}>
                      <div>
                        <span className="font-black text-slate-400 mr-2">#{idx + 1}</span>
                        <span className={`font-bold ${ev.isCancelled ? 'text-rose-700 line-through' : 'text-slate-800'}`}>{ev.date}</span>
                        {ev.isCancelled && <span className="ml-1.5 px-1.5 rounded bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold">已停課</span>}
                        {String(ev.reason || '').trim() !== String(activeCourseDetail.name || '').trim() && (
                          <span className="ml-1.5 px-1.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold">{ev.reason}</span>
                        )}
                        <span className="ml-2 text-slate-500">{ev.displayTime || `${startTime}~${endTime}`} ({hours}hr)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-indigo-700">{teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '未指派'}</span>
                        <button type="button" onClick={() => handleSlotClick(ev.teacherId, ev.date, (ev.slotIndices || [])[0] || 0)} className="text-slate-400 hover:text-indigo-600"><Edit3 size={13} /></button>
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

  // --- 視圖 3.5：各專案／分班學員名單與老師登入點名 ---
  const renderAttendanceView = () => {
    const todayStr = formatDateLocal(new Date());
    const myTid = String(currentUser?.teacherId || '');
    const pool = courses.filter(c => (isAdmin && attendanceShowArchived) ? Boolean(c.archived) : !Boolean(c.archived));

    // 老師端僅顯示自己有排課的專案與對應分班；管理員可檢視全部分班
    const visibleEntries = pool.map(c => {
      const opts = getCourseClassOptions(c, events).filter(opt => {
        if (isAdmin) return true;
        const inSlots = (Array.isArray(c.timeSlots) ? c.timeSlots : []).some(
          s => String(s.teacherId) === myTid && String(s.classLabel || '').trim() === opt.classLabel
        );
        const inEvents = events.some(
          ev => isEventLinkedToCourse(ev, c) && !ev.isCancelled && String(ev.teacherId) === myTid && getEventClassLabel(ev, c) === opt.classLabel
        );
        return inSlots || inEvents;
      });
      return { course: c, classOptions: opts };
    }).filter(e => e.classOptions.length > 0);

    const activeEntry = visibleEntries.find(e => String(e.course.id) === String(attendanceCourseId)) || visibleEntries[0] || null;
    const activeCourse = activeEntry?.course || null;
    const activeClassOption = activeEntry
      ? (activeEntry.classOptions.find(o => o.classLabel === attendanceClassLabel) || activeEntry.classOptions[0])
      : null;
    const activeRosterId = activeCourse && activeClassOption ? activeClassOption.rosterId : '';
    const rosterDoc = activeRosterId ? (courseRosters.find(r => r.id === activeRosterId) || null) : null;
    const allRosterStudents = Array.isArray(rosterDoc?.students) ? rosterDoc.students : [];
    const activeStudents = allRosterStudents.filter(s => s && s.active !== false);
    const inactiveStudents = allRosterStudents.filter(s => s && s.active === false);

    // 課表排定日期快選（排除停課日；老師優先看到自己負責該班的日期）
    const scheduledDates = (() => {
      if (!activeCourse || !activeClassOption) return [];
      const map = {};
      events.forEach(ev => {
        if (!isEventLinkedToCourse(ev, activeCourse) || ev.isCancelled) return;
        if (getEventClassLabel(ev, activeCourse) !== activeClassOption.classLabel) return;
        if (!isAdmin && String(ev.teacherId) !== myTid) return;
        const ds = String(ev.date || '');
        if (!ds) return;
        const tName = teachers.find(t => String(t.id) === String(ev.teacherId))?.name || '';
        if (!map[ds]) map[ds] = { date: ds, teachers: new Set() };
        if (tName) map[ds].teachers.add(tName);
      });
      return Object.values(map)
        .map(x => ({ date: x.date, teacherNames: Array.from(x.teachers).join('、') }))
        .sort((a, b) => a.date.localeCompare(b.date));
    })();

    const classAttendanceLogs = activeRosterId
      ? courseAttendance
          .filter(a => a.rosterId === activeRosterId)
          .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      : [];
    const savedDateSet = new Set(classAttendanceLogs.map(a => a.date));
    const currentDaySavedDoc = classAttendanceLogs.find(a => a.date === attendanceDate) || null;

    // 計算當日草稿點名統計
    const dayCounts = { present: 0, absent: 0, leave: 0, unmarked: 0 };
    activeStudents.forEach(s => {
      const st = attendanceDraftRecords[s.id];
      if (st === 'present') dayCounts.present++;
      else if (st === 'absent') dayCounts.absent++;
      else if (st === 'leave') dayCounts.leave++;
      else dayCounts.unmarked++;
    });

    // 計算每位學員累計出席統計（供管理員檢視與複製）
    const studentStats = allRosterStudents.map(s => {
      let present = 0;
      let absent = 0;
      let leave = 0;
      classAttendanceLogs.forEach(log => {
        const st = log.records?.[s.id];
        if (st === 'present') present++;
        else if (st === 'absent') absent++;
        else if (st === 'leave') leave++;
      });
      const total = present + absent + leave;
      const rate = total > 0 ? Math.round((present / total) * 100) : null;
      return { ...s, present, absent, leave, total, rate };
    });

    const overallPresent = studentStats.reduce((sum, s) => sum + s.present, 0);
    const overallAbsent = studentStats.reduce((sum, s) => sum + s.absent, 0);
    const overallLeave = studentStats.reduce((sum, s) => sum + s.leave, 0);
    const overallMarked = overallPresent + overallAbsent + overallLeave;
    const overallRate = overallMarked > 0 ? Math.round((overallPresent / overallMarked) * 100) : null;

    // 即時解析輸入／貼上的單筆或多筆學員姓名，區分新學員與重複名單
    const parsedStudentNames = parseBulkStudentNames(attendanceNewStudentName);
    const activeNameSet = new Set(activeStudents.map(s => String(s.name || '').trim()));
    const newStudentCandidates = parsedStudentNames.filter(n => !activeNameSet.has(n));
    const dupStudentCandidates = parsedStudentNames.filter(n => activeNameSet.has(n));

    const handleAddStudent = async (e) => {
      e.preventDefault();
      if (!activeCourse || !activeClassOption) return;
      if (parsedStudentNames.length === 0) {
        return showAlert('請輸入學員姓名，或直接貼上整批分行名單！');
      }
      if (newStudentCandidates.length === 0) {
        return showAlert(
          parsedStudentNames.length === 1
            ? `本班名單中已經有「${parsedStudentNames[0]}」囉！`
            : `貼上的 ${parsedStudentNames.length} 位學員皆已在本班名單中，無需重複加入！`
        );
      }

      try {
        const now = Date.now();
        const addedList = newStudentCandidates.map((cleanName, idx) => ({
          id: `stu_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          active: true,
          addedBy: currentUser?.name || '',
          createdAt: now
        }));
        const nextStudents = [...allRosterStudents, ...addedList];
        await setDoc(doc(db, 'course_rosters', activeRosterId), {
          id: activeRosterId,
          courseId: String(activeCourse.id),
          courseName: String(activeCourse.name),
          classLabel: String(activeClassOption.classLabel || ''),
          students: nextStudents,
          updatedAt: now
        });
        setAttendanceNewStudentName('');

        // 單筆直接靜默加入更順手；多筆匯入或有自動略過重複時顯示結果摘要
        if (addedList.length > 1 || dupStudentCandidates.length > 0) {
          const dupMsg = dupStudentCandidates.length > 0
            ? `\n（已自動略過名單中重複的 ${dupStudentCandidates.length} 位：${dupStudentCandidates.slice(0, 6).join('、')}${dupStudentCandidates.length > 6 ? '...' : ''}）`
            : '';
          showAlert(`已一次新增 ${addedList.length} 位學員至本分班名單！${dupMsg}`);
        }
      } catch (err) {
        console.error('Add students error:', err);
        showAlert(`新增學員失敗：${err?.message || '請稍後再試'}`);
      }
    };

    // 新增學員下方的即時解析預覽條（讓使用者送出前確認名單無誤）
    const renderBulkStudentHint = () => {
      if (parsedStudentNames.length === 0) return null;
      return (
        <div className="w-full space-y-1.5 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="text-indigo-700">✓ 偵測到 {newStudentCandidates.length} 位新學員</span>
            {dupStudentCandidates.length > 0 && (
              <span className="text-amber-700">（自動略過重複 {dupStudentCandidates.length} 位）</span>
            )}
            <button
              type="button"
              onClick={() => setAttendanceNewStudentName('')}
              className="ml-auto text-slate-400 hover:text-rose-600 font-bold"
            >
              清空
            </button>
          </div>
          {parsedStudentNames.length > 1 && (
            <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-1">
              {parsedStudentNames.map(n => {
                const isDup = activeNameSet.has(n);
                return (
                  <span
                    key={n}
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                      isDup
                        ? 'bg-amber-50 text-amber-700 border-amber-200 line-through'
                        : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                    }`}
                  >
                    {n}{isDup ? '（已存在）' : ''}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      );
    };

    const handleToggleStudentActive = async (stu) => {
      if (!isAdmin || !activeCourse || !activeClassOption) return;
      const nextStudents = allRosterStudents.map(s => s.id === stu.id ? { ...s, active: s.active === false } : s);
      await setDoc(doc(db, 'course_rosters', activeRosterId), {
        id: activeRosterId,
        courseId: String(activeCourse.id),
        courseName: String(activeCourse.name),
        classLabel: String(activeClassOption.classLabel || ''),
        students: nextStudents,
        updatedAt: Date.now()
      });
    };

    const handleDeleteStudent = (stu) => {
      if (!isAdmin || !activeCourse || !activeClassOption) return;
      showConfirm(`確定要永久刪除學員「${stu.name}」嗎？（若僅希望暫停點名並保留歷史出缺席統計，建議改按「停用」）`, async () => {
        const nextStudents = allRosterStudents.filter(s => s.id !== stu.id);
        await setDoc(doc(db, 'course_rosters', activeRosterId), {
          id: activeRosterId,
          courseId: String(activeCourse.id),
          courseName: String(activeCourse.name),
          classLabel: String(activeClassOption.classLabel || ''),
          students: nextStudents,
          updatedAt: Date.now()
        });
      });
    };

    const handleSaveAttendance = async () => {
      if (!activeCourse || !activeClassOption) return;
      if (activeStudents.length === 0 && !String(attendanceDraftNote || '').trim()) {
        return showAlert('請先新增學員姓名或填寫當日課堂備註再儲存！');
      }
      const docId = `${activeRosterId}__${attendanceDate}`;
      await setDoc(doc(db, 'course_attendance', docId), {
        id: docId,
        rosterId: activeRosterId,
        courseId: String(activeCourse.id),
        courseName: String(activeCourse.name),
        classLabel: String(activeClassOption.classLabel || ''),
        date: attendanceDate,
        records: { ...attendanceDraftRecords },
        note: String(attendanceDraftNote || '').trim(),
        recordedBy: currentUser?.name || '',
        updatedAt: Date.now()
      });
      showAlert(
        `已儲存【${activeCourse.name}${activeClassOption.classLabel ? ` - ${activeClassOption.classLabel} 班` : ''}】${attendanceDate} 的點名紀錄！\n` +
        `出席 ${dayCounts.present} 人 · 缺席 ${dayCounts.absent} 人 · 請假 ${dayCounts.leave} 人` +
        (dayCounts.unmarked > 0 ? `（尚有 ${dayCounts.unmarked} 人未標記）` : '')
      );
    };

    const buildRosterStatsCopyText = () => {
      if (!activeCourse || !activeClassOption) return '';
      const titleSuffix = activeClassOption.classLabel ? ` - ${activeClassOption.classLabel} 班` : '';
      const lines = [
        `【${activeCourse.name}${titleSuffix}｜學員名單與出缺席統計】`,
        `啟用學員：${activeStudents.length} 人${inactiveStudents.length ? `（已停用 ${inactiveStudents.length} 人）` : ''}`,
        `累計點名：${classAttendanceLogs.length} 堂｜整體出席率：${overallRate !== null ? `${overallRate}%` : '尚無紀錄'}`,
        `累計統計：出席 ${overallPresent} / 缺席 ${overallAbsent} / 請假 ${overallLeave}`,
        '------------------------------------',
        ...studentStats.map((s, idx) => {
          const stLabel = s.active === false ? ' [已停用]' : '';
          return `${String(idx + 1).padStart(2, '0')}. ${s.name}${stLabel}｜出席 ${s.present} · 缺席 ${s.absent} · 請假 ${s.leave}（${s.rate !== null ? `出席率 ${s.rate}%` : '尚無紀錄'}）`;
        }),
        ...(classAttendanceLogs.length > 0 ? [
          '',
          '【歷次點名日期與課堂備註】',
          ...classAttendanceLogs.slice(0, 20).map(log => {
            const p = activeStudents.filter(s => log.records?.[s.id] === 'present').length + inactiveStudents.filter(s => log.records?.[s.id] === 'present').length;
            const a = Object.values(log.records || {}).filter(v => v === 'absent').length;
            const lv = Object.values(log.records || {}).filter(v => v === 'leave').length;
            return `• ${log.date}｜出席 ${p} / 缺席 ${a} / 請假 ${lv}${log.note ? `｜備註：${log.note}` : ''}`;
          })
        ] : [])
      ];
      return lines.join('\n');
    };

    const currentTab = isAdmin ? attendanceSubTab : 'rollcall';

    return (
      <div className="w-full max-w-6xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <CheckSquare size={20} className="text-indigo-600" />
              {isAdmin ? '學員名單與點名管理' : '課程點名'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAdmin
                ? '各分班獨立一份學員名單，可停用／恢復／刪除學員，檢視累計出席率並一鍵複製統計報表'
                : '僅顯示您有排課的專案與對應分班；可新增學員姓名、進行點名（出席 / 缺席 / 請假）與填寫當日備註'}
            </p>
          </div>
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button type="button" onClick={() => setAttendanceShowArchived(false)} className={`px-3 py-1.5 rounded-lg font-bold ${!attendanceShowArchived ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>進行中</button>
                <button type="button" onClick={() => setAttendanceShowArchived(true)} className={`px-3 py-1.5 rounded-lg font-bold ${attendanceShowArchived ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>已封存</button>
              </div>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button type="button" onClick={() => setAttendanceSubTab('rollcall')} className={`px-3 py-1.5 rounded-lg font-bold ${currentTab === 'rollcall' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>📋 單日點名</button>
                <button type="button" onClick={() => setAttendanceSubTab('stats')} className={`px-3 py-1.5 rounded-lg font-bold ${currentTab === 'stats' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>📊 名單與統計</button>
              </div>
            </div>
          )}
        </div>

        {visibleEntries.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
            {isAdmin ? '目前尚無可點名的開課專案，請先至「開課專案清單」建立專案。' : '目前課表中尚未找到您負責的進行中專案或分班。'}
          </div>
        ) : (
          <>
            {/* 步驟 1：選擇專案與對應分班 */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="font-bold text-slate-600">1. 選擇要點名的專案：</div>
              <div className="flex flex-wrap gap-2">
                {visibleEntries.map(({ course, classOptions }) => {
                  const isSel = activeCourse && String(activeCourse.id) === String(course.id);
                  const totalStuInCourse = classOptions.reduce((sum, opt) => {
                    const r = courseRosters.find(x => x.id === opt.rosterId);
                    return sum + (Array.isArray(r?.students) ? r.students.filter(s => s.active !== false).length : 0);
                  }, 0);
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => {
                        setAttendanceCourseId(String(course.id));
                        setAttendanceClassLabel(classOptions[0]?.classLabel || '');
                      }}
                      className={`px-3.5 py-2 rounded-xl font-bold border transition-all flex items-center gap-1.5 ${
                        isSel ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span>{course.name}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${isSel ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        {totalStuInCourse}人
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeEntry && activeEntry.classOptions.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <span className="font-bold text-slate-500">分班名單（各分班獨立）：</span>
                  {activeEntry.classOptions.map(opt => {
                    const isSel = activeClassOption?.classLabel === opt.classLabel;
                    const r = courseRosters.find(x => x.id === opt.rosterId);
                    const cnt = Array.isArray(r?.students) ? r.students.filter(s => s.active !== false).length : 0;
                    return (
                      <button
                        key={opt.rosterId}
                        type="button"
                        onClick={() => setAttendanceClassLabel(opt.classLabel)}
                        className={`px-3 py-1.5 rounded-lg font-bold border transition-all ${
                          isSel ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-indigo-50/50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                        }`}
                      >
                        {opt.displayLabel}（{cnt} 人）
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {activeCourse && activeClassOption && currentTab === 'rollcall' && (
              <div className="space-y-4 text-xs">
                {/* 步驟 2：日期選擇與課表排定日期快選 */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-700">2. 點名日期：</span>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={e => e.target.value && setAttendanceDate(e.target.value)}
                        className="px-3 py-1.5 border border-slate-200 rounded-xl font-black text-indigo-700 bg-slate-50"
                      />
                      <button type="button" onClick={() => setAttendanceDate(todayStr)} className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl font-bold">今天</button>
                      {currentDaySavedDoc ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                          ✓ 已點名（{currentDaySavedDoc.recordedBy || '已記錄'}）· 修改後請按下方儲存
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[11px]">
                          此日期尚未儲存點名紀錄
                        </span>
                      )}
                    </div>
                    {isAdmin && currentDaySavedDoc && (
                      <button
                        type="button"
                        onClick={() => showConfirm(`確定刪除 ${attendanceDate} 的整筆點名紀錄嗎？`, async () => {
                          await deleteDoc(doc(db, 'course_attendance', currentDaySavedDoc.id));
                          showAlert(`已刪除 ${attendanceDate} 的點名紀錄。`);
                        })}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold flex items-center gap-1"
                      >
                        <Trash2 size={13} /> 刪除此日紀錄
                      </button>
                    )}
                  </div>

                  {scheduledDates.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">課表排定日期快選：</div>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                        {scheduledDates.map(item => {
                          const isSelected = item.date === attendanceDate;
                          const isDone = savedDateSet.has(item.date);
                          const isTodayChip = item.date === todayStr;
                          const dow = DAY_LABELS[parseLocalDate(item.date).getDay()];
                          return (
                            <button
                              key={item.date}
                              type="button"
                              onClick={() => setAttendanceDate(item.date)}
                              className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] transition-all flex items-center gap-1 ${
                                isSelected
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : isDone
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                    : isTodayChip
                                      ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.date.slice(5)}({dow})</span>
                              {isDone && <span className="text-[10px]">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 步驟 3：新增學員 + 逐一出席點名 + 當日課堂備註 */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900">
                        {activeCourse.name}{activeClassOption.classLabel ? ` - ${activeClassOption.classLabel} 班` : ''}｜{attendanceDate} 點名表
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-1 text-[11px] font-bold">
                        <span className="text-slate-600">應點 {activeStudents.length} 人</span>
                        <span className="text-emerald-700">出席 {dayCounts.present}</span>
                        <span className="text-rose-700">缺席 {dayCounts.absent}</span>
                        <span className="text-amber-700">請假 {dayCounts.leave}</span>
                        {dayCounts.unmarked > 0 && <span className="text-slate-400">未標記 {dayCounts.unmarked}</span>}
                      </div>
                    </div>
                    {activeStudents.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const allPresent = { ...attendanceDraftRecords };
                          activeStudents.forEach(s => { allPresent[s.id] = 'present'; });
                          setAttendanceDraftRecords(allPresent);
                        }}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-bold"
                      >
                        全部設為出席
                      </button>
                    )}
                  </div>

                  {/* 新增學員（支援單筆輸入或貼上整批分行姓名） */}
                  <form onSubmit={handleAddStudent} className="flex flex-wrap gap-2 items-start bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <textarea
                      rows={attendanceNewStudentName.includes('\n') ? Math.min(6, Math.max(2, attendanceNewStudentName.split('\n').length)) : 2}
                      value={attendanceNewStudentName}
                      onChange={e => setAttendanceNewStudentName(e.target.value)}
                      onKeyDown={e => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleAddStudent(e);
                      }}
                      placeholder={'輸入單筆姓名，或直接貼上整批分行名單（支援 LINE 接龍編號、Excel 貼上）\n例如：\n王小明\n陳小華'}
                      className="flex-1 min-w-[200px] p-2.5 border border-slate-200 rounded-xl bg-white font-bold outline-none focus:border-indigo-500 resize-y leading-relaxed"
                    />
                    <button type="submit" className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1 shrink-0">
                      <Plus size={14} /> {newStudentCandidates.length > 1 ? `一次加入 ${newStudentCandidates.length} 位` : '新增學員'}
                    </button>
                    {renderBulkStudentHint()}
                    {!isAdmin && (
                      <span className="w-full text-[11px] text-slate-400">※ 老師可新增或批次貼上學員姓名；如需刪除或停用名單請洽管理員處理。</span>
                    )}
                  </form>

                  {/* 學員出席清單 */}
                  {activeStudents.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      本分班目前還沒有學員，請從上方輸入學員姓名加入！
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {activeStudents.map((stu, idx) => {
                        const status = attendanceDraftRecords[stu.id] || '';
                        const pickStatus = (nextSt) => {
                          setAttendanceDraftRecords(prev => {
                            const updated = { ...prev };
                            if (updated[stu.id] === nextSt) delete updated[stu.id];
                            else updated[stu.id] = nextSt;
                            return updated;
                          });
                        };
                        return (
                          <div key={stu.id} className="p-3 flex flex-wrap justify-between items-center gap-3 hover:bg-slate-50/80">
                            <div className="flex items-center gap-2.5 min-w-[120px]">
                              <span className="text-[11px] font-black text-slate-400 w-7">#{idx + 1}</span>
                              <span className="text-sm font-black text-slate-900">{stu.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 ml-auto">
                              <button
                                type="button"
                                onClick={() => pickStatus('present')}
                                className={`px-3.5 py-2 rounded-xl font-bold border transition-all ${
                                  status === 'present' ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                                }`}
                              >
                                出席
                              </button>
                              <button
                                type="button"
                                onClick={() => pickStatus('absent')}
                                className={`px-3.5 py-2 rounded-xl font-bold border transition-all ${
                                  status === 'absent' ? 'bg-rose-600 text-white border-rose-600 shadow-sm' : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                                }`}
                              >
                                缺席
                              </button>
                              <button
                                type="button"
                                onClick={() => pickStatus('leave')}
                                className={`px-3.5 py-2 rounded-xl font-bold border transition-all ${
                                  status === 'leave' ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                                }`}
                              >
                                請假
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 當日課堂備註 */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">當日課堂備註（選填）</label>
                    <textarea
                      rows={2}
                      value={attendanceDraftNote}
                      onChange={e => setAttendanceDraftNote(e.target.value)}
                      placeholder="例如：今天新增 1 位體驗同學、下週記得提醒大家帶彈力帶..."
                      className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-black shadow-sm flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} /> 儲存點名紀錄（{attendanceDate}）
                  </button>
                </div>
              </div>
            )}

            {/* 管理員專用：名單管理、累計出席率統計與歷次點名紀錄 */}
            {isAdmin && activeCourse && activeClassOption && currentTab === 'stats' && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="bg-slate-900 text-white p-4 rounded-2xl">
                    <div className="text-[11px] text-slate-300 font-semibold">啟用學員人數</div>
                    <div className="text-2xl font-black mt-0.5">{activeStudents.length} 人</div>
                    {inactiveStudents.length > 0 && <div className="text-[10px] text-slate-300 mt-0.5">另已停用 {inactiveStudents.length} 人</div>}
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-semibold">累計已點名堂數</div>
                    <div className="text-2xl font-black text-indigo-700 mt-0.5">{classAttendanceLogs.length} 堂</div>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
                    <div className="text-[11px] text-emerald-700 font-bold">整體平均出席率</div>
                    <div className="text-2xl font-black text-emerald-800 mt-0.5">{overallRate !== null ? `${overallRate}%` : '—'}</div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-semibold">累計 出席 / 缺席 / 請假</div>
                    <div className="text-base font-black text-slate-900 mt-1.5">
                      <span className="text-emerald-700">{overallPresent}</span> / <span className="text-rose-700">{overallAbsent}</span> / <span className="text-amber-700">{overallLeave}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <h3 className="text-sm font-black text-slate-900">
                        {activeCourse.name}{activeClassOption.classLabel ? ` - ${activeClassOption.classLabel} 班` : ''}｜學員名單與累計出席統計
                      </h3>
                      <p className="text-[11px] text-slate-400">可停用離班學員以保留歷史出席數據，或永久刪除誤建姓名</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSafeCopyWithPreview(buildRosterStatsCopyText(), `已備妥「${activeCourse.name}${activeClassOption.classLabel ? ` - ${activeClassOption.classLabel} 班` : ''}」名單與出席統計`)}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 shrink-0"
                    >
                      <Copy size={13} /> 複製名單與出席統計
                    </button>
                  </div>

                  <form onSubmit={handleAddStudent} className="p-4 border-b border-slate-100 flex flex-wrap items-start gap-2 bg-slate-50/50">
                    <textarea
                      rows={attendanceNewStudentName.includes('\n') ? Math.min(6, Math.max(2, attendanceNewStudentName.split('\n').length)) : 2}
                      value={attendanceNewStudentName}
                      onChange={e => setAttendanceNewStudentName(e.target.value)}
                      onKeyDown={e => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleAddStudent(e);
                      }}
                      placeholder={'後台新增單筆姓名，或直接貼上整批分行名單（支援 LINE 接龍編號、Excel 貼上）\n例如：\n1. 王小明\n2. 陳小華'}
                      className="flex-1 min-w-[200px] p-2.5 border border-slate-200 rounded-xl bg-white font-bold outline-none focus:border-indigo-500 resize-y leading-relaxed"
                    />
                    <button type="submit" className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1 shrink-0">
                      <Plus size={14} /> {newStudentCandidates.length > 1 ? `一次加入 ${newStudentCandidates.length} 位` : '新增學員'}
                    </button>
                    {renderBulkStudentHint()}
                  </form>

                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50/60 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4 font-bold">#</th>
                          <th className="py-2.5 px-4 font-bold">學員姓名</th>
                          <th className="py-2.5 px-3 font-bold text-center">狀態</th>
                          <th className="py-2.5 px-3 font-bold text-center">出席</th>
                          <th className="py-2.5 px-3 font-bold text-center">缺席</th>
                          <th className="py-2.5 px-3 font-bold text-center">請假</th>
                          <th className="py-2.5 px-3 font-bold text-center">出席率</th>
                          <th className="py-2.5 px-4 font-bold text-right">管理操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {studentStats.length === 0 ? (
                          <tr><td colSpan={8} className="py-8 text-center text-slate-400">本分班尚無學員資料</td></tr>
                        ) : studentStats.map((s, idx) => (
                          <tr key={s.id} className={`hover:bg-slate-50 ${s.active === false ? 'opacity-55 bg-slate-50/60' : ''}`}>
                            <td className="py-3 px-4 font-bold text-slate-400">{idx + 1}</td>
                            <td className="py-3 px-4 font-black text-slate-900">{s.name}</td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.active === false ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700'}`}>
                                {s.active === false ? '已停用' : '啟用中'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center font-bold text-emerald-700">{s.present}</td>
                            <td className="py-3 px-3 text-center font-bold text-rose-700">{s.absent}</td>
                            <td className="py-3 px-3 text-center font-bold text-amber-700">{s.leave}</td>
                            <td className="py-3 px-3 text-center">
                              {s.rate !== null ? (
                                <span className={`px-2 py-0.5 rounded font-black text-[11px] ${s.rate >= 80 ? 'bg-emerald-50 text-emerald-700' : s.rate >= 60 ? 'bg-amber-50 text-amber-800' : 'bg-rose-50 text-rose-700'}`}>
                                  {s.rate}%
                                </span>
                              ) : <span className="text-slate-400">—</span>}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStudentActive(s)}
                                  className={`px-2.5 py-1 rounded-lg font-bold border ${s.active === false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}
                                >
                                  {s.active === false ? '恢復' : '停用'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteStudent(s)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                                  title="永久刪除學員"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 歷次點名紀錄與課堂備註 */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-sm font-black text-slate-900">歷次點名紀錄與課堂備註（{classAttendanceLogs.length} 堂）</h3>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {classAttendanceLogs.length === 0 ? (
                      <div className="p-6 text-center text-slate-400">尚未有任何點名紀錄</div>
                    ) : classAttendanceLogs.map(log => {
                      const vals = Object.values(log.records || {});
                      const p = vals.filter(v => v === 'present').length;
                      const a = vals.filter(v => v === 'absent').length;
                      const lv = vals.filter(v => v === 'leave').length;
                      return (
                        <div key={log.id} className="p-3.5 px-5 flex flex-wrap justify-between items-center gap-3 hover:bg-slate-50">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-black text-slate-900">{log.date}</span>
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">出席 {p}</span>
                              <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold text-[10px]">缺席 {a}</span>
                              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold text-[10px]">請假 {lv}</span>
                              <span className="text-[11px] text-slate-400">紀錄：{log.recordedBy || '-'}</span>
                            </div>
                            {log.note && <div className="text-[11px] text-slate-600">📝 {log.note}</div>}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setAttendanceDate(log.date);
                                setAttendanceSubTab('rollcall');
                              }}
                              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold"
                            >
                              ✏️ 編輯
                            </button>
                            <button
                              type="button"
                              onClick={() => showConfirm(`確定刪除 ${log.date} 的點名紀錄嗎？`, () => deleteDoc(doc(db, 'course_attendance', log.id)))}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const renderPtView = () => {
    const visibleGroups = isAdmin ? ptGroups : ptGroups.filter(g => String(g.teacherId) === String(currentUser.teacherId));
    return (
      <div className="w-full max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2"><Dumbbell size={20} className="text-indigo-600" /> 重訓學員專區</h2>
            <p className="text-xs text-slate-500 mt-0.5">登記每堂上課日期與當堂實際場地費，儲存後自動同步至教練對應月份薪資明細</p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setPtModal({
                isOpen: true, id: '', name: '', teacherId: teachers[0]?.id ? String(teachers[0].id) : '',
                sessionFee: 1200, defaultVenueFee: 300, totalSessions: 8, notes: '',
                sessions: Array.from({ length: 8 }, (_, idx) => ({ index: idx + 1, date: '', hasVenueFee: true, venueFee: 300 }))
              })}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus size={15} /> 新增重訓學員組別
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {!visibleGroups.length ? (
            <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
              目前沒有重訓學員組別紀錄
            </div>
          ) : visibleGroups.map(g => {
            const sessions = Array.isArray(g.sessions) ? g.sessions : [];
            const completed = sessions.filter(s => Boolean(s.date));
            const total = Number(g.totalSessions) || sessions.length || 1;
            const pct = Math.min(100, Math.round((completed.length / total) * 100));
            return (
              <div key={g.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3.5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold">
                        負責教練：{teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未指派'}
                      </span>
                      <h3 className="text-base font-black text-slate-900 mt-1.5">{g.name}</h3>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => showConfirm(`確定刪除重訓組別「${g.name}」嗎？`, async () => {
                          await deleteDoc(doc(db, 'pt_groups', g.id));
                          for (const r of payrollRecords.filter(r => r.ptGroupId === g.id)) await deleteDoc(doc(db, 'payroll_records', r.id));
                        })}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  {canViewSalary && (
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div><span className="text-slate-400 block text-[10px]">單堂教練課費</span><span className="font-black text-indigo-700">${Number(g.sessionFee || 0).toLocaleString()}</span></div>
                      <div><span className="text-slate-400 block text-[10px]">預設單堂場地費</span><span className="font-black text-amber-700">${Number(g.defaultVenueFee || 0).toLocaleString()}</span></div>
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold"><span className="text-slate-600">上課進度</span><span className="text-indigo-700">{completed.length} / {total} 堂 ({pct}%)</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                  {completed.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {completed.slice(-6).map(s => (
                        <span key={s.index} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          #{s.index} {String(s.date).slice(5)}{s.hasVenueFee && Number(s.venueFee) > 0 && canViewSalary ? ` (場$${s.venueFee})` : ''}
                        </span>
                      ))}
                    </div>
                  )}
                  {g.notes && <p className="text-[11px] text-slate-500">{g.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const cnt = Math.max(1, Number(g.totalSessions) || sessions.length || 8);
                    setPtModal({
                      isOpen: true, id: g.id, name: g.name, teacherId: String(g.teacherId || ''),
                      sessionFee: Number(g.sessionFee || 0), defaultVenueFee: Number(g.defaultVenueFee || 0), totalSessions: cnt, notes: g.notes || '',
                      sessions: Array.from({ length: cnt }, (_, idx) => sessions[idx]
                        ? { index: idx + 1, date: sessions[idx].date || '', hasVenueFee: Boolean(sessions[idx].hasVenueFee), venueFee: Number(sessions[idx].venueFee ?? g.defaultVenueFee ?? 0) }
                        : { index: idx + 1, date: '', hasVenueFee: true, venueFee: Number(g.defaultVenueFee || 0) }
                      )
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

  const renderPayrollView = () => {
    const visibleSummaries = isAdmin ? personSummaries : personSummaries.filter(s => s.payeeName === currentUser.name);
    const getCourseSortTitle = (desc) => String(desc || '').replace(/^\[重訓\]\s*/, '').split('(')[0].split('｜')[0].trim();
    const cat0List = monthPayrollRecords.filter(r => r.category === '0');
    const cat1List = monthPayrollRecords.filter(r => r.category === '1');
    const cat2TeachingList = monthPayrollRecords
      .filter(r => r.category === '2' && !r.isAutoBonus)
      .sort((a, b) => {
        const iA = teachers.findIndex(t => t.name === a.payeeName);
        const iB = teachers.findIndex(t => t.name === b.payeeName);
        const oA = iA === -1 ? 999 : iA;
        const oB = iB === -1 ? 999 : iB;
        const cA = getCourseSortTitle(a.description);
        const cB = getCourseSortTitle(b.description);
        return cat2SortBy === 'course'
          ? (cA.localeCompare(cB, 'zh-Hant') || oA - oB || String(a.payeeName || '').localeCompare(String(b.payeeName || ''), 'zh-Hant'))
          : (oA - oB || String(a.payeeName || '').localeCompare(String(b.payeeName || ''), 'zh-Hant') || cA.localeCompare(cB, 'zh-Hant'));
      });
    const cat2BonusList = monthPayrollRecords.filter(r => r.category === '2' && Boolean(r.isAutoBonus));
    const sum = (k) => visibleSummaries.reduce((a, x) => a + x[k], 0);
    const mySummary = !isAdmin ? visibleSummaries[0] : null;
    const batchSalaryTargets = personSummaries.filter(s => s.isLineBound && s.pendingTotal > 0 && s.confirmation.status === 'none');
    const handleDeleteRec = (rec) => showConfirm(`確定刪除「${rec.payeeName} - ${rec.description}」嗎？`, async () => {
      await deleteDoc(doc(db, 'payroll_records', rec.id));
      if (rec.category === '2' && !rec.isAutoBonus) await syncMonthlyBonusForAllTeachers(rec.month, payrollRecords.filter(r => r.id !== rec.id));
    });

    const renderDetailTable = (title, badge, badgeCls, records, options = {}) => {
      const { isCat0 = false, groupByTeacher = false, groupByCourse = false, headerExtra = null } = options;
      const subtotalUnpaid = records.reduce((s, r) => s + (isCat0 && r.paidStatus === 'paid' ? 0 : (Number(r.amount) || 0)), 0);
      const subtotalPaid = isCat0 ? records.reduce((s, r) => s + (r.paidStatus === 'paid' ? (Number(r.amount) || 0) : 0), 0) : 0;
      const subtotalAdvUnpaid = isCat0 ? records.reduce((s, r) => s + (r.paidStatus !== 'paid' && !isCollectionRecord(r) ? (Number(r.amount) || 0) : 0), 0) : 0;
      const subtotalColUnpaid = isCat0 ? records.reduce((s, r) => s + (r.paidStatus !== 'paid' && isCollectionRecord(r) ? (Number(r.amount) || 0) : 0), 0) : 0;
      return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center ${badgeCls}`}>{badge}</span>
              <h3 className="text-sm font-black text-slate-900">{title}</h3>
              <span className="text-xs font-semibold text-slate-400">({records.length} 筆)</span>
              {headerExtra}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {isCat0 ? (
                <>
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">代墊 {formatSignedCurrency(subtotalAdvUnpaid)}</span>
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">代收 {formatSignedCurrency(subtotalColUnpaid)}</span>
                  <span className="font-black text-slate-900">淨額：{formatSignedCurrency(subtotalUnpaid)}</span>
                </>
              ) : (
                <span className="font-black text-slate-900">小計：${subtotalUnpaid.toLocaleString()}</span>
              )}
              {isCat0 && subtotalPaid !== 0 && <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">✓ 已結清：{formatSignedCurrency(subtotalPaid)}</span>}
              {isAdmin && !options.hideAdd && (
                <button
                  type="button"
                  onClick={() => setPayrollModal({
                    isOpen: true, id: '', month: selectedPayrollMonth, category: options.defaultCategory || '0', entryType: 'advance',
                    payeeName: teachers[0]?.name || '', teacherId: teachers[0]?.id || '', amount: 0,
                    handlerName: currentUser.name, description: '', hours: 0, projectTag: projectTags[0] || 'LOHAS',
                    paidStatus: 'unpaid', selectedTemplateId: ''
                  })}
                  className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-bold text-slate-700"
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
                  {isCat0 && <th className="py-2.5 px-4 font-bold text-center">結清狀態</th>}
                  {isAdmin && <th className="py-2.5 px-4 font-bold text-right">操作</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!records.length ? (
                  <tr><td colSpan={isCat0 ? (isAdmin ? 8 : 7) : (isAdmin ? 7 : 6)} className="py-6 text-center text-slate-400">本月無此類別明細</td></tr>
                ) : records.map((r, idx) => {
                  const isPaid = isCat0 && r.paidStatus === 'paid';
                  const isCol = isCat0 && isCollectionRecord(r);
                  const divider = (groupByTeacher && idx > 0 && records[idx - 1].payeeName !== r.payeeName) ||
                    (groupByCourse && idx > 0 && getCourseSortTitle(records[idx - 1].description) !== getCourseSortTitle(r.description));
                  const badTag = !r.projectTag || r.projectTag === '未分類' || (!projectTags.includes(r.projectTag) && !['線上課', '重訓'].includes(r.projectTag));
                  return (
                    <tr key={r.id} className={`hover:bg-slate-50/80 ${divider ? 'border-t-2 border-indigo-200' : ''} ${isPaid ? 'bg-emerald-50/20' : isCol ? 'bg-rose-50/25' : ''}`}>
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{r.payeeName}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${badTag ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{r.projectTag || '未分類'}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {isCat0 && (
                          <span className={`mr-1.5 px-1.5 py-0.5 rounded text-[10px] font-black border ${isCol ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                            {isCol ? '代收 -' : '代墊 +'}
                          </span>
                        )}
                        {r.description}
                        {isPaid && <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">{isCol ? '已繳回公司' : '已先付款'}</span>}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500">{Number(r.hours) > 0 ? `${r.hours} hr` : '-'}</td>
                      <td className={`py-3 px-4 text-right font-black whitespace-nowrap ${isPaid ? 'text-slate-400 line-through' : isCol ? 'text-rose-700' : 'text-slate-900'}`}>
                        {isCat0 ? formatSignedCurrency(r.amount) : `$${Number(r.amount || 0).toLocaleString()}`}
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{r.handlerName || '-'}</td>
                      {isCat0 && (
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={() => setDoc(doc(db, 'payroll_records', r.id), { ...r, paidStatus: isPaid ? 'unpaid' : 'paid' })}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${isPaid ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : isCol ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-amber-50 text-amber-800 border-amber-300'}`}
                            >
                              {isCol ? (isPaid ? '✓ 已繳回' : '待扣薪') : (isPaid ? '✓ 已發放' : '未發放')}
                            </button>
                          ) : (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isPaid ? 'bg-emerald-100 text-emerald-700' : isCol ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                              {isCol ? (isPaid ? '✓ 已繳回公司' : '待從薪水扣抵') : (isPaid ? '✓ 已先發放' : '待隨薪資撥款')}
                            </span>
                          )}
                        </td>
                      )}
                      {isAdmin && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setPayrollModal({
                              isOpen: true, id: r.id, month: r.month, category: r.category,
                              entryType: isCollectionRecord(r) ? 'collect' : 'advance',
                              payeeName: r.payeeName, teacherId: r.teacherId || '',
                              amount: r.category === '0' ? Math.abs(Number(r.amount) || 0) : r.amount,
                              handlerName: r.handlerName || currentUser.name,
                              description: r.description, hours: r.hours || 0, projectTag: r.projectTag || 'LOHAS',
                              paidStatus: r.paidStatus || 'unpaid', selectedTemplateId: ''
                            })}
                            className="p-1 text-slate-400 hover:text-indigo-600"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button type="button" onClick={() => handleDeleteRec(r)} className="p-1 text-slate-400 hover:text-rose-600 ml-1"><Trash2 size={14} /></button>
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
            <h2 className="text-xl font-black text-slate-900">{isAdmin ? '薪資與請款總表' : `${currentUser.name} 的個人薪資明細`}</h2>
            <input type="month" value={selectedPayrollMonth} onChange={e => setSelectedPayrollMonth(e.target.value)} className="px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-xs font-black text-indigo-700" />
          </div>
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button type="button" onClick={handleAutoSyncPayrollFromSchedule} className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1.5">
                <Sparkles size={14} /> 從本月課表結算教課費 & Bonus
              </button>
              <button
                type="button"
                onClick={() => setDebugModalOpen(true)}
                className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 border ${reconciliationReport.totalIssueCount > 0 ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-white text-slate-700 border-slate-200'}`}
              >
                <AlertCircle size={14} /> 對帳與未分類偵錯
                {reconciliationReport.totalIssueCount > 0 && <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">{reconciliationReport.totalIssueCount}</span>}
              </button>
              <button
                type="button"
                onClick={() => handleSafeCopyWithPreview(buildSalaryAnnouncementText(selectedPayrollMonth), `已備妥 ${selectedPayrollMonth} 群組對帳罐頭公告`)}
                className="px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold flex items-center gap-1.5"
              >
                <Copy size={14} /> 複製群組對帳公告
              </button>
              <button type="button" onClick={() => setTemplateModal({ ...templateModal, isOpen: true })} className="px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold">
                固定薪資樣板
              </button>
              <button
                type="button"
                onClick={() => setPayrollModal({
                  isOpen: true, id: '', month: selectedPayrollMonth, category: '0', entryType: 'advance',
                  payeeName: teachers[0]?.name || '', teacherId: teachers[0]?.id || '', amount: 0,
                  handlerName: currentUser.name, description: '', hours: 0, projectTag: projectTags[0] || 'LOHAS',
                  paidStatus: 'unpaid', selectedTemplateId: ''
                })}
                className="px-3.5 py-2 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <Plus size={14} /> 新增請款 / 薪資
              </button>
            </div>
          )}
        </div>

        <div className="bg-purple-50/70 border border-purple-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-purple-900"><Award size={15} className="text-purple-600" /> 階梯時數達標 Bonus（0.5 四捨五入）：</div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-purple-800">
            {['0-32hr：0%', '33-40hr：3%', '41-50hr：5%', '51-60hr：8%', '61-70hr：12%', '71hr+：16%'].map(x => (
              <span key={x} className="px-2 py-0.5 bg-white rounded-md border border-purple-200">{x}</span>
            ))}
          </div>
        </div>

        {isAdmin && reconciliationReport.duplicateScheduleGroups.length > 0 && (
          <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 space-y-2 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2 text-sm font-black text-rose-800">
                <AlertCircle size={17} className="text-rose-600" /> 偵測到 {reconciliationReport.duplicateScheduleGroups.length} 天重複排課
              </div>
              <div className="flex gap-2">
                {reconciliationReport.redundantExactEventIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => showConfirm(`確定自動清除本月 ${reconciliationReport.redundantExactEventIds.length} 筆完全重複排課嗎？`, handleCleanExactDuplicateEvents)}
                    className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold"
                  >
                    🧹 一鍵清除 {reconciliationReport.redundantExactEventIds.length} 筆重複
                  </button>
                )}
                <button type="button" onClick={() => setDebugModalOpen(true)} className="px-3 py-1.5 bg-white text-rose-700 border border-rose-300 rounded-lg font-bold">開啟偵錯中心</button>
              </div>
            </div>
            <div className="text-rose-800/90">異常：{reconciliationReport.duplicateScheduleGroups.map(g => `${g.date} ${g.teacherName} (${g.items.length}筆)`).join('、')}</div>
          </div>
        )}

        {isAdmin && reconciliationReport.durationAnomalies.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2 text-sm font-black text-amber-900">
                <AlertCircle size={17} className="text-amber-600" /> 警示：{reconciliationReport.durationAnomalies.length} 個專案單堂時數不一致
              </div>
              <button type="button" onClick={() => setDebugModalOpen(true)} className="px-3 py-1 bg-amber-600 text-white rounded-lg font-bold">開啟偵錯中心</button>
            </div>
            {reconciliationReport.durationAnomalies.map(item => (
              <div key={item.courseName} className="bg-white/90 p-2.5 rounded-xl border border-amber-200 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-black text-slate-900">「{item.courseName}」</span>
                  <span className="ml-2 text-amber-800">標準 {item.expectedHoursList.join('/')} hr，異常：{item.outlierSessions.map(s => `${s.date} ${s.teacherName}(${s.hours}hr)`).join('、')}</span>
                </div>
                <div className="flex gap-1.5">
                  {item.outlierSessions[0] && (
                    <button
                      type="button"
                      onClick={() => handleSlotClick(item.outlierSessions[0].event.teacherId, item.outlierSessions[0].event.date, (item.outlierSessions[0].event.slotIndices || [])[0] || 0)}
                      className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg font-bold"
                    >
                      ✏️ 修正
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDismissAnomalyKeys(item.outlierSessions.map(s => `${selectedPayrollMonth}__${s.event.id}__${s.hours}`))}
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg font-bold"
                  >
                    ✓ 確認無誤
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-slate-900 text-white p-4 rounded-2xl"><div className="text-[11px] text-slate-300 font-semibold">本月實際待撥總額</div><div className="text-2xl font-black mt-1">${sum('pendingTotal').toLocaleString()}</div></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <div className="text-[11px] text-amber-700 font-bold">0. 代墊 / 代收（淨額）</div>
            <div className={`text-xl font-black mt-1 ${sum('cat0Unpaid') < 0 ? 'text-rose-700' : 'text-slate-900'}`}>{formatSignedCurrency(sum('cat0Unpaid'))}</div>
            <div className="text-[10px] font-semibold mt-0.5 flex flex-wrap gap-x-2">
              <span className="text-amber-700">代墊 {formatSignedCurrency(sum('cat0AdvanceUnpaid'))}</span>
              <span className="text-rose-700">代收 {formatSignedCurrency(sum('cat0CollectUnpaid'))}</span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200"><div className="text-[11px] text-slate-500 font-bold">1. 行政與專案費用</div><div className="text-xl font-black text-slate-900 mt-1">${sum('cat1').toLocaleString()}</div></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200"><div className="text-[11px] text-indigo-700 font-bold">2. 教課鐘點費</div><div className="text-xl font-black text-indigo-900 mt-1">${sum('cat2Teaching').toLocaleString()}</div></div>
          <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200"><div className="text-[11px] text-purple-700 font-bold">🌟 階梯達標 Bonus</div><div className="text-xl font-black text-purple-900 mt-1">${sum('cat2Bonus').toLocaleString()}</div></div>
        </div>

        {!isAdmin && mySummary && (
          <div className="bg-white p-4 rounded-2xl border border-indigo-200 flex flex-wrap justify-between items-center gap-3 text-xs">
            <div>
              <div className="font-black text-slate-900 text-sm">本月累計 {mySummary.totalHours.toFixed(1)} hr（採計 {mySummary.bonusInfo.roundedHours} hr · Bonus {mySummary.bonusInfo.label}）</div>
              <div className="text-slate-500 mt-0.5">
                核對狀態：{mySummary.confirmation.status === 'confirmed'
                  ? <span className="font-bold text-emerald-700">✓ 已確認明細無誤</span>
                  : mySummary.confirmation.status === 'issue'
                    ? <span className="font-bold text-rose-600">⚠️ 已回報：{mySummary.confirmation.note}</span>
                    : <span className="font-bold text-amber-700">尚未點擊確認</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTeacherNoteModal({ isOpen: true, month: selectedPayrollMonth, note: mySummary.confirmation.note || '' })} className="px-3.5 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl font-bold">明細有疑問</button>
              <button
                type="button"
                onClick={async () => {
                  const cid = `conf_${selectedPayrollMonth}_${currentUser.name}`;
                  await setDoc(doc(db, 'payroll_confirmations', cid), { id: cid, month: selectedPayrollMonth, payeeName: currentUser.name, teacherId: String(currentUser.teacherId || ''), status: 'confirmed', confirmedAt: Date.now(), note: '' });
                  showAlert('已記錄您的確認！');
                }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <CheckCircle2 size={14} /> 確認明細無誤
              </button>
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900">全體人員薪資結構總覽表（{selectedPayrollMonth}）</h3>
                <span className="text-[11px] text-slate-400">推播後老師在 LINE 回覆「確認薪資」或「薪資疑問 說明」，此處狀態會自動同步</span>
              </div>
              <button
                type="button"
                disabled={notifySendingKey === 'salary_batch' || batchSalaryTargets.length === 0}
                onClick={() => handleBatchSendSalaryConfirmationLine(batchSalaryTargets)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <Send size={12} />
                {notifySendingKey === 'salary_batch' ? '批次推播中...' : `一鍵 LINE 推播未通知 (${batchSalaryTargets.length} 位)`}
              </button>
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-bold">領款人</th>
                    <th className="py-3 px-3 font-bold text-right">0. 代墊 / 代收</th>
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
                    const st = s.confirmation.status;
                    const rowSendKey = `salary_${selectedPayrollMonth}_${s.payeeName}`;
                    return (
                      <tr key={s.payeeName} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <div className="font-black text-slate-900">{s.payeeName}</div>
                          <div className="mt-0.5">
                            {s.isLineBound
                              ? <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold">LINE 已綁定</span>
                              : <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-400 text-[9px] font-bold">未綁 LINE</span>}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="space-y-0.5 text-[10px] font-bold">
                            {s.cat0AdvanceUnpaid > 0 && <div className="text-amber-800">代墊 {formatSignedCurrency(s.cat0AdvanceUnpaid)}</div>}
                            {s.cat0CollectUnpaid < 0 && <div className="text-rose-700">代收 {formatSignedCurrency(s.cat0CollectUnpaid)}</div>}
                            <div className={`text-xs font-black ${s.cat0Unpaid < 0 ? 'text-rose-700' : 'text-slate-900'}`}>
                              {(s.cat0AdvanceUnpaid > 0 || s.cat0CollectUnpaid < 0) ? `淨額 ${formatSignedCurrency(s.cat0Unpaid)}` : '$0'}
                            </div>
                            {s.cat0AdvancePaid > 0 && <div className="text-[9px] text-emerald-700 font-semibold">已發 {formatSignedCurrency(s.cat0AdvancePaid)}</div>}
                            {s.cat0CollectPaid < 0 && <div className="text-[9px] text-emerald-700 font-semibold">已繳回 {formatSignedCurrency(s.cat0CollectPaid)}</div>}
                          </div>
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
                              const ns = st === 'confirmed' ? 'none' : 'confirmed';
                              const cid = `conf_${selectedPayrollMonth}_${s.payeeName}`;
                              await setDoc(doc(db, 'payroll_confirmations', cid), {
                                id: cid, month: selectedPayrollMonth, payeeName: s.payeeName, teacherId: String(s.teacherId || ''),
                                status: ns, confirmedAt: ns === 'confirmed' ? Date.now() : null, note: s.confirmation.note || ''
                              });
                            }}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              st === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : st === 'issue' ? 'bg-rose-50 text-rose-700 border-rose-300'
                                : st === 'sent' ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-slate-50 text-slate-500 border-slate-200'
                            }`}
                          >
                            {st === 'confirmed' ? `✓ 已確認${s.confirmation.confirmSource === 'line' ? '(LINE)' : ''}`
                              : st === 'issue' ? '⚠️ 有疑問'
                              : st === 'sent' ? (s.confirmation.channel === 'line' ? '📲 已 LINE 推播' : '✉️ 已通知')
                              : '未確認'}
                          </button>
                          {st === 'issue' && s.confirmation.note && (
                            <div className="text-[10px] text-rose-600 mt-0.5 max-w-[140px] truncate mx-auto" title={s.confirmation.note}>{s.confirmation.note}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex gap-1.5">
                            <button type="button" onClick={() => setStatementModal({ isOpen: true, personName: s.payeeName })} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold">對帳明細</button>
                            <button
                              type="button"
                              disabled={notifySendingKey === rowSendKey || notifySendingKey === 'salary_batch'}
                              onClick={() => handleSendSalaryConfirmationLine(s)}
                              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 disabled:opacity-40 ${s.isLineBound ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'}`}
                            >
                              {s.isLineBound && <Send size={11} />}
                              {notifySendingKey === rowSendKey ? '推播中...' : s.isLineBound ? 'LINE 推播' : '複製明細'}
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
          <div className="flex flex-wrap gap-2 text-xs">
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
          {renderDetailTable('代墊款 / 代收款與多退少補調整', '0', 'bg-amber-500 text-white', cat0List, { isCat0: true, defaultCategory: '0' })}
          {renderDetailTable('行政與專案費用', '1', 'bg-slate-700 text-white', cat1List, { defaultCategory: '1' })}
          {renderDetailTable(cat2SortBy === 'teacher' ? '教課鐘點費用明細（依講師排序）' : '教課鐘點費用明細（依課程排序）', '2', 'bg-indigo-600 text-white', cat2TeachingList, {
            defaultCategory: '2',
            groupByTeacher: cat2SortBy === 'teacher',
            groupByCourse: cat2SortBy === 'course',
            headerExtra: (
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px]">
                <button type="button" onClick={() => setCat2SortBy('teacher')} className={`px-2.5 py-1 rounded-md font-bold ${cat2SortBy === 'teacher' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>依講師排序</button>
                <button type="button" onClick={() => setCat2SortBy('course')} className={`px-2.5 py-1 rounded-md font-bold ${cat2SortBy === 'course' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>依課程排序</button>
              </div>
            )
          })}
          {renderDetailTable('階梯時數達標 Bonus 獎金明細', '★', 'bg-purple-600 text-white', cat2BonusList, { hideAdd: true })}
        </div>
      </div>
    );
  };

  const renderAdminSettingsView = () => {
    const todayStr = formatDateLocal(new Date());
    const pendingGroups = groupedEvents.filter(g => g?.status === 'pending' && !g?.archived);
    const activeTotalCount = groupedEvents.filter(g => !g?.archived).length;
    const archivedTotalCount = groupedEvents.filter(g => Boolean(g?.archived)).length;
    const expiredUnarchivedGroups = groupedEvents.filter(g => !g?.archived && String(g.isBatch ? g.endDate : g.date) < todayStr);
    const filteredGroups = groupedEvents.filter(g => {
      if (historyShowArchived ? !g.archived : Boolean(g.archived)) return false;
      if (historyFilter.teacherId && String(g.teacherId) !== String(historyFilter.teacherId)) return false;
      if (historyFilter.type === 'pending' && g.status !== 'pending') return false;
      if (historyFilter.type === 'course' && (g.type !== 'course' || g.status === 'pending')) return false;
      if (historyFilter.type === 'unavailable' && g.type !== 'unavailable') return false;
      const q = String(historyFilter.search || '').trim().toLowerCase();
      return !q || String(g.reason || '').toLowerCase().includes(q) || (g.isBatch ? `${g.startDate} ${g.endDate}` : String(g.date || '')).includes(q);
    }).sort((a, b) => (b.updateTime || 0) - (a.updateTime || 0));

    const categorizedBuckets = (() => {
      if (historyGroupBy === 'flat') return filteredGroups.length ? [{ key: 'all', title: '全部排程', subtitle: '', items: filteredGroups }] : [];
      const map = {};
      filteredGroups.forEach(g => {
        const key = historyGroupBy === 'teacher' ? `t_${g.teacherId}` : `c_${g.reason}`;
        if (!map[key]) {
          map[key] = {
            key,
            title: historyGroupBy === 'teacher' ? (teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未知老師') : (g.reason || '未命名課程'),
            items: [],
            totalSessions: 0,
            pendingNum: 0
          };
        }
        map[key].items.push(g);
        map[key].totalSessions += g.events.length;
        if (g.status === 'pending') map[key].pendingNum++;
      });
      return Object.values(map).map(b => ({ ...b, subtitle: `共 ${b.items.length} 組 / ${b.totalSessions} 堂${b.pendingNum ? ` · ${b.pendingNum} 筆待審核` : ''}` }));
    })();

    return (
      <div className="w-full max-w-7xl mx-auto space-y-6">
        {pendingGroups.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-black text-amber-900 flex items-center gap-2"><AlertCircle size={18} className="text-amber-600" /> 待審核異動與代課申請 ({pendingGroups.length})</h3>
            <div className="divide-y divide-amber-200/70 bg-white rounded-xl border border-amber-200 overflow-hidden">
              {pendingGroups.map(g => {
                const isSub = Boolean(g.events[0]?.originalTeacherId) || String(g.note || '').includes('代課申請');
                const { startTime, endTime } = getSlotStartEnd(g.slotIndices);
                return (
                  <div key={g.id} className="p-3.5 flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isSub && <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-black text-[10px]">🔄 代課申請</span>}
                        <span className="font-black text-slate-900">{teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未知老師'}</span>
                        <span className="font-bold text-indigo-700">{g.reason}</span>
                        <span className="text-slate-500">{g.isBatch ? `${g.startDate} ~ ${g.endDate}` : g.date} · {startTime}~{endTime}</span>
                      </div>
                      {g.note && <div className="text-slate-600">{g.note}</div>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          for (const ev of g.events) await setDoc(doc(db, 'events', ev.id), { ...ev, status: 'approved', originalTeacherId: null, originalNote: '', updatedAt: Date.now() });
                          showAlert('已核准此筆排程異動！');
                        }}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold"
                      >
                        ✓ 核准
                      </button>
                      <button
                        type="button"
                        onClick={() => showConfirm(isSub ? '確定駁回代課並恢復原授課老師嗎？' : '確定駁回並刪除此筆申請嗎？', async () => {
                          for (const ev of g.events) {
                            if (isSub && ev.originalTeacherId) {
                              await setDoc(doc(db, 'events', ev.id), { ...ev, teacherId: String(ev.originalTeacherId), note: String(ev.originalNote || ''), status: 'approved', originalTeacherId: null, originalNote: '', updatedAt: Date.now() });
                            } else {
                              await deleteDoc(doc(db, 'events', ev.id));
                            }
                          }
                          showAlert(isSub ? '已駁回代課並恢復為原老師！' : '已駁回並移除該筆申請。');
                        })}
                        className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold"
                      >
                        {isSub ? '駁回恢復' : '駁回刪除'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Users size={18} className="text-indigo-600" /> 講師名單、信箱{canViewSalary ? '、時薪' : ''}與登入密碼設定</h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-60 overflow-y-auto">
              {teachers.map(t => (
                <div key={t.id} className="p-3 flex justify-between items-center text-xs hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                      <span>{t.name}</span>
                      {canViewSalary && <span className="text-indigo-700 font-semibold">${t.defaultRate || 800}/hr</span>}
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]">🔑 密碼：{t.passcode || '0000'}</span>
                      {String(t.lineUserId || '').trim()
                        ? <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">✓ LINE 已綁定</span>
                        : <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-400 text-[10px]">LINE 未綁定</span>}
                    </div>
                    <div className="text-slate-400">{t.email || '尚未設定 Email'}</div>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setTeacherEditModal({ isOpen: true, teacher: t, name: t.name, email: t.email || '', defaultRate: t.defaultRate || 800, passcode: t.passcode || '', lineUserId: t.lineUserId || '' })} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg"><Edit3 size={14} /></button>
                    <button type="button" onClick={() => showConfirm(`確定刪除講師「${t.name}」嗎？`, () => deleteDoc(doc(db, 'teachers', String(t.id))))} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={async e => {
              e.preventDefault();
              if (!newTeacherForm.name.trim()) return;
              const nid = String(Date.now());
              await setDoc(doc(db, 'teachers', nid), {
                id: nid, name: newTeacherForm.name.trim(), email: newTeacherForm.email.trim(),
                defaultRate: Number(newTeacherForm.defaultRate) || 800, passcode: String(newTeacherForm.passcode || '').trim() || '0000',
                avatar: ['bg-[#7A848D]', 'bg-[#976666]', 'bg-[#A9B7AA]', 'bg-[#93939B]', 'bg-[#999EA2]', 'bg-[#C09D9B]'][teachers.length % 6]
              });
              setNewTeacherForm({ name: '', email: '', defaultRate: 800, passcode: '' });
              showAlert('新增講師成功！');
            }} className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <input required value={newTeacherForm.name} onChange={e => setNewTeacherForm({ ...newTeacherForm, name: e.target.value })} placeholder="講師姓名" className="p-2.5 border border-slate-200 rounded-xl" />
              <input value={newTeacherForm.email} onChange={e => setNewTeacherForm({ ...newTeacherForm, email: e.target.value })} placeholder="Email 信箱" className="p-2.5 border border-slate-200 rounded-xl" />
              <input value={newTeacherForm.passcode} onChange={e => setNewTeacherForm({ ...newTeacherForm, passcode: e.target.value })} placeholder="登入密碼（身分證後4碼）" className="p-2.5 border border-slate-200 rounded-xl" />
              <div className="flex gap-1.5">
                {canViewSalary && <input type="number" value={newTeacherForm.defaultRate} onChange={e => setNewTeacherForm({ ...newTeacherForm, defaultRate: e.target.value })} placeholder="時薪" className="w-24 p-2.5 border border-slate-200 rounded-xl" />}
                <button type="submit" className="flex-1 bg-slate-900 text-white font-bold rounded-xl py-2.5">新增講師</button>
              </div>
            </form>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><CheckSquare size={18} className="text-indigo-600" /> 快速批次排課 / 鎖定無法排課</h3>
            <form onSubmit={async e => {
              e.preventDefault();
              const tId = adminBatch.teacherId || teachers[0]?.id;
              if (!tId) return showAlert('請先選擇講師。');
              const res = await submitBatchData(adminBatch, tId);
              if (!res.success) return showAlert(res.msg);
              showAlert(`批次排課成功！共建立 ${res.count} 筆紀錄${res.overlapCount ? `（略過 ${res.overlapCount} 筆衝堂）` : ''}。`);
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAdminBatch({ ...adminBatch, eventType: 'course' })} className={`py-2 rounded-xl font-bold border ${adminBatch.eventType === 'course' ? 'bg-indigo-50 border-indigo-400 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>📘 安排課程</button>
                <button type="button" onClick={() => setAdminBatch({ ...adminBatch, eventType: 'unavailable' })} className={`py-2 rounded-xl font-bold border ${adminBatch.eventType === 'unavailable' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>🚫 無法排課</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select value={adminBatch.teacherId || teachers[0]?.id || ''} onChange={e => setAdminBatch({ ...adminBatch, teacherId: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white font-semibold">
                  {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                </select>
                <input list="course-names-list" required={adminBatch.eventType === 'course'} value={adminBatch.courseName} onChange={e => setAdminBatch({ ...adminBatch, courseName: e.target.value })} placeholder={adminBatch.eventType === 'course' ? '課程名稱' : '原因（選填）'} className="p-2.5 border border-slate-200 rounded-xl font-semibold" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" required value={adminBatch.startDate} onChange={e => setAdminBatch({ ...adminBatch, startDate: e.target.value })} className="w-full p-2 border border-slate-200 rounded-xl" />
                <input type="date" required value={adminBatch.endDate} onChange={e => setAdminBatch({ ...adminBatch, endDate: e.target.value })} className="w-full p-2 border border-slate-200 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={adminBatch.startTime} onChange={e => { const ns = e.target.value; const ve = getAvailableEndTimes(ns); setAdminBatch({ ...adminBatch, startTime: ns, endTime: ve.includes(adminBatch.endTime) ? adminBatch.endTime : (ve[1] || ve[0] || '21:00') }); }} className="p-2.5 border border-slate-200 rounded-xl bg-white">{TIMES.map(t => <option key={t} value={t}>{t}</option>)}</select>
                <select value={adminBatch.endTime} onChange={e => setAdminBatch({ ...adminBatch, endTime: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white">{getAvailableEndTimes(adminBatch.startTime).map(t => <option key={t} value={t}>{t}</option>)}</select>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 font-semibold mr-1">重複星期：</span>
                {[1, 2, 3, 4, 5, 6, 0].map(d => {
                  const act = (adminBatch.daysOfWeek || []).includes(d);
                  return (
                    <button key={d} type="button" onClick={() => setAdminBatch(p => ({ ...p, daysOfWeek: act ? p.daysOfWeek.filter(x => x !== d) : [...p.daysOfWeek, d] }))} className={`w-8 h-8 rounded-lg font-bold ${act ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      {DAY_LABELS[d]}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(adminBatch.skipHolidays)} onChange={e => setAdminBatch({ ...adminBatch, skipHolidays: e.target.checked })} className="accent-indigo-600" />
                自動跳過國定假日與自訂停課日
              </label>
              <input value={adminBatch.note} onChange={e => setAdminBatch({ ...adminBatch, note: e.target.value })} placeholder="備註說明（選填）" className="w-full p-2.5 border border-slate-200 rounded-xl" />
              <button type="submit" className={`w-full py-2.5 text-white font-bold rounded-xl ${adminBatch.eventType === 'unavailable' ? 'bg-slate-800' : 'bg-indigo-600'}`}>
                {adminBatch.eventType === 'unavailable' ? '🚫 批次鎖定無法排課' : '✨ 確認批次排課'}
              </button>
            </form>
          </div>
        </div>

        {isSuperAdmin && (
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Shield size={18} className="text-indigo-600" /> 管理員帳號、密碼與功能權限管理</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">僅最高管理員可見與修改，與薪資設定完全獨立分開</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">共 {admins.length} 組</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-7 divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-72 overflow-y-auto">
                {admins.map(a => {
                  const isSup = Boolean(a.isSuper) || String(a.id) === 'admin_1' || String(a.username) === 'pp';
                  const isSelf = String(currentUser?.id || '') === String(a.id);
                  const pk = isSup ? ALL_ADMIN_PERMISSION_KEYS : (Array.isArray(a.permissions) ? a.permissions : DEFAULT_SUB_ADMIN_PERMISSIONS);
                  return (
                    <div key={a.id} className="p-3 flex justify-between items-start gap-2 hover:bg-slate-50">
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                          <span>{a.name}</span>
                          {isSup && <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-black">最高管理員</span>}
                          {isSelf && <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">目前登入中</span>}
                        </div>
                        <div className="text-slate-500 font-mono text-[11px] flex gap-2 flex-wrap">
                          <span>帳號：<strong className="text-slate-800">{a.username}</strong></span>
                          <span>密碼：<strong className="text-slate-800">{a.password}</strong></span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {isSup
                            ? <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">✓ 全系統最高權限</span>
                            : ADMIN_PERMISSION_MODULES.filter(m => pk.includes(m.key)).map(m => (
                                <span key={m.key} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">{m.label.split('（')[0].split(' / ')[0]}</span>
                              ))}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button type="button" onClick={() => setAdminAccountModal({ isOpen: true, admin: a, name: String(a.name || ''), username: String(a.username || ''), password: String(a.password || ''), permissions: [...pk] })} className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg font-bold flex items-center gap-1">
                          <Edit3 size={13} />{isSup ? '修改帳密' : '帳密與權限'}
                        </button>
                        {!isSup && !isSelf && admins.length > 1 && (
                          <button type="button" onClick={() => showConfirm(`確定刪除管理員「${a.name}」嗎？`, () => deleteDoc(doc(db, 'admins', String(a.id))))} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 size={14} /></button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={async e => {
                e.preventDefault();
                const cn = newAdminForm.name.trim();
                const cu = newAdminForm.username.trim();
                const cp = newAdminForm.password.trim();
                if (!cn || !cu || !cp) return showAlert('請填寫完整名稱、帳號與密碼。');
                if (!newAdminForm.permissions?.length) return showAlert('請至少勾選一項功能權限！');
                if (admins.some(a => String(a.username) === cu)) return showAlert(`帳號「${cu}」已被使用。`);
                const nid = `admin_${Date.now()}`;
                await setDoc(doc(db, 'admins', nid), { id: nid, name: cn, username: cu, password: cp, isSuper: false, permissions: newAdminForm.permissions });
                setNewAdminForm({ name: '', username: '', password: '', permissions: DEFAULT_SUB_ADMIN_PERMISSIONS });
                showAlert(`已新增子管理員「${cn}」！`);
              }} className="lg:col-span-5 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                <div className="font-bold text-slate-800">新增子管理員帳號與權限</div>
                <input required value={newAdminForm.name} onChange={e => setNewAdminForm({ ...newAdminForm, name: e.target.value })} placeholder="顯示名稱" className="w-full p-2.5 border border-slate-200 rounded-xl bg-white" />
                <div className="grid grid-cols-2 gap-2">
                  <input required value={newAdminForm.username} onChange={e => setNewAdminForm({ ...newAdminForm, username: e.target.value })} placeholder="帳號" className="p-2.5 border border-slate-200 rounded-xl bg-white font-mono" />
                  <input required value={newAdminForm.password} onChange={e => setNewAdminForm({ ...newAdminForm, password: e.target.value })} placeholder="密碼" className="p-2.5 border border-slate-200 rounded-xl bg-white font-mono" />
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {ADMIN_PERMISSION_MODULES.map(mod => (
                    <label key={mod.key} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(newAdminForm.permissions || []).includes(mod.key)}
                        onChange={e => setNewAdminForm({
                          ...newAdminForm,
                          permissions: e.target.checked
                            ? Array.from(new Set([...(newAdminForm.permissions || []), mod.key]))
                            : (newAdminForm.permissions || []).filter(k => k !== mod.key)
                        })}
                        className="accent-indigo-600"
                      />
                      <span className="truncate">{mod.label}</span>
                    </label>
                  ))}
                </div>
                <button type="submit" className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl">+ 新增子管理員</button>
              </form>
            </div>
          </div>
        )}

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><CalendarDays size={18} className="text-rose-600" /> 國定假日與公休停課日管理</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">新增後將醒目標示於週課表、月曆與課程提醒通知分頁</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">自訂停課日：{customHolidays.length} 天</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                <button type="button" onClick={() => setHolidayInputMode('single')} className={`flex-1 py-1.5 rounded-lg font-bold ${holidayInputMode === 'single' ? 'bg-rose-600 text-white' : 'text-slate-500'}`}>單日 / 連假區間</button>
                <button type="button" onClick={() => setHolidayInputMode('bulk')} className={`flex-1 py-1.5 rounded-lg font-bold ${holidayInputMode === 'bulk' ? 'bg-rose-600 text-white' : 'text-slate-500'}`}>📋 批次貼上清單</button>
              </div>
              {holidayInputMode === 'single' ? (
                <form onSubmit={async e => {
                  e.preventDefault();
                  const name = String(newHoliday.name || '').trim();
                  if (!newHoliday.startDate || !name) return showAlert('請輸入日期與停課名稱。');
                  const sD = parseLocalDate(newHoliday.startDate);
                  const eD = parseLocalDate(newHoliday.endDate || newHoliday.startDate);
                  if (isNaN(sD.getTime()) || isNaN(eD.getTime()) || sD > eD) return showAlert('結束日期不可早於開始日期。');
                  const targetDates = [];
                  for (let d = new Date(sD); d <= eD && targetDates.length < 60; d.setDate(d.getDate() + 1)) targetDates.push(formatDateLocal(d));
                  for (const ds of targetDates) await setDoc(doc(db, 'holidays', ds), { date: ds, name });
                  let cleared = 0;
                  if (newHoliday.clearExistingCourses) {
                    const s = new Set(targetDates);
                    const dl = events.filter(ev => s.has(String(ev.date || '')) && ev.type === 'course');
                    for (const ev of dl) await deleteDoc(doc(db, 'events', ev.id));
                    cleared = dl.length;
                  }
                  setNewHoliday(p => ({ ...p, name: '', clearExistingCourses: false }));
                  showAlert(`已新增 ${targetDates.length} 天停課日「${name}」${newHoliday.clearExistingCourses ? `，並清除 ${cleared} 堂課程` : ''}！`);
                }} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="date" required value={newHoliday.startDate} onChange={e => setNewHoliday(p => ({ ...p, startDate: e.target.value, endDate: p.endDate < e.target.value ? e.target.value : p.endDate }))} className="p-2 border border-slate-200 rounded-lg bg-white" />
                    <input type="date" required value={newHoliday.endDate} onChange={e => setNewHoliday(p => ({ ...p, endDate: e.target.value }))} className="p-2 border border-slate-200 rounded-lg bg-white" />
                  </div>
                  <input required value={newHoliday.name} onChange={e => setNewHoliday(p => ({ ...p, name: e.target.value }))} placeholder="例如：春節連假停課" className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-semibold" />
                  <label className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-50/70 border border-rose-200 text-rose-800 font-semibold cursor-pointer">
                    <input type="checkbox" checked={Boolean(newHoliday.clearExistingCourses)} onChange={e => setNewHoliday(p => ({ ...p, clearExistingCourses: e.target.checked }))} className="accent-rose-600 mt-0.5" />
                    <span>一併刪除上述日期既有的正式課程</span>
                  </label>
                  <button type="submit" className="w-full py-2.5 bg-rose-600 text-white font-bold rounded-xl">+ 新增停課日</button>
                </form>
              ) : (() => {
                const parsed = parseBulkHolidayText(bulkHolidayText, bulkHolidayDefaultName || '國定假日停課');
                return (
                  <form onSubmit={async e => {
                    e.preventDefault();
                    if (!parsed.length) return showAlert('尚未偵測到有效日期。');
                    for (const item of parsed) await setDoc(doc(db, 'holidays', item.date), { date: item.date, name: item.name });
                    if (bulkHolidayClearCourses) {
                      const s = new Set(parsed.map(x => x.date));
                      for (const ev of events.filter(ev => s.has(String(ev.date || '')) && ev.type === 'course')) await deleteDoc(doc(db, 'events', ev.id));
                    }
                    setBulkHolidayText('');
                    setBulkHolidayClearCourses(false);
                    showAlert(`已一次匯入 ${parsed.length} 天停課日！`);
                  }} className="space-y-2.5">
                    <textarea rows={4} value={bulkHolidayText} onChange={e => setBulkHolidayText(e.target.value)} placeholder={'2027/01/01 元旦停課\n2027/02/06~2027/02/14 春節連假'} className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-mono text-[11px]" />
                    <input value={bulkHolidayDefaultName} onChange={e => setBulkHolidayDefaultName(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg bg-white" />
                    <label className="flex items-start gap-2 p-2 rounded-lg bg-rose-50/70 border border-rose-200 text-rose-800 font-semibold cursor-pointer">
                      <input type="checkbox" checked={Boolean(bulkHolidayClearCourses)} onChange={e => setBulkHolidayClearCourses(e.target.checked)} className="accent-rose-600 mt-0.5" />
                      <span>同步清除以上停課日已排入的課程</span>
                    </label>
                    <button type="submit" disabled={!parsed.length} className="w-full py-2.5 bg-rose-600 disabled:opacity-40 text-white font-bold rounded-xl">一鍵匯入 {parsed.length} 天停課日</button>
                  </form>
                );
              })()}
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                {!customHolidays.length ? (
                  <div className="p-6 text-center text-slate-400">尚未新增自訂停課日</div>
                ) : [...customHolidays].sort((a, b) => String(a.date).localeCompare(String(b.date))).map(h => {
                  const onDay = events.filter(ev => ev.date === h.date && ev.type === 'course');
                  return (
                    <div key={h.date} className="p-2.5 px-3.5 flex flex-wrap justify-between items-center gap-2 hover:bg-slate-50">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-slate-800">{h.date}</span>
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">{h.name}</span>
                        {onDay.length > 0 && <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">當日仍有 {onDay.length} 堂</span>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {onDay.length > 0 && (
                          <button type="button" onClick={() => showConfirm(`確定清除 ${h.date} 的 ${onDay.length} 堂課程嗎？`, async () => { for (const ev of onDay) await deleteDoc(doc(db, 'events', ev.id)); })} className="px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg font-bold text-[11px]">
                            清除當日課程
                          </button>
                        )}
                        <button type="button" onClick={() => showConfirm(`確定移除停課日「${h.date} ${h.name}」嗎？`, () => deleteDoc(doc(db, 'holidays', h.date)))} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap gap-1.5">
                {Object.entries(TAIWAN_HOLIDAYS).map(([ds, hn]) => (
                  <span key={ds} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-600">{ds} {hn}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><History size={18} className="text-slate-600" /> 排程異動與批次管理清單 ({filteredGroups.length})</h3>
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button type="button" onClick={() => { setHistoryShowArchived(false); setSelectedGroups([]); }} className={`px-2.5 py-1 rounded-lg font-bold ${!historyShowArchived ? 'bg-white text-indigo-700' : 'text-slate-500'}`}>未封存 ({activeTotalCount})</button>
                <button type="button" onClick={() => { setHistoryShowArchived(true); setSelectedGroups([]); }} className={`px-2.5 py-1 rounded-lg font-bold ${historyShowArchived ? 'bg-white text-slate-900' : 'text-slate-500'}`}>已封存 ({archivedTotalCount})</button>
              </div>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                {[{ k: 'teacher', l: '依講師' }, { k: 'course', l: '依課程' }, { k: 'flat', l: '展開' }].map(x => (
                  <button key={x.k} type="button" onClick={() => setHistoryGroupBy(x.k)} className={`px-2.5 py-1 rounded-lg font-bold ${historyGroupBy === x.k ? 'bg-white text-indigo-700' : 'text-slate-500'}`}>{x.l}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <div className="flex flex-wrap gap-2">
              <select value={historyFilter.teacherId} onChange={e => setHistoryFilter({ ...historyFilter, teacherId: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white">
                <option value="">全部老師</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select value={historyFilter.type} onChange={e => setHistoryFilter({ ...historyFilter, type: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white">
                <option value="">全部類型</option>
                <option value="pending">⏳ 待審核</option>
                <option value="course">📘 正式課程</option>
                <option value="unavailable">🚫 無法排課</option>
              </select>
              <input value={historyFilter.search} onChange={e => setHistoryFilter({ ...historyFilter, search: e.target.value })} placeholder="搜尋課程或日期..." className="p-2 border border-slate-200 rounded-lg bg-white w-44" />
            </div>
            <div className="flex flex-wrap gap-2">
              {!historyShowArchived && expiredUnarchivedGroups.length > 0 && (
                <button type="button" onClick={() => showConfirm(`一鍵封存全部 ${expiredUnarchivedGroups.length} 組已過期排程嗎？`, async () => { for (const grp of expiredUnarchivedGroups) for (const ev of grp.events) await setDoc(doc(db, 'events', ev.id), { ...ev, archived: true }); setSelectedGroups([]); })} className="px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg font-bold">
                  一鍵封存過期 ({expiredUnarchivedGroups.length})
                </button>
              )}
              {selectedGroups.length > 0 && (
                <>
                  <button type="button" onClick={() => showConfirm(`確定批次${historyShowArchived ? '解除封存' : '封存'} ${selectedGroups.length} 組嗎？`, async () => { for (const grp of filteredGroups.filter(g => selectedGroups.includes(g.id))) for (const ev of grp.events) await setDoc(doc(db, 'events', ev.id), { ...ev, archived: !historyShowArchived }); setSelectedGroups([]); })} className="px-3 py-1.5 bg-slate-800 text-white rounded-lg font-bold">
                    {historyShowArchived ? '解除封存' : '批次封存'} ({selectedGroups.length})
                  </button>
                  <button type="button" onClick={() => showConfirm(`確定永久刪除 ${selectedGroups.length} 組嗎？`, async () => { for (const grp of filteredGroups.filter(g => selectedGroups.includes(g.id))) for (const ev of grp.events) await deleteDoc(doc(db, 'events', ev.id)); setSelectedGroups([]); })} className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold">
                    批次刪除 ({selectedGroups.length})
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="max-h-[400px] overflow-y-auto space-y-2.5">
            {!categorizedBuckets.length ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">沒有符合條件的排程紀錄</div>
            ) : categorizedBuckets.map(bucket => {
              const isExp = historyGroupBy === 'flat' || Boolean(expandedHistoryKeys[bucket.key]);
              return (
                <div key={bucket.key} className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {historyGroupBy !== 'flat' && (
                    <button type="button" onClick={() => setExpandedHistoryKeys(p => ({ ...p, [bucket.key]: !p[bucket.key] }))} className="w-full px-4 py-3 bg-slate-50 flex justify-between items-center text-left">
                      <div><span className="font-bold text-sm text-slate-900">{bucket.title}</span><span className="ml-2.5 text-xs text-slate-500">{bucket.subtitle}</span></div>
                      <span className="text-xs font-bold text-indigo-600">{isExp ? '收合 ▲' : '展開 ▼'}</span>
                    </button>
                  )}
                  {isExp && (
                    <div className="divide-y divide-slate-100">
                      {bucket.items.map(g => (
                        <div key={g.id} className="p-3 flex justify-between items-center text-xs hover:bg-slate-50 gap-2">
                          <div className="flex items-center gap-2.5">
                            <input type="checkbox" checked={selectedGroups.includes(g.id)} onChange={e => setSelectedGroups(p => e.target.checked ? [...p, g.id] : p.filter(id => id !== g.id))} className="accent-indigo-600" />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-900">{teachers.find(t => String(t.id) === String(g.teacherId))?.name || '未知老師'}</span>
                                <span className="font-semibold text-indigo-700">{g.reason}</span>
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">{g.isBatch ? `批次 ${g.events.length} 堂` : '單堂'}</span>
                              </div>
                              <div className="text-slate-500 mt-0.5">{g.isBatch ? `${g.startDate} ~ ${g.endDate}` : g.date} · {getSlotStartEnd(g.slotIndices).startTime}~{getSlotStartEnd(g.slotIndices).endTime}</div>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <button type="button" onClick={async () => { for (const ev of g.events) await setDoc(doc(db, 'events', ev.id), { ...ev, archived: !g.archived }); }} className="p-1.5 text-slate-400 hover:text-amber-600">{g.archived ? <RotateCcw size={15} /> : <Archive size={15} />}</button>
                            <button type="button" onClick={() => showConfirm('確定永久刪除此筆排程嗎？', async () => { for (const ev of g.events) await deleteDoc(doc(db, 'events', ev.id)); })} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button>
                          </div>
                        </div>
                      ))}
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

  // --- 視圖 5.5：課程提醒通知（含獨立「🎯 線上課專屬區」＋「實體專案依老師客製器材與提醒」） ---
  const renderNotifyView = () => {
    const boundCount = teachers.filter(t => String(t.lineUserId || '').trim()).length;
    const totalTeachersCount = notifyTeacherBundles.length;
    const totalEstimatedQuota = notifyTeacherBundles.reduce((s, b) => s + b.estimatedQuota, 0);
    const totalForwardBubbles = notifyTeacherBundles.reduce((s, b) => s + b.activeGroups.length, 0);
    const quotaPct = Math.min(100, Math.round((monthlyPushQuotaUsed / 200) * 100));
    const gasUrlTrimmed = String(lineConfig.gasWebAppUrl || '').trim();
    const isGasDevUrl = gasUrlTrimmed.includes('/dev');
    const isGasUrlValid = Boolean(gasUrlTrimmed && !isGasDevUrl && /\/exec(\?.*)?$/i.test(gasUrlTrimmed));
    const shiftNotifyDate = (dir) => { const d = parseLocalDate(notifyDate); d.setDate(d.getDate() + dir); setNotifyDate(formatDateLocal(d)); };

    // 實體專案清單（與線上課專屬區清楚分離）
    const physicalProjectList = courses.filter(c => !c.archived && c.projectTag !== '線上課' && !String(c.name || '').includes('線上'));
    const onlineProjectCount = courses.filter(c => !c.archived && (c.projectTag === '線上課' || String(c.name || '').includes('線上'))).length;
    const selectedProj = physicalProjectList.find(c => String(c.id) === String(notifySelectedProjectId)) || physicalProjectList[0] || null;
    const selectedProjOv = selectedProj ? (lineConfig.projectOverrides?.[selectedProj.id] || {}) : {};

    // 自動彙整該實體專案底下的所有授課老師（開課時段 + 課表已排 + 已客製老師）
    const projTeacherIdsSet = new Set();
    if (selectedProj) {
      (Array.isArray(selectedProj.timeSlots) ? selectedProj.timeSlots : []).forEach(s => { if (s?.teacherId) projTeacherIdsSet.add(String(s.teacherId)); });
      events.forEach(ev => { if (isEventLinkedToCourse(ev, selectedProj) && ev?.teacherId) projTeacherIdsSet.add(String(ev.teacherId)); });
      Object.keys(lineConfig.projectTeacherOverrides || {}).forEach(k => {
        const prefix = `${selectedProj.id}__`;
        if (k.startsWith(prefix)) projTeacherIdsSet.add(k.slice(prefix.length));
      });
    }
    const projAssignedTeachers = teachers.filter(t => projTeacherIdsSet.has(String(t.id)));
    const projUnassignedTeachers = teachers.filter(t => !projTeacherIdsSet.has(String(t.id)));
    const isEditingProjTeacher = Boolean(
      selectedProj && notifyProjectTeacherId && notifyProjectTeacherId !== '__shared__' &&
      teachers.some(t => String(t.id) === String(notifyProjectTeacherId))
    );
    const activeProjTeacherObj = isEditingProjTeacher ? teachers.find(t => String(t.id) === String(notifyProjectTeacherId)) : null;
    const projTeacherKey = selectedProj && activeProjTeacherObj ? `${selectedProj.id}__${activeProjTeacherObj.id}` : '';
    const activeProjOvTarget = isEditingProjTeacher
      ? (lineConfig.projectTeacherOverrides?.[projTeacherKey] || {})
      : selectedProjOv;

    const updateProjectOverride = (courseId, patch, options = { immediate: true }) =>
      saveLineConfig({
        ...lineConfig,
        projectOverrides: {
          ...(lineConfig.projectOverrides || {}),
          [courseId]: { ...(lineConfig.projectOverrides?.[courseId] || {}), ...patch }
        }
      }, options);

    const updateActiveProjTarget = (patch, options = { immediate: true }) => {
      if (!selectedProj) return;
      if (isEditingProjTeacher && projTeacherKey) {
        saveLineConfig({
          ...lineConfig,
          projectTeacherOverrides: {
            ...(lineConfig.projectTeacherOverrides || {}),
            [projTeacherKey]: { ...(lineConfig.projectTeacherOverrides?.[projTeacherKey] || {}), ...patch }
          }
        }, options);
      } else {
        updateProjectOverride(selectedProj.id, patch, options);
      }
    };

    const clearProjTeacherOverride = () => {
      if (!projTeacherKey) return;
      const nextMap = { ...(lineConfig.projectTeacherOverrides || {}) };
      delete nextMap[projTeacherKey];
      saveLineConfig({ ...lineConfig, projectTeacherOverrides: nextMap }, { immediate: true });
      showAlert(`已清除「${activeProjTeacherObj?.name || ''}」在「${selectedProj?.name || ''}」的專屬設定，將恢復沿用專案共用預設。`);
    };

    // 線上課專屬區變數
    const selectedOnlineTeacher = teachers.find(t => String(t.id) === String(notifyOnlineTeacherId)) || teachers[0] || null;
    const selectedOnlineTeacherId = selectedOnlineTeacher ? String(selectedOnlineTeacher.id) : '';
    const isOnlineWeekdayDefault = notifyOnlineWeekday === 'default';
    const onlineRuleKey = !isOnlineWeekdayDefault && selectedOnlineTeacherId ? `${notifyOnlineWeekday}_${selectedOnlineTeacherId}` : '';
    const currentOnlineRule = isOnlineWeekdayDefault
      ? (lineConfig.onlineTeacherDefaults?.[selectedOnlineTeacherId] || {})
      : (lineConfig.onlineWeeklyRules?.[onlineRuleKey] || {});
    const fallbackOnlineTeacherDef = isOnlineWeekdayDefault ? {} : (lineConfig.onlineTeacherDefaults?.[selectedOnlineTeacherId] || {});

    const updateOnlineRule = (patch, options = { immediate: true }) => {
      if (!selectedOnlineTeacherId) return;
      if (isOnlineWeekdayDefault) {
        saveLineConfig({
          ...lineConfig,
          onlineTeacherDefaults: {
            ...(lineConfig.onlineTeacherDefaults || {}),
            [selectedOnlineTeacherId]: { ...(lineConfig.onlineTeacherDefaults?.[selectedOnlineTeacherId] || {}), ...patch }
          }
        }, options);
      } else {
        saveLineConfig({
          ...lineConfig,
          onlineWeeklyRules: {
            ...(lineConfig.onlineWeeklyRules || {}),
            [onlineRuleKey]: { ...(lineConfig.onlineWeeklyRules?.[onlineRuleKey] || {}), ...patch }
          }
        }, options);
      }
    };

    const clearCurrentOnlineRule = () => {
      if (!selectedOnlineTeacherId) return;
      if (isOnlineWeekdayDefault) {
        const nextDefs = { ...(lineConfig.onlineTeacherDefaults || {}) };
        delete nextDefs[selectedOnlineTeacherId];
        saveLineConfig({ ...lineConfig, onlineTeacherDefaults: nextDefs }, { immediate: true });
        showAlert(`已清除「${selectedOnlineTeacher?.name || ''}」的線上課通用模板。`);
      } else {
        const nextWeekly = { ...(lineConfig.onlineWeeklyRules || {}) };
        delete nextWeekly[onlineRuleKey];
        saveLineConfig({ ...lineConfig, onlineWeeklyRules: nextWeekly }, { immediate: true });
        showAlert(`已清除「${selectedOnlineTeacher?.name || ''}｜週${DAY_LABELS[notifyOnlineWeekday]}」專屬規則。`);
      }
    };

    const copyCurrentOnlineRuleToWeekdays = (targetDows) => {
      if (!selectedOnlineTeacherId || !targetDows.length) return;
      const snapshot = {
        topic: String(currentOnlineRule.topic || '').trim(),
        promo: String(currentOnlineRule.promo || '').trim(),
        displayTime: String(currentOnlineRule.displayTime || '').trim(),
        equipments: Array.isArray(currentOnlineRule.equipments) ? [...currentOnlineRule.equipments] : [],
        greeting: String(currentOnlineRule.greeting || '').trim(),
        extraNote: String(currentOnlineRule.extraNote || '').trim(),
        meetFooter: String(currentOnlineRule.meetFooter || '').trim()
      };
      const nextWeekly = { ...(lineConfig.onlineWeeklyRules || {}) };
      targetDows.forEach(dow => { nextWeekly[`${dow}_${selectedOnlineTeacherId}`] = { ...snapshot }; });
      saveLineConfig({ ...lineConfig, onlineWeeklyRules: nextWeekly }, { immediate: true });
      showAlert(`已將目前線上課模板複製套用至 ${selectedOnlineTeacher?.name || ''} 的【${targetDows.map(d => `週${DAY_LABELS[d]}`).join('、')}】！`);
    };

    const onlineRuleCount = Object.values(lineConfig.onlineWeeklyRules || {}).filter(hasAnyOverrideValue).length
      + Object.values(lineConfig.onlineTeacherDefaults || {}).filter(hasAnyOverrideValue).length;

    // 預覽篩選後的老師通知清單
    const filteredNotifyBundles = notifyTeacherBundles
      .map(b => ({
        ...b,
        visibleGroups: b.forwardGroups.filter(g => notifyPreviewFilter === 'all' || (notifyPreviewFilter === 'online' ? g.isOnline : !g.isOnline))
      }))
      .filter(b => notifyPreviewFilter === 'all' || b.visibleGroups.length > 0);

    const onlineTodayCount = notifyTeacherBundles.reduce((s, b) => s + b.forwardGroups.filter(g => g.isOnline).length, 0);
    const physicalTodayCount = notifyTeacherBundles.reduce((s, b) => s + b.forwardGroups.filter(g => !g.isOnline).length, 0);

    // 線上課專屬區即時預覽文字
    const previewDow = isOnlineWeekdayDefault ? parseLocalDate(notifyDate).getDay() : Number(notifyOnlineWeekday);
    const onlineLivePreviewDate = getNextDateForWeekday(previewDow, notifyDate);
    const onlineLivePreviewResolved = selectedOnlineTeacher ? resolveOnlineNotificationFields({
      ev: { reason: '線上運動課' },
      lineConfig,
      teacherId: selectedOnlineTeacherId,
      teacherName: selectedOnlineTeacher.name,
      dow: isOnlineWeekdayDefault ? 99 : Number(notifyOnlineWeekday),
      scheduleTime: '19:30–20:20',
      matchedCourse: null,
      extraNoteInput: ''
    }) : null;
    const onlineLivePreviewText = selectedOnlineTeacher && onlineLivePreviewResolved
      ? buildOnlineClassBubbleText({
          dateStr: onlineLivePreviewDate,
          teacherName: selectedOnlineTeacher.name,
          displayTime: onlineLivePreviewResolved.displayTime,
          topic: onlineLivePreviewResolved.topic,
          promo: onlineLivePreviewResolved.promo,
          equipments: onlineLivePreviewResolved.equipments,
          greeting: onlineLivePreviewResolved.greeting,
          meetFooter: onlineLivePreviewResolved.meetFooter,
          extraNote: onlineLivePreviewResolved.combinedExtraNote
        })
      : '';

    return (
      <div className="w-full max-w-7xl mx-auto space-y-5">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2"><Send size={20} className="text-indigo-600" /> 課程提醒通知（老師私訊轉傳版）</h2>
              <p className="text-xs text-slate-500 mt-0.5">支援獨立「線上課每週主題專屬區」與「同專案依老師個別器材設定」；私訊老師本人後由老師長按轉傳！</p>
            </div>
            <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              {[
                { key: 'preview', label: '📋 明日預告與發送' },
                { key: 'online', label: `🎯 線上課專屬區${onlineRuleCount > 0 ? ` (${onlineRuleCount})` : ''}` },
                { key: 'templates', label: '🏫 實體專案 / 器材庫' },
                { key: 'bindings', label: `🔗 綁定與部署 (${boundCount}/${teachers.length})` },
                { key: 'logs', label: '📜 發送紀錄' }
              ].map(tab => (
                <button key={tab.key} type="button" onClick={() => setNotifySubTab(tab.key)} className={`px-3 py-1.5 rounded-lg font-bold transition-all ${notifySubTab === tab.key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="lg:col-span-8 flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-600">發送模式：</span>
              {[
                { key: 'copy', label: 'A. 一鍵複製 ($0)' },
                { key: 'reply_free', label: 'B. 傳「明日課表」領取 (Reply $0)' },
                { key: 'push_teacher', label: `C. Push 推播給老師 (${lineConfig.autoSendTime})` }
              ].map(m => (
                <button key={m.key} type="button" onClick={() => saveLineConfig({ ...lineConfig, sendMode: m.key })} className={`px-3 py-1.5 rounded-xl font-bold border ${lineConfig.sendMode === m.key ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}`}>
                  {lineConfig.sendMode === m.key ? '✓ ' : ''}{m.label}
                </button>
              ))}
            </div>
            <div className="lg:col-span-4 bg-slate-50 p-2.5 px-3 rounded-xl border border-slate-200 space-y-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-slate-600">本月 Push 免費額度</span>
                <span className={monthlyPushQuotaUsed >= 190 ? 'text-rose-700' : monthlyPushQuotaUsed >= 150 ? 'text-amber-700' : 'text-emerald-700'}>{monthlyPushQuotaUsed} / 200 則</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${monthlyPushQuotaUsed >= 190 ? 'bg-rose-600' : monthlyPushQuotaUsed >= 150 ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${quotaPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* === 子分頁 1：明日預告與發送 === */}
        {notifySubTab === 'preview' && (
          <div className="space-y-4">
            {!isGasUrlValid && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 sm:p-4 flex flex-wrap justify-between items-center gap-2 text-xs">
                <div className="font-bold text-amber-900 flex items-center gap-2">
                  <AlertCircle size={16} className="text-amber-600 shrink-0" />
                  <span>
                    {!gasUrlTrimmed
                      ? '尚未填入「Google Apps Script 網頁應用程式網址（/exec）」，目前無法直接點發送給老師（仍可先複製文案或核准排程）。'
                      : isGasDevUrl ? '目前貼上的 GAS 網址是測試版（/dev），請改為正式部署網址（/exec）。'
                      : 'GAS 網址格式似乎不正確，請確認結尾為 /exec。'}
                  </span>
                </div>
                <button type="button" onClick={() => setNotifySubTab('bindings')} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shrink-0">前往填寫 GAS 網址</button>
              </div>
            )}

            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-600">上課日期：</span>
                <button type="button" onClick={() => shiftNotifyDate(-1)} className="p-1.5 border border-slate-200 rounded-xl"><ChevronLeft size={15} /></button>
                <input type="date" value={notifyDate} onChange={e => e.target.value && setNotifyDate(e.target.value)} className="px-3 py-1.5 border border-slate-200 rounded-xl font-black text-indigo-700 bg-slate-50" />
                <span className="font-bold text-slate-600">(週{DAY_LABELS[parseLocalDate(notifyDate).getDay()]})</span>
                <button type="button" onClick={() => setNotifyDate(getTomorrowDateStr())} className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl font-bold">明天</button>
                <button type="button" onClick={() => setNotifyDate(formatDateLocal(new Date()))} className="px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-bold">今天</button>
                <button type="button" onClick={() => shiftNotifyDate(1)} className="p-1.5 border border-slate-200 rounded-xl"><ChevronRight size={15} /></button>

                <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 ml-1">
                  {[
                    { key: 'all', label: `全部 (${onlineTodayCount + physicalTodayCount})` },
                    { key: 'online', label: `🎯 線上課 (${onlineTodayCount})` },
                    { key: 'physical', label: `🏫 實體課 (${physicalTodayCount})` }
                  ].map(f => (
                    <button key={f.key} type="button" onClick={() => setNotifyPreviewFilter(f.key)} className={`px-2.5 py-1 rounded-lg font-bold ${notifyPreviewFilter === f.key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold">{totalTeachersCount} 位老師 · {totalForwardBubbles} 轉傳泡 · 預估 {totalEstimatedQuota} 則</span>
                {notifyTeacherBundles.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => showConfirm(`將 ${notifyDate} 共 ${totalTeachersCount} 位老師全部核准儲存嗎？`, async () => {
                        for (const b of notifyTeacherBundles) await handleSaveNotifyDraft(b, lineConfig.sendMode === 'push_teacher' ? 'scheduled' : 'ready_reply', true);
                        showAlert('已全部核准儲存！');
                      })}
                      className="px-3.5 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 size={14} /> 一鍵全部核准
                    </button>
                    {lineConfig.sendMode === 'push_teacher' && (
                      <button
                        type="button"
                        onClick={() => {
                          const bb = notifyTeacherBundles.filter(b => b.isBound && b.activeGroups.length > 0);
                          if (!bb.length) return showAlert('當日有課的老師皆尚未綁定 LINE！');
                          showConfirm(`立即推播給 ${bb.length} 位已綁定老師嗎？（預估 ${bb.reduce((s, b) => s + b.estimatedQuota, 0)} 則）`, async () => {
                            for (const b of bb) await handlePushTeacherNotify(b, true);
                          });
                        }}
                        className="px-3.5 py-2 bg-indigo-600 text-white rounded-xl font-bold flex items-center gap-1"
                      >
                        <Send size={13} /> 立即發送全部老師
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {notifyHolidayName && (
              <div className="bg-rose-100 border-2 border-rose-300 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3 text-xs">
                <div className="font-black text-rose-800">
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white mr-2">🏮 假日停課警示</span>
                  {notifyDate} 為【{notifyHolidayName}】，請確認是否略過或改發停課提醒！
                </div>
                {notifyTeacherBundles.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        for (const b of notifyTeacherBundles) for (const g of b.forwardGroups) await handleToggleNotifyCancelGroup(g, true);
                        showAlert(`已將 ${notifyDate} 所有課程同步標記為「停課」，並切換為停課提醒通知！`);
                      }}
                      className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold"
                    >
                      全部切停課提醒
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const n = { ...notifySkipGroups };
                        notifyTeacherBundles.forEach(b => b.forwardGroups.forEach(g => { n[g.stateKey] = true; }));
                        setNotifySkipGroups(n);
                      }}
                      className="px-3 py-1.5 bg-white text-rose-700 border border-rose-300 rounded-lg font-bold"
                    >
                      全部略過不發
                    </button>
                  </div>
                )}
              </div>
            )}

            {notifyPendingEvents.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-2 text-xs">
                <div className="font-bold text-amber-900">⚠️ {notifyDate} 尚有 {notifyPendingEvents.length} 筆待審核申請尚未計入預告！</div>
                <button type="button" onClick={() => setCurrentView('admin')} className="px-3 py-1.5 bg-amber-600 text-white rounded-lg font-bold">前往審核</button>
              </div>
            )}

            {!filteredNotifyBundles.length ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
                {notifyPreviewFilter !== 'all'
                  ? `${notifyDate} 沒有符合「${notifyPreviewFilter === 'online' ? '線上課' : '實體課'}」的課程排程`
                  : `${notifyDate} 目前沒有已核准的課程排程（若要測試推播，可先到「綁定與部署」對已綁定的老師點「測試發送」！）`}
              </div>
            ) : filteredNotifyBundles.map(bundle => {
              const st = bundle.savedDraft?.status || 'none';
              return (
                <div key={bundle.teacherId} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-8 h-8 rounded-xl ${bundle.teacher.avatar || 'bg-slate-700'} text-white text-xs font-black flex items-center justify-center`}>{bundle.teacherName[0]}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-slate-900">{bundle.teacherName}</span>
                          {bundle.isBound ? <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">✓ LINE 已綁定</span> : <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">未綁定 LINE</span>}
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st === 'sent' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : st === 'scheduled' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-500 border-slate-200'}`}>
                            {st === 'sent' ? '✓ 已推播' : st === 'scheduled' ? '⏰ 已核准排程' : st === 'ready_reply' ? '💬 備妥領取' : st === 'skipped' ? '已略過' : '待核准'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">{bundle.activeGroups.length} 個轉傳泡 + 1 總覽（Push 扣 {bundle.estimatedQuota} 則）</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => handleSafeCopyWithPreview([bundle.overviewText, ...bundle.activeGroups.map(g => g.finalText)].filter(Boolean).join('\n\n──────────\n\n'), `已備妥「${bundle.teacherName}」全部文案`)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg font-bold flex items-center gap-1">
                        <Copy size={13} /> 複製全部
                      </button>
                      <button type="button" onClick={() => handleSaveNotifyDraft(bundle, lineConfig.sendMode === 'push_teacher' ? 'scheduled' : 'ready_reply')} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold">
                        ✓ {lineConfig.sendMode === 'push_teacher' ? '核准排程' : '儲存領取'}
                      </button>
                      <button type="button" disabled={notifySendingKey === bundle.draftId || !bundle.activeGroups.length} onClick={() => handlePushTeacherNotify(bundle)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-lg font-bold flex items-center gap-1">
                        <Send size={13} /> {notifySendingKey === bundle.draftId ? '發送中...' : '立即發送給老師'}
                      </button>
                    </div>
                  </div>
                  <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                    {notifyPreviewFilter === 'all' && (
                      <div className="p-3.5 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-2 flex flex-col">
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-black text-amber-900"><span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] mr-1.5">泡泡 1</span>老師總覽（免轉傳）</span>
                          <div className="flex items-center gap-1.5">
                            {bundle.hasCustomOverview && (
                              <button type="button" onClick={() => setNotifyCustomTexts(p => { const n = { ...p }; delete n[bundle.overviewStateKey]; return n; })} className="px-2 py-1 bg-white border border-amber-200 rounded-lg font-bold text-slate-500 text-[10px]">
                                ↺ 重設
                              </button>
                            )}
                            <button type="button" onClick={() => handleSafeCopyWithPreview(bundle.overviewText, '已複製泡泡 1')} className="px-2 py-1 bg-white border border-amber-200 rounded-lg font-bold text-amber-800">複製</button>
                          </div>
                        </div>
                        <textarea rows={7} value={bundle.overviewText} onChange={e => setNotifyCustomTexts(p => ({ ...p, [bundle.overviewStateKey]: e.target.value }))} className="w-full p-2.5 rounded-xl border border-amber-200/80 bg-white text-[12px] leading-relaxed flex-1" />
                      </div>
                    )}
                    {bundle.visibleGroups.map((g, gIdx) => (
                      <div key={g.bubbleKey} className={`p-3.5 rounded-2xl border space-y-2.5 flex flex-col ${g.isSkipped ? 'bg-slate-100 opacity-60 border-slate-300' : g.isHolidayCancel ? 'bg-rose-50/70 border-rose-300' : g.isOnline ? 'bg-indigo-50/60 border-indigo-200' : 'bg-emerald-50/40 border-emerald-200'}`}>
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <span className="font-black text-slate-900 flex flex-wrap items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded text-white text-[10px] ${g.isHolidayCancel ? 'bg-rose-600' : g.isOnline ? 'bg-indigo-600' : 'bg-emerald-600'}`}>泡泡 {gIdx + 2}</span>
                            <span>{g.isOnline ? '線上課（獨立）' : `實體合併｜${g.shortName}`}</span>
                            {g.sourceBadge && (
                              <span className="px-1.5 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700 text-[10px] font-bold">{g.sourceBadge}</span>
                            )}
                            {g.isHolidayCancel && <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">已同步課表停課</span>}
                          </span>
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                            <label className="flex items-center gap-1 text-rose-700 cursor-pointer"><input type="checkbox" checked={g.isHolidayCancel} onChange={e => handleToggleNotifyCancelGroup(g, e.target.checked)} className="accent-rose-600" />停課版</label>
                            <label className="flex items-center gap-1 text-slate-600 cursor-pointer"><input type="checkbox" checked={g.isSkipped} onChange={e => setNotifySkipGroups(p => ({ ...p, [g.stateKey]: e.target.checked }))} />略過</label>
                            {g.hasCustomText && (
                              <button type="button" onClick={() => setNotifyCustomTexts(p => { const n = { ...p }; delete n[g.stateKey]; return n; })} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-slate-500">↺ 套回模板</button>
                            )}
                            <button type="button" onClick={() => handleSafeCopyWithPreview(g.finalText, `已複製「${g.title}」`)} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-slate-700">複製轉傳</button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {g.sessions.map(s => (
                            <button
                              key={s.event.id}
                              type="button"
                              onClick={() => setNotifyEventEditModal({
                                isOpen: true,
                                event: s.event,
                                isOnline: Boolean(g.isOnline),
                                courseId: String(g.courseId || ''),
                                courseName: String(g.shortName || ''),
                                teacherId: String(bundle.teacherId),
                                teacherName: bundle.teacherName,
                                displayTime: String(s.event.displayTime || s.displayTime || ''),
                                courseTopic: String(s.event.courseTopic || s.topic || ''),
                                coursePromo: String(s.event.coursePromo || ''),
                                equipments: Array.isArray(s.event.equipments) && s.event.equipments.length > 0 ? [...s.event.equipments] : [...(s.equipments || [])],
                                extraEquip: '',
                                note: String(s.event.note || ''),
                                saveAsDefault: false
                              })}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 text-[11px] font-bold text-slate-700 flex items-center gap-1"
                            >
                              <Clock size={11} className="text-indigo-600" />
                              {s.displayTime}
                              {s.subLabel ? ` [${s.subLabel}]` : ''}
                              {g.isOnline && s.topic ? ` · ${s.topic}` : ''}
                              {s.equipments.length ? ` · ${s.equipments.join('/')}` : ' · +器材'}
                            </button>
                          ))}
                          {g.isOnline && g.lastOnlineEv && (
                            <button
                              type="button"
                              onClick={() => handleApplyLastOnlineSession(g.events[0], g.lastOnlineEv)}
                              className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-[10px] font-bold"
                            >
                              ↺ 套用上次 ({String(g.lastOnlineEv.date || '').slice(5).replace('-', '/')}{g.lastOnlineEv.courseTopic ? `·${g.lastOnlineEv.courseTopic}` : ''})
                            </button>
                          )}
                          {g.isOnline && (
                            <button
                              type="button"
                              onClick={() => {
                                setNotifyOnlineTeacherId(String(bundle.teacherId));
                                setNotifyOnlineWeekday(parseLocalDate(notifyDate).getDay() === 0 ? 'default' : parseLocalDate(notifyDate).getDay());
                                setNotifySubTab('online');
                              }}
                              className="px-2 py-1 rounded-lg bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 text-[10px] font-bold"
                            >
                              調整每週模板
                            </button>
                          )}
                          {!g.isOnline && g.courseId && (
                            <button
                              type="button"
                              onClick={() => {
                                setNotifySelectedProjectId(String(g.courseId));
                                setNotifyProjectTeacherId(String(bundle.teacherId));
                                setNotifySubTab('templates');
                              }}
                              className="px-2 py-1 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-700 text-[10px] font-bold"
                            >
                              設定 {bundle.teacherName} 預設器材
                            </button>
                          )}
                        </div>

                        <input value={notifyExtraNotes[g.stateKey] || ''} onChange={e => setNotifyExtraNotes(p => ({ ...p, [g.stateKey]: e.target.value }))} placeholder="選填：補充單次叮嚀或下次上課日期..." className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]" />
                        <textarea rows={g.isOnline ? 9 : 10} value={g.finalText} onChange={e => setNotifyCustomTexts(p => ({ ...p, [g.stateKey]: e.target.value }))} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-[12px] leading-relaxed flex-1" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* === 子分頁 2：🎯 線上課專屬通知區（完全獨立於開課專案清單！） === */}
        {notifySubTab === 'online' && (
          <div className="space-y-5 text-xs">
            <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-black text-indigo-950 flex items-center gap-2"><Video size={17} className="text-indigo-700" /> 線上課專屬通知設定區（獨立於開課專案模組）</div>
                <p className="text-[11px] text-slate-600">
                  不用把線上課放進「開課專案清單」，直接在這裡幫每位老師設定<strong>每週固定主題、專屬宣傳句、對外時間與準備器材</strong>；明日預告會自動依「單堂設定 → 老師×星期幾 → 老師通用 → 全站預設」帶入！
                </p>
              </div>
              <button type="button" onClick={() => { setNotifyPreviewFilter('online'); setNotifySubTab('preview'); }} className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shrink-0">
                前往預覽明日線上課通知 →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* 左側：編輯老師×星期幾規則 */}
              <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="space-y-2">
                  <div className="font-black text-slate-800">1. 選擇要設定的線上課老師</div>
                  <div className="flex flex-wrap gap-2">
                    {teachers.map(t => {
                      const tId = String(t.id);
                      const hasDef = hasAnyOverrideValue(lineConfig.onlineTeacherDefaults?.[tId]);
                      const wDays = ONLINE_WEEKDAYS.filter(d => hasAnyOverrideValue(lineConfig.onlineWeeklyRules?.[`${d}_${tId}`]));
                      const active = selectedOnlineTeacherId === tId;
                      return (
                        <button
                          key={tId}
                          type="button"
                          onClick={() => setNotifyOnlineTeacherId(tId)}
                          className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1.5 transition-all ${active ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
                        >
                          <span>{t.name}</span>
                          {(hasDef || wDays.length > 0) && (
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${active ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                              {wDays.length > 0 ? `週${wDays.map(d => DAY_LABELS[d]).join('/')}` : '已設通用'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedOnlineTeacher && (
                  <>
                    <div className="space-y-2">
                      <div className="font-black text-slate-800">2. 選擇適用時段（不同星期可有不同主題與器材）</div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setNotifyOnlineWeekday('default')}
                          className={`px-3 py-1.5 rounded-xl font-bold border ${isOnlineWeekdayDefault ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                        >
                          通用預設（該老師）
                          {hasAnyOverrideValue(lineConfig.onlineTeacherDefaults?.[selectedOnlineTeacherId]) && <span className="ml-1 text-[10px]">✓</span>}
                        </button>
                        {ONLINE_WEEKDAYS.map(dow => {
                          const hasRule = hasAnyOverrideValue(lineConfig.onlineWeeklyRules?.[`${dow}_${selectedOnlineTeacherId}`]);
                          const active = Number(notifyOnlineWeekday) === dow && !isOnlineWeekdayDefault;
                          return (
                            <button
                              key={dow}
                              type="button"
                              onClick={() => setNotifyOnlineWeekday(dow)}
                              className={`px-3 py-1.5 rounded-xl font-bold border ${active ? 'bg-indigo-600 text-white border-indigo-600' : hasRule ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                            >
                              每週{DAY_LABELS[dow]}{hasRule ? ' ✓' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div className="font-black text-sm text-indigo-900">
                          {selectedOnlineTeacher.name}｜{isOnlineWeekdayDefault ? '通用預設模板' : `每週${DAY_LABELS[notifyOnlineWeekday]}專屬模板`}
                        </div>
                        {hasAnyOverrideValue(currentOnlineRule) && (
                          <button type="button" onClick={clearCurrentOnlineRule} className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold text-[11px]">
                            清除此設定
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-slate-600 block mb-1">主題名稱（會顯示在老師名字後括號內）</label>
                          <input
                            list="online-topic-datalist"
                            value={currentOnlineRule.topic || ''}
                            onChange={e => updateOnlineRule({ topic: e.target.value }, { immediate: false })}
                            placeholder={fallbackOnlineTeacherDef.topic ? `沿用通用：${fallbackOnlineTeacherDef.topic}` : '例如：肌力平衡、肩頸伸展'}
                            className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold"
                          />
                          <datalist id="online-topic-datalist">
                            {Object.keys(lineConfig.topicPromos || {}).map(k => <option key={k} value={k} />)}
                          </datalist>
                        </div>
                        <div>
                          <label className="font-bold text-slate-600 block mb-1">對外公告時間（選填，留白抓課表時間）</label>
                          <input
                            value={currentOnlineRule.displayTime || ''}
                            onChange={e => updateOnlineRule({ displayTime: e.target.value }, { immediate: false })}
                            placeholder={fallbackOnlineTeacherDef.displayTime ? `沿用通用：${fallbackOnlineTeacherDef.displayTime}` : '例如：19:30–20:20'}
                            className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-semibold"
                          />
                        </div>
                      </div>

                      {Object.keys(lineConfig.topicPromos || {}).length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-500">主題快選：</span>
                          {Object.keys(lineConfig.topicPromos || {}).map(tn => (
                            <button
                              key={tn}
                              type="button"
                              onClick={() => updateOnlineRule({ topic: tn }, { immediate: true })}
                              className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${currentOnlineRule.topic === tn ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'}`}
                            >
                              {tn}
                            </button>
                          ))}
                        </div>
                      )}

                      <div>
                        <label className="font-bold text-slate-600 block mb-1">專屬宣傳句（留白自動依「主題宣傳句庫」帶入）</label>
                        <textarea
                          rows={2}
                          value={currentOnlineRule.promo || ''}
                          onChange={e => updateOnlineRule({ promo: e.target.value }, { immediate: false })}
                          placeholder={lineConfig.topicPromos?.[currentOnlineRule.topic || fallbackOnlineTeacherDef.topic || '肌力平衡'] || '例：幽默風趣的老師帶大家活動筋骨～'}
                          className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-600 block">每週固定準備器材</label>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from(new Set([...(lineConfig.equipments || []), ...(currentOnlineRule.equipments || [])])).map(eq => {
                            const curList = Array.isArray(currentOnlineRule.equipments) ? currentOnlineRule.equipments : [];
                            const active = curList.includes(eq);
                            return (
                              <button
                                key={eq}
                                type="button"
                                onClick={() => {
                                  const nextEq = eq === '無須器材'
                                    ? (active ? [] : ['無須器材'])
                                    : (active ? curList.filter(x => x !== eq && x !== '無須器材') : [...curList.filter(x => x !== '無須器材'), eq]);
                                  updateOnlineRule({ equipments: nextEq }, { immediate: true });
                                }}
                                className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}
                              >
                                {active ? '✓ ' : ''}{eq}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex gap-2">
                          <input
                            value={notifyOnlineEquipInput}
                            onChange={e => setNotifyOnlineEquipInput(e.target.value)}
                            placeholder="新增自訂器材並套用（例：長條毛巾）..."
                            className="flex-1 p-2 border border-slate-200 rounded-xl bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const tokens = String(notifyOnlineEquipInput || '').split(/[、,，]/).map(x => x.trim()).filter(Boolean);
                              if (!tokens.length) return;
                              const curList = (Array.isArray(currentOnlineRule.equipments) ? currentOnlineRule.equipments : []).filter(x => x !== '無須器材');
                              const nextGlobal = Array.from(new Set([...(lineConfig.equipments || []), ...tokens]));
                              const nextEq = Array.from(new Set([...curList, ...tokens]));
                              if (isOnlineWeekdayDefault) {
                                saveLineConfig({
                                  ...lineConfig,
                                  equipments: nextGlobal,
                                  onlineTeacherDefaults: {
                                    ...(lineConfig.onlineTeacherDefaults || {}),
                                    [selectedOnlineTeacherId]: { ...(lineConfig.onlineTeacherDefaults?.[selectedOnlineTeacherId] || {}), equipments: nextEq }
                                  }
                                }, { immediate: true });
                              } else {
                                saveLineConfig({
                                  ...lineConfig,
                                  equipments: nextGlobal,
                                  onlineWeeklyRules: {
                                    ...(lineConfig.onlineWeeklyRules || {}),
                                    [onlineRuleKey]: { ...(lineConfig.onlineWeeklyRules?.[onlineRuleKey] || {}), equipments: nextEq }
                                  }
                                }, { immediate: true });
                              }
                              setNotifyOnlineEquipInput('');
                            }}
                            className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold shrink-0"
                          >
                            + 加入
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-600 block">專屬問候語（留白套用全站線上課預設）</label>
                        <input
                          value={currentOnlineRule.greeting || ''}
                          onChange={e => updateOnlineRule({ greeting: e.target.value }, { immediate: false })}
                          placeholder={`預設：${lineConfig.defaultOnlineGreeting}`}
                          className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {(lineConfig.greetings || []).map((gr, i) => (
                            <button key={i} type="button" onClick={() => updateOnlineRule({ greeting: gr }, { immediate: true })} className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px]">{gr}</button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="font-bold text-slate-600 block mb-1">每週固定額外叮嚀（選填）</label>
                        <input
                          value={currentOnlineRule.extraNote || ''}
                          onChange={e => updateOnlineRule({ extraNote: e.target.value }, { immediate: false })}
                          placeholder="例如：請先清出約兩步距離的活動空間，水壺放身邊哦！"
                          className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Google Meet 結尾提醒（留白套用全站線上課預設）</label>
                        <textarea
                          rows={2}
                          value={currentOnlineRule.meetFooter || ''}
                          onChange={e => updateOnlineRule({ meetFooter: e.target.value }, { immediate: false })}
                          placeholder={lineConfig.defaultOnlineMeetFooter}
                          className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                        />
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-slate-500 mr-1">一鍵複製到：</span>
                        {ONLINE_WEEKDAYS.filter(d => isOnlineWeekdayDefault || d !== Number(notifyOnlineWeekday)).map(dow => (
                          <button
                            key={dow}
                            type="button"
                            onClick={() => copyCurrentOnlineRuleToWeekdays([dow])}
                            className="px-2 py-1 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-lg font-bold text-[11px] text-slate-700"
                          >
                            週{DAY_LABELS[dow]}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => copyCurrentOnlineRuleToWeekdays(ONLINE_WEEKDAYS)}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg font-bold text-[11px] text-indigo-700 ml-auto"
                        >
                          套用至週一～週六
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* 右側：即時泡泡預覽 + 全站線上課共同預設 + 主題宣傳句庫 */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-indigo-200 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black text-indigo-900">👁️ 即時線上課通知泡泡預覽</h3>
                    {selectedOnlineTeacher && (
                      <span className="text-[10px] font-bold text-slate-500">示範日期：{formatShortDateWithDay(onlineLivePreviewDate)}</span>
                    )}
                  </div>
                  <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 whitespace-pre-wrap text-[12px] leading-relaxed text-slate-800">
                    {onlineLivePreviewText || '請先選擇老師'}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <h3 className="text-sm font-black text-slate-900">⚙️ 線上課全站共用預設文案</h3>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">預設問候語</label>
                    <input
                      value={lineConfig.defaultOnlineGreeting || ''}
                      onChange={e => saveLineConfig({ ...lineConfig, defaultOnlineGreeting: e.target.value }, { immediate: false })}
                      className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">預設 Google Meet 結尾提醒</label>
                    <textarea
                      rows={3}
                      value={lineConfig.defaultOnlineMeetFooter || ''}
                      onChange={e => saveLineConfig({ ...lineConfig, defaultOnlineMeetFooter: e.target.value }, { immediate: false })}
                      className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                    />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <h3 className="text-sm font-black text-slate-900">🌟 線上課主題與宣傳句庫</h3>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {Object.entries(lineConfig.topicPromos || {}).map(([tn, pt]) => (
                      <div key={tn} className="p-2 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-1">
                        <div className="flex justify-between font-black text-indigo-800">
                          <span>{tn}</span>
                          <button type="button" onClick={() => { const n = { ...lineConfig.topicPromos }; delete n[tn]; saveLineConfig({ ...lineConfig, topicPromos: n }); }} className="text-slate-400 hover:text-rose-600"><Trash2 size={12} /></button>
                        </div>
                        <input value={pt} onChange={e => saveLineConfig({ ...lineConfig, topicPromos: { ...lineConfig.topicPromos, [tn]: e.target.value } }, { immediate: false })} className="w-full p-1.5 rounded border border-indigo-200 bg-white text-[11px]" />
                      </div>
                    ))}
                  </div>
                  <form onSubmit={e => {
                    e.preventDefault();
                    if (!newTopicForm.name.trim() || !newTopicForm.promo.trim()) return;
                    saveLineConfig({ ...lineConfig, topicPromos: { ...lineConfig.topicPromos, [newTopicForm.name.trim()]: newTopicForm.promo.trim() } });
                    setNewTopicForm({ name: '', promo: '' });
                  }} className="space-y-2">
                    <input value={newTopicForm.name} onChange={e => setNewTopicForm({ ...newTopicForm, name: e.target.value })} placeholder="新增主題名稱（例：核心瑜珈）" className="w-full p-2 border border-slate-200 rounded-xl" />
                    <div className="flex gap-2">
                      <input value={newTopicForm.promo} onChange={e => setNewTopicForm({ ...newTopicForm, promo: e.target.value })} placeholder="對應宣傳句..." className="flex-1 p-2 border border-slate-200 rounded-xl" />
                      <button type="submit" className="px-3.5 py-2 bg-indigo-600 text-white rounded-xl font-bold">+ 新增</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* 全體老師線上課週表規則總覽表 */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">全體老師線上課每週固定主題總覽（點任一格可直接編輯）</h3>
                <span className="text-[11px] text-slate-400">未個別設定週幾的格子，會自動沿用該老師「通用預設」</span>
              </div>
              <div className="w-full overflow-x-auto">
                <table className="w-full text-xs text-left min-w-[700px]">
                  <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4 font-bold">老師</th>
                      <th className="py-2.5 px-3 font-bold">通用預設</th>
                      {ONLINE_WEEKDAYS.map(d => <th key={d} className="py-2.5 px-2.5 font-bold text-center">週{DAY_LABELS[d]}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {teachers.map(t => {
                      const tId = String(t.id);
                      const def = lineConfig.onlineTeacherDefaults?.[tId] || {};
                      return (
                        <tr key={tId} className="hover:bg-slate-50/60">
                          <td className="py-2.5 px-4 font-black text-slate-900 whitespace-nowrap">{t.name}</td>
                          <td
                            onClick={() => { setNotifyOnlineTeacherId(tId); setNotifyOnlineWeekday('default'); }}
                            className="py-2 px-3 cursor-pointer hover:bg-indigo-50/60 rounded"
                          >
                            {hasAnyOverrideValue(def) ? (
                              <div>
                                <div className="font-bold text-indigo-800">{def.topic || '（沿用主題）'}</div>
                                <div className="text-[10px] text-slate-500">{Array.isArray(def.equipments) && def.equipments.length ? def.equipments.join('、') : '未設器材'}</div>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400">+ 點此設定</span>
                            )}
                          </td>
                          {ONLINE_WEEKDAYS.map(d => {
                            const r = lineConfig.onlineWeeklyRules?.[`${d}_${tId}`] || {};
                            const has = hasAnyOverrideValue(r);
                            return (
                              <td
                                key={d}
                                onClick={() => { setNotifyOnlineTeacherId(tId); setNotifyOnlineWeekday(d); }}
                                className={`py-2 px-2 text-center cursor-pointer border-l border-slate-100 transition-colors ${has ? 'bg-emerald-50/60 hover:bg-emerald-100/70' : 'hover:bg-indigo-50/40'}`}
                              >
                                {has ? (
                                  <div className="space-y-0.5">
                                    <div className="font-bold text-emerald-900 truncate max-w-[100px] mx-auto">{r.topic || '沿用'}</div>
                                    <div className="text-[9px] text-emerald-700 truncate max-w-[100px] mx-auto">{Array.isArray(r.equipments) && r.equipments.length ? r.equipments.join('/') : (r.displayTime || '已自訂')}</div>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-300">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* === 子分頁 3：🏫 實體專案 / 器材庫（支援同專案不同老師個別器材與提醒） === */}
        {notifySubTab === 'templates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <h3 className="text-base font-black text-slate-900">實體專案專屬通知（支援不同老師個別器材）</h3>
                    <p className="text-[11px] text-slate-400">同一個專案若有兩位以上老師，可切換老師分頁分別設定各自需要的器材與貼心攜帶物品！</p>
                  </div>
                  <button type="button" onClick={() => setNotifySubTab('online')} className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl font-bold shrink-0">
                    🎯 線上課設定請按此{onlineProjectCount > 0 ? ` (${onlineProjectCount})` : ''}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!physicalProjectList.length ? (
                    <p className="text-slate-400">尚未建立實體開課專案。</p>
                  ) : physicalProjectList.map(c => {
                    const customTCount = Object.keys(lineConfig.projectTeacherOverrides || {}).filter(k => k.startsWith(`${c.id}__`) && hasAnyOverrideValue(lineConfig.projectTeacherOverrides[k])).length;
                    const active = selectedProj?.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => { setNotifySelectedProjectId(c.id); setNotifyProjectTeacherId('__shared__'); }}
                        className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1.5 ${active ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
                      >
                        <span>{c.name}</span>
                        {customTCount > 0 && (
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${active ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                            {customTCount}位客製
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedProj && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-200 pb-2.5">
                      <div className="font-black text-sm text-indigo-900">專案：{selectedProj.name}</div>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {projAssignedTeachers.length >= 2
                          ? `本專案共有 ${projAssignedTeachers.length} 位老師，可個別設定不同器材！`
                          : '可選老師分頁個別設定器材'}
                      </span>
                    </div>

                    {/* 老師分頁切換列 */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setNotifyProjectTeacherId('__shared__')}
                        className={`px-3 py-1.5 rounded-xl font-bold border ${!isEditingProjTeacher ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                      >
                        專案共用預設
                      </button>
                      {projAssignedTeachers.map(t => {
                        const tOv = lineConfig.projectTeacherOverrides?.[`${selectedProj.id}__${t.id}`] || {};
                        const hasCustom = hasAnyOverrideValue(tOv);
                        const active = isEditingProjTeacher && String(activeProjTeacherObj?.id) === String(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setNotifyProjectTeacherId(String(t.id))}
                            className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1 ${active ? 'bg-emerald-600 text-white border-emerald-600' : hasCustom ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                          >
                            <span>👤 {t.name}</span>
                            {hasCustom && <span className="text-[10px]">✓</span>}
                          </button>
                        );
                      })}
                      {projUnassignedTeachers.length > 0 && (
                        <select
                          value={notifyAddExtraTeacherId}
                          onChange={e => {
                            const tid = e.target.value;
                            if (!tid) return;
                            setNotifyProjectTeacherId(tid);
                            setNotifyAddExtraTeacherId('');
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 text-indigo-700 font-bold text-[11px]"
                        >
                          <option value="">+ 加入其他／代課老師</option>
                          {projUnassignedTeachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                        </select>
                      )}
                    </div>

                    {isEditingProjTeacher && activeProjTeacherObj && (
                      <div className="p-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap justify-between items-center gap-2 text-[11px] text-emerald-900 font-semibold">
                        <span>目前正在編輯「<strong>{activeProjTeacherObj.name}</strong>」在此專案的專屬設定；留白欄位會自動沿用「專案共用預設」。</span>
                        {hasAnyOverrideValue(activeProjOvTarget) && (
                          <button type="button" onClick={clearProjTeacherOverride} className="px-2 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold shrink-0">
                            清除客製恢復共用
                          </button>
                        )}
                      </div>
                    )}

                    {/* 預設準備器材（自動去重合併顯示於「貼心攜帶」） */}
                    <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200">
                      <label className="font-bold text-slate-800 block">
                        🎒 {isEditingProjTeacher ? `${activeProjTeacherObj?.name} 專屬準備器材` : '專案共用準備器材'}
                        <span className="ml-1.5 font-normal text-slate-400">（自動併入「貼心攜帶」，不同老師互不干擾）</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from(new Set([...(lineConfig.equipments || []), ...(activeProjOvTarget.equipments || [])])).map(eq => {
                          const curList = Array.isArray(activeProjOvTarget.equipments) ? activeProjOvTarget.equipments : [];
                          const active = curList.includes(eq);
                          return (
                            <button
                              key={eq}
                              type="button"
                              onClick={() => {
                                const nextEq = eq === '無須器材'
                                  ? (active ? [] : ['無須器材'])
                                  : (active ? curList.filter(x => x !== eq && x !== '無須器材') : [...curList.filter(x => x !== '無須器材'), eq]);
                                updateActiveProjTarget({ equipments: nextEq }, { immediate: true });
                              }}
                              className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                            >
                              {active ? '✓ ' : ''}{eq}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2 pt-1">
                        <input
                          value={notifyProjEquipInput}
                          onChange={e => setNotifyProjEquipInput(e.target.value)}
                          placeholder="新增自訂器材並勾選..."
                          className="flex-1 p-2 border border-slate-200 rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const tokens = String(notifyProjEquipInput || '').split(/[、,，]/).map(x => x.trim()).filter(Boolean);
                            if (!tokens.length) return;
                            const curList = (Array.isArray(activeProjOvTarget.equipments) ? activeProjOvTarget.equipments : []).filter(x => x !== '無須器材');
                            const nextGlobal = Array.from(new Set([...(lineConfig.equipments || []), ...tokens]));
                            const nextEq = Array.from(new Set([...curList, ...tokens]));
                            if (isEditingProjTeacher && projTeacherKey) {
                              saveLineConfig({
                                ...lineConfig,
                                equipments: nextGlobal,
                                projectTeacherOverrides: {
                                  ...(lineConfig.projectTeacherOverrides || {}),
                                  [projTeacherKey]: { ...(lineConfig.projectTeacherOverrides?.[projTeacherKey] || {}), equipments: nextEq }
                                }
                              }, { immediate: true });
                            } else {
                              saveLineConfig({
                                ...lineConfig,
                                equipments: nextGlobal,
                                projectOverrides: {
                                  ...(lineConfig.projectOverrides || {}),
                                  [selectedProj.id]: { ...(lineConfig.projectOverrides?.[selectedProj.id] || {}), equipments: nextEq }
                                }
                              }, { immediate: true });
                            }
                            setNotifyProjEquipInput('');
                          }}
                          className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold shrink-0"
                        >
                          + 加入
                        </button>
                      </div>
                    </div>

                    <input
                      value={activeProjOvTarget.title || ''}
                      onChange={e => updateActiveProjTarget({ title: e.target.value }, { immediate: false })}
                      placeholder={`提醒標題（${isEditingProjTeacher && selectedProjOv.title ? `沿用共用：${selectedProjOv.title}` : `預設：週X${selectedProj.name}課程提醒`}）`}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold"
                    />
                    <div className="space-y-1.5">
                      <input
                        value={activeProjOvTarget.greeting || ''}
                        onChange={e => updateActiveProjTarget({ greeting: e.target.value }, { immediate: false })}
                        placeholder={`專屬問候語（沿用：${(isEditingProjTeacher && selectedProjOv.greeting) || lineConfig.defaultPhysicalGreeting}）`}
                        className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {(lineConfig.greetings || []).map((gr, i) => (
                          <button key={i} type="button" onClick={() => updateActiveProjTarget({ greeting: gr }, { immediate: true })} className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px]">{gr}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">固定隨身攜帶物品（覆蓋共用預設；輸入「無」代表不顯示共用毛巾/水壺）</label>
                      <input
                        value={activeProjOvTarget.carryItems !== undefined ? activeProjOvTarget.carryItems : ''}
                        onChange={e => updateActiveProjTarget({ carryItems: e.target.value }, { immediate: false })}
                        placeholder={`留白沿用：${(isEditingProjTeacher && selectedProjOv.carryItems) || lineConfig.defaultPhysicalCarry}`}
                        className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <input
                        value={activeProjOvTarget.dressNote !== undefined ? activeProjOvTarget.dressNote : ''}
                        onChange={e => updateActiveProjTarget({ dressNote: e.target.value }, { immediate: false })}
                        placeholder={`服裝提醒（留白沿用：${(isEditingProjTeacher && selectedProjOv.dressNote) || lineConfig.defaultPhysicalDress}）`}
                        className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {DEFAULT_LINE_DRESS_PRESETS.map(p => (
                          <button key={p.label} type="button" onClick={() => updateActiveProjTarget({ dressNote: p.text }, { immediate: true })} className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-indigo-700">套用：{p.label}</button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={activeProjOvTarget.closing !== undefined ? activeProjOvTarget.closing : ''}
                      onChange={e => updateActiveProjTarget({ closing: e.target.value }, { immediate: false })}
                      placeholder={`結尾語（留白沿用：${(isEditingProjTeacher && selectedProjOv.closing) || lineConfig.defaultPhysicalClosing}）`}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                    />

                    {/* 本專案各老師設定對照表 */}
                    {projAssignedTeachers.length > 0 && (
                      <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                        <div className="font-black text-slate-800 text-[11px]">📋 本專案各老師攜帶器材對照一覽</div>
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap justify-between gap-2 text-[11px] px-2 py-1 rounded bg-slate-50">
                            <span className="font-bold text-slate-600">共用預設</span>
                            <span className="text-slate-700">
                              攜帶：{selectedProjOv.carryItems || lineConfig.defaultPhysicalCarry}
                              {Array.isArray(selectedProjOv.equipments) && selectedProjOv.equipments.length > 0 ? ` ＋ ${selectedProjOv.equipments.join('、')}` : ''}
                            </span>
                          </div>
                          {projAssignedTeachers.map(t => {
                            const tOv = lineConfig.projectTeacherOverrides?.[`${selectedProj.id}__${t.id}`] || {};
                            const tCarry = String(tOv.carryItems || '').trim() || selectedProjOv.carryItems || lineConfig.defaultPhysicalCarry;
                            const tEq = (Array.isArray(tOv.equipments) && tOv.equipments.length > 0)
                              ? tOv.equipments
                              : (Array.isArray(selectedProjOv.equipments) ? selectedProjOv.equipments : []);
                            const hasCustom = hasAnyOverrideValue(tOv);
                            return (
                              <div
                                key={t.id}
                                onClick={() => setNotifyProjectTeacherId(String(t.id))}
                                className={`flex flex-wrap justify-between gap-2 text-[11px] px-2 py-1.5 rounded cursor-pointer border ${hasCustom ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                              >
                                <span className="font-bold text-slate-900">👤 {t.name}{hasCustom ? <span className="ml-1 text-emerald-700 text-[10px]">（已客製）</span> : ''}</span>
                                <span className="text-slate-700">
                                  攜帶：{tCarry}{tEq.length > 0 ? ` ＋ ${tEq.join('、')}` : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-black text-slate-900">🎒 常用器材快選標籤庫（全站共用）</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(lineConfig.equipments || []).map(eq => (
                    <span key={eq} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 font-bold border border-slate-200">
                      {eq}
                      <button type="button" onClick={() => saveLineConfig({ ...lineConfig, equipments: lineConfig.equipments.filter(x => x !== eq) })} className="text-slate-400 hover:text-rose-600">×</button>
                    </span>
                  ))}
                </div>
                <form onSubmit={e => { e.preventDefault(); const v = newEquipTag.trim(); if (!v || lineConfig.equipments.includes(v)) return; saveLineConfig({ ...lineConfig, equipments: [...lineConfig.equipments, v] }); setNewEquipTag(''); }} className="flex gap-2">
                  <input value={newEquipTag} onChange={e => setNewEquipTag(e.target.value)} placeholder="新增器材..." className="flex-1 p-2 border border-slate-200 rounded-xl" />
                  <button type="submit" className="px-3.5 py-2 bg-slate-900 text-white rounded-xl font-bold">+ 新增</button>
                </form>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-black text-slate-900">💬 問候語快選庫（全站共用）</h3>
                <div className="space-y-1.5">
                  {(lineConfig.greetings || []).map((gr, i) => (
                    <div key={i} className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-2">
                      <span>{gr}</span>
                      <button type="button" onClick={() => saveLineConfig({ ...lineConfig, greetings: lineConfig.greetings.filter((_, idx) => idx !== i) })} className="text-slate-400 hover:text-rose-600"><Trash2 size={13} /></button>
                    </div>
                  ))}
                </div>
                <form onSubmit={e => { e.preventDefault(); const v = newGreetingText.trim(); if (!v) return; saveLineConfig({ ...lineConfig, greetings: [...lineConfig.greetings, v] }); setNewGreetingText(''); }} className="flex gap-2">
                  <input value={newGreetingText} onChange={e => setNewGreetingText(e.target.value)} placeholder="新增問候語..." className="flex-1 p-2 border border-slate-200 rounded-xl" />
                  <button type="submit" className="px-3.5 py-2 bg-slate-900 text-white rounded-xl font-bold">+ 新增</button>
                </form>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-black text-slate-900">⚙️ 實體課全站預設文字</h3>
                <div className="space-y-2">
                  <input value={lineConfig.defaultPhysicalCarry || ''} onChange={e => saveLineConfig({ ...lineConfig, defaultPhysicalCarry: e.target.value }, { immediate: false })} placeholder="預設貼心攜帶（如：毛巾、水壺）" className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50" />
                  <input value={lineConfig.defaultPhysicalDress || ''} onChange={e => saveLineConfig({ ...lineConfig, defaultPhysicalDress: e.target.value }, { immediate: false })} placeholder="預設服裝提醒" className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50" />
                  <textarea rows={2} value={lineConfig.defaultPhysicalClosing || ''} onChange={e => saveLineConfig({ ...lineConfig, defaultPhysicalClosing: e.target.value }, { immediate: false })} placeholder="預設結尾語" className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === 子分頁 4：綁定與部署 === */}
        {notifySubTab === 'bindings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <div>
                  <h3 className="text-base font-black text-slate-900">管理員 LINE 綁定（接收「尚未確認」催辦提醒）</h3>
                  <p className="text-[11px] text-slate-400">綁定後，若下午 {lineConfig.adminReminderTime || '14:00'} 尚未確認明日通知，系統會私訊提醒您前往確認</p>
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {admins.map(a => {
                    const isBound = Boolean(String(a.lineUserId || '').trim());
                    const canEditBind = isSuperAdmin || String(currentUser?.id || '') === String(a.id);
                    const testKey = `test_admin_${a.id}`;
                    return (
                      <div key={a.id} className="p-3 flex flex-wrap justify-between items-center gap-2 hover:bg-slate-50">
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{a.name}</span>
                            {isBound ? <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px]">✓ 已綁定</span> : <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">未綁定</span>}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">{isBound ? `userId：${a.lineUserId}` : `請傳送：綁定管理員 ${a.username}`}</div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => handleSafeCopyWithPreview(`綁定管理員 ${a.username}`, '已複製管理員綁定指令')} className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg font-bold">複製指令</button>
                          {isBound && (
                            <button type="button" disabled={notifySendingKey === testKey} onClick={() => handleSendLineTestMessage('admin', a.id, a.name, a.lineUserId)} className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-lg font-bold flex items-center gap-1">
                              <Send size={11} />{notifySendingKey === testKey ? '發送中...' : '測試發送'}
                            </button>
                          )}
                          {isBound && canEditBind && (
                            <button type="button" onClick={() => showConfirm(`確定解除「${a.name}」的管理員 LINE 綁定嗎？`, () => setDoc(doc(db, 'admins', String(a.id)), { ...a, lineUserId: '' }))} className="px-2.5 py-1.5 bg-rose-50 text-rose-700 rounded-lg font-bold">解除綁定</button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h3 className="text-base font-black text-slate-900">老師 LINE 綁定狀態（{boundCount} / {teachers.length}）</h3>
                  <button type="button" onClick={() => handleSafeCopyWithPreview(buildTeacherBindingAnnouncementText(), '已備妥「老師 LINE 綁定教學公告」')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl font-bold flex items-center gap-1">
                    <Copy size={13} /> 複製綁定教學公告
                  </button>
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {teachers.map(t => {
                    const isBound = Boolean(String(t.lineUserId || '').trim());
                    const testKey = `test_teacher_${t.id}`;
                    return (
                      <div key={t.id} className="p-3 flex flex-wrap justify-between items-center gap-2 hover:bg-slate-50">
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{t.name}</span>
                            {isBound ? <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px]">✓ 已綁定</span> : <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">未綁定</span>}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">{isBound ? `userId：${t.lineUserId}` : `請傳送：綁定 ${t.name}`}</div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {isBound && (
                            <button type="button" disabled={notifySendingKey === testKey} onClick={() => handleSendLineTestMessage('teacher', t.id, t.name, t.lineUserId)} className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-lg font-bold flex items-center gap-1">
                              <Send size={11} />{notifySendingKey === testKey ? '發送中...' : '測試發送'}
                            </button>
                          )}
                          <button type="button" onClick={() => setTeacherEditModal({ isOpen: true, teacher: t, name: t.name, email: t.email || '', defaultRate: t.defaultRate || 800, passcode: t.passcode || '', lineUserId: t.lineUserId || '' })} className="px-2.5 py-1.5 bg-slate-100 rounded-lg font-bold">編輯 / 解除</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-black text-slate-900">⚙️ Google Apps Script 網站連動設定</h3>
                <div className="space-y-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">GAS 網頁應用程式網址（/exec）</label>
                    <input value={lineConfig.gasWebAppUrl || ''} onChange={e => saveLineConfig({ ...lineConfig, gasWebAppUrl: e.target.value }, { immediate: false })} placeholder="https://script.google.com/macros/s/.../exec" className="w-full p-2.5 border border-slate-200 rounded-xl font-mono text-[11px]" />
                    <div className="mt-1 text-[11px] font-bold">
                      {!gasUrlTrimmed && <span className="text-amber-700">⚠️ 尚未填入網址，填妥後即可從網站直接發送</span>}
                      {gasUrlTrimmed && isGasDevUrl && <span className="text-rose-700">❌ 這是測試網址（/dev），請改貼 /exec</span>}
                      {gasUrlTrimmed && !isGasDevUrl && !isGasUrlValid && <span className="text-rose-700">❌ 網址結尾須為 /exec</span>}
                      {isGasUrlValid && <span className="text-emerald-700">✓ 網址格式正確，可點左側「測試發送」確認連線！</span>}
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">本網站網址（附在管理員提醒訊息中）</label>
                    <input value={lineConfig.websiteUrl || ''} onChange={e => saveLineConfig({ ...lineConfig, websiteUrl: e.target.value }, { immediate: false })} placeholder={typeof window !== 'undefined' ? window.location.origin : 'https://您的網址.vercel.app'} className="w-full p-2.5 border border-slate-200 rounded-xl font-mono text-[11px]" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">未確認提醒時間（搭配 GAS 觸發器時間）</label>
                    <input type="time" value={lineConfig.adminReminderTime || '14:00'} onChange={e => saveLineConfig({ ...lineConfig, adminReminderTime: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">推播 API 驗證密碼（選填，與 GAS NOTIFY_API_SECRET 相同）</label>
                    <input type="password" value={notifyApiSecret} onChange={e => { setNotifyApiSecret(e.target.value); try { sessionStorage.setItem('lohas_notify_secret', e.target.value); } catch (err) {} }} placeholder="選填密碼" className="w-full p-2.5 border border-slate-200 rounded-xl font-mono" />
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50/70 p-5 rounded-2xl border border-indigo-200 space-y-2 text-[11px] text-slate-700 leading-relaxed">
                <h3 className="text-sm font-black text-indigo-900">🚀 Google Apps Script 連動速查</h3>
                <p>1. 請使用右側最新的省流量版 <code>Code.gs (v2.2)</code> 部署。</p>
                <p>2. 線上課專屬主題與同專案個別老師器材都在核准時自動寫入訊息草稿，<strong>本次更新無需重新部署 GAS</strong>！</p>
                <p>3. 兩組時間觸發器：<strong>下午 2 點</strong> 執行 <code>checkAndRemindAdmin</code>，<strong>每 15～30 分鐘</strong> 執行 <code>sendConfirmedToTeachers</code>。</p>
                <p className="text-rose-700 font-bold">4. Vercel 部署請確認只保留最新 <code>App.jsx</code>（避免入口檔誤讀舊 <code>App.tsx</code>）。</p>
              </div>
            </div>
          </div>
        )}

        {/* === 子分頁 5：發送紀錄 === */}
        {notifySubTab === 'logs' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
              <h3 className="text-sm font-black text-slate-900">發送紀錄（最新 100 筆）</h3>
              <span className="font-bold text-slate-500">本月 Push：{monthlyPushQuotaUsed} 則</span>
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50/40 text-slate-400 border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-4">日期</th>
                    <th className="py-2.5 px-4">老師</th>
                    <th className="py-2.5 px-4">方式</th>
                    <th className="py-2.5 px-4 text-center">狀態</th>
                    <th className="py-2.5 px-4 text-center">泡泡/額度</th>
                    <th className="py-2.5 px-4">時間 / 備註</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!lineNotifyLogs.length ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">尚無發送紀錄</td></tr>
                  ) : [...lineNotifyLogs].sort((a, b) => (b.sentAt || 0) - (a.sentAt || 0)).slice(0, 100).map(l => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-bold">{l.date}</td>
                      <td className="py-2.5 px-4 font-bold">{l.teacherName}</td>
                      <td className="py-2.5 px-4">{l.mode === 'reply' ? 'Reply 免費領取' : l.mode === 'scheduled' ? '排程推播' : 'Push 推播'}</td>
                      <td className="py-2.5 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${l.status === 'sent' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                          {l.status === 'sent' ? '✓ 成功' : '失敗'}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center">{l.bubbleCount || 0} 泡 / {l.quotaUsed || 0} 則</td>
                      <td className="py-2.5 px-4 text-slate-500">
                        <div>{l.sentAt ? new Date(l.sentAt).toLocaleString('zh-TW') : '-'}</div>
                        {l.error && <div className="text-[11px] text-rose-600">{l.error}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md w-full">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0"><CalendarDays size={18} /></div>
            <div>
              <h1 className="text-sm font-black leading-tight">LOHAS 營運管理中心</h1>
              <p className="text-[10px] text-slate-300 leading-tight">排課 · 專案 · 重訓 · 通知 · 薪資</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-1 text-xs">
            {[
              { key: 'home', label: isAdmin ? '教師週課表' : '我的週課表', show: isAdmin ? canAdminAccess('home') : true },
              { key: 'calendar', label: '線上課月曆', show: isAdmin ? canAdminAccess('calendar') : true },
              { key: 'courses', label: '開課專案清單', show: isAdmin && canAdminAccess('courses') },
              { key: 'attendance', label: isAdmin ? '學員點名管理' : '課程點名', show: isAdmin ? canAdminAccess('courses') : true },
              { key: 'pt', label: '重訓學員專區', show: isAdmin ? canAdminAccess('pt') : true },
              { key: 'notify', label: '課程提醒通知', show: isAdmin && canAdminAccess('notify') },
              { key: 'payroll', label: isAdmin ? '薪資與請款總表' : '我的薪資明細', show: isAdmin ? canAdminAccess('payroll') : true },
              { key: 'admin', label: '系統管理', show: isAdmin && canAdminAccess('admin'), badge: pendingCount }
            ].filter(i => i.show).map(i => (
              <button
                key={i.key}
                type="button"
                onClick={() => setCurrentView(i.key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 ${currentView === i.key ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <span>{i.label}</span>
                {i.badge > 0 && <span className="px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-black">{i.badge}</span>}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold">{isAdmin ? '🛡️ ' : '👤 '}{currentUser.name}</span>
            <button type="button" onClick={() => { setCurrentUser(null); setSelectedTeacher(null); setSelection(null); setAttendanceCourseId(''); setAttendanceClassLabel(''); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white font-bold flex items-center gap-1">
              <LogOut size={13} /> 登出
            </button>
          </div>
        </div>
      </header>

      <datalist id="course-names-list">
        {courses.map(c => <option key={c.id} value={c.name} />)}
      </datalist>

      <main className="w-full px-3 sm:px-6 py-4 sm:py-6">
        <SectionErrorBoundary>
          {isAdmin && !canAdminAccess(currentView) ? (
            <div className="max-w-lg mx-auto bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
              <Shield size={32} className="mx-auto text-slate-400" />
              <h3 className="text-base font-black">尚未開放此功能權限</h3>
            </div>
          ) : (
            <>
              {currentView === 'home' && renderHomeOrScheduleView()}
              {currentView === 'calendar' && renderCalendarView()}
              {currentView === 'courses' && isAdmin && renderCoursesView()}
              {currentView === 'attendance' && renderAttendanceView()}
              {currentView === 'pt' && renderPtView()}
              {currentView === 'notify' && isAdmin && renderNotifyView()}
              {currentView === 'payroll' && renderPayrollView()}
              {currentView === 'admin' && isAdmin && renderAdminSettingsView()}
            </>
          )}
        </SectionErrorBoundary>
      </main>

      {/* Modal 1: 對帳偵錯中心 */}
      {debugModalOpen && isAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/60 z-[135] p-3 sm:p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-5 border border-slate-200 text-xs">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black">對帳偵錯中心 · {selectedPayrollMonth}</span>
                <h3 className="text-lg font-black text-slate-900 mt-1">重複排課 · 全期間殘留 · 未分類 · 時數對帳</h3>
              </div>
              <button type="button" onClick={() => setDebugModalOpen(false)} className="text-slate-400"><XCircle size={22} /></button>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="text-sm font-bold">0. 課表重複排課偵測（{reconciliationReport.duplicateScheduleGroups.length} 天重疊）</h4>
                {reconciliationReport.redundantExactEventIds.length > 0 && (
                  <button type="button" onClick={() => showConfirm(`確定自動清除本月 ${reconciliationReport.redundantExactEventIds.length} 筆完全重複排課嗎？`, handleCleanExactDuplicateEvents)} className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold">
                    🧹 一鍵清除重複排課
                  </button>
                )}
              </div>
              {!reconciliationReport.duplicateScheduleGroups.length ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">✅ 本月沒有重複排課紀錄！</div>
              ) : reconciliationReport.duplicateScheduleGroups.map(g => (
                <div key={g.key} className="p-3 rounded-xl border border-rose-300 bg-rose-50/40 space-y-1.5">
                  <div className="font-black">{g.date}｜{g.teacherName}（{g.items.length} 筆重疊）</div>
                  {g.items.map(({ event: ev, startTime, endTime, hours }, idx) => (
                    <div key={ev.id} className="p-2 bg-white rounded-lg border border-slate-200 flex justify-between items-center">
                      <span>#{idx + 1} <strong className="text-indigo-700">{ev.reason}</strong> {startTime}~{endTime} ({hours}hr)</span>
                      <button type="button" onClick={() => showConfirm('確定刪除此筆排課嗎？', () => deleteDoc(doc(db, 'events', ev.id)))} className="px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded font-bold">刪除</button>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {reconciliationReport.allPeriodOrphanGroups.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-rose-800">🧹 全期間「已刪除專案殘留 / 未建檔」清理（{reconciliationReport.allPeriodOrphanGroups.length} 組）</h4>
                {reconciliationReport.allPeriodOrphanGroups.map(og => (
                  <div key={og.courseName} className="p-3 rounded-xl border-2 border-rose-300 bg-rose-50/70 flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <strong className="text-sm">「{og.courseName}」</strong>
                      <span className="ml-2">{og.teacherList.join('、')} · {og.eventIds.length} 堂（{og.minDate} ~ {og.maxDate}）</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => showConfirm(`徹底刪除所有月份「${og.courseName}」的全部 ${og.eventIds.length} 堂殘留嗎？`, async () => {
                        for (const id of og.eventIds) await deleteDoc(doc(db, 'events', id));
                        showAlert(`已清除 ${og.eventIds.length} 堂殘留！`);
                      })}
                      className="px-3 py-1.5 bg-rose-600 text-white rounded-xl font-bold"
                    >
                      徹底刪除全部 {og.eventIds.length} 堂
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-bold">1. 教練時數 / 重訓堂數差異（{reconciliationReport.teacherDiffs.length} 位）</h4>
                <button type="button" onClick={handleAutoSyncPayrollFromSchedule} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold">重新結算本月課表</button>
              </div>
              {!reconciliationReport.teacherDiffs.length ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">✅ 所有教練時數與薪資完全對齊！</div>
              ) : reconciliationReport.teacherDiffs.map(d => (
                <div key={d.teacherId} className="p-2.5 bg-white border border-rose-200 rounded-xl flex flex-wrap justify-between gap-2">
                  <span className="font-black">{d.teacherName}</span>
                  <div className="flex gap-2">
                    {Math.abs(d.schedDiff) > 0.01 && <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">課表 {d.schedHours}hr vs 薪資 {d.payrollSchedHours}hr</span>}
                    {d.ptDiff !== 0 && <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">重訓 {d.tPtSessions}堂 vs 薪資 {d.payrollPtSessions}堂</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold">2. 本月課表未對應到專案的課程（{reconciliationReport.unmatchedScheduleGroups.length} 組）</h4>
              {!reconciliationReport.unmatchedScheduleGroups.length ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">✅ 本月所有課程皆已對應專案或重訓組別！</div>
              ) : reconciliationReport.unmatchedScheduleGroups.map(g => {
                const sel = debugCourseMapping[g.courseName] || '';
                return (
                  <div key={g.courseName} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                    <div><strong className="text-sm">「{g.courseName}」</strong> {g.teacherList.join('、')} · {g.eventIds.length}堂 ({g.totalHours}hr)</div>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={sel}
                        onChange={e => setDebugCourseMapping(prev => ({ ...prev, [g.courseName]: e.target.value }))}
                        className="flex-1 min-w-[200px] p-2 border border-slate-200 rounded-lg bg-white font-semibold"
                      >
                        <option value="">-- 選擇要歸併至哪一個「開課專案」或「重訓組別」 --</option>
                        <optgroup label="📁 開課專案清單">
                          {courses.filter(c => !c.archived).map(c => <option key={`c_${c.id}`} value={`course::${c.name}`}>[{c.projectTag}] {c.name}</option>)}
                        </optgroup>
                        <optgroup label="🏋️ 重訓學員組別">
                          {ptGroups.map(pt => <option key={`pt_${pt.id}`} value={`pt::${pt.name}`}>[重訓] {pt.name}</option>)}
                        </optgroup>
                      </select>
                      <button
                        type="button"
                        disabled={!sel}
                        onClick={async () => {
                          const isPtTarget = sel.startsWith('pt::');
                          const targetName = sel.replace(/^(course::|pt::)/, '');
                          const mc = !isPtTarget ? findMatchingCourse(courses, targetName) : null;
                          const resolvedTag = isPtTarget ? '重訓' : (mc?.projectTag || projectTags[0] || 'LOHAS');
                          for (const evId of g.eventIds) {
                            const evObj = events.find(x => x.id === evId);
                            if (evObj) await setDoc(doc(db, 'events', evId), { ...evObj, reason: targetName, updatedAt: Date.now() });
                          }
                          const linkedPayroll = payrollRecords.filter(
                            r => r.month === selectedPayrollMonth && r.category === '2' && !r.isAutoBonus &&
                              (String(r.description || '').startsWith(`${g.courseName} (`) || String(r.description || '').trim() === g.courseName)
                          );
                          for (const rec of linkedPayroll) {
                            await setDoc(doc(db, 'payroll_records', rec.id), { ...rec, description: String(rec.description || '').replace(g.courseName, targetName), projectTag: resolvedTag });
                          }
                          setDebugCourseMapping(prev => { const next = { ...prev }; delete next[g.courseName]; return next; });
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
                            id: newCId, name: g.courseName, organization: g.isOnlineHint ? '線上課程' : '待補充單位',
                            projectTag: g.isOnlineHint ? '線上課' : (projectTags[0] || 'LOHAS'), paymentType: '單位付款',
                            startDate: `${selectedPayrollMonth}-01`, endDate: `${selectedPayrollMonth}-28`,
                            timeSlots: [], excludeDates: [], hasCustomRate: false, customHourlyRate: 800,
                            notes: '由對帳偵錯中心快速建檔', archived: false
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
                          const total = Math.max(8, g.eventIds.length);
                          await setDoc(doc(db, 'pt_groups', newPtId), {
                            id: newPtId, name: g.courseName, teacherId: String(coachId),
                            sessionFee: 1200, defaultVenueFee: 300, totalSessions: total,
                            notes: '由對帳偵錯中心快速建檔',
                            sessions: Array.from({ length: total }, (_, idx) => ({ index: idx + 1, date: '', hasVenueFee: true, venueFee: 300 }))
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
                        onClick={() => showConfirm(`確定同步刪除本月課表中「${g.courseName}」的全部 ${g.eventIds.length} 堂排課嗎？`, async () => {
                          for (const evId of g.eventIds) await deleteDoc(doc(db, 'events', evId));
                          const linkedPayroll = payrollRecords.filter(
                            r => r.month === selectedPayrollMonth && r.category === '2' && !r.isAutoBonus && !r.ptGroupId &&
                              (String(r.description || '').startsWith(`${g.courseName} (`) || String(r.description || '').trim() === g.courseName)
                          );
                          const deletedIds = new Set(linkedPayroll.map(r => r.id));
                          for (const rec of linkedPayroll) await deleteDoc(doc(db, 'payroll_records', rec.id));
                          if (linkedPayroll.length > 0) await syncMonthlyBonusForAllTeachers(selectedPayrollMonth, payrollRecords.filter(r => !deletedIds.has(r.id)));
                          showAlert(`已同步刪除「${g.courseName}」共 ${g.eventIds.length} 堂排程${linkedPayroll.length ? `，並移除 ${linkedPayroll.length} 筆薪資明細` : ''}！`);
                        })}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold flex items-center gap-1"
                      >
                        <Trash2 size={13} /> 同步刪除課表
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold">3. 薪資明細未分類 / 分類已失效（{reconciliationReport.uncategorizedPayroll.length} 筆）</h4>
              {!reconciliationReport.uncategorizedPayroll.length ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">✅ 本月所有薪資明細皆已歸類至有效專案分類！</div>
              ) : (
                <div className="divide-y divide-slate-100 border border-rose-200 rounded-xl overflow-hidden">
                  {reconciliationReport.uncategorizedPayroll.map(r => (
                    <div key={r.id} className="p-3 bg-white flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <span className="font-black text-slate-900">{r.payeeName}</span>
                        <span className="ml-2 text-slate-600">{r.description}</span>
                        <span className="ml-2 font-bold text-indigo-700">${Number(r.amount || 0).toLocaleString()}</span>
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">目前：{r.projectTag || '空白'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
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
                          onClick={() => showConfirm(`確定刪除此筆未分類明細「${r.payeeName} - ${r.description}」嗎？`, async () => {
                            await deleteDoc(doc(db, 'payroll_records', r.id));
                            if (r.category === '2' && !r.isAutoBonus) await syncMonthlyBonusForAllTeachers(r.month, payrollRecords.filter(x => x.id !== r.id));
                          })}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="text-sm font-bold">4. 同專案單堂時數不一致檢查（{reconciliationReport.durationAnomalies.length} 個專案異常）</h4>
                {reconciliationReport.dismissedDurationCount > 0 && (
                  <button type="button" onClick={() => handleResetDismissedAnomaliesForMonth(selectedPayrollMonth)} className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 underline">
                    本月已忽略 {reconciliationReport.dismissedDurationCount} 筆調整（點此恢復）
                  </button>
                )}
              </div>
              {!reconciliationReport.durationAnomalies.length ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">✅ 本月所有專案的單堂時數皆一致！</div>
              ) : reconciliationReport.durationAnomalies.map(item => (
                <div key={item.courseName} className="p-3 rounded-xl border border-amber-300 bg-amber-50/40 space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="font-black text-slate-900">「{item.courseName}」共 {item.totalSessions} 堂（標準參考：{item.expectedHoursList.join(' / ')} hr）</span>
                    <button type="button" onClick={() => handleDismissAnomalyKeys(item.outlierSessions.map(s => `${selectedPayrollMonth}__${s.event.id}__${s.hours}`))} className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold text-[11px]">
                      ✓ 全部確認無誤
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden">
                    {item.allSessions.map(s => {
                      const dismissKey = `${selectedPayrollMonth}__${s.event.id}__${s.hours}`;
                      const isRawOutlier = !item.expectedHoursList.includes(s.hours);
                      const isDismissed = isRawOutlier && dismissedAnomalyKeys.includes(dismissKey);
                      const isOutlier = isRawOutlier && !isDismissed;
                      return (
                        <div key={s.event.id} className={`p-2 flex flex-wrap justify-between items-center gap-2 ${isOutlier ? 'bg-rose-50/70' : ''}`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${isOutlier ? 'bg-rose-600 text-white' : isDismissed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                              {isOutlier ? '⚠️ 時數異常' : isDismissed ? '✓ 已確認' : '正常'}
                            </span>
                            <span className="font-bold text-slate-800">{s.date}</span>
                            <span className="font-semibold text-indigo-700">{s.teacherName}</span>
                            <span className="text-slate-500">{s.startTime}~{s.endTime} ({s.hours} hr)</span>
                          </div>
                          <div className="flex gap-1.5">
                            {isOutlier && <button type="button" onClick={() => handleDismissAnomalyKeys([dismissKey])} className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg font-bold">✓ 確認正常</button>}
                            <button type="button" onClick={() => { setDebugModalOpen(false); handleSlotClick(s.event.teacherId, s.event.date, (s.event.slotIndices || [])[0] || 0); }} className="px-2 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg font-bold">✏️ 修正</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setDebugModalOpen(false)} className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold">關閉偵錯中心</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 新增 / 編輯開課專案（支援 A/B/C/D 分班快選） */}
      {courseModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[100] p-4 backdrop-blur-sm">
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
                  teacherId: String(s.teacherId || ''),
                  classLabel: String(s.classLabel || '').trim()
                }));
                const payload = {
                  id: cId, name: cleanName, organization: cleanOrg,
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
                  const matchedEvs = events.filter(ev => isEventLinkedToCourse(ev, existingCourse));
                  for (const ev of matchedEvs) {
                    const rawR = String(ev.reason || '').trim();
                    const nextReason = rawR.startsWith(`${oldName}-`) ? `${cleanName}${rawR.slice(oldName.length)}` : cleanName;
                    const updatedEv = { ...ev, reason: nextReason, updatedAt: Date.now() };
                    await setDoc(doc(db, 'events', ev.id), updatedEv);
                    updatedEventsShadow.push(updatedEv);
                  }
                  renamedEventsCount = matchedEvs.length;

                  const matchedPayroll = payrollRecords.filter(
                    r => r.category === '2' && !r.isAutoBonus && !r.ptGroupId &&
                      (String(r.description || '').startsWith(`${oldName} (`) || String(r.description || '').startsWith(`${oldName}-`) || String(r.description || '').trim() === oldName)
                  );
                  for (const rec of matchedPayroll) {
                    await setDoc(doc(db, 'payroll_records', rec.id), {
                      ...rec, description: String(rec.description || '').replace(oldName, cleanName), projectTag: payload.projectTag
                    });
                  }
                } else if (existingCourse && oldTag && oldTag !== payload.projectTag) {
                  const matchedPayroll = payrollRecords.filter(
                    r => r.category === '2' && !r.isAutoBonus && !r.ptGroupId &&
                      (String(r.description || '').startsWith(`${cleanName} (`) || String(r.description || '').startsWith(`${cleanName}-`) || String(r.description || '').trim() === cleanName)
                  );
                  for (const rec of matchedPayroll) {
                    await setDoc(doc(db, 'payroll_records', rec.id), { ...rec, projectTag: payload.projectTag });
                  }
                }

                let syncedCount = 0;
                const allConflicts = [];
                if (courseModal.autoSyncToSchedule) {
                  const missingTeacherIdx = payload.timeSlots.findIndex(s => !s.teacherId);
                  if (missingTeacherIdx !== -1) return showAlert(`第 ${missingTeacherIdx + 1} 堂上課時段尚未選擇授課老師，請先選擇老師再同步排入課表！`);

                  const todayStr = formatDateLocal(new Date());
                  const syncScope = existingCourse ? (courseModal.syncScope || 'future') : 'all';
                  const replacedIds = new Set();

                  if (existingCourse) {
                    const eventsToReplace = events.filter(ev => {
                      if (!isEventLinkedToCourse(ev, existingCourse)) return false;
                      if (syncScope === 'future' && String(ev.date || '') < todayStr) return false;
                      return true;
                    });
                    for (const oldEv of eventsToReplace) {
                      replacedIds.add(oldEv.id);
                      await deleteDoc(doc(db, 'events', oldEv.id));
                    }
                  }

                  const effectiveStartDate = (existingCourse && syncScope === 'future' && payload.startDate < todayStr) ? todayStr : payload.startDate;
                  const newlyCreatedInLoop = updatedEventsShadow.filter(ev => !replacedIds.has(ev.id));
                  for (const slot of payload.timeSlots) {
                    if (!slot.teacherId) continue;
                    const tName = teachers.find(t => String(t.id) === String(slot.teacherId))?.name || '老師';
                    const res = await submitBatchData({
                      courseName: buildSlotCourseTitle(payload.name, slot.classLabel),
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
                      if (Array.isArray(res.createdEvents)) newlyCreatedInLoop.push(...res.createdEvents);
                    }
                    if (Array.isArray(res.conflicts)) res.conflicts.forEach(m => allConflicts.push(`${tName}：${m}`));
                  }
                }

                setCourseModal(prev => ({ ...prev, isOpen: false }));
                const msgs = ['已儲存開課專案'];
                if (renamedEventsCount > 0) msgs.push(`已同步將 ${renamedEventsCount} 堂既有排課更名為「${cleanName}」`);
                if (courseModal.autoSyncToSchedule) msgs.push(`同步排入 ${syncedCount} 堂課`);
                showAlert(`${msgs.join('，')}！${allConflicts.length ? `\n\n⚠️ ${allConflicts.length} 堂因衝堂略過：\n${allConflicts.slice(0, 6).join('\n')}` : ''}`);
              } catch (err) {
                showAlert(`儲存專案時發生錯誤：${err?.message || '請稍後再試'}`);
              }
            }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">{courseModal.id ? '編輯開課專案' : '新增開課專案'}</h3>
              <button type="button" onClick={() => setCourseModal({ ...courseModal, isOpen: false })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">課程 / 專案名稱 *</label>
                <input required value={courseModal.name} onChange={e => setCourseModal({ ...courseModal, name: e.target.value })} placeholder="例如：永春活力館" className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">合作單位</label>
                <input value={courseModal.organization} onChange={e => setCourseModal({ ...courseModal, organization: e.target.value })} placeholder="例如：大安區樂齡據點" className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-slate-600">專案分類</label>
                  <button type="button" onClick={() => setTagManagerModal({ isOpen: true, newTag: '', editingIndex: -1, editingValue: '' })} className="text-[11px] font-bold text-indigo-600 hover:underline">+ 管理</button>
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
                <label className="font-semibold text-slate-600 block mb-1">開始日期</label>
                <input type="date" value={courseModal.startDate} onChange={e => setCourseModal({ ...courseModal, startDate: e.target.value, autoSyncToSchedule: true })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">結束日期</label>
                <input type="date" value={courseModal.endDate} onChange={e => setCourseModal({ ...courseModal, endDate: e.target.value, autoSyncToSchedule: true })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-bold text-slate-800">上課時段、班級分班（A/B/C/D）與授課講師</span>
                  <span className="block text-[10px] text-slate-500">可為同一專案的各個時段標記班級代號，課表與薪資將自動區分班別</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCourseModal(prev => {
                    const nextIdx = (prev.timeSlots || []).length;
                    const autoLetter = ['A', 'B', 'C', 'D', 'E', 'F'][nextIdx] || '';
                    const hasAnyLabel = (prev.timeSlots || []).some(s => Boolean(s.classLabel));
                    return {
                      ...prev,
                      autoSyncToSchedule: true,
                      timeSlots: [...(prev.timeSlots || []), {
                        dayOfWeek: 4, startTime: '14:00', endTime: '15:30',
                        teacherId: teachers[0]?.id ? String(teachers[0].id) : '',
                        classLabel: hasAnyLabel ? autoLetter : ''
                      }]
                    };
                  })}
                  className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-bold shrink-0"
                >
                  + 新增上課時段
                </button>
              </div>

              {courseModal.timeSlots.map((slot, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-indigo-700">第 {idx + 1} 堂上課時段</span>
                      <div className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-500">分班：</span>
                        <input
                          value={slot.classLabel || ''}
                          onChange={e => setCourseModal(prev => {
                            const next = [...prev.timeSlots];
                            next[idx] = { ...next[idx], classLabel: e.target.value };
                            return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                          })}
                          placeholder="如 A/B"
                          className="w-16 px-1.5 py-0.5 border border-slate-200 rounded bg-white text-[11px] font-bold text-slate-800 outline-none focus:border-indigo-400"
                        />
                        {['A', 'B', 'C', 'D'].map(letter => (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => setCourseModal(prev => {
                              const next = [...prev.timeSlots];
                              next[idx] = { ...next[idx], classLabel: next[idx].classLabel === letter ? '' : letter };
                              return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                            })}
                            className={`w-5 h-5 rounded text-[10px] font-black transition-all ${
                              slot.classLabel === letter ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50'
                            }`}
                          >
                            {letter}
                          </button>
                        ))}
                      </div>
                    </div>
                    {courseModal.timeSlots.length > 1 && (
                      <button type="button" onClick={() => setCourseModal(prev => ({ ...prev, autoSyncToSchedule: true, timeSlots: prev.timeSlots.filter((_, i) => i !== idx) }))} className="text-rose-500 font-bold">移除</button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select
                      value={slot.dayOfWeek}
                      onChange={e => setCourseModal(prev => {
                        const next = [...prev.timeSlots];
                        next[idx] = { ...next[idx], dayOfWeek: Number(e.target.value) };
                        return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                      })}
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
                          next[idx] = { ...next[idx], startTime: nextS, endTime: validEnds.includes(next[idx].endTime) ? next[idx].endTime : (validEnds[1] || validEnds[0] || '21:00') };
                          return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                        });
                      }}
                      className="p-2 border border-slate-200 rounded-lg"
                    >
                      {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select
                      value={slot.endTime}
                      onChange={e => setCourseModal(prev => {
                        const next = [...prev.timeSlots];
                        next[idx] = { ...next[idx], endTime: e.target.value };
                        return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                      })}
                      className="p-2 border border-slate-200 rounded-lg"
                    >
                      {getAvailableEndTimes(slot.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select
                      value={slot.teacherId}
                      onChange={e => setCourseModal(prev => {
                        const next = [...prev.timeSlots];
                        next[idx] = { ...next[idx], teacherId: String(e.target.value) };
                        return { ...prev, autoSyncToSchedule: true, timeSlots: next };
                      })}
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
                      預計上課共 {previewOccurrences.length} 堂（停課 {(courseModal.excludeDates || []).length} 天，實際排課 {previewOccurrences.filter(o => !(courseModal.excludeDates || []).includes(o.dateStr)).length} 堂）
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const holidayDates = previewOccurrences.filter(o => Boolean(getHolidayName(o.dateStr))).map(o => o.dateStr);
                          if (!holidayDates.length) return showAlert('此開課期間內沒有遇到國定假日或停課日。');
                          setCourseModal(prev => ({ ...prev, autoSyncToSchedule: true, excludeDates: Array.from(new Set([...(prev.excludeDates || []), ...holidayDates])) }));
                        }}
                        className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold text-[11px]"
                      >
                        一鍵勾選假日停課
                      </button>
                      {(courseModal.excludeDates || []).length > 0 && (
                        <button type="button" onClick={() => setCourseModal(prev => ({ ...prev, autoSyncToSchedule: true, excludeDates: [] }))} className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg font-bold text-[11px]">清除勾選</button>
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
                            {occ.classLabel ? <strong className="mr-1 text-indigo-700">[{occ.classLabel}]</strong> : null}
                            {occ.dateStr} (週{occ.dayLabel}) {occ.startTime}~{occ.endTime}
                            {hol && <span className="ml-1 text-[10px] font-bold text-rose-600">[{hol}]</span>}
                          </span>
                          <span className="flex items-center gap-1 shrink-0 ml-2 font-bold">
                            <input
                              type="checkbox"
                              checked={isExcluded}
                              onChange={e => {
                                const cur = courseModal.excludeDates || [];
                                const next = e.target.checked ? Array.from(new Set([...cur, occ.dateStr])) : cur.filter(d => d !== occ.dateStr);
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
                    <label className="flex items-center gap-1 cursor-pointer font-semibold"><input type="radio" name="courseSyncScope" checked={courseModal.syncScope !== 'all'} onChange={() => setCourseModal({ ...courseModal, syncScope: 'future' })} className="accent-indigo-600" />僅更新今天以後</label>
                    <label className="flex items-center gap-1 cursor-pointer font-semibold"><input type="radio" name="courseSyncScope" checked={courseModal.syncScope === 'all'} onChange={() => setCourseModal({ ...courseModal, syncScope: 'all' })} className="accent-indigo-600" />全部期間重新同步</label>
                  </div>
                )}
              </div>
            </div>

            {canViewSalary && (
              <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                    <input type="checkbox" checked={Boolean(courseModal.hasCustomRate)} onChange={e => setCourseModal({ ...courseModal, hasCustomRate: e.target.checked })} className="accent-indigo-600" />
                    此專案的講師鐘點費有不一樣（勾選後自訂費率）
                  </label>
                  {!courseModal.hasCustomRate && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold text-[10px]">自動抓取系統講師預設時薪</span>}
                </div>
                {courseModal.hasCustomRate && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-slate-600 font-semibold">自訂每小時鐘點費 ($)：</span>
                    <input type="number" value={courseModal.customHourlyRate} onChange={e => setCourseModal({ ...courseModal, customHourlyRate: e.target.value })} className="w-28 p-2 border border-indigo-300 rounded-lg font-bold" />
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="font-semibold text-slate-600 block mb-1">專案備註</label>
              <input value={courseModal.notes} onChange={e => setCourseModal({ ...courseModal, notes: e.target.value })} placeholder="場地與聯絡注意事項..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
            </div>

            <div className="flex gap-2 pt-2">
              {courseModal.id && (
                <button
                  type="button"
                  onClick={() => setDeleteCourseModal({ isOpen: true, course: courses.find(x => x.id === courseModal.id) || courseModal, deleteEvents: true, deletePayroll: true })}
                  className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold flex items-center gap-1"
                >
                  <Trash2 size={15} /> 刪除
                </button>
              )}
              <button type="button" onClick={() => setCourseModal({ ...courseModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">儲存專案</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: 重訓學員組別 */}
      {ptModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[105] p-4 backdrop-blur-sm">
          <form onSubmit={handleSavePtGroup} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-slate-200 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">{ptModal.id ? '重訓課程登記與編輯' : '新增重訓學員組別'}</h3>
              <button type="button" onClick={() => setPtModal({ ...ptModal, isOpen: false })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              {canViewSalary && (
                <>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">單堂教練課費 ($)</label>
                    <input type="number" disabled={!isAdmin} value={ptModal.sessionFee} onChange={e => setPtModal({ ...ptModal, sessionFee: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-indigo-700 disabled:bg-slate-50" />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">預設單堂場地費 ($)</label>
                    <input type="number" disabled={!isAdmin} value={ptModal.defaultVenueFee} onChange={e => setPtModal({ ...ptModal, defaultVenueFee: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-amber-700 disabled:bg-slate-50" />
                  </div>
                </>
              )}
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
                    const nextSessions = Array.from({ length: nextCount }, (_, idx) => ptModal.sessions[idx] || { index: idx + 1, date: '', hasVenueFee: true, venueFee: Number(ptModal.defaultVenueFee || 0) });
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

            <div className="space-y-2">
              <div className="font-bold text-slate-800">逐堂上課日期{canViewSalary ? '與場地費紀錄（填寫日期後自動同步薪資）' : '紀錄'}</div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {ptModal.sessions.map((s, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70">
                    <span className="font-bold text-slate-700 w-14">第 {idx + 1} 堂</span>
                    <input type="date" value={s.date} onChange={e => { const next = [...ptModal.sessions]; next[idx] = { ...next[idx], date: e.target.value }; setPtModal({ ...ptModal, sessions: next }); }} className="p-1.5 border border-slate-200 rounded-lg bg-white font-semibold" />
                    {canViewSalary && (
                      <>
                        <label className="flex items-center gap-1 cursor-pointer font-semibold text-slate-700">
                          <input type="checkbox" checked={Boolean(s.hasVenueFee)} onChange={e => { const next = [...ptModal.sessions]; next[idx] = { ...next[idx], hasVenueFee: e.target.checked }; setPtModal({ ...ptModal, sessions: next }); }} className="accent-amber-600" />
                          場地費 $
                        </label>
                        <input type="number" disabled={!s.hasVenueFee} value={s.venueFee} onChange={e => { const next = [...ptModal.sessions]; next[idx] = { ...next[idx], venueFee: Number(e.target.value) || 0 }; setPtModal({ ...ptModal, sessions: next }); }} className="w-20 p-1.5 border border-slate-200 rounded-lg bg-white font-bold text-amber-700 disabled:opacity-40" />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setPtModal({ ...ptModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">儲存並同步薪資</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 4: 新增 / 編輯薪資請款項目 */}
      {payrollModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[110] p-4 backdrop-blur-sm">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const recId = payrollModal.id || `pr_${Date.now()}`;
              const teacher = teachers.find(t => t.name === payrollModal.payeeName);
              const isCat0 = payrollModal.category === '0';
              const isCollect = isCat0 && payrollModal.entryType === 'collect';
              const rawAmt = Number(payrollModal.amount) || 0;
              const finalAmount = isCat0 ? (isCollect ? -Math.abs(rawAmt) : Math.abs(rawAmt)) : rawAmt;
              const payload = {
                id: recId, month: payrollModal.month || selectedPayrollMonth, category: payrollModal.category,
                entryType: isCat0 ? (isCollect ? 'collect' : 'advance') : '',
                payeeName: payrollModal.payeeName.trim(), teacherId: teacher ? String(teacher.id) : (payrollModal.teacherId || ''),
                amount: finalAmount, handlerName: payrollModal.handlerName || currentUser.name,
                description: payrollModal.description.trim(), hours: Number(payrollModal.hours) || 0,
                projectTag: payrollModal.projectTag, paidStatus: payrollModal.paidStatus || 'unpaid', createdAt: Date.now()
              };
              await setDoc(doc(db, 'payroll_records', recId), payload);
              if (payload.category === '2') await syncMonthlyBonusForAllTeachers(payload.month, [...payrollRecords.filter(r => r.id !== recId), payload]);
              setPayrollModal({ ...payrollModal, isOpen: false });
            }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 text-xs"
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
                      const tplIsCol = tpl.category === '0' && Number(tpl.amount) < 0;
                      setPayrollModal({
                        ...payrollModal, selectedTemplateId: tpl.id, category: tpl.category,
                        entryType: tplIsCol ? 'collect' : 'advance',
                        payeeName: tpl.payeeName, teacherId: tpl.teacherId || '',
                        amount: tpl.category === '0' ? Math.abs(Number(tpl.amount) || 0) : tpl.amount,
                        description: tpl.description, projectTag: tpl.projectTag
                      });
                    }
                  }}
                  className="w-full p-2 border border-indigo-200 rounded-lg bg-white font-semibold"
                >
                  <option value="">-- 選擇常用薪資 / 請款樣板 --</option>
                  {payrollTemplates.map(tpl => <option key={tpl.id} value={tpl.id}>[{tpl.category === '0' ? (Number(tpl.amount) < 0 ? '代收' : '代墊') : '行政'}] {tpl.payeeName} - {tpl.description} (${tpl.amount})</option>)}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">類別</label>
                <select
                  value={payrollModal.category}
                  onChange={e => {
                    const nextCat = e.target.value;
                    setPayrollModal(prev => ({
                      ...prev,
                      category: nextCat,
                      entryType: prev.entryType || 'advance',
                      amount: nextCat === '0' ? Math.abs(Number(prev.amount) || 0) : prev.amount
                    }));
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="0">0. 代墊款 / 代收款</option>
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

            {payrollModal.category === '0' && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPayrollModal(prev => ({ ...prev, entryType: 'advance' }))}
                  className={`py-2 rounded-lg font-black transition-all ${payrollModal.entryType !== 'collect' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:bg-white/60'}`}
                >
                  + 代墊款（加給老師）
                </button>
                <button
                  type="button"
                  onClick={() => setPayrollModal(prev => ({ ...prev, entryType: 'collect' }))}
                  className={`py-2 rounded-lg font-black transition-all ${payrollModal.entryType === 'collect' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white/60'}`}
                >
                  - 代收款（從薪水扣除）
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">領款人 *</label>
                <input list="teacher-names-list" required value={payrollModal.payeeName} onChange={e => setPayrollModal({ ...payrollModal, payeeName: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
                <datalist id="teacher-names-list">{teachers.map(t => <option key={t.id} value={t.name} />)}</datalist>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">
                  {payrollModal.category === '0' ? (payrollModal.entryType === 'collect' ? '代收金額 (直接填正數) *' : '代墊金額 ($) *') : '金額 ($) *'}
                </label>
                <input
                  type="number"
                  min={payrollModal.category === '0' ? '0' : undefined}
                  required
                  value={payrollModal.amount}
                  onChange={e => setPayrollModal({ ...payrollModal, amount: e.target.value })}
                  className={`w-full p-2.5 border rounded-xl font-black ${payrollModal.category === '0' && payrollModal.entryType === 'collect' ? 'border-rose-300 text-rose-700' : 'border-slate-200'}`}
                />
                {payrollModal.category === '0' && payrollModal.entryType === 'collect' && (
                  <p className="text-[10px] font-bold text-rose-600 mt-1">
                    儲存時自動記為 -{Math.abs(Number(payrollModal.amount) || 0).toLocaleString()} 元，與薪水正負相抵
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">項目明細說明 *</label>
              <input
                required
                value={payrollModal.description}
                onChange={e => setPayrollModal({ ...payrollModal, description: e.target.value })}
                placeholder={payrollModal.category === '0' && payrollModal.entryType === 'collect' ? '例如：永春-A 王小明學費' : '例如：購買器材材料費'}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
              />
            </div>

            {payrollModal.category === '2' && (
              <div>
                <label className="font-semibold text-slate-600 block mb-1">教課時數 (hr，計入階梯 Bonus)</label>
                <input type="number" step="0.5" value={payrollModal.hours} onChange={e => setPayrollModal({ ...payrollModal, hours: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
            )}

            {payrollModal.category === '0' && (
              <label className={`flex items-center gap-2 p-3 rounded-xl border font-bold cursor-pointer ${payrollModal.entryType === 'collect' ? 'bg-rose-50/70 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                <input type="checkbox" checked={payrollModal.paidStatus === 'paid'} onChange={e => setPayrollModal({ ...payrollModal, paidStatus: e.target.checked ? 'paid' : 'unpaid' })} className="accent-emerald-600" />
                {payrollModal.entryType === 'collect'
                  ? '已繳回公司（保留明細註記，不重複從薪水扣抵）'
                  : '已先發放（保留明細註記，不計入月底待撥款總額）'}
              </label>
            )}

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setPayrollModal({ ...payrollModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-bold">儲存明細</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 5: 固定薪資與常用項目樣板管理 */}
      {templateModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[115] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-slate-200 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">固定薪資與常用項目樣板</h3>
                <p className="text-[11px] text-slate-400">勾選「每月自動跳出」會在切換月份時自動產生</p>
              </div>
              <button type="button" onClick={() => setTemplateModal({ ...templateModal, isOpen: false })} className="text-slate-400"><XCircle size={20} /></button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-52 overflow-y-auto">
              {payrollTemplates.map(tpl => (
                <div key={tpl.id} className="p-3 flex justify-between items-center gap-2 hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-900">{tpl.payeeName} · {tpl.description} (${Number(tpl.amount).toLocaleString()})</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{tpl.category === '0' ? '代墊款' : '行政費'} · {tpl.projectTag} · {tpl.autoGenerateMonthly ? '✓ 每月自動跳出' : '手動快速選取'}</div>
                  </div>
                  <button type="button" onClick={() => deleteDoc(doc(db, 'payroll_templates', tpl.id))} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>

            <form
              onSubmit={async e => {
                e.preventDefault();
                if (!templateModal.payeeName.trim() || !templateModal.description.trim()) return;
                const tplId = `tpl_${Date.now()}`;
                const matchedT = teachers.find(t => t.name === templateModal.payeeName.trim());
                await setDoc(doc(db, 'payroll_templates', tplId), {
                  id: tplId,
                  category: templateModal.category,
                  payeeName: templateModal.payeeName.trim(),
                  teacherId: matchedT ? String(matchedT.id) : '',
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
                <input required list="teacher-names-list" placeholder="領款人姓名" value={templateModal.payeeName} onChange={e => setTemplateModal({ ...templateModal, payeeName: e.target.value })} className="p-2 border border-slate-200 rounded-lg bg-white" />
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

      {/* Modal 6: 個人專屬薪資對帳明細單（改用 LINE 官方帳號推播） */}
      {statementModal.isOpen && statementSummary && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[120] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 uppercase">個人薪資對帳明細單</span>
                <h3 className="text-lg font-black text-slate-900">{statementSummary.payeeName} 老師｜{selectedPayrollMonth} 月份</h3>
              </div>
              <button type="button" onClick={() => setStatementModal({ isOpen: false, personName: '' })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="bg-slate-900 text-white p-3 rounded-xl">
                <div className="text-slate-300">實際待撥總額</div>
                <div className="text-lg font-black mt-0.5">${statementSummary.pendingTotal.toLocaleString()}</div>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                <div className="text-amber-700 font-bold">代墊 / 代收（淨額）</div>
                <div className={`text-base font-black mt-0.5 ${statementSummary.cat0Unpaid < 0 ? 'text-rose-700' : 'text-amber-800'}`}>
                  {formatSignedCurrency(statementSummary.cat0Unpaid)}
                </div>
                <div className="text-[10px] font-semibold mt-0.5 space-y-0.5">
                  <div className="text-amber-700">代墊 {formatSignedCurrency(statementSummary.cat0AdvanceUnpaid)}</div>
                  <div className="text-rose-700">代收 {formatSignedCurrency(statementSummary.cat0CollectUnpaid)}</div>
                  {statementSummary.cat0AdvancePaid > 0 && <div className="text-emerald-700">已發 {formatSignedCurrency(statementSummary.cat0AdvancePaid)}</div>}
                  {statementSummary.cat0CollectPaid < 0 && <div className="text-emerald-700">已繳回 {formatSignedCurrency(statementSummary.cat0CollectPaid)}</div>}
                </div>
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
              {statementSummary.records.map(r => {
                const isCol = isCollectionRecord(r);
                const isPaid = r.category === '0' && r.paidStatus === 'paid';
                return (
                  <div key={r.id} className="p-2.5 rounded-xl border border-slate-200 flex justify-between items-center gap-2">
                    <div>
                      <span className={`px-1.5 py-0.5 rounded font-bold mr-2 ${r.isAutoBonus ? 'bg-purple-100 text-purple-800' : isCol ? 'bg-rose-100 text-rose-700' : r.category === '0' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100'}`}>
                        {r.isAutoBonus ? '🌟 Bonus' : r.category === '0' ? (isCol ? '代收' : '代墊') : r.category === '1' ? '行政' : '教課'}
                      </span>
                      <span className="font-semibold text-slate-800">{r.description}</span>
                      {isPaid && <span className="ml-2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">{isCol ? '已繳回公司' : '已先付款'}</span>}
                    </div>
                    <span className={`font-black shrink-0 ${isPaid ? 'text-slate-400 line-through' : isCol ? 'text-rose-700' : 'text-slate-900'}`}>
                      {r.category === '0' ? formatSignedCurrency(r.amount) : `$${Number(r.amount).toLocaleString()}`}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleSafeCopyWithPreview(buildPersonalStatementText(statementSummary), `${statementSummary.payeeName} 對帳明細（含確認公告）已備妥`)}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Copy size={14} /> 複製文字對帳單（含罐頭公告）
              </button>
              {isAdmin && (
                <button
                  type="button"
                  disabled={notifySendingKey === `salary_${selectedPayrollMonth}_${statementSummary.payeeName}` || notifySendingKey === 'salary_batch'}
                  onClick={() => handleSendSalaryConfirmationLine(statementSummary)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 ${
                    statementSummary.isLineBound
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {statementSummary.isLineBound && <Send size={14} />}
                  {notifySendingKey === `salary_${selectedPayrollMonth}_${statementSummary.payeeName}`
                    ? '推播中...'
                    : statementSummary.isLineBound
                      ? '透過 LINE 推播給老師'
                      : '複製 LINE 推播文字（未綁定）'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal 7: 專案分類管理 */}
      {tagManagerModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[130] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 space-y-4">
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

      {/* Modal 8: 課表單筆新增排程 */}
      {addModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[120] p-4 backdrop-blur-sm">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const res = await submitBatchData({
                courseName: addModal.reason,
                startDate: addModal.date,
                endDate: addModal.isRepeat ? addModal.endDate : addModal.date,
                daysOfWeek: [parseLocalDate(addModal.date).getDay()],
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
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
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
                <select value={addModal.teacherId} onChange={e => setAddModal({ ...addModal, teacherId: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white">
                  {teachers.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setAddModal({ ...addModal, eventType: isAdmin ? 'course' : 'pending' })} className={`py-2 rounded-xl font-bold border ${addModal.eventType !== 'unavailable' ? 'bg-indigo-50 border-indigo-400 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>📘 安排課程</button>
              <button type="button" onClick={() => setAddModal({ ...addModal, eventType: 'unavailable' })} className={`py-2 rounded-xl font-bold border ${addModal.eventType === 'unavailable' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>🚫 無法排課</button>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">課程名稱 / 原因</label>
              <input list="course-names-list" required={addModal.eventType !== 'unavailable'} value={addModal.reason} onChange={e => setAddModal({ ...addModal, reason: e.target.value })} placeholder={addModal.eventType === 'unavailable' ? '原因（選填，例如：事假）' : '輸入或下拉選擇開課專案名稱'} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(addModal.isRepeat)} onChange={e => setAddModal({ ...addModal, isRepeat: e.target.checked })} className="accent-indigo-600" />
                每週固定重複排課直到指定日期
              </label>
              {addModal.isRepeat && <input type="date" value={addModal.endDate} onChange={e => setAddModal({ ...addModal, endDate: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl" />}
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

      {/* Modal 9: 線上課月曆新增排程 */}
      {calendarAddModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[122] p-4 backdrop-blur-sm">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const res = await submitBatchData({
                courseName: calendarAddModal.reason,
                startDate: calendarAddModal.date,
                endDate: calendarAddModal.isRepeat ? calendarAddModal.endDate : calendarAddModal.date,
                daysOfWeek: [parseLocalDate(calendarAddModal.date).getDay()],
                startTime: calendarAddModal.startTime,
                endTime: calendarAddModal.endTime,
                eventType: calendarAddModal.eventType,
                note: calendarAddModal.note
              }, calendarAddModal.teacherId, null, null, null, null, !calendarAddModal.isRepeat);
              if (!res.success) return showAlert(res.msg);
              setCalendarAddModal({ ...calendarAddModal, isOpen: false });
              if (res.isPending) showAlert('已送出排課申請，等待管理員審核確認！');
            }}
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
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
                  setCalendarAddModal({ ...calendarAddModal, startTime: nextS, endTime: validEnds.includes(calendarAddModal.endTime) ? calendarAddModal.endTime : (validEnds[1] || validEnds[0] || '21:00') });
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

      {/* Modal 10: 編輯排程紀錄（保留既有通知中繼欄位與停課狀態） */}
      {adminEditModal.isOpen && adminEditModal.group && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[124] p-4 backdrop-blur-sm">
          <form
            onSubmit={async e => {
              e.preventDefault();
              let targetTeacherId = adminEditModal.teacherId;
              let finalNote = String(adminEditModal.note || '').trim();
              let originalTeacherId = null;
              let originalNote = '';
              const baseEv = adminEditModal.group.events?.[0] || {};

              if (!isAdmin && adminEditModal.isSubstitute) {
                if (!adminEditModal.substituteTeacherId) return showAlert('請選擇要請哪一位老師代課！');
                const subName = teachers.find(t => String(t.id) === String(adminEditModal.substituteTeacherId))?.name || '其他老師';
                originalTeacherId = String(adminEditModal.group.teacherId || currentUser.teacherId || '');
                originalNote = String(adminEditModal.group.note || '');
                targetTeacherId = String(adminEditModal.substituteTeacherId);
                const subTag = `[代課申請：原 ${currentUser.name} → 請 ${subName} 代課]`;
                if (!finalNote.includes('代課申請')) finalNote = finalNote ? `${subTag} ${finalNote}` : subTag;
              }

              const extraTokens = String(adminEditModal.extraEquip || '').split(/[、,，]/).map(x => x.trim()).filter(Boolean);
              const baseEquips = Array.isArray(adminEditModal.equipments) ? adminEditModal.equipments : [];
              const finalEquips = extraTokens.length > 0
                ? Array.from(new Set([...baseEquips.filter(x => x !== '無須器材'), ...extraTokens]))
                : baseEquips;

              const res = await submitBatchData({
                courseName: adminEditModal.reason,
                startDate: adminEditModal.startDate,
                endDate: adminEditModal.endDate,
                daysOfWeek: adminEditModal.group.isBatch ? adminEditModal.daysOfWeek : [parseLocalDate(adminEditModal.startDate).getDay()],
                startTime: adminEditModal.startTime,
                endTime: adminEditModal.endTime,
                eventType: isAdmin ? adminEditModal.type : 'pending',
                note: finalNote,
                displayTime: String(adminEditModal.displayTime || '').trim(),
                courseTopic: String(adminEditModal.courseTopic || '').trim(),
                coursePromo: String(baseEv.coursePromo || '').trim(),
                equipments: finalEquips,
                isCancelled: Boolean(baseEv.isCancelled),
                cancelReason: String(baseEv.cancelReason || '').trim(),
                originalTeacherId,
                originalNote
              }, targetTeacherId, adminEditModal.group.isBatch ? adminEditModal.group.id : null, adminEditModal.group.sortTime, adminEditModal.group.createdBy, adminEditModal.group.isBatch ? null : adminEditModal.group.id, !adminEditModal.group.isBatch);
              if (!res.success) return showAlert(res.msg);
              setAdminEditModal({ ...adminEditModal, isOpen: false });
              if (res.isPending) showAlert(adminEditModal.isSubstitute ? '已送出代課申請，等待管理員審核確認！' : '已送出修改申請，等待管理員審核確認！');
            }}
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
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
                  <input type="checkbox" checked={Boolean(adminEditModal.isSubstitute)} onChange={e => setAdminEditModal({ ...adminEditModal, isSubstitute: e.target.checked })} className="accent-indigo-600" />
                  🔄 本堂課需要請其他老師代課
                </label>
                {adminEditModal.isSubstitute && (
                  <select required value={adminEditModal.substituteTeacherId} onChange={e => setAdminEditModal({ ...adminEditModal, substituteTeacherId: e.target.value })} className="w-full p-2 border border-indigo-300 rounded-lg bg-white font-bold text-slate-800">
                    <option value="">-- 請選擇代課老師 --</option>
                    {teachers.filter(t => String(t.id) !== String(currentUser.teacherId)).map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                  </select>
                )}
              </div>
            )}

            <div>
              <label className="font-semibold text-slate-600 block mb-1">課程名稱 / 原因</label>
              <input list="course-names-list" required={adminEditModal.type !== 'unavailable'} value={adminEditModal.reason} onChange={e => setAdminEditModal({ ...adminEditModal, reason: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input type="date" value={adminEditModal.startDate} onChange={e => setAdminEditModal({ ...adminEditModal, startDate: e.target.value, endDate: adminEditModal.group.isBatch ? adminEditModal.endDate : e.target.value })} className="p-2.5 border border-slate-200 rounded-xl font-semibold" />
              <select
                value={adminEditModal.startTime}
                onChange={e => {
                  const nextS = e.target.value;
                  const validEnds = getAvailableEndTimes(nextS);
                  setAdminEditModal({ ...adminEditModal, startTime: nextS, endTime: validEnds.includes(adminEditModal.endTime) ? adminEditModal.endTime : (validEnds[0] || '21:00') });
                }}
                className="p-2.5 border border-slate-200 rounded-xl bg-white"
              >
                {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={adminEditModal.endTime} onChange={e => setAdminEditModal({ ...adminEditModal, endTime: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white">
                {getAvailableEndTimes(adminEditModal.startTime).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">備註（選填）</label>
              <input value={adminEditModal.note} onChange={e => setAdminEditModal({ ...adminEditModal, note: e.target.value })} placeholder="備註說明..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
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

      {/* Modal 11: 編輯管理員帳號、密碼與功能權限 */}
      {adminAccountModal.isOpen && adminAccountModal.admin && isSuperAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[133] p-4 backdrop-blur-sm">
          <form
            onSubmit={async e => {
              e.preventDefault();
              const cleanName = String(adminAccountModal.name || '').trim();
              const cleanUser = String(adminAccountModal.username || '').trim();
              const cleanPwd = String(adminAccountModal.password || '').trim();
              if (!cleanName || !cleanUser || !cleanPwd) return showAlert('管理員名稱、帳號與密碼皆不可為空白。');
              const target = adminAccountModal.admin;
              const isTargetSuper = Boolean(target.isSuper) || String(target.id) === 'admin_1' || String(target.username) === 'pp';
              const nextPerms = isTargetSuper ? ALL_ADMIN_PERMISSION_KEYS : (Array.isArray(adminAccountModal.permissions) ? adminAccountModal.permissions : []);
              if (!isTargetSuper && nextPerms.length === 0) return showAlert('請至少勾選一項開放的功能權限！');
              if (admins.some(a => String(a.id) !== String(target.id) && String(a.username) === cleanUser)) return showAlert(`登入帳號「${cleanUser}」已被其他管理員使用，請更換帳號。`);
              await setDoc(doc(db, 'admins', String(target.id)), { ...target, name: cleanName, username: cleanUser, password: cleanPwd, isSuper: isTargetSuper, permissions: nextPerms });
              if (String(currentUser?.id || '') === String(target.id)) setCurrentUser(prev => prev ? { ...prev, name: cleanName } : prev);
              setAdminAccountModal({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS });
              showAlert('已成功更新管理員帳號、密碼與權限設定！');
            }}
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                <Shield size={16} className="text-indigo-600" />
                {(Boolean(adminAccountModal.admin.isSuper) || String(adminAccountModal.admin.id) === 'admin_1' || String(adminAccountModal.admin.username) === 'pp') ? '修改最高管理員帳密' : '修改子管理員帳密與權限'}
              </h3>
              <button type="button" onClick={() => setAdminAccountModal({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS })} className="text-slate-400"><XCircle size={20} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">管理員顯示名稱 *</label>
                <input required value={adminAccountModal.name} onChange={e => setAdminAccountModal({ ...adminAccountModal, name: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">登入帳號 *</label>
                <input required value={adminAccountModal.username} onChange={e => setAdminAccountModal({ ...adminAccountModal, username: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-mono font-bold" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">登入密碼 *</label>
                <input required value={adminAccountModal.password} onChange={e => setAdminAccountModal({ ...adminAccountModal, password: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-mono font-bold" />
              </div>
              {!(Boolean(adminAccountModal.admin.isSuper) || String(adminAccountModal.admin.id) === 'admin_1' || String(adminAccountModal.admin.username) === 'pp') && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-700">開放給此管理員的功能分頁：</div>
                  <div className="space-y-1.5">
                    {ADMIN_PERMISSION_MODULES.map(mod => (
                      <label key={mod.key} className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(adminAccountModal.permissions || []).includes(mod.key)}
                          onChange={e => setAdminAccountModal({
                            ...adminAccountModal,
                            permissions: e.target.checked
                              ? Array.from(new Set([...(adminAccountModal.permissions || []), mod.key]))
                              : (adminAccountModal.permissions || []).filter(k => k !== mod.key)
                          })}
                          className="accent-indigo-600"
                        />
                        <span>{mod.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setAdminAccountModal({ isOpen: false, admin: null, name: '', username: '', password: '', permissions: ALL_ADMIN_PERMISSION_KEYS })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">儲存設定</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 12: 一鍵排入整期線上課 */}
      {onlineTermModal.isOpen && isAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[128] p-4 backdrop-blur-sm">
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
                if (events.some(ev => String(ev.teacherId) === String(item.teacherId) && ev.date === item.dateStr && (ev.slotIndices || []).some(slot => indices.includes(slot)))) {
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

              if (toCreate.length === 0) return showAlert('無法排入課程（可能皆有衝堂或時間設定不正確）。');
              for (const ev of toCreate) await setDoc(doc(db, 'events', ev.id), ev);
              setOnlineTermModal({ ...onlineTermModal, isOpen: false });
              showAlert(`已成功排入整期線上課共 ${toCreate.length} 堂${overlapCount ? `（另略過 ${overlapCount} 筆衝堂）` : ''}！`);
            }}
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-4 border border-slate-200 text-xs"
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
                <input required value={onlineTermModal.courseName} onChange={e => setOnlineTermModal({ ...onlineTermModal, courseName: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">一期總堂數（堂）</label>
                <input
                  type="number" min="1" max="120" required value={onlineTermModal.totalSessions}
                  onChange={e => {
                    const nextTotal = e.target.value;
                    setOnlineTermModal({ ...onlineTermModal, totalSessions: nextTotal, items: generateOnlineTermItems(onlineTermModal.startDate, nextTotal, onlineTermModal.daySchedules, onlineTermModal.skipHolidays, getHolidayName) });
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-black text-indigo-700"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">開始日期</label>
                <input
                  type="date" required value={onlineTermModal.startDate}
                  onChange={e => {
                    const nextDate = e.target.value;
                    setOnlineTermModal({ ...onlineTermModal, startDate: nextDate, items: generateOnlineTermItems(nextDate, onlineTermModal.totalSessions, onlineTermModal.daySchedules, onlineTermModal.skipHolidays, getHolidayName) });
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-slate-800">每週一～週六預設老師與上課時段（週日自動不排課）</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">快速套用：</span>
                  <select
                    value={onlineTermModal.defaultStartTime}
                    onChange={e => {
                      const nextS = e.target.value;
                      const validEnds = getAvailableEndTimes(nextS);
                      setOnlineTermModal({ ...onlineTermModal, defaultStartTime: nextS, defaultEndTime: validEnds.includes(onlineTermModal.defaultEndTime) ? onlineTermModal.defaultEndTime : (validEnds[1] || validEnds[0] || '10:00') });
                    }}
                    className="p-1 border border-slate-200 rounded-lg bg-white"
                  >
                    {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span>~</span>
                  <select value={onlineTermModal.defaultEndTime} onChange={e => setOnlineTermModal({ ...onlineTermModal, defaultEndTime: e.target.value })} className="p-1 border border-slate-200 rounded-lg bg-white">
                    {getAvailableEndTimes(onlineTermModal.defaultStartTime).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const nextScheds = { ...onlineTermModal.daySchedules };
                      ONLINE_WEEKDAYS.forEach(dow => {
                        nextScheds[dow] = { ...(nextScheds[dow] || { teacherId: '' }), startTime: onlineTermModal.defaultStartTime, endTime: onlineTermModal.defaultEndTime };
                      });
                      setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName) });
                    }}
                    className="px-2 py-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg font-bold"
                  >
                    套用全部
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {ONLINE_WEEKDAYS.map(dow => {
                  const cfg = onlineTermModal.daySchedules?.[dow] || { teacherId: '', startTime: '09:00', endTime: '10:00' };
                  return (
                    <div key={dow} className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-indigo-700">每週{DAY_LABELS[dow]}</span>
                        <select
                          value={cfg.teacherId || ''}
                          onChange={e => {
                            const nextScheds = { ...onlineTermModal.daySchedules, [dow]: { ...cfg, teacherId: e.target.value } };
                            setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName) });
                          }}
                          className="p-1 border border-slate-200 rounded-lg font-semibold bg-slate-50 max-w-[120px]"
                        >
                          <option value="">（不排課）</option>
                          {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                      <div className="flex items-center gap-1">
                        <select
                          disabled={!cfg.teacherId} value={cfg.startTime}
                          onChange={e => {
                            const nextS = e.target.value;
                            const validEnds = getAvailableEndTimes(nextS);
                            const nextScheds = { ...onlineTermModal.daySchedules, [dow]: { ...cfg, startTime: nextS, endTime: validEnds.includes(cfg.endTime) ? cfg.endTime : (validEnds[1] || validEnds[0] || '10:00') } };
                            setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName) });
                          }}
                          className="flex-1 p-1 border border-slate-200 rounded-lg bg-slate-50 disabled:opacity-40"
                        >
                          {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <span className="text-slate-400">~</span>
                        <select
                          disabled={!cfg.teacherId} value={cfg.endTime}
                          onChange={e => {
                            const nextScheds = { ...onlineTermModal.daySchedules, [dow]: { ...cfg, endTime: e.target.value } };
                            setOnlineTermModal({ ...onlineTermModal, daySchedules: nextScheds, items: generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, nextScheds, onlineTermModal.skipHolidays, getHolidayName) });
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
                  type="checkbox" checked={Boolean(onlineTermModal.skipHolidays)}
                  onChange={e => {
                    const nextSkip = e.target.checked;
                    setOnlineTermModal({ ...onlineTermModal, skipHolidays: nextSkip, items: generateOnlineTermItems(onlineTermModal.startDate, onlineTermModal.totalSessions, onlineTermModal.daySchedules, nextSkip, getHolidayName) });
                  }}
                  className="accent-indigo-600"
                />
                自動跳過國定假日與自訂假日
              </label>
            </div>

            <div className="bg-white p-4 rounded-xl border border-indigo-200 space-y-2.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-slate-900">
                  📋 共 {(onlineTermModal.items || []).length} 堂（將排入 {(onlineTermModal.items || []).filter(i => !i.skip).length} 堂，已略過 {(onlineTermModal.items || []).filter(i => i.skip).length} 堂）
                </span>
                <span className="text-[11px] text-indigo-600 font-semibold">可直接微調任一堂的日期、老師或時段</span>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {(onlineTermModal.items || []).length === 0 ? (
                  <div className="p-6 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">請先於上方指派至少一天的預設老師</div>
                ) : (onlineTermModal.items || []).map((item, idx) => {
                  const dObj = parseLocalDate(item.dateStr);
                  const dowLabel = isNaN(dObj.getTime()) ? '-' : DAY_LABELS[dObj.getDay()];
                  const hol = getHolidayName(item.dateStr);
                  return (
                    <div key={item.key} className={`p-2 rounded-xl border flex flex-wrap items-center gap-2 ${item.skip ? 'bg-rose-50/70 border-rose-200 opacity-65' : 'bg-slate-50/80 border-slate-200'}`}>
                      <span className="font-black text-slate-400 w-6 text-center">#{idx + 1}</span>
                      <input type="date" value={item.dateStr} onChange={e => { const next = [...onlineTermModal.items]; next[idx] = { ...next[idx], dateStr: e.target.value }; setOnlineTermModal({ ...onlineTermModal, items: next }); }} className="p-1.5 border border-slate-200 rounded-lg bg-white font-semibold" />
                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">週{dowLabel}</span>
                      {hol && <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">{hol}</span>}
                      <select value={item.teacherId} onChange={e => { const next = [...onlineTermModal.items]; next[idx] = { ...next[idx], teacherId: e.target.value }; setOnlineTermModal({ ...onlineTermModal, items: next }); }} className="p-1.5 border border-slate-200 rounded-lg bg-white font-bold text-slate-800">
                        {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                      <div className="flex items-center gap-1">
                        <select
                          value={item.startTime}
                          onChange={e => {
                            const nextS = e.target.value;
                            const validEnds = getAvailableEndTimes(nextS);
                            const next = [...onlineTermModal.items];
                            next[idx] = { ...next[idx], startTime: nextS, endTime: validEnds.includes(item.endTime) ? item.endTime : (validEnds[0] || '21:00') };
                            setOnlineTermModal({ ...onlineTermModal, items: next });
                          }}
                          className="p-1.5 border border-slate-200 rounded-lg bg-white"
                        >
                          {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <span className="text-slate-400">~</span>
                        <select value={item.endTime} onChange={e => { const next = [...onlineTermModal.items]; next[idx] = { ...next[idx], endTime: e.target.value }; setOnlineTermModal({ ...onlineTermModal, items: next }); }} className="p-1.5 border border-slate-200 rounded-lg bg-white">
                          {getAvailableEndTimes(item.startTime).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <label className="ml-auto flex items-center gap-1 font-bold text-rose-600 cursor-pointer shrink-0">
                        <input type="checkbox" checked={Boolean(item.skip)} onChange={e => { const next = [...onlineTermModal.items]; next[idx] = { ...next[idx], skip: e.target.checked }; setOnlineTermModal({ ...onlineTermModal, items: next }); }} className="accent-rose-600" />
                        略過
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setOnlineTermModal({ ...onlineTermModal, isOpen: false })} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">確認排入月曆（{(onlineTermModal.items || []).filter(i => !i.skip).length} 堂）</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 13: 編輯講師資料、密碼與 LINE 綁定管理 */}
      {teacherEditModal.isOpen && teacherEditModal.teacher && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[132] p-4 backdrop-blur-sm">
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
                passcode: String(teacherEditModal.passcode || '').trim() || '0000',
                lineUserId: String(teacherEditModal.lineUserId || '').trim()
              });
              setTeacherEditModal({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '', lineUserId: '' });
              showAlert('已更新講師資料！');
            }}
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">編輯講師資料</h3>
              <button type="button" onClick={() => setTeacherEditModal({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '', lineUserId: '' })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">講師姓名 *</label>
                <input required value={teacherEditModal.name} onChange={e => setTeacherEditModal({ ...teacherEditModal, name: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Email 信箱</label>
                <input type="email" value={teacherEditModal.email} onChange={e => setTeacherEditModal({ ...teacherEditModal, email: e.target.value })} placeholder="example@email.com" className="w-full p-2.5 border border-slate-200 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {canViewSalary && (
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">預設時薪 ($)</label>
                    <input type="number" required value={teacherEditModal.defaultRate} onChange={e => setTeacherEditModal({ ...teacherEditModal, defaultRate: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
                  </div>
                )}
                <div className={canViewSalary ? '' : 'col-span-2'}>
                  <label className="font-semibold text-slate-600 block mb-1">登入密碼 (預設 0000)</label>
                  <input value={teacherEditModal.passcode} onChange={e => setTeacherEditModal({ ...teacherEditModal, passcode: e.target.value })} placeholder="身分證後四碼" className="w-full p-2.5 border border-slate-200 rounded-xl font-mono font-bold" />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="font-semibold text-slate-600">LINE userId（綁定識別碼）</label>
                  {String(teacherEditModal.lineUserId || '').trim() && (
                    <button type="button" onClick={() => setTeacherEditModal({ ...teacherEditModal, lineUserId: '' })} className="text-[11px] font-bold text-rose-600 hover:underline">
                      解除綁定
                    </button>
                  )}
                </div>
                <input value={teacherEditModal.lineUserId || ''} onChange={e => setTeacherEditModal({ ...teacherEditModal, lineUserId: e.target.value })} placeholder="老師傳「綁定 姓名」後會自動填入" className="w-full p-2 border border-slate-200 rounded-lg bg-white font-mono text-[11px]" />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setTeacherEditModal({ isOpen: false, teacher: null, name: '', email: '', defaultRate: 800, passcode: '', lineUserId: '' })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">儲存變更</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 14: 講師回報薪資明細疑問 */}
      {teacherNoteModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[134] p-4 backdrop-blur-sm">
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
                teacherId: String(currentUser.teacherId || ''),
                status: 'issue',
                note: teacherNoteModal.note.trim(),
                confirmedAt: Date.now()
              });
              setTeacherNoteModal({ isOpen: false, month: '', note: '' });
              showAlert('已將您的疑問回報給管理員，管理員確認後將為您調整！');
            }}
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-md w-full space-y-4 border border-slate-200 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">回報薪資明細疑問</h3>
              <button type="button" onClick={() => setTeacherNoteModal({ isOpen: false, month: '', note: '' })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">請說明有疑問的日期、課程或金額 *</label>
              <textarea required rows={4} value={teacherNoteModal.note} onChange={e => setTeacherNoteModal({ ...teacherNoteModal, note: e.target.value })} placeholder="例如：12/10 永春班實際上課為 2 小時，目前顯示 1.5 小時..." className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500" />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTeacherNoteModal({ isOpen: false, month: '', note: '' })} className="flex-1 py-2.5 bg-slate-100 rounded-xl font-bold text-slate-600">取消</button>
              <button type="submit" className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold">送出疑問回報</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 15: 刪除開課專案連動確認 */}
      {deleteCourseModal.isOpen && deleteCourseModal.course && (() => {
        const c = deleteCourseModal.course;
        const cName = String(c.name || '').trim();
        const linkedEvCount = events.filter(ev => isEventLinkedToCourse(ev, c)).length;
        const normBase = normalizeCourseKey(cName);
        const linkedPrCount = payrollRecords.filter(r => {
          if (r.category !== '2' || r.isAutoBonus || r.ptGroupId) return false;
          const title = String(r.description || '').split('(')[0].split('｜')[0].trim();
          return title === cName || title.startsWith(`${cName}-`) || (normBase.length >= 2 && normalizeCourseKey(title).startsWith(normBase));
        }).length;

        return (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/60 z-[150] p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 space-y-4 text-xs">
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0"><Trash2 size={16} /></span>
                  <div>
                    <h3 className="text-base font-black text-slate-900">刪除開課專案</h3>
                    <p className="text-[11px] text-slate-500">「{cName}」</p>
                  </div>
                </div>
                <button type="button" onClick={() => setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true })} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
              </div>

              <div className="space-y-2.5">
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/50 cursor-pointer">
                  <input type="checkbox" checked={Boolean(deleteCourseModal.deleteEvents)} onChange={e => setDeleteCourseModal(prev => ({ ...prev, deleteEvents: e.target.checked }))} className="accent-rose-600 mt-0.5 w-4 h-4 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900">同步刪除課表中所有相關排程（共 {linkedEvCount} 堂）</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">週課表與月曆上的課程將一併移除，包含所有分班。</div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/50 cursor-pointer">
                  <input type="checkbox" checked={Boolean(deleteCourseModal.deletePayroll)} onChange={e => setDeleteCourseModal(prev => ({ ...prev, deletePayroll: e.target.checked }))} className="accent-rose-600 mt-0.5 w-4 h-4 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900">同步移除薪資總表中的相關教課明細（共 {linkedPrCount} 筆）</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">將移除已產生的教課薪資紀錄並自動重算該月階梯 Bonus。</div>
                  </div>
                </label>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-medium flex items-start gap-2">
                  <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                  <span>若此專案是<strong>已正常結案</strong>且需保留課表與薪資紀錄，請點下方「改為封存」即可！</span>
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
                <button type="button" onClick={() => setDeleteCourseModal({ isOpen: false, course: null, deleteEvents: true, deletePayroll: true })} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold">取消</button>
                <button type="button" onClick={handleConfirmDeleteCourse} className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold">確認刪除</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal 16: LINE 通知單堂器材 / 主題 / 對外時間編輯（支援「順便存為此老師的預設」） */}
      {notifyEventEditModal.isOpen && notifyEventEditModal.event && (() => {
        const ev = notifyEventEditModal.event;
        const dow = parseLocalDate(ev.date).getDay();
        const isOnlineEdit = Boolean(notifyEventEditModal.isOnline);
        const canSaveAsDefault = isOnlineEdit || Boolean(notifyEventEditModal.courseId);
        const defaultCheckboxLabel = isOnlineEdit
          ? (dow === 0
            ? `順便存為「${notifyEventEditModal.teacherName}」線上課通用模板`
            : `順便存為「${notifyEventEditModal.teacherName}」每週${DAY_LABELS[dow]}線上課模板（以後每週自動帶入）`)
          : `順便存為「${notifyEventEditModal.teacherName}」在「${notifyEventEditModal.courseName}」的專屬器材預設（不影響其他老師）`;

        return (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[140] p-4 backdrop-blur-sm">
            <form
              onSubmit={async e => {
                e.preventDefault();
                const extraTokens = String(notifyEventEditModal.extraEquip || '').split(/[、,，]/).map(x => x.trim()).filter(Boolean);
                const curList = Array.isArray(notifyEventEditModal.equipments) ? notifyEventEditModal.equipments : [];
                const finalEquips = extraTokens.length > 0
                  ? Array.from(new Set([...curList.filter(x => x !== '無須器材'), ...extraTokens]))
                  : curList;

                const cleanDisplayTime = normalizeDisplayTimeRange(notifyEventEditModal.displayTime);
                const cleanTopic = String(notifyEventEditModal.courseTopic || '').trim();
                const cleanPromo = String(notifyEventEditModal.coursePromo || '').trim();

                await setDoc(doc(db, 'events', ev.id), {
                  ...ev,
                  displayTime: cleanDisplayTime,
                  courseTopic: cleanTopic,
                  coursePromo: cleanPromo,
                  equipments: finalEquips,
                  note: String(notifyEventEditModal.note || '').trim(),
                  updatedAt: Date.now()
                });

                const nextGlobalEquips = extraTokens.length > 0
                  ? Array.from(new Set([...(lineConfig.equipments || []), ...extraTokens]))
                  : (lineConfig.equipments || []);
                let nextLineCfg = extraTokens.length > 0 ? { ...lineConfig, equipments: nextGlobalEquips } : lineConfig;
                let savedDefaultMsg = '';

                if (notifyEventEditModal.saveAsDefault) {
                  const tId = String(notifyEventEditModal.teacherId || ev.teacherId);
                  if (isOnlineEdit) {
                    if (dow === 0) {
                      nextLineCfg = {
                        ...nextLineCfg,
                        onlineTeacherDefaults: {
                          ...(nextLineCfg.onlineTeacherDefaults || {}),
                          [tId]: {
                            ...(nextLineCfg.onlineTeacherDefaults?.[tId] || {}),
                            topic: cleanTopic,
                            promo: cleanPromo,
                            displayTime: cleanDisplayTime,
                            equipments: finalEquips
                          }
                        }
                      };
                      savedDefaultMsg = `，並已更新「${notifyEventEditModal.teacherName}」線上課通用模板！`;
                    } else {
                      const wkKey = `${dow}_${tId}`;
                      nextLineCfg = {
                        ...nextLineCfg,
                        onlineWeeklyRules: {
                          ...(nextLineCfg.onlineWeeklyRules || {}),
                          [wkKey]: {
                            ...(nextLineCfg.onlineWeeklyRules?.[wkKey] || {}),
                            topic: cleanTopic,
                            promo: cleanPromo,
                            displayTime: cleanDisplayTime,
                            equipments: finalEquips
                          }
                        }
                      };
                      savedDefaultMsg = `，並已更新「${notifyEventEditModal.teacherName}」每週${DAY_LABELS[dow]}線上課模板！`;
                    }
                  } else if (notifyEventEditModal.courseId) {
                    const ptKey = `${notifyEventEditModal.courseId}__${tId}`;
                    nextLineCfg = {
                      ...nextLineCfg,
                      projectTeacherOverrides: {
                        ...(nextLineCfg.projectTeacherOverrides || {}),
                        [ptKey]: {
                          ...(nextLineCfg.projectTeacherOverrides?.[ptKey] || {}),
                          equipments: finalEquips
                        }
                      }
                    };
                    savedDefaultMsg = `，並已更新「${notifyEventEditModal.teacherName}」在此專案的專屬器材預設！`;
                  }
                }

                if (extraTokens.length > 0 || notifyEventEditModal.saveAsDefault) {
                  await saveLineConfig(nextLineCfg, { immediate: true });
                }

                setNotifyCustomTexts(prev => {
                  const next = { ...prev };
                  const prefix = `${ev.date}_`;
                  Object.keys(next).forEach(k => { if (k.startsWith(prefix)) delete next[k]; });
                  return next;
                });

                setNotifyEventEditModal(prev => ({ ...prev, isOpen: false, event: null, extraEquip: '', saveAsDefault: false }));
                if (savedDefaultMsg) showAlert(`已儲存單堂設定${savedDefaultMsg}`);
              }}
              className="bg-white p-6 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto space-y-4 border border-slate-200 text-xs"
            >
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black ${isOnlineEdit ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {isOnlineEdit ? '🎯 線上課單堂微調' : '🏫 實體課單堂微調'}
                  </span>
                  <h3 className="text-base font-black text-slate-900 mt-1">{ev.reason}</h3>
                  <p className="text-[11px] text-slate-500">{ev.date} (週{DAY_LABELS[dow]}) · {notifyEventEditModal.teacherName}</p>
                </div>
                <button type="button" onClick={() => setNotifyEventEditModal(prev => ({ ...prev, isOpen: false, event: null }))} className="text-slate-400 hover:text-slate-700"><XCircle size={20} /></button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">對外顯示時間（不影響薪資時數）</label>
                  <input value={notifyEventEditModal.displayTime} onChange={e => setNotifyEventEditModal(p => ({ ...p, displayTime: e.target.value }))} placeholder="例如：19:30–20:20 或 10:10–11:40" className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
                </div>

                {isOnlineEdit && (
                  <>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 block">本堂線上課主題</label>
                      <input list="modal-online-topic-list" value={notifyEventEditModal.courseTopic} onChange={e => setNotifyEventEditModal(p => ({ ...p, courseTopic: e.target.value }))} placeholder="例如：肌力平衡、核心瑜珈" className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" />
                      <datalist id="modal-online-topic-list">
                        {Object.keys(lineConfig.topicPromos || {}).map(k => <option key={k} value={k} />)}
                      </datalist>
                      {Object.keys(lineConfig.topicPromos || {}).length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {Object.keys(lineConfig.topicPromos || {}).map(tn => (
                            <button
                              key={tn}
                              type="button"
                              onClick={() => setNotifyEventEditModal(p => ({ ...p, courseTopic: tn }))}
                              className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${notifyEventEditModal.courseTopic === tn ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}
                            >
                              {tn}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="font-bold text-slate-600 block mb-1">本堂專屬宣傳句（留白自動依主題帶入）</label>
                      <textarea rows={2} value={notifyEventEditModal.coursePromo} onChange={e => setNotifyEventEditModal(p => ({ ...p, coursePromo: e.target.value }))} placeholder={lineConfig.topicPromos?.[notifyEventEditModal.courseTopic] || '留白將自動套用模板或主題宣傳句'} className="w-full p-2.5 border border-slate-200 rounded-xl" />
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600 block">
                    🎒 準備器材{!isOnlineEdit ? <span className="ml-1 font-normal text-slate-400">（自動去重合併進「貼心攜帶」）</span> : ''}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(new Set([...(lineConfig.equipments || []), ...(notifyEventEditModal.equipments || [])])).map(eq => {
                      const cur = Array.isArray(notifyEventEditModal.equipments) ? notifyEventEditModal.equipments : [];
                      const active = cur.includes(eq);
                      return (
                        <button
                          key={eq}
                          type="button"
                          onClick={() => {
                            const nextEq = eq === '無須器材'
                              ? (active ? [] : ['無須器材'])
                              : (active ? cur.filter(x => x !== eq && x !== '無須器材') : [...cur.filter(x => x !== '無須器材'), eq]);
                            setNotifyEventEditModal(p => ({ ...p, equipments: nextEq }));
                          }}
                          className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                        >
                          {active ? '✓ ' : ''}{eq}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <input value={notifyEventEditModal.extraEquip} onChange={e => setNotifyEventEditModal(p => ({ ...p, extraEquip: e.target.value }))} placeholder="輸入自訂器材（可直接按儲存加入）" className="flex-1 p-2 border border-slate-200 rounded-xl" />
                    <button
                      type="button"
                      onClick={() => {
                        const tokens = String(notifyEventEditModal.extraEquip || '').split(/[、,，]/).map(x => x.trim()).filter(Boolean);
                        if (!tokens.length) return;
                        setNotifyEventEditModal(p => ({
                          ...p,
                          equipments: Array.from(new Set([...(p.equipments || []).filter(x => x !== '無須器材'), ...tokens])),
                          extraEquip: ''
                        }));
                      }}
                      className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold shrink-0"
                    >
                      + 加入
                    </button>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">課程備註（選填）</label>
                  <input value={notifyEventEditModal.note} onChange={e => setNotifyEventEditModal(p => ({ ...p, note: e.target.value }))} placeholder="備註說明..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
                </div>

                {canSaveAsDefault && (
                  <label className="flex items-start gap-2 p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-indigo-900 font-bold cursor-pointer">
                    <input type="checkbox" checked={Boolean(notifyEventEditModal.saveAsDefault)} onChange={e => setNotifyEventEditModal(p => ({ ...p, saveAsDefault: e.target.checked }))} className="accent-indigo-600 mt-0.5 shrink-0" />
                    <span className="text-[11px] leading-relaxed">{defaultCheckboxLabel}</span>
                  </label>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setNotifyEventEditModal(prev => ({ ...prev, isOpen: false, event: null }))} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-600">取消</button>
                <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">儲存並刷新預覽</button>
              </div>
            </form>
          </div>
        );
      })()}

      {/* Modal 17: 通用提示、確認與安全複製文字預覽對話框 */}
      {dialog.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-900/50 z-[200] p-4 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 space-y-4">
            <p className="text-sm font-bold text-slate-800 whitespace-pre-line">{dialog.message}</p>
            {dialog.copyText && (
              <div className="space-y-2">
                <textarea readOnly rows={8} value={dialog.copyText} onFocus={e => e.target.select()} className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-700 outline-none" />
                <button type="button" onClick={() => safeCopyText(dialog.copyText)} className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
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
