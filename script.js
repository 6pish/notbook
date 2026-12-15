// بازنشانی موقت قفل برای ریکاوری
if (new URLSearchParams(window.location.search).get('resetlock') === '1') {
  localStorage.removeItem('app_lock_type');
  localStorage.removeItem('app_lock_value');
}
// ====== متغیرهای سیستم قفل و صدا ======
let lockType = localStorage.getItem('app_lock_type') || 'none';
let lockValue = localStorage.getItem('app_lock_value') || '';
let currentAlarmSound = localStorage.getItem('app_alarm_sound') || 'default';
let isUnlocked = false; 
let isDrawingPattern = false;
let currentPattern = [];

const STORAGE_KEY = 'daily_notes';
const GROUPS_KEY = 'daily_groups';
const LANG_KEY = 'app_lang';

const LANG_TO_CAL = { fa: 'persian', ar: 'hijri', en: 'gregorian' };

const MONTH_NAMES = {
  persian: {
    fa: ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'],
    ar: ['فروردين','ارديبهشت','خرداد','تير','مرداد','شهريور','مهر','آبان','آذر','دي','بهمن','اسفند'],
    en: ['Farvardin','Ordibehesht','Khordad','Tir','Mordad','Shahrivar','Mehr','Aban','Azar','Dey','Bahman','Esfand']
  },
  hijri: {
    fa: ['محرم','صفر','ربیع‌الاول','ربیع‌الثانی','جمادی‌الاول','جمادی‌الثانی','رجب','شعبان','رمضان','شوال','ذی‌القعده','ذی‌الحجه'],
    ar: ['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'],
    en: ['Muharram','Safar','Rabi I','Rabi II','Jumada I','Jumada II','Rajab','Shaban','Ramadan','Shawwal','Dhu al-Qidah','Dhu al-Hijjah']
  },
  gregorian: {
    fa: ['ژانویه','فوریه','مارس','آوریل','مه','ژوئن','ژوئیه','اوت','سپتامبر','اکتبر','نوامبر','دسامبر'],
    ar: ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],
    en: ['January','February','March','April','May','June','July','August','September','October','November','December']
  }
};

const HOLIDAYS = {
  persian: {
    '01-01': { fa: 'عید نوروز', ar: 'نوروز', en: 'Nowruz' },
    '01-02': { fa: 'عید نوروز', ar: 'نوروز', en: 'Nowruz' },
    '01-03': { fa: 'عید نوروز', ar: 'نوروز', en: 'Nowruz' },
    '01-04': { fa: 'عید نوروز', ar: 'نوروز', en: 'Nowruz' },
    '01-12': { fa: 'روز جمهوری اسلامی', ar: 'يوم الجمهورية الإسلامية', en: 'Islamic Republic Day' },
    '01-13': { fa: 'سیزده بدر', ar: 'يوم الطبيعة', en: 'Nature Day' },
    '03-14': { fa: 'رحلت امام خمینی', ar: 'رحيل الإمام الخميني', en: 'Demise of Imam Khomeini' },
    '03-15': { fa: 'قیام ۱۵ خرداد', ar: 'انتفاضة 15 خرداد', en: '15 Khordad Uprising' },
    '11-22': { fa: 'پیروزی انقلاب اسلامی', ar: 'انتصار الثورة الإسلامية', en: 'Islamic Revolution Day' },
    '12-29': { fa: 'ملی شدن صنعت نفت', ar: 'تأميم صناعة النفط', en: 'Oil Nationalization Day' }
  },
  hijri: {
    '01-09': { fa: 'تاسوعای حسینی', ar: 'تاسوعاء', en: 'Tasua' },
    '01-10': { fa: 'عاشورای حسینی', ar: 'عاشوراء', en: 'Ashura' },
    '02-20': { fa: 'اربعین حسینی', ar: 'الأربعين', en: 'Arbaeen' },
    '02-28': { fa: 'رحلت پیامبر اکرم', ar: 'رحيل النبي محمد', en: 'Demise of Prophet Muhammad' },
    '02-30': { fa: 'شهادت امام حسن مجتبی', ar: 'استشهاد الإمام الحسن', en: 'Martyrdom of Imam Hassan' },
    '03-08': { fa: 'شهادت امام رضا', ar: 'استشهاد الإمام الرضا', en: 'Martyrdom of Imam Reza' },
    '03-17': { fa: 'میلاد پیامبر اکرم', ar: 'مولد النبي محمد', en: 'Birth of Prophet Muhammad' },
    '06-03': { fa: 'شهادت حضرت فاطمه', ar: 'استشهاد فاطمة الزهراء', en: 'Martyrdom of Fatima' },
    '10-01': { fa: 'عید سعید فطر', ar: 'عيد الفطر', en: 'Eid al-Fitr' },
    '10-02': { fa: 'تعطیل عید فطر', ar: 'عطلة عيد الفطر', en: 'Eid al-Fitr Holiday' },
    '12-10': { fa: 'عید سعید قربان', ar: 'عيد الأضحى', en: 'Eid al-Adha' },
    '12-18': { fa: 'عید سعید غدیر خم', ar: 'عيد الغدير', en: 'Eid al-Ghadir' }
  },
  gregorian: {
    '01-01': { fa: 'سال نو میلادی', ar: 'رأس السنة الميلادية', en: 'New Year' },
    '12-25': { fa: 'کریسمس', ar: 'عيد الميلاد', en: 'Christmas' }
  }
};

