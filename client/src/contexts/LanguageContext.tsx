import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'uz' | 'ru';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const translations = {
  uz: {
    // Navigation and common
    'brand_name': 'ijaraNazorat',
    'login': 'Kirish',
    'logout': 'Chiqish',
    'dashboard': 'Boshqaruv paneli',
    'dark_mode': 'Qorong\'u rejim',
    'light_mode': 'Yorug\' rejim',
    
    // Landing page
    'hero_title': 'Muammolarga barham bering, hammasi nazoratingizda!',
    'hero_subtitle': 'Ijara mulklaringizni professional tarzda boshqaring va daromadingizni maksimal darajaga chiqaring',
    'start_free': 'Bepul boshlash',
    'learn_more': 'Batafsil',
    'our_achievements': 'Bizning yutuqlarimiz',
    'managed_properties': 'Boshqarilayotgan uylar',
    'active_tenants': 'Faol ijarachilar',
    'monthly_income': 'Oylik daromad',
    'customer_satisfaction': 'Mijoz mamnuniyati',
    'why_choose_us': 'Nima uchun bizni tanlashadi?',
    'secure_data': 'Xavfsiz ma\'lumotlar',
    'secure_data_desc': 'Barcha ma\'lumotlaringiz shifrlangan va xavfsiz serverda saqlanadi',
    'auto_reminders': 'Avtomatik eslatmalar',
    'auto_reminders_desc': 'To\'lov muddatlari va muhim voqealar haqida avtomatik eslatmalar',
    'detailed_reports': 'Batafsil hisobotlar',
    'detailed_reports_desc': 'Daromad va xarajatlar bo\'yicha batafsil grafik va matnli hisobotlar',
    
    // Authentication
    'login_title': 'Tizimga kirish',
    'login_subtitle': 'Telefon raqamingizni kiriting va SMS orqali tasdiqlang',
    'phone_number': 'Telefon raqami',
    'sms_code': 'SMS kodini kiriting',
    'send_sms': 'SMS yuborish',
    'back': 'Orqaga',
    'verify': 'Tasdiqlash',
    
    // Dashboard
    'overview': 'Umumiy ko\'rinish',
    'properties': 'Uylar',
    'tenants': 'Ijarachilar',
    'payments': 'To\'lovlar',
    'notifications': 'Bildirishnomalar',
    'total_properties': 'Jami uylar',
    'total_tenants': 'Faol ijarachilar',
    'monthly_revenue': 'Oylik daromad',
    'pending_payments': 'Kutilayotgan to\'lovlar',
    'revenue_dynamics': 'Daromad dinamikasi',
    
    // Properties
    'add_property': 'Uy qo\'shish',
    'address': 'Manzil',
    'square_meters': 'Maydoni (m²)',
    'rooms': 'Xonalar soni',
    'rent_price': 'Ijara narxi',
    'edit': 'Tahrirlash',
    'delete': 'O\'chirish',
    'save': 'Saqlash',
    'cancel': 'Bekor qilish',
    
    // Tenants
    'add_tenant': 'Ijarachi qo\'shish',
    'first_name': 'Ism',
    'last_name': 'Familiya',
    'middle_name': 'Otasining ismi',
    'passport_number': 'Pasport raqami',
    'phone': 'Telefon',
    'rent_amount': 'Ijara summasi',
    'start_date': 'Boshlangan sana',
    'end_date': 'Tugash sanasi',
    'select_property': 'Uyni tanlang',
    'details': 'Batafsil',
    
    // Payments
    'paid': 'To\'landi',
    'unpaid': 'To\'lanmadi',
    'partial': 'Qisman to\'landi',
    'payment_status': 'To\'lov holati',
    'due_date': 'To\'lov sanasi',
    'paid_date': 'To\'langan sana',
    'amount': 'Summa',
    'paid_amount': 'To\'langan summa',
    'mark_as_paid': 'To\'landi deb belgilash',
    'mark_as_partial': 'Qisman to\'landi',
    'enter_amount': 'Summani kiriting',
    
    // Notifications
    'payment_due_soon': 'To\'lov muddati yaqinlashmoqda',
    'days_left': 'kun qoldi',
    'confirm': 'Tasdiqlash',
    'mark_as_read': 'O\'qildi deb belgilash',
    
    // Common
    'currency': 'Valyuta',
    'date': 'Sana',
    'status': 'Holat',
    'actions': 'Amallar',
    'no_data': 'Ma\'lumot topilmadi',
    'loading': 'Yuklanmoqda...',
    'error': 'Xatolik yuz berdi',
    'success': 'Muvaffaqiyatli bajarildi',
    'required': 'Majburiy maydon',
    'invalid_format': 'Noto\'g\'ri format',
  },
  ru: {
    // Navigation and common
    'brand_name': 'ijaraNazorat',
    'login': 'Войти',
    'logout': 'Выйти',
    'dashboard': 'Панель управления',
    'dark_mode': 'Тёмный режим',
    'light_mode': 'Светлый режим',
    
    // Landing page
    'hero_title': 'Покончите с проблемами, всё под вашим контролем!',
    'hero_subtitle': 'Управляйте арендной недвижимостью профессионально и максимизируйте свой доход',
    'start_free': 'Начать бесплатно',
    'learn_more': 'Подробнее',
    'our_achievements': 'Наши достижения',
    'managed_properties': 'Управляемых домов',
    'active_tenants': 'Активных арендаторов',
    'monthly_income': 'Месячный доход',
    'customer_satisfaction': 'Удовлетворённость клиентов',
    'why_choose_us': 'Почему выбирают нас?',
    'secure_data': 'Безопасные данные',
    'secure_data_desc': 'Все ваши данные зашифрованы и хранятся на безопасном сервере',
    'auto_reminders': 'Автоматические напоминания',
    'auto_reminders_desc': 'Автоматические напоминания о сроках платежей и важных событиях',
    'detailed_reports': 'Подробные отчёты',
    'detailed_reports_desc': 'Подробные графические и текстовые отчёты по доходам и расходам',
    
    // Authentication
    'login_title': 'Вход в систему',
    'login_subtitle': 'Введите номер телефона и подтвердите через SMS',
    'phone_number': 'Номер телефона',
    'sms_code': 'Введите SMS код',
    'send_sms': 'Отправить SMS',
    'back': 'Назад',
    'verify': 'Подтвердить',
    
    // Dashboard
    'overview': 'Обзор',
    'properties': 'Недвижимость',
    'tenants': 'Арендаторы',
    'payments': 'Платежи',
    'notifications': 'Уведомления',
    'total_properties': 'Всего недвижимости',
    'total_tenants': 'Активные арендаторы',
    'monthly_revenue': 'Месячный доход',
    'pending_payments': 'Ожидаемые платежи',
    'revenue_dynamics': 'Динамика доходов',
    
    // Properties
    'add_property': 'Добавить недвижимость',
    'address': 'Адрес',
    'square_meters': 'Площадь (м²)',
    'rooms': 'Количество комнат',
    'rent_price': 'Цена аренды',
    'edit': 'Редактировать',
    'delete': 'Удалить',
    'save': 'Сохранить',
    'cancel': 'Отменить',
    
    // Tenants
    'add_tenant': 'Добавить арендатора',
    'first_name': 'Имя',
    'last_name': 'Фамилия',
    'middle_name': 'Отчество',
    'passport_number': 'Номер паспорта',
    'phone': 'Телефон',
    'rent_amount': 'Сумма аренды',
    'start_date': 'Дата начала',
    'end_date': 'Дата окончания',
    'select_property': 'Выберите недвижимость',
    'details': 'Подробнее',
    
    // Payments
    'paid': 'Оплачено',
    'unpaid': 'Не оплачено',
    'partial': 'Частично оплачено',
    'payment_status': 'Статус платежа',
    'due_date': 'Срок платежа',
    'paid_date': 'Дата оплаты',
    'amount': 'Сумма',
    'paid_amount': 'Оплаченная сумма',
    'mark_as_paid': 'Отметить как оплаченный',
    'mark_as_partial': 'Частично оплачено',
    'enter_amount': 'Введите сумму',
    
    // Notifications
    'payment_due_soon': 'Приближается срок платежа',
    'days_left': 'дней осталось',
    'confirm': 'Подтвердить',
    'mark_as_read': 'Отметить как прочитанное',
    
    // Common
    'currency': 'Валюта',
    'date': 'Дата',
    'status': 'Статус',
    'actions': 'Действия',
    'no_data': 'Данные не найдены',
    'loading': 'Загрузка...',
    'error': 'Произошла ошибка',
    'success': 'Успешно выполнено',
    'required': 'Обязательное поле',
    'invalid_format': 'Неверный формат',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('uz');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language | null;
    if (savedLanguage && (savedLanguage === 'uz' || savedLanguage === 'ru')) {
      setLanguageState(savedLanguage);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations[typeof language]] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
