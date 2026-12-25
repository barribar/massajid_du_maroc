export type Locale = 'fr' | 'ar';

export interface Translations {
  siteTitle: string;
  siteSubtitle: string;
  nav: {
    home: string;
    regions: string;
    provinces: string;
    prefectures: string;
    masjids: string;
    images: string;
    admin: string;
  };
  search: {
    placeholder: string;
    button: string;
    resultsTitle: string;
    noResults: string;
    searching: string;
    clear: string;
    totalFound: string;
  };
  breadcrumbs: {
    home: string;
    regions: string;
    provinces: string;
    prefectures: string;
    masjids: string;
  };
  counts: {
    provinces: string;
    prefectures: string;
    masjids: string;
    images: string;
  };
  details: {
    viewDetails: string;
    district: string;
    address: string;
    comments: string;
    location: string;
    openInGoogleMaps: string;
    photos: string;
    gallery: string;
    noComments: string;
    noAddress: string;
    coordinates: string;
    externalLinks: string;
    facebookNote: string;
    wikipedia: string;
  };
  lightbox: {
    previous: string;
    next: string;
    close: string;
    counter: string;
    mainPhoto: string;
  };
  admin: {
    title: string;
    subtitle: string;
    login: string;
    logout: string;
    username: string;
    password: string;
    loginButton: string;
    dashboard: string;
    regions: string;
    provinces: string;
    prefectures: string;
    masjids: string;
    images: string;
    addNew: string;
    edit: string;
    delete: string;
    cancel: string;
    save: string;
    actions: string;
    confirmDeleteTitle: string;
    confirmDeleteMessage: string;
    hasChildrenWarning: string;
    cannotDeleteWithChildren: string;
    deployButton: string;
    deployModalTitle: string;
    deployModalMessage: string;
    deployConfirm: string;
    deploying: string;
    deploySuccess: string;
    deployError: string;
    preview: string;
    imagePreview: string;
    mapPreview: string;
  };
  common: {
    loading: string;
    error: string;
    notFound: string;
    back: string;
    all: string;
    noItems: string;
    filterByRegion: string;
    filterByProvince: string;
    previousPage: string;
    nextPage: string;
    page: string;
    of: string;
    imagesModalTitle: string;
    imagesModalSubtitle: string;
    imagesSearchPlaceholder: string;
    openMasjid: string;
    close: string;
  };
}