const TRANSLATIONS = {
  fa: {
    appTitle: '📝 یادداشت روزانه', 
    appSubtitle: 'دفترچه یادآوری',
    companyName: 'شرکت توسعه فناوری زبردست',
    newNote: '✍️ یادداشت جدید', titleLabel: 'عنوان', titlePh: 'عنوان یادداشت...',
    bodyLabel: 'متن یادداشت', bodyPh: 'متن یادداشت را بنویس...',
    groupLabel: '📁 گروه یادداشت', newGroupPh: 'نام گروه جدید...',
    allGroups: 'همه گروه‌ها', groupGeneral: 'عمومی', groupDaily: 'روزمره', groupMisc: 'متفرقه', addNewGroup: '+ افزودن گروه جدید...',
    reminderLabel: '⏰ تاریخ و ساعت یادآوری', saveBtn: '💾 ذخیره یادداشت', updateBtn: '✅ به‌روزرسانی یادداشت',
    legendNote: 'یادداشت', legendReminder: 'یادآوری آینده', legendOverdue: 'سررسید', legendToday: 'امروز', legendHoliday: 'تعطیلات رسمی',
    noNotes: 'در این روز یادداشتی ثبت نشده است.', createdNotes: '✍️ یادداشت‌های ایجادشده:',
    remindersOfDay: '⏰ یادآوری‌های این روز:', reminderLbl: 'یادآوری: ', overdueLbl: 'سررسید: ',
    deleteConfirm: 'این یادداشت حذف شود؟', emptyErr: 'لطفاً حداقل عنوان یا متن یادداشت را وارد کن.',
    notificationTitle: 'یادآوری', year: 'سال', month: 'ماه', day: 'روز',
    allNotesBtn: 'همه یادداشت‌ها', allNotesTitle: '📋 همه یادداشت‌ها', noNotesAtAll: 'هنوز هیچ یادداشتی ثبت نشده است.',
    edit: '✏️ ویرایش', delete: '🗑️ حذف', nowBtn: '⏱ حالا', selectTime: '⏱ انتخاب ساعت', cancel: 'لغو', confirm: 'تأیید',
    hourLabel: 'ساعت', minuteLabel: 'دقیقه',
    groupFuture: '⏰ یادآوری‌های آینده', groupPast: '⌛ یادآوری‌های گذشته', groupNoReminder: '📝 یادداشت‌های بدون یادآور',
    bulkDeleteConfirm: 'آیا از حذف یادداشت‌های انتخاب شده مطمئن هستید؟',
    viewNoteBtn: '📖 مشاهده یادداشت', stopAlarmBtn: '🛑 خاموش کردن زنگ',
    noteCreatedAt: 'تاریخ ایجاد: ', noTitle: 'بدون عنوان', createdAtLbl: 'ایجاد: ', alarmTimeLbl: 'هشدار: ',
    lockScreenTitle: 'برنامه قفل است', lockScreenSubtitle: 'برای ورود، احراز هویت کنید.', pinInputPh: 'رمز عبور', btnLogin: 'ورود', patternHint: 'نقاط را به ترتیب وصل کنید',
    secSettingsTitle: '🔐 تنظیمات قفل', secChooseType: 'نوع قفل را انتخاب کنید:', secNone: 'بدون قفل', secPin: 'اعداد و حروف (پین‌کد)', secPattern: 'الگو (نقاط)', secPinPh: 'رمز عبور جدید', secPatternHint: 'الگوی جدید را رسم کنید:', secSaveBtn: 'ذخیره تنظیمات',
    manageGroupsTitle: '📁 مدیریت گروه‌ها', addGroupTitle: '➕ افزودن گروه', groupNewPlaceholder: 'نام گروه...', btnRegister: 'ثبت',
    alertSecEmptyPin: 'لطفاً رمز عبور را وارد کنید.', alertSecShortPattern: 'الگو باید حداقل شامل ۴ نقطه باشد.', alertSecSaved: 'تنظیمات قفل با موفقیت ذخیره شد.', alertWrongPin: 'رمز عبور اشتباه است!', alertWrongPattern: 'الگو اشتباه است!',
    noCustomGroups: 'گروه سفارشی وجود ندارد. (گروه عمومی همیشه پیش‌فرض است)',
    bulkDeleteBtn: '🗑️ حذف انتخاب‌شده‌ها',
    selectedCountTxt: 'انتخاب شده',
    selectCalTitle: '📅 انتخاب سال و ماه',
    soundSettingsTitle: '🔔 تنظیمات صدای هشدار',
    chooseSound: 'انتخاب صدا:',
    soundDefault: 'پیش‌فرض (بوق)',
    soundDigital: 'دیجیتال',
    soundClassic: 'ساعت زنگ‌دار',
    soundCustom: 'فایل صوتی شخصی...',
    uploadSound: 'آپلود فایل صوتی:',
    uploadSoundHint: 'فایل شما در حافظه مرورگر ذخیره می‌شود.',
    confirmDeleteGroup: 'آیا گروه "{name}" حذف شود؟ (یادداشت‌های آن به "عمومی" منتقل می‌شوند)'
  },
  ar: {
    appTitle: '📝 مذكرة يومية', 
    appSubtitle: 'دفتر تذكير',
    companyName: 'شركة تطوير التكنولوجيا زبردست',
    newNote: '✍️ ملاحظة جديدة', titleLabel: 'العنوان', titlePh: 'عنوان الملاحظة...',
    bodyLabel: 'نص الملاحظة', bodyPh: 'اكتب نص الملاحظة...',
    groupLabel: '📁 مجموعة الملاحظة', newGroupPh: 'اسم المجموعة الجديدة...',
    allGroups: 'كل المجموعات', groupGeneral: 'عام', groupDaily: 'يومي', groupMisc: 'متنوع', addNewGroup: '+ إضافة مجموعة جديدة...',
    reminderLabel: '⏰ تاريخ ووقت التذكير', saveBtn: '💾 حفظ الملاحظة', updateBtn: '✅ تحديث الملاحظة',
    legendNote: 'ملاحظة', legendReminder: 'تذكير قادم', legendOverdue: 'متأخر', legendToday: 'اليوم', legendHoliday: 'العطلات الرسمية',
    noNotes: 'لا توجد ملاحظات في هذا اليوم.', createdNotes: '✍️ الملاحظات المُنشأة:',
    remindersOfDay: '⏰ تذكيرات هذا اليوم:', reminderLbl: 'تذكير: ', overdueLbl: 'متأخر: ',
    deleteConfirm: 'حذف هذه الملاحظة؟', emptyErr: 'الرجاء إدخال عنوان أو نص الملاحظة على الأقل.',
    notificationTitle: 'تذكير', year: 'سنة', month: 'شهر', day: 'يوم',
    allNotesBtn: 'كل الملاحظات', allNotesTitle: '📋 كل الملاحظات', noNotesAtAll: 'لم يتم تسجيل أي ملاحظة بعد.',
    edit: '✏️ تعديل', delete: '🗑️ حذف', nowBtn: '⏱ الآن', selectTime: '⏱ اختيار الوقت', cancel: 'إلغاء', confirm: 'تأكيد',
    hourLabel: 'ساعة', minuteLabel: 'دقيقة',
    groupFuture: '⏰ تذكيرات قادمة', groupPast: '⌛ تذكيرات سابقة', groupNoReminder: '📝 ملاحظات بدون تذكير',
    bulkDeleteConfirm: 'هل أنت متأكد من حذف الملاحظات المحددة؟',
    viewNoteBtn: '📖 عرض الملاحظة', stopAlarmBtn: '🛑 إيقاف المنبه',
    noteCreatedAt: 'تاريخ الإنشاء: ', noTitle: 'بدون عنوان', createdAtLbl: 'الإنشاء: ', alarmTimeLbl: 'التنبيه: ',
    lockScreenTitle: 'التطبيق مقفل', lockScreenSubtitle: 'قم بالمصادقة للدخول.', pinInputPh: 'كلمة المرور', btnLogin: 'دخول', patternHint: 'قم بتوصيل النقاط بالترتيب',
    secSettingsTitle: '🔐 إعدادات القفل', secChooseType: 'اختر نوع القفل:', secNone: 'لا يوجد قفل', secPin: 'أرقام وحروف (رمز)', secPattern: 'نمط (نقاط)', secPinPh: 'كلمة مرور جديدة', secPatternHint: 'ارسم النمط الجديد:', secSaveBtn: 'حفظ الإعدادات',
    manageGroupsTitle: '📁 إدارة المجموعات', addGroupTitle: '➕ إضافة مجموعة', groupNewPlaceholder: 'اسم المجموعة...', btnRegister: 'تسجيل',
    alertSecEmptyPin: 'الرجاء إدخال كلمة المرور.', alertSecShortPattern: 'يجب أن يحتوي النمط على 4 نقاط على الأقل.', alertSecSaved: 'تم حفظ إعدادات القفل بنجاح.', alertWrongPin: 'كلمة المرور غير صحيحة!', alertWrongPattern: 'النمط غير صحيح!',
    noCustomGroups: 'لا توجد مجموعات مخصصة. (المجموعة العامة هي الافتراضية دائماً)',
    bulkDeleteBtn: '🗑️ حذف المحدد',
    selectedCountTxt: 'محدد',
    selectCalTitle: '📅 تحديد السنة والشهر',
    soundSettingsTitle: '🔔 إعدادات صوت التنبيه',
    chooseSound: 'اختر الصوت:',
    soundDefault: 'افتراضي (صفير)',
    soundDigital: 'رقمي',
    soundClassic: 'منبه كلاسيكي',
    soundCustom: 'ملف صوتي مخصص...',
    uploadSound: 'تحميل ملف صوتي:',
    uploadSoundHint: 'يتم حفظ الملف في ذاكرة المتصفح.',
    confirmDeleteGroup: 'هل تريد حذف المجموعة "{name}"؟ (سيتم نقل ملاحظاتها إلى "عام")'
  },
  en: {
    appTitle: '📝 Daily Notes', 
    appSubtitle: 'Notebook with reminders',
    companyName: 'Zebardast Technology Development Co.',
    newNote: '✍️ New Note', titleLabel: 'Title', titlePh: 'Note title...',
    bodyLabel: 'Note body', bodyPh: 'Write your note...',
    groupLabel: '📁 Note Group', newGroupPh: 'New group name...',
    allGroups: 'All Groups', groupGeneral: 'General', groupDaily: 'Daily', groupMisc: 'Misc', addNewGroup: '+ Add new group...',
    reminderLabel: '⏰ Reminder date & time', saveBtn: '💾 Save Note', updateBtn: '✅ Update Note',
    legendNote: 'Note', legendReminder: 'Upcoming reminder', legendOverdue: 'Overdue', legendToday: 'Today', legendHoliday: 'Public Holidays',
    noNotes: 'No notes for this day.', createdNotes: '✍️ Created notes:',
    remindersOfDay: '⏰ Reminders of this day:', reminderLbl: 'Reminder: ', overdueLbl: 'Overdue: ',
    deleteConfirm: 'Delete this note?', emptyErr: 'Please enter at least a title or a note body.',
    notificationTitle: 'Reminder', year: 'Year', month: 'Month', day: 'Day',
    allNotesBtn: 'All Notes', allNotesTitle: '📋 All Notes', noNotesAtAll: 'No notes recorded yet.',
    edit: '✏️ Edit', delete: '🗑️ Delete', nowBtn: '⏱ Now', selectTime: '⏱ Select Time', cancel: 'Cancel', confirm: 'Confirm',
    hourLabel: 'Hour', minuteLabel: 'Minute',
    groupFuture: '⏰ Future Reminders', groupPast: '⌛ Past Reminders', groupNoReminder: '📝 Notes without Reminders',
    bulkDeleteConfirm: 'Are you sure you want to delete the selected notes?',
    viewNoteBtn: '📖 View Note', stopAlarmBtn: '🛑 Stop Alarm',
    noteCreatedAt: 'Created at: ', noTitle: 'No Title', createdAtLbl: 'Created: ', alarmTimeLbl: 'Alarm: ',
    lockScreenTitle: 'App is Locked', lockScreenSubtitle: 'Authenticate to enter.', pinInputPh: 'Password', btnLogin: 'Login', patternHint: 'Connect dots in order',
    secSettingsTitle: '🔐 Lock Settings', secChooseType: 'Choose lock type:', secNone: 'No Lock', secPin: 'Pin Code', secPattern: 'Pattern', secPinPh: 'New password', secPatternHint: 'Draw new pattern:', secSaveBtn: 'Save Settings',
    manageGroupsTitle: '📁 Manage Groups', addGroupTitle: '➕ Add Group', groupNewPlaceholder: 'Group name...', btnRegister: 'Register',
    alertSecEmptyPin: 'Please enter a password.', alertSecShortPattern: 'Pattern must contain at least 4 dots.', alertSecSaved: 'Lock settings saved successfully.', alertWrongPin: 'Incorrect password!', alertWrongPattern: 'Incorrect pattern!',
    noCustomGroups: 'No custom groups. (General is always the default)',
    bulkDeleteBtn: '🗑️ Delete Selected',
    selectedCountTxt: 'selected',
    selectCalTitle: '📅 Select Year and Month',
    soundSettingsTitle: '🔔 Alarm Sound Settings',
    chooseSound: 'Choose sound:',
    soundDefault: 'Default (Beep)',
    soundDigital: 'Digital',
    soundClassic: 'Classic Alarm',
    soundCustom: 'Custom Audio File...',
    uploadSound: 'Upload Audio File:',
    uploadSoundHint: 'Your file is saved in browser memory.',
    confirmDeleteGroup: 'Delete group "{name}"? (Its notes will be moved to "General")'
  }
};

let currentLang = localStorage.getItem(LANG_KEY) || 'fa';
let currentCalType = LANG_TO_CAL[currentLang] || 'persian';
let sessionRungNoteIds = new Set(); 

function t(key) { return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || key; }
function tReplace(key, search, replace) {
  let str = t(key);
  return str.replace(search, replace);
}

function getHolidayForDate(year, month, day, calType) {
  const key = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (HOLIDAYS[calType] && HOLIDAYS[calType][key]) {
    return HOLIDAYS[calType][key][currentLang];
  }
  return null;
}

// ====== مدیریت IndexedDB برای ذخیره فایل صوتی آپلود شده ======
let db;
const dbReq = indexedDB.open('AppAudioDB', 1);
dbReq.onupgradeneeded = (e) => {
  db = e.target.result;
  if (!db.objectStoreNames.contains('sounds')) {
    db.createObjectStore('sounds');
  }
};
dbReq.onsuccess = (e) => { db = e.target.result; };

function saveCustomSoundToDB(base64) {
  if (!db) return;
  const tx = db.transaction('sounds', 'readwrite');
  tx.objectStore('sounds').put(base64, 'customAlarm');
}

function getCustomSoundFromDB(callback) {
  if (!db) { callback(null); return; }
  const tx = db.transaction('sounds', 'readonly');
  const req = tx.objectStore('sounds').get('customAlarm');
  req.onsuccess = () => { callback(req.result); };
  req.onerror = () => { callback(null); };
}

// ====== مدیریت گروه‌ها ======
function getCustomGroups() {
  const data = localStorage.getItem(GROUPS_KEY);
  return data ? JSON.parse(data) : [];
}
function saveCustomGroup(name) {
  const groups = getCustomGroups();
  if (!groups.includes(name) && !['general', 'daily', 'misc'].includes(name)) {
    groups.push(name);
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  }
}
function getGroupLabel(key) {
  if (key === 'general') return t('groupGeneral');
  if (key === 'daily') return t('groupDaily');
  if (key === 'misc') return t('groupMisc');
  return key;
}

function initGroupSelectors() {
  const noteGroup = document.getElementById('noteGroup');
  const filterGroup = document.getElementById('filterGroup');

  if (noteGroup) {
    let currentVal = noteGroup.value || 'general';
    let html = `<option value="general">${t('groupGeneral')}</option>`;
    getCustomGroups().forEach(g => { html += `<option value="${g}">${g}</option>`; });
    html += `<option value="new">${t('addNewGroup')}</option>`;
    noteGroup.innerHTML = html;
    
    if (Array.from(noteGroup.options).some(o => o.value === currentVal)) noteGroup.value = currentVal;
    else noteGroup.value = 'general';

    noteGroup.addEventListener('change', function() {
      const newGroupInput = document.getElementById('newGroupName');
      if (this.value === 'new') {
        newGroupInput.style.display = 'block';
        newGroupInput.focus();
      } else {
        newGroupInput.style.display = 'none';
        newGroupInput.value = '';
      }
    });
  }

  if (filterGroup) {
    let currentVal = filterGroup.value || 'all';
    let html = `<option value="all">${t('allGroups')}</option>`;
    html += `<option value="general">${t('groupGeneral')}</option>`;
    getCustomGroups().forEach(g => { html += `<option value="${g}">${g}</option>`; });
    filterGroup.innerHTML = html;
    
    if (Array.from(filterGroup.options).some(o => o.value === currentVal)) filterGroup.value = currentVal;
    else filterGroup.value = 'all';
  }
}

function openManageGroupsModal() {
  renderManageGroupsList();
  document.getElementById('manageGroupsModal').classList.add('open');
}

function closeManageGroupsModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('manageGroupsModal').classList.remove('open');
}

function renderManageGroupsList() {
  const list = document.getElementById('customGroupsList');
  const groups = getCustomGroups();
  
  if (groups.length === 0) {
    list.innerHTML = `<div style="text-align:center; color:#888; font-size:12px; padding:10px;">${t('noCustomGroups')}</div>`;
    return;
  }

  list.innerHTML = groups.map(g => `
    <div class="group-manage-item">
      <span>📁 ${g}</span>
      <div class="group-manage-actions">
        <button onclick="editGroupName('${g.replace(/'/g, "\\'")}')" title="${t('edit')}">✏️</button>
        <button class="btn-del-group" onclick="deleteGroup('${g.replace(/'/g, "\\'")}')" title="${t('delete')}">🗑️</button>
      </div>
    </div>
  `).join('');
}

function editGroupName(oldName) {
  const newName = prompt(t('groupNewPlaceholder'), oldName);
  if (!newName || newName.trim() === '' || newName === oldName) return;
  
  const trimmedNewName = newName.trim();
  const groups = getCustomGroups();
  const idx = groups.indexOf(oldName);
  if (idx > -1) {
    groups[idx] = trimmedNewName;
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
    
    const notes = getNotes();
    let changed = false;
    notes.forEach(n => {
      if (n.group === oldName) { n.group = trimmedNewName; changed = true; }
    });
    if (changed) setNotes(notes);

    initGroupSelectors();
    renderManageGroupsList();
    renderCalendar();
    openAllNotesModal();
  }
}

function deleteGroup(groupName) {
  if (!confirm(tReplace('confirmDeleteGroup', '{name}', groupName))) return;
  
  const groups = getCustomGroups().filter(g => g !== groupName);
  localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));

  const notes = getNotes();
  let changed = false;
  notes.forEach(n => {
    if (n.group === groupName) { n.group = 'general'; changed = true; }
  });
  if (changed) setNotes(notes);

  initGroupSelectors();
  renderManageGroupsList();
  renderCalendar();
  openAllNotesModal();
}

function addNewGroupFromManage() {
  const input = document.getElementById('newGroupNameManage');
  const val = input.value.trim();
  if (!val) return;
  saveCustomGroup(val);
  input.value = '';
  initGroupSelectors();
  renderManageGroupsList();
}

// ====== قفل و امنیت ======
function checkLockOnStartup() {
  if (lockType === 'pin' || lockType === 'pattern') {
    isUnlocked = false;
    showLockScreen();
  } else {
    isUnlocked = true;
    hideLockScreen();
  }
}

function showLockScreen() {
  document.getElementById('lockScreen').classList.remove('hidden');
  document.getElementById('pinSection').classList.add('hidden');
  document.getElementById('patternSection').classList.add('hidden');

  if (lockType === 'pin') {
    document.getElementById('pinSection').classList.remove('hidden');
    document.getElementById('pinInput').value = '';
    document.getElementById('pinInput').focus();
  } else if (lockType === 'pattern') {
    document.getElementById('patternSection').classList.remove('hidden');
    currentPattern = [];
    document.querySelectorAll('#patternGrid .pattern-dot').forEach(d => d.classList.remove('active'));
  }
}