export const translations: Record<Locale, Translations> = {
  fr: {
    siteTitle: 'Massajid du Maroc',
    siteSubtitle: 'Patrimoine architectural et spirituel des mosquées du Royaume',
    nav: {
      home: 'Accueil',
      regions: 'Régions',
      provinces: 'Provinces',
      prefectures: 'Préfectures',
      masjids: 'Massjids',
      images: 'Images',
      admin: 'Administration',
    },
    search: {
      placeholder: 'Rechercher par nom, quartier ou adresse...',
      button: 'Rechercher',
      resultsTitle: 'Résultats de recherche',
      noResults: 'Aucune mosquée trouvée',
      searching: 'Recherche en cours...',
      clear: 'Effacer',
      totalFound: 'mosquée(s) trouvée(s)',
    },
    breadcrumbs: {
      home: 'Accueil',
      regions: 'Régions',
      provinces: 'Provinces',
      prefectures: 'Préfectures',
      masjids: 'Massjids',
    },
    counts: {
      provinces: 'provinces',
      prefectures: 'préfectures',
      masjids: 'massjids',
      images: 'photos',
    },
    details: {
      viewDetails: 'Consulter la fiche',
      district: 'Quartier',
      address: 'Adresse',
      comments: 'Historique & Informations',
      location: 'Localisation géographique',
      openInGoogleMaps: 'Ouvrir dans Google Maps',
      photos: 'Galerie photographique',
      gallery: 'Toutes les photos',
      noComments: 'Aucune information historique renseignée.',
      noAddress: 'Adresse non spécifiée',
      coordinates: 'Coordonnées GPS',
      externalLinks: 'Liens externes',
      facebookNote: 'Note de présentation Facebook',
      wikipedia: 'Article Wikipédia',
    },
    lightbox: {
      previous: 'Précédent',
      next: 'Suivant',
      close: 'Fermer',
      counter: 'sur',
      mainPhoto: 'Photo principale',
    },
    admin: {
      title: 'Gestion des Massajid',
      subtitle: 'Administration du référentiel des mosquées',
      login: 'Connexion Administrateur',
      logout: 'Déconnexion',
      username: "Nom d'utilisateur",
      password: 'Mot de passe',
      loginButton: 'Se connecter',
      dashboard: 'Tableau de bord',
      regions: 'Régions',
      provinces: 'Provinces',
      prefectures: 'Préfectures',
      masjids: 'Massjids',
      images: 'Images & Photos',
      addNew: 'Ajouter',
      edit: 'Modifier',
      delete: 'Supprimer',
      cancel: 'Annuler',
      save: 'Enregistrer',
      actions: 'Actions',
      confirmDeleteTitle: 'Confirmer la suppression',
      confirmDeleteMessage: 'Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.',
      hasChildrenWarning: 'Attention : cet enregistrement contient des éléments enfants associés.',
      cannotDeleteWithChildren: 'Veuillez d’abord supprimer ou réassigner les éléments dépendants.',
      deployButton: 'Déployer la base sur GitHub',
      deployModalTitle: 'Déploiement GitHub',
      deployModalMessage: 'Vous allez téléverser la version actuelle de la base massajid.db vers le dépôt GitHub configuré. Confirmez-vous ?',
      deployConfirm: 'Confirmer le déploiement',
      deploying: 'Déploiement en cours...',
      deploySuccess: 'Base déployée avec succès sur GitHub !',
      deployError: 'Échec du déploiement.',
      preview: 'Aperçu',
      imagePreview: "Aperçu de l'image GitHub",
      mapPreview: 'Aperçu des coordonnées GPS',
    },
    common: {
      loading: 'Chargement...',
      error: 'Une erreur est survenue',
      notFound: 'Élément introuvable',
      back: 'Retour',
      all: 'Tous',
      noItems: 'Aucun élément enregistré dans cette section.',
      filterByRegion: 'Filtrer par région',
      filterByProvince: 'Filtrer par province',
      previousPage: 'Précédent',
      nextPage: 'Suivant',
      page: 'Page',
      of: 'sur',
      imagesModalTitle: 'Galerie photographique des Massajid',
      imagesModalSubtitle: 'Archives visuelles issues des mosquées du Royaume',
      imagesSearchPlaceholder: 'Filtrer par mosquée ou quartier...',
      openMasjid: 'Voir la fiche du massjid',
      close: 'Fermer',
    },
  },
  ar: {
    siteTitle: 'مساجد المغرب',
    siteSubtitle: 'التراث المعماري والروحي لمساجد المملكة المغربية الشريفة',
    nav: {
      home: 'الرئيسية',
      regions: 'الجهات',
      provinces: 'الأقاليم والعمالات',
      prefectures: 'الدوائر والعمالات',
      masjids: 'المساجد',
      images: 'الصور',
      admin: 'لوحة التحكم',
    },
    search: {
      placeholder: 'البحث بالاسم، الحي أو العنوان...',
      button: 'بحث',
      resultsTitle: 'نتائج البحث',
      noResults: 'لم يتم العثور على أي مسجد',
      searching: 'جاري البحث...',
      clear: 'مسح',
      totalFound: 'مسجد تم العثور عليه',
    },
    breadcrumbs: {
      home: 'الرئيسية',
      regions: 'الجهات',
      provinces: 'الأقاليم',
      prefectures: 'العمالات',
      masjids: 'المساجد',
    },
    counts: {
      provinces: 'أقاليم وعمالات',
      prefectures: 'دوائر',
      masjids: 'مساجد',
      images: 'صور',
    },
    details: {
      viewDetails: 'عرض التفاصيل',
      district: 'الحي',
      address: 'العنوان',
      comments: 'نبذة تاريخية ومعلومات',
      location: 'الموقع الجغرافي',
      openInGoogleMaps: 'فتح في خرائط جوجل',
      photos: 'معرض الصور',
      gallery: 'جميع الصور',
      noComments: 'لا توجد معلومات تاريخية مسجلة.',
      noAddress: 'العنوان غير محدد',
      coordinates: 'إحداثيات GPS',
      externalLinks: 'روابط خارجية',
      facebookNote: 'منشور فيسبوك التوثيقي',
      wikipedia: 'مقال ويكيبيديا',
    },
    lightbox: {
      previous: 'السابق',
      next: 'التالي',
      close: 'إغلاق',
      counter: 'من',
      mainPhoto: 'الصورة الرئيسية',
    },
    admin: {
      title: 'إدارة المساجد',
      subtitle: 'لوحة تحكم وإدارة قاعدة بيانات المساجد',
      login: 'تسجيل دخول المشرف',
      logout: 'تسجيل الخروج',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      loginButton: 'تسجيل الدخول',
      dashboard: 'لوحة الإحصائيات',
      regions: 'الجهات',
      provinces: 'الأقاليم والعمالات',
      prefectures: 'الدوائر والعمالات',
      masjids: 'المساجد',
      images: 'الصور',
      addNew: 'إضافة جديد',
      edit: 'تعديل',
      delete: 'حذف',
      cancel: 'إلغاء',
      save: 'حفظ',
      actions: 'إجراءات',
      confirmDeleteTitle: 'تأكيد الحذف',
      confirmDeleteMessage: 'هل أنت متأكد من رغبتك في حذف هذا العنصر؟ لا يمكن التراجع عن هذا الإجراء.',
      hasChildrenWarning: 'تنبيه: يحتوي هذا العنصر على سجلات فرعية مرتبطة به.',
      cannotDeleteWithChildren: 'يرجى حذف أو إعادة تعيين السجلات التابعة أولاً.',
      deployButton: 'نشر وتحديث القاعدة على GitHub',
      deployModalTitle: 'النشر على GitHub',
      deployModalMessage: 'سيتم رفع النسخة المحدثة من قاعدة البيانات massajid.db إلى مستودع GitHub. هل تؤكد المتابعة؟',
      deployConfirm: 'تأكيد النشر',
      deploying: 'جاري النشر على GitHub...',
      deploySuccess: 'تم نشر قاعدة البيانات بنجاح على GitHub!',
      deployError: 'فشل النشر على GitHub.',
      preview: 'معاينة',
      imagePreview: 'معاينة الصورة من GitHub',
      mapPreview: 'معاينة إحداثيات الخريطة',
    },
    common: {
      loading: 'جاري التحميل...',
      error: 'حدث خطأ غير متوقع',
      notFound: 'العنصر غير موجود',
      back: 'رجوع',
      all: 'الكل',
      noItems: 'لا توجد عناصر مسجلة في هذا القسم.',
      filterByRegion: 'تصفية حسب الجهة',
      filterByProvince: 'تصفية حسب الإقليم',
      previousPage: 'السابق',
      nextPage: 'التالي',
      page: 'صفحة',
      of: 'من',
      imagesModalTitle: 'المعرض الفوتوغرافي للمساجد',
      imagesModalSubtitle: 'أرشيف الصور الفوتوغرافية لمساجد المملكة',
      imagesSearchPlaceholder: 'تصفية حسب اسم المسجد أو الحي...',
      openMasjid: 'عرض بطاقة المسجد',
      close: 'إغلاق',
    },
  },
};

/**
 * Intelligent helper to display entity names according to current locale
 * with smart fallback
 */
export function getDisplayName(
  item: { nomFr?: string | null; nomAr?: string | null } | null | undefined,
  locale: Locale
): string {
  if (!item) return '';
  if (locale === 'ar') {
    return (item.nomAr && item.nomAr.trim()) || item.nomFr || '';
  }
  return (item.nomFr && item.nomFr.trim()) || item.nomAr || '';
}

/**
 * Get opposite name for secondary/subtitle display
 */
export function getSecondaryName(
  item: { nomFr?: string | null; nomAr?: string | null } | null | undefined,
  locale: Locale
): string {
  if (!item) return '';
  if (locale === 'ar') {
    return item.nomFr || '';
  }
  return item.nomAr || '';
}

/**
 * Text direction based on locale
 */
export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