function hideLockScreen() {
  document.getElementById('lockScreen').classList.add('hidden');
}

function openSecurityModal() {
  document.getElementById('securityModal').classList.add('open');
  document.getElementById('lockTypeSelect').value = lockType;
  toggleLockInputs();
  
  document.getElementById('setupPinInput').value = lockType === 'pin' ? lockValue : '';
  currentPattern = []; 
  document.querySelectorAll('#setupPatternGrid .pattern-dot').forEach(d => d.classList.remove('active'));
}

function closeSecurityModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('securityModal').classList.remove('open');
}

function toggleLockInputs() {
  const type = document.getElementById('lockTypeSelect').value;
  document.getElementById('pinSetup').style.display = type === 'pin' ? 'block' : 'none';
  document.getElementById('patternSetup').style.display = type === 'pattern' ? 'block' : 'none';
}

function saveSecuritySettings() {
  const type = document.getElementById('lockTypeSelect').value;
  let value = '';

  if (type === 'pin') {
    value = document.getElementById('setupPinInput').value.trim();
    if (!value) { alert(t('alertSecEmptyPin')); return; }
  } else if (type === 'pattern') {
    if (currentPattern.length < 4) { alert(t('alertSecShortPattern')); return; }
    value = currentPattern.join('-');
  }

  lockType = type;
  lockValue = value;
  localStorage.setItem('app_lock_type', lockType);
  localStorage.setItem('app_lock_value', lockValue);
  
  alert(t('alertSecSaved'));
  closeSecurityModal();
}

function verifyPin() {
  const input = document.getElementById('pinInput').value.trim();
  if (input === lockValue) {
    isUnlocked = true;
    hideLockScreen();
  } else {
    alert(t('alertWrongPin'));
    document.getElementById('pinInput').value = '';
  }
}

function setupPatternEvents(gridId, isSetup = false) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const dots = grid.querySelectorAll('.pattern-dot');

  dots.forEach(dot => {
    dot.addEventListener('mousedown', (e) => {
      isDrawingPattern = true;
      currentPattern = [];
      dots.forEach(d => d.classList.remove('active'));
      addPatternDot(dot, isSetup);
    });
    dot.addEventListener('mouseenter', (e) => {
      if (isDrawingPattern) addPatternDot(dot, isSetup);
    });
    dot.addEventListener('touchstart', (e) => {
      e.preventDefault();
      isDrawingPattern = true;
      currentPattern = [];
      dots.forEach(d => d.classList.remove('active'));
      addPatternDot(dot, isSetup);
    });
    dot.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (!isDrawingPattern) return;
      const touch = e.touches[0];
      const elem = document.elementFromPoint(touch.clientX, touch.clientY);
      if (elem && elem.classList.contains('pattern-dot') && elem.parentElement.id === gridId) {
        addPatternDot(elem, isSetup);
      }
    });
  });

  grid.addEventListener('mouseup', () => { isDrawingPattern = false; checkPattern(isSetup); });
  grid.addEventListener('mouseleave', () => { isDrawingPattern = false; });
  grid.addEventListener('touchend', () => { isDrawingPattern = false; checkPattern(isSetup); });
}

function addPatternDot(dot, isSetup) {
  const index = dot.getAttribute('data-index');
  if (!currentPattern.includes(index)) {
    currentPattern.push(index);
    dot.classList.add('active');
  }
}

function checkPattern(isSetup) {
  if (isSetup) return;

  const enteredPattern = currentPattern.join('-');
  if (enteredPattern === lockValue) {
    isUnlocked = true;
    hideLockScreen();
  } else if (currentPattern.length > 0) {
    alert(t('alertWrongPattern'));
    setTimeout(() => {
      document.querySelectorAll('#patternGrid .pattern-dot').forEach(d => d.classList.remove('active'));
      currentPattern = [];
    }, 500);
  }
}

// ====== تنظیمات صدا ======
function openSoundModal() {
  const select = document.getElementById('alarmSoundSelect');
  select.value = currentAlarmSound;
  document.getElementById('customSoundBox').style.display = currentAlarmSound === 'custom' ? 'block' : 'none';
  document.getElementById('soundModal').classList.add('open');
}

function closeSoundModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('soundModal').classList.remove('open');
}

function saveSoundSetting() {
  const select = document.getElementById('alarmSoundSelect');
  currentAlarmSound = select.value;
  localStorage.setItem('app_alarm_sound', currentAlarmSound);
  
  document.getElementById('customSoundBox').style.display = currentAlarmSound === 'custom' ? 'block' : 'none';
  
  if (currentAlarmSound !== 'custom' && currentAlarmSound !== 'default') {
    // تست پخش صدا
    const audio = document.getElementById('alarmAudio');
    audio.src = currentAlarmSound;
    audio.volume = 0.5;
    audio.play().catch(()=>{});
    setTimeout(() => { audio.pause(); audio.currentTime = 0; audio.volume = 1; }, 1500);
  }
}

function handleCustomSoundUpload(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64 = e.target.result;
      saveCustomSoundToDB(base64);
      // تست پخش
      const audio = document.getElementById('alarmAudio');
      audio.src = base64;
      audio.volume = 0.5;
      audio.play().catch(()=>{});
      setTimeout(() => { audio.pause(); audio.currentTime = 0; audio.volume = 1; }, 1500);
      alert("فایل با موفقیت ذخیره شد.");
    };
    reader.readAsDataURL(file);
  }
}

// ====== تاریخ و تقویم ======
function getMonthNameOnly(year, month, calType) {
  const names = MONTH_NAMES[calType] && MONTH_NAMES[calType][currentLang];
  return (names && names[month - 1]) || String(month);
}

function refreshMonthNames() {
  ['persian', 'hijri', 'gregorian'].forEach(cal => {
    const monthSel = document.getElementById('remMonth_' + cal);
    if (!monthSel) return;
    const ySel = document.getElementById('remYear_' + cal);
    const nowParts = getCalendarPartsFromDate(new Date(), cal);
    const yearForNames = parseInt(ySel && ySel.value, 10) || nowParts.year;
    Array.from(monthSel.options).forEach((opt, idx) => {
      if (idx === 0) opt.textContent = t('month');
      else {
        const m = parseInt(opt.value, 10);
        if (m) opt.textContent = `${getMonthNameOnly(yearForNames, m, cal)} (${toLocalDigits(m)})`;
      }
    });
  });
}

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  currentCalType = LANG_TO_CAL[lang] || 'persian';
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'en' ? 'ltr' : 'rtl';
  applyTranslations();
  
  const now = new Date();
  const p = getCalendarPartsFromDate(now, currentCalType);
  currentYear = p.year; currentMonth = p.month;
  renderCalendar(); showActiveReminderPane();
  initReminderPickers(); 
  initGroupSelectors();

  if (document.getElementById('securityModal').classList.contains('open')) {
    document.querySelectorAll('#securityModal [data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
  }
  if (document.getElementById('manageGroupsModal').classList.contains('open')) {
    document.querySelectorAll('#manageGroupsModal [data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    renderManageGroupsList();
  }
  if (document.getElementById('soundModal').classList.contains('open')) {
    document.querySelectorAll('#soundModal [data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
  }
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
  const saveBtn = document.getElementById('saveBtn');
  if (saveBtn && !saveBtn.dataset.editId) saveBtn.textContent = t('saveBtn');
  renderLegend();
  document.querySelectorAll('.lang-btn').forEach(b => { b.classList.toggle('active', b.dataset.lang === currentLang); });
  
  if (document.getElementById('bulkActionBar')) {
    const btn = document.querySelector('.btn-bulk-delete');
    if (btn) btn.textContent = t('bulkDeleteBtn');
  }
}

// ====== داده‌ها ======
function getNotes() { const data = localStorage.getItem(STORAGE_KEY); return data ? JSON.parse(data) : []; }
function setNotes(notes) { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); }

function saveNote() {
  const titleEl = document.getElementById('noteTitle');
  const bodyEl = document.getElementById('noteBody');
  const reminderEl = document.getElementById('noteReminder');
  const groupEl = document.getElementById('noteGroup');
  const newGroupEl = document.getElementById('newGroupName');
  
  const title = titleEl.value.trim(), body = bodyEl.value.trim(), reminder = reminderEl.value || null;
  let group = groupEl.value;

  if (group === 'new') {
    const newGroupName = newGroupEl.value.trim();
    if (!newGroupName) {
      alert("لطفاً نام گروه جدید را وارد کنید.");
      return;
    }
    group = newGroupName;
    saveCustomGroup(newGroupName);
    initGroupSelectors(); 
  }

  if (!title && !body) { alert(t('emptyErr')); return; }

  const notes = getNotes();
  const editingId = document.getElementById('saveBtn').dataset.editId;

  if (editingId) {
    const index = notes.findIndex(n => n.id === Number(editingId));
    if (index > -1) {
      notes[index].title = title || t('noTitle'); notes[index].body = body;
      notes[index].reminder = reminder; notes[index].group = group; notes[index].updatedAt = Date.now();
      notes[index]._alarmPlayed = false; 
      sessionRungNoteIds.delete(notes[index].id); 
    }
    delete document.getElementById('saveBtn').dataset.editId;
    document.getElementById('saveBtn').textContent = t('saveBtn');
  } else {
    notes.unshift({ id: Date.now(), title: title || t('noTitle'), body: body, reminder: reminder, group: group, createdAt: Date.now(), isPinned: false, _alarmPlayed: false });
  }

  setNotes(notes); titleEl.value = ''; bodyEl.value = '';
  
  groupEl.value = 'general';
  newGroupEl.style.display = 'none';
  newGroupEl.value = '';

  setReminderPickersFromDate(new Date(), currentCalType);
  onReminderChange(currentCalType); renderCalendar();

  try {
    const audio = document.getElementById('alarmAudio');
    audio.volume = 0.01;
    audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 1;
    }).catch(() => {});
  } catch(e) {}
}

function getCalendarPartsFromDate(date, calType) {
  if (calType === 'gregorian') return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  const locale = calType === 'persian' ? 'en-US-u-ca-persian' : 'en-US-u-ca-islamic';
  const calendar = calType === 'persian' ? 'persian' : 'islamic';
  const fmt = new Intl.DateTimeFormat(locale, { calendar, year: 'numeric', month: 'numeric', day: 'numeric', numberingSystem: 'latn' });
  const parts = fmt.formatToParts(date); let y, m, d;
  parts.forEach(p => { if (p.type === 'year') y = parseInt(p.value, 10); if (p.type === 'month') m = parseInt(p.value, 10); if (p.type === 'day') d = parseInt(p.value, 10); });
  return { year: y, month: m, day: d };
}
function dateToKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }

function findFirstDayOfCalendarMonth(year, month, calType) {
  if (calType === 'gregorian') return new Date(year, month - 1, 1);
  let approx;
  if (calType === 'persian') {
    const gregYear = year + 621, gregMonth = month + 2 > 12 ? month + 2 - 12 : month + 2;
    approx = new Date(gregYear, gregMonth - 1, 21);
  } else { approx = new Date(Math.floor(year * 0.9702 + 621.57), 0, 1); }
  const cursor = new Date(approx.getTime());
  for (let i = 0; i < 400; i++) {
    const p = getCalendarPartsFromDate(cursor, calType);
    if (p.year === year && p.month === month && p.day === 1) return cursor;
    cursor.setDate(cursor.getDate() + 1);
  }
  const cursor2 = new Date(approx.getTime());
  for (let i = 0; i < 400; i++) {
    const p = getCalendarPartsFromDate(cursor2, calType);
    if (p.year === year && p.month === month && p.day === 1) return cursor2;
    cursor2.setDate(cursor2.getDate() - 1);
  }
  return null;
}

function getDaysInCalendarMonth(year, month, calType) {
  if (calType === 'gregorian') return new Date(year, month, 0).getDate();
  const firstDate = findFirstDayOfCalendarMonth(year, month, calType); if (!firstDate) return 30;
  let count = 0; const cursor = new Date(firstDate.getTime());
  for (let i = 0; i < 40; i++) {
    const p = getCalendarPartsFromDate(cursor, calType);
    if (p.year === year && p.month === month) count++; else if (count > 0) break;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count || 30;
}

let currentYear, currentMonth;

function initCalendar() {
  const now = new Date(); const p = getCalendarPartsFromDate(now, currentCalType);
  currentYear = p.year; currentMonth = p.month;
  renderCalendar(); initReminderPickers(); setupCalendarSwipe(); initGroupSelectors();
}

function changeMonth(delta) {
  currentMonth += delta;
  if (currentMonth < 1) { currentMonth = 12; currentYear--; }
  if (currentMonth > 12) { currentMonth = 1; currentYear++; }
  renderCalendar(); animateCalendarSlide(delta);
}

function animateCalendarSlide(delta) {
  const grid = document.getElementById('calendarGrid'); if (!grid) return;
  grid.style.transition = 'none'; grid.style.opacity = '0.3'; grid.style.transform = `translateX(${delta > 0 ? '-20px' : '20px'})`;
  requestAnimationFrame(() => {
    grid.style.transition = 'opacity 0.25s, transform 0.25s'; grid.style.opacity = '1'; grid.style.transform = 'translateX(0)';
  });
}

function setupCalendarSwipe() {
  const grid = document.getElementById('calendarGrid'); if (!grid) return;
  let touchStartX = 0, touchStartY = 0, touchStartTime = 0;
  grid.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY; touchStartTime = Date.now();
  }, { passive: true });
  grid.addEventListener('touchend', (e) => {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 50 || Math.abs(dy) > 80 || (Date.now() - touchStartTime) > 600 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const isRTL = document.documentElement.dir === 'rtl';
    if (isRTL) { dx > 0 ? changeMonth(-1) : changeMonth(1); } else { dx > 0 ? changeMonth(1) : changeMonth(-1); }
  }, { passive: true });
}

function getFormattedCalendarTitle() {
  const firstDate = findFirstDayOfCalendarMonth(currentYear, currentMonth, currentCalType);
  let monthNameOnly = getMonthNameOnly(currentYear, currentMonth, currentCalType);
  if (firstDate) {
    let locale = currentLang === 'en' ? 'en-US' : (currentLang === 'ar' ? 'ar-SA' : 'fa-IR');
    let calendar = currentCalType === 'gregorian' ? 'gregory' : (currentCalType === 'hijri' ? 'islamic' : 'persian');
    try {
      monthNameOnly = new Intl.DateTimeFormat(locale, { calendar: calendar, month: 'long' }).format(firstDate);
    } catch (e) {}
  }
  return `${monthNameOnly} (${toLocalDigits(currentMonth)}) ${toLocalDigits(currentYear)}`;
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid'); if (!grid) return;
  document.getElementById('calendarTitle').textContent = getFormattedCalendarTitle();

  renderWeekdays(); renderLegend();
  const notes = getNotes(); const todayKey = dateToKey(new Date());
  const noteDays = new Set(), reminderDays = new Set(), overdueDays = new Set();
  notes.forEach(n => {
    if (n.createdAt) noteDays.add(dateToKey(new Date(n.createdAt)));
    if (n.reminder) {
      const r = new Date(n.reminder); const key = dateToKey(r);
      if (r.getTime() >= Date.now()) reminderDays.add(key); else overdueDays.add(key);
    }
  });
  const firstDate = findFirstDayOfCalendarMonth(currentYear, currentMonth, currentCalType);
  const daysInMonth = getDaysInCalendarMonth(currentYear, currentMonth, currentCalType);
  let startOffset = firstDate ? (firstDate.getDay() + 1) % 7 : 0;
  let html = '';
  for (let i = 0; i < startOffset; i++) html += '<div class="cal-day empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const dayDate = getDateFromCalendarParts(currentYear, currentMonth, d, currentCalType);
    if (!dayDate) { html += `<div class="cal-day">${toLocalDigits(d)}</div>`; continue; }
    const key = dateToKey(dayDate);
    
    // بررسی تعطیلات رسمی و جمعه
    const holiday = getHolidayForDate(currentYear, currentMonth, d, currentCalType);
    const isFriday = dayDate.getDay() === 5; // 5 = Friday

    let cls = 'cal-day';
    if (key === todayKey) cls += ' today';
    if (noteDays.has(key)) cls += ' has-note';
    if (reminderDays.has(key)) cls += ' has-reminder';
    if (overdueDays.has(key)) cls += ' overdue';
    
    if (holiday || isFriday) {
      cls += ' holiday';
      if (isFriday && !holiday) cls += ' friday'; // کلاس جداگانه برای جمعه بدون تعطیلی رسمی
    }

    html += `<div class="${cls}" data-key="${key}" onclick="openDayModalByKey('${key}')">${toLocalDigits(d)}</div>`;
  }
  grid.innerHTML = html;
}

function renderWeekdays() {
  const row = document.getElementById('weekdayRow'); if (!row) return;
  let names = currentLang === 'en' ? ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'] : (currentLang === 'ar' ? ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'] : ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']);
  row.innerHTML = names.map(n => `<span>${n}</span>`).join('');
}

function renderLegend() {
  const el = document.getElementById('calendarLegend'); if (!el) return;
  el.innerHTML = `
    <span><i class="dot dot-note"></i> ${t('legendNote')}</span>
    <span><i class="dot dot-reminder"></i> ${t('legendReminder')}</span>
    <span><i class="dot dot-overdue"></i> ${t('legendOverdue')}</span>
    <span><i class="dot dot-today"></i> ${t('legendToday')}</span>
    <span><i class="dot dot-holiday"></i> ${t('legendHoliday')}</span>`;
}

function toLocalDigits(n) {
  if (currentLang === 'fa') return String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  if (currentLang === 'ar') return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  return String(n);
}

// ====== مودال انتخاب سال و ماه ======
function openCalendarSelectModal() {
  populateCalendarSelectors();
  document.getElementById('calendarSelectModal').classList.add('open');
}

function closeCalendarSelectModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('calendarSelectModal').classList.remove('open');
}

function populateCalendarSelectors() {
  const yearSelect = document.getElementById('selectYear');
  const monthSelect = document.getElementById('selectMonth');

  let yHtml = '';
  for (let y = currentYear - 10; y <= currentYear + 10; y++) {
    yHtml += `<option value="${y}" ${y === currentYear ? 'selected' : ''}>${toLocalDigits(y)}</option>`;
  }
  yearSelect.innerHTML = yHtml;

  let mHtml = '';
  for (let m = 1; m <= 12; m++) {
    const monthName = getMonthNameOnly(currentYear, m, currentCalType);
    mHtml += `<option value="${m}" ${m === currentMonth ? 'selected' : ''}>${monthName} (${toLocalDigits(m)})</option>`;
  }
  monthSelect.innerHTML = mHtml;
}

function applyCalendarSelection() {
  const selectedYear = parseInt(document.getElementById('selectYear').value, 10);
  const selectedMonth = parseInt(document.getElementById('selectMonth').value, 10);
  
  if (!isNaN(selectedYear) && !isNaN(selectedMonth)) {
    currentYear = selectedYear;
    currentMonth = selectedMonth;
    renderCalendar();
  }
}

// ====== انتخابگر تاریخ و ساعت ======
function initReminderPickers() {
  ['persian', 'hijri', 'gregorian'].forEach(cal => {
    const yearSel = document.getElementById('remYear_' + cal), monthSel = document.getElementById('remMonth_' + cal), daySel = document.getElementById('remDay_' + cal);
    if (!yearSel || !monthSel || !daySel) return;
    const nowParts = getCalendarPartsFromDate(new Date(), cal);
    
    let yHtml = `<option value="">${t('year')}</option>`;
    for (let y = nowParts.year - 5; y <= nowParts.year + 10; y++) yHtml += `<option value="${y}">${toLocalDigits(y)}</option>`;
    yearSel.innerHTML = yHtml;
    
    let mHtml = `<option value="">${t('month')}</option>`;
    for (let m = 1; m <= 12; m++) mHtml += `<option value="${m}">${getMonthNameOnly(nowParts.year, m, cal)} (${toLocalDigits(m)})</option>`;
    monthSel.innerHTML = mHtml; 
    
    daySel.innerHTML = `<option value="">${t('day')}</option>`;
    yearSel.onchange = () => { fillReminderDays(cal); onReminderChange(cal); };
    monthSel.onchange = () => { fillReminderDays(cal); onReminderChange(cal); };
    daySel.onchange = () => onReminderChange(cal);
  });
  setReminderPickersFromDate(new Date(), currentCalType); 
  showActiveReminderPane(); 
  onReminderChange(currentCalType);
}

function setReminderPickersFromDate(date, calType) {
  const p = getCalendarPartsFromDate(date, calType);
  const ySel = document.getElementById('remYear_' + calType), mSel = document.getElementById('remMonth_' + calType);
  if (!ySel || !mSel) return;
  ySel.value = p.year; mSel.value = p.month; fillReminderDays(calType, p.day);
  const hh = String(date.getHours()).padStart(2, '0'), mm = String(date.getMinutes()).padStart(2, '0');
  const tVal = `${hh}:${mm}`;
  document.getElementById('remTime_' + calType).value = tVal; updateTimeDisplay(calType, tVal);
}

function updateTimeDisplay(calType, timeVal) {
  const displayEl = document.getElementById('remTimeDisplay_' + calType); if (!displayEl) return;
  if (!timeVal) { displayEl.textContent = toLocalDigits('00') + ':' + toLocalDigits('00'); return; }
  const [hh, mm] = timeVal.split(':');
  displayEl.textContent = `${toLocalDigits(hh)}:${toLocalDigits(mm)}`;
}

function fillReminderDays(cal, selectedDay) {
  const ySel = document.getElementById('remYear_' + cal), mSel = document.getElementById('remMonth_' + cal), dSel = document.getElementById('remDay_' + cal);
  const y = parseInt(ySel.value, 10), m = parseInt(mSel.value, 10);
  if (!y || !m) { dSel.innerHTML = `<option value="">${t('day')}</option>`; return; }
  const max = getDaysInCalendarMonth(y, m, cal);
  let html = `<option value="">${t('day')}</option>`;
  for (let d = 1; d <= max; d++) html += `<option value="${d}">${toLocalDigits(d)}</option>`;
  dSel.innerHTML = html; if (selectedDay && selectedDay <= max) dSel.value = selectedDay;
}

function showActiveReminderPane() { document.querySelectorAll('.rem-pane').forEach(p => { p.style.display = p.dataset.cal === currentCalType ? 'flex' : 'none'; }); }

function onReminderChange(cal) {
  const yEl = document.getElementById('remYear_' + cal), mEl = document.getElementById('remMonth_' + cal), dEl = document.getElementById('remDay_' + cal), tEl = document.getElementById('remTime_' + cal);
  if (!yEl || !mEl || !dEl || !tEl) return;
  const y = parseInt(yEl.value, 10), m = parseInt(mEl.value, 10), d = parseInt(dEl.value, 10), timeVal = tEl.value;
  if (!y || !m || !d || !timeVal) { document.getElementById('noteReminder').value = ''; return; }
  const date = getDateFromCalendarParts(y, m, d, cal); if (!date) { document.getElementById('noteReminder').value = ''; return; }
  const [hh, mm] = timeVal.split(':').map(Number); date.setHours(hh, mm, 0, 0);
  const pad = n => String(n).padStart(2, '0');
  const iso = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  document.getElementById('noteReminder').value = iso;
}

function getDateFromCalendarParts(year, month, day, calType) {
  if (calType === 'gregorian') return new Date(year, month - 1, day);
  const firstDate = findFirstDayOfCalendarMonth(year, month, calType); if (!firstDate) return null;
  const result = new Date(firstDate.getTime()); result.setDate(result.getDate() + (day - 1)); return result;
}

let activeTimePickerCal = 'persian';

function openTimePicker(cal) {
  activeTimePickerCal = cal; const modal = document.getElementById('timePickerModal');
  const currentVal = document.getElementById('remTime_' + cal).value || '00:00'; const [hh, mm] = currentVal.split(':');
  document.getElementById('tp-hour').value = hh || '00'; document.getElementById('tp-minute').value = mm || '00';
  modal.classList.add('open');
  setTimeout(() => { const hInput = document.getElementById('tp-hour'); hInput.focus(); hInput.select(); }, 100);
}

function closeTimePicker(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('timePickerModal').classList.remove('open');
  if (document.activeElement) document.activeElement.blur();
}

function setTimePickerNow() {
  const now = new Date();
  document.getElementById('tp-hour').value = String(now.getHours()).padStart(2, '0');
  document.getElementById('tp-minute').value = String(now.getMinutes()).padStart(2, '0');
}

function applyTimePicker() {
  let hh = parseInt(document.getElementById('tp-hour').value, 10) || 0; let mm = parseInt(document.getElementById('tp-minute').value, 10) || 0;
  if (hh < 0) hh = 0; if (hh > 23) hh = 23; if (mm < 0) mm = 0; if (mm > 59) mm = 59;
  const tVal = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  document.getElementById('remTime_' + activeTimePickerCal).value = tVal;
  updateTimeDisplay(activeTimePickerCal, tVal); onReminderChange(activeTimePickerCal); closeTimePicker();
}

function handleTimeInput(input, max) {
  input.value = input.value.replace(/[^0-9۰-۹]/g, '');
  let valStr = input.value.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); if (valStr === '') return;
  let val = parseInt(valStr, 10); if (val > max) input.value = String(max); else input.value = valStr;
  if (input.value.length === 2) {
    if (input.id === 'tp-hour') { document.getElementById('tp-minute').focus(); document.getElementById('tp-minute').select(); }
    else if (input.id === 'tp-minute') { input.blur(); }
  }
}

function openDayModalByKey(targetKey) {
  const modal = document.getElementById('dayModal'), title = document.getElementById('modalTitle'), body = document.getElementById('modalBody');
  const [yy, mm, dd] = targetKey.split('-').map(Number); const targetDate = new Date(yy, mm - 1, dd);
  let locale = currentLang === 'en' ? 'en-US' : (currentLang === 'ar' ? 'ar-SA' : 'fa-IR');
  let calendar = currentCalType === 'gregorian' ? 'gregory' : (currentCalType === 'hijri' ? 'islamic' : 'persian');
  let dateLabel = targetKey;
  try { dateLabel = new Intl.DateTimeFormat(locale, { calendar, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(targetDate); } catch (e) {}
  title.textContent = `📅 ${dateLabel}`;

  const allNotes = getNotes();
  const notesOfDay = allNotes.filter(n => n.createdAt && dateToKey(new Date(n.createdAt)) === targetKey);
  const remindersOfDay = allNotes.filter(n => n.reminder && dateToKey(new Date(n.reminder)) === targetKey);

  const targetParts = getCalendarPartsFromDate(targetDate, currentCalType);
  const holidayName = getHolidayForDate(targetParts.year, targetParts.month, targetParts.day, currentCalType);
  const isFriday = targetDate.getDay() === 5;

  let html = '';
  if (holidayName) {
    html += `<div class="holiday-badge">تعطیلات رسمی: ${holidayName}</div>`;
  } else if (isFriday) {
    html += `<div class="holiday-badge">تعطیلات آخر هفته (جمعه)</div>`;
  }

  if (notesOfDay.length === 0 && remindersOfDay.length === 0) {
    if (!holidayName && !isFriday) {
      html += `<div class="empty-msg">${t('noNotes')}</div>`;
    }
    body.innerHTML = html; modal.classList.add('open'); return;
  }

  if (notesOfDay.length > 0) {
    html += `<h3 style="font-size:13px;color:#1971c2;margin-bottom:8px;">${t('createdNotes')}</h3>`;
    html += notesOfDay.map(n => `
      <div class="note-card" style="display: block;">
        <div class="note-header-row">
           <h3>${escapeHtml(n.title)}</h3>
        </div>
        <p style="white-space: normal; margin-bottom: 8px;">${escapeHtml(n.body)}</p>
        <div class="meta-row">
          <span class="created-badge">${t('createdAtLbl')}${formatDate(n.createdAt)}</span>
        </div>
        <div class="note-actions-wrap" style="margin-top: 10px; justify-content: flex-end;">
           <button class="btn-action-icon edit" onclick="editNote(${n.id})" title="${t('edit')}">✏️</button>
           <button class="btn-action-icon delete" onclick="deleteNote(${n.id})" title="${t('delete')}">🗑️</button>
        </div>
      </div>`).join('');
  }
  if (remindersOfDay.length > 0) {
    html += `<h3 style="font-size:13px;color:#e67700;margin:12px 0 8px;">${t('remindersOfDay')}</h3>`;
    html += remindersOfDay.map(n => {
      const rt = new Date(n.reminder).getTime(); const overdue = rt < Date.now();
      return `
        <div class="note-card" style="border-right-color:${overdue ? '#fa5252' : '#f59f00'}; display: block;">
          <div class="note-header-row">
             <h3>${escapeHtml(n.title)}</h3>
          </div>
          <p style="white-space: normal; margin-bottom: 8px;">${escapeHtml(n.body)}</p>
          <div class="meta-row">
            <span class="created-badge">${t('createdAtLbl')}${formatDate(n.createdAt)}</span>
            <span class="reminder-badge ${overdue ? '' : 'future'}">
              ⏰ ${t('alarmTimeLbl')}${formatDate(rt)}
            </span>
          </div>
          <div class="note-actions-wrap" style="margin-top: 10px; justify-content: flex-end;">
             <button class="btn-action-icon edit" onclick="editNote(${n.id})" title="${t('edit')}">✏️</button>
             <button class="btn-action-icon delete" onclick="deleteNote(${n.id})" title="${t('delete')}">🗑️</button>
          </div>
        </div>`;
    }).join('');
  }
  body.innerHTML = html; modal.classList.add('open');
}

function closeDayModal(e) { if (e && e.target !== e.currentTarget) return; document.getElementById('dayModal').classList.remove('open'); }

let selectedNoteIds = new Set();

function toggleSelectNote(id, event) {
  if (event) event.stopPropagation();
  if (selectedNoteIds.has(id)) selectedNoteIds.delete(id);
  else selectedNoteIds.add(id);
  updateSelectedCount();
  
  const card = document.getElementById('noteCard_' + id);
  if (card) {
    card.classList.toggle('selected-for-del', selectedNoteIds.has(id));
  }
}

function updateSelectedCount() {
  const bar = document.getElementById('bulkActionBar');
  const countSpan = document.getElementById('selectedCount');
  
  if (selectedNoteIds.size > 0) {
    bar.style.display = 'flex';
    countSpan.textContent = `${toLocalDigits(selectedNoteIds.size)} ${t('selectedCountTxt')}`;
  } else {
    bar.style.display = 'none';
  }
}

function bulkDelete() {
  if (selectedNoteIds.size === 0) return;
  if (!confirm(t('bulkDeleteConfirm'))) return;
  const notes = getNotes().filter(n => !selectedNoteIds.has(n.id));
  setNotes(notes);
  selectedNoteIds.clear();
  updateSelectedCount();
  openAllNotesModal();
  renderCalendar();
}

function openAllNotesModal() {
  const modal = document.getElementById('allNotesModal');
  const body = document.getElementById('allNotesBody');
  const filterGroup = document.getElementById('filterGroup');
  const selectedGroup = filterGroup ? filterGroup.value : 'all';
  
  let notes = getNotes();

  if (selectedGroup && selectedGroup !== 'all') {
    notes = notes.filter(n => n.group === selectedGroup);
  }

  if (notes.length === 0) {
    body.innerHTML = `<div class="empty-msg">${t('noNotesAtAll')}</div>`;
    document.getElementById('bulkActionBar').style.display = 'none';
    modal.classList.add('open'); return;
  }

  const sorted = [...notes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const now = Date.now();
  const futureReminders = [], pastReminders = [], noReminders = [];

  sorted.forEach(n => {
    if (n.reminder) {
      if (new Date(n.reminder).getTime() > now) futureReminders.push(n);
      else pastReminders.push(n);
    } else {
      noReminders.push(n);
    }
  });

  const renderCard = (n, index, type) => {
    const isSelected = selectedNoteIds.has(n.id);
    let reminderHtml = '';
    if (n.reminder) {
      const rt = new Date(n.reminder).getTime(); const overdue = rt < Date.now();
      reminderHtml = `<span class="reminder-badge ${overdue ? '' : 'future'}">
        ⏰ ${t('alarmTimeLbl')}${formatDate(rt)}
      </span>`;
    }
    
    const groupHtml = n.group ? `<span class="group-badge">📁 ${getGroupLabel(n.group)}</span>` : '';

    const rowColorClass = type === 'past' ? 'past' : 'future';
    const safeTitle = escapeHtml(n.title).replace(/'/g, "\\'");
    const safeBody = escapeHtml(n.body).replace(/'/g, "\\'").replace(/\n/g, '\\n');

    return `
      <div class="note-card clickable ${isSelected ? 'selected-for-del' : ''}" id="noteCard_${n.id}" onclick="showSingleNote('${safeTitle}', '${safeBody}', ${n.createdAt}, '${n.group || ''}')">
        <div class="note-top-row">
          <div class="note-title-wrap">
            <span class="row-number ${rowColorClass}">${toLocalDigits(index + 1)}</span>
            <input type="checkbox" class="note-checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSelectNote(${n.id}, event)" onclick="event.stopPropagation()">
            <h3>${escapeHtml(n.title)}</h3>
          </div>
          <div class="note-actions-wrap">
             ${groupHtml}
            <button class="btn-action-icon edit" onclick="event.stopPropagation(); editNote(${n.id})" title="${t('edit')}">✏️</button>
            <button class="btn-action-icon delete" onclick="event.stopPropagation(); deleteNote(${n.id})" title="${t('delete')}">🗑️</button>
          </div>
        </div>
        <p>${escapeHtml(n.body)}</p>
        
        <div class="meta-row">
          <span class="created-badge">${t('createdAtLbl')}${formatDate(n.createdAt)}</span>
          ${reminderHtml}
        </div>
        
      </div>
    `;
  };

  let html = `<div class="all-notes-count">${toLocalDigits(notes.length)} ${t('legendNote')}</div>`;
  let globalIndex = 0;

  if (futureReminders.length > 0) {
    html += `<div class="note-group-title future" style="margin-top:0;">${t('groupFuture')}</div>`;
    html += futureReminders.map(n => renderCard(n, globalIndex++, 'future')).join('');
  }
  if (pastReminders.length > 0) {
    html += `<div class="list-divider"><span>${t('groupPast')}</span></div>`;
    html += pastReminders.map(n => renderCard(n, globalIndex++, 'past')).join('');
  }
  if (noReminders.length > 0) {
    html += `<div class="note-group-title">${t('groupNoReminder')}</div>`;
    html += noReminders.map(n => renderCard(n, globalIndex++, 'future')).join('');
  }

  body.innerHTML = html;
  modal.classList.add('open');
  updateSelectedCount();
}

function closeAllNotesModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('allNotesModal').classList.remove('open');
  selectedNoteIds.clear();
  updateSelectedCount();
}

function editNote(id) {
  const note = getNotes().find(n => n.id === id); if (!note) return;
  closeDayModal(); closeAllNotesModal();
  document.getElementById('noteTitle').value = note.title; document.getElementById('noteBody').value = note.body;
  
  const groupEl = document.getElementById('noteGroup');
  const newGroupEl = document.getElementById('newGroupName');
  if (note.group) {
    if (Array.from(groupEl.options).some(o => o.value === note.group)) {
      groupEl.value = note.group;
      newGroupEl.style.display = 'none';
    } else {
      groupEl.value = 'general';
      newGroupEl.style.display = 'none';
    }
  } else {
    groupEl.value = 'general';
    newGroupEl.style.display = 'none';
  }

  if (note.reminder) {
    const d = new Date(note.reminder);
    ['persian', 'hijri', 'gregorian'].forEach(cal => { setReminderPickersFromDate(d, cal); });
    onReminderChange(currentCalType);
  } else {
    setReminderPickersFromDate(new Date(), currentCalType); onReminderChange(currentCalType);
  }
  const btn = document.getElementById('saveBtn'); btn.dataset.editId = id; btn.textContent = t('updateBtn');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteNote(id) {
  if (!confirm(t('deleteConfirm'))) return;
  setNotes(getNotes().filter(n => n.id !== id));
  closeDayModal(); closeAllNotesModal(); renderCalendar();
}

function escapeHtml(text) { const div = document.createElement('div'); div.textContent = text == null ? '' : String(text); return div.innerHTML; }
function formatDate(timestamp) {
  try {
    const date = new Date(timestamp);
    let locale = currentLang === 'en' ? 'en-US' : (currentLang === 'ar' ? 'ar-SA' : 'fa-IR');
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  } catch (e) { return new Date(timestamp).toLocaleString(); }
}

function showSingleNote(title, body, createdAt, group) {
  document.getElementById('singleNoteTitle').textContent = title;
  document.getElementById('singleNoteBody').textContent = body;
  
  let locale = currentLang === 'en' ? 'en-US' : (currentLang === 'ar' ? 'ar-SA' : 'fa-IR');
  let dateStr = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(createdAt));
  
  document.getElementById('singleNoteDate').textContent = t('noteCreatedAt') + dateStr;
  
  const groupEl = document.getElementById('singleNoteGroup');
  if (group) {
    groupEl.innerHTML = `<span class="group-badge" style="font-size: 12px; padding: 4px 10px;">📁 ${getGroupLabel(group)}</span>`;
  } else {
    groupEl.innerHTML = '';
  }

  document.getElementById('singleNoteModal').classList.add('open');
}

function closeSingleNoteModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('singleNoteModal').classList.remove('open');
}

const ALARM_SOUND_DEFAULT = 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg';
let alarmInterval = null;
let vibrateInterval = null;
let currentAlertNoteId = null; 

function playAlarmSound() {
  const audio = document.getElementById('alarmAudio');
  if (currentAlarmSound === 'default') {
    audio.src = ALARM_SOUND_DEFAULT;
    audio.play().catch(()=>{});
  } else if (currentAlarmSound === 'custom') {
    getCustomSoundFromDB((base64) => {
      if (base64) {
        audio.src = base64;
        audio.play().catch(()=>{});
      } else {
        audio.src = ALARM_SOUND_DEFAULT;
        audio.play().catch(()=>{});
      }
    });
  } else {
    audio.src = currentAlarmSound;
    audio.play().catch(()=>{});
  }
}

function checkAlarms() {
  const notes = getNotes(); 
  const now = Date.now(); 
  let changed = false;
  
  notes.forEach(n => {
    if (!n.reminder) return;
    const reminderTime = new Date(n.reminder).getTime();
    
    if (reminderTime <= now) {
      if (sessionRungNoteIds.has(n.id) || n._alarmPlayed) return;
      if (now - reminderTime > 120000) { n._alarmPlayed = true; changed = true; return; }

      sessionRungNoteIds.add(n.id);
      n._alarmPlayed = true; 
      changed = true;
      
      currentAlertNoteId = n.id; 
      
      document.getElementById('alarmAlertNoteTitle').textContent = n.title;
      const groupLabel = n.group ? getGroupLabel(n.group) : t('groupGeneral');
      
      // اصلاح ظاهر پاپ‌آپ: نام گروه در یک کادر بنفش (Badge) در خط اول
      document.getElementById('alarmAlertGroup').innerHTML = `<span class="group-badge">📁 ${groupLabel}</span>`;
      
      document.getElementById('alarmAlertModal').classList.add('open');

      const audio = document.getElementById('alarmAudio');
      audio.volume = 1;
      playAlarmSound();
      
      if (alarmInterval) clearInterval(alarmInterval);
      alarmInterval = setInterval(() => {
        audio.currentTime = 0;
        playAlarmSound();
      }, 1500);

      if ('vibrate' in navigator) {
        if (vibrateInterval) clearInterval(vibrateInterval);
        navigator.vibrate([500, 500, 500, 500]);
        vibrateInterval = setInterval(() => {
          navigator.vibrate([500, 500, 500, 500]);
        }, 2000);
      }

      if (Notification && Notification.permission === 'granted') {
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
           navigator.serviceWorker.ready.then(registration => {
             registration.showNotification(t('notificationTitle'), {
               body: `${groupLabel}: ${n.title}`,
               icon: 'https://cdn-icons-png.flaticon.com/512/2663/2663980.png',
               vibrate: [200, 100, 200],
               data: { noteId: n.id } 
             });
           });
        } else {
           new Notification(t('notificationTitle'), { body: n.title });
        }
      }
    }
  });
  
  if (changed) setNotes(notes);
}

function stopAlarm() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
  const audio = document.getElementById('alarmAudio');
  audio.pause();
  audio.currentTime = 0;

  if ('vibrate' in navigator) {
    navigator.vibrate(0); 
    if (vibrateInterval) {
      clearInterval(vibrateInterval);
      vibrateInterval = null;
    }
  }

  document.getElementById('alarmAlertModal').classList.remove('open');

  if (currentAlertNoteId) {
    const notes = getNotes();
    const idx = notes.findIndex(n => n.id === currentAlertNoteId);
    if (idx > -1) {
      notes[idx]._alarmPlayed = true;
      setNotes(notes);
    }
  }
}

function openAlertedNote() {
  stopAlarm(); 
  
  if (currentAlertNoteId) {
    const notes = getNotes();
    const note = notes.find(n => n.id === currentAlertNoteId);
    if (note) {
      showSingleNote(note.title, note.body, note.createdAt, note.group);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const html = document.documentElement; html.lang = currentLang; html.dir = currentLang === 'en' ? 'ltr' : 'rtl';
  
  checkLockOnStartup();
  setupPatternEvents('patternGrid', false); 
  setupPatternEvents('setupPatternGrid', true); 

  applyTranslations(); initCalendar();
  
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => console.log('SW registration failed', err));
  }

  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.data && event.data.action === 'open-note') {
        const noteId = event.data.noteId;
        const notes = getNotes();
        const note = notes.find(n => n.id === noteId);
        if (note) {
          showSingleNote(note.title, note.body, note.createdAt, note.group);
        }
      }
    });
  }
  
  setInterval(() => { checkAlarms(); renderCalendar(); }, 10000);
});
