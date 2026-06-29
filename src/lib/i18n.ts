// Lightweight i18n. Somali default. English + Arabic (RTL) supported.
import { createContext, useContext } from "react";

export type Lang = "so" | "en" | "ar";

export const LANG_LABEL: Record<Lang, string> = {
  so: "Soomaali",
  en: "English",
  ar: "العربية",
};

export const RTL_LANGS: Lang[] = ["ar"];

type Dict = Record<string, string>;

export const translations: Record<Lang, Dict> = {
  so: {
    brand: "Prime Health Consult",
    tagline: "Daryeel naxariis leh, caafimaad fiican.",
    navHome: "Bogga Hore",
    navApply: "Codso",
    navAdmin: "Maamulka",
    heroBadge: "Codsi Iskaashi Dhakhtar",
    heroTitle: "Ku biir shabakadda dhakhaatiirta Prime Health Consult",
    heroSub:
      "Buuxi codsiga online-ka ah, saxiix heshiiska iskaashiga, oo bilow inaad bixiso la-talinta caafimaad ee internetka.",
    heroCta: "Bilow Codsiga",
    heroLearn: "Wax Badan Baro",
    why1Title: "Bulsho Caalami ah",
    why1: "Ku xidho bukaano ka kala yimid Soomaaliya iyo dunida oo dhan.",
    why2Title: "Jadwal Dabacsan",
    why2: "Bixi la-talinno online ah waqti kasta oo kuu habboon.",
    why3Title: "Lacag Iyo Ammaan",
    why3: "Nidaam lacag bixin xog-sir leh oo si toos ah lagaaga lacag siiyo.",
    sectionApplyTitle: "Codsiga Iskaashiga Dhakhtarka",
    sectionApplySub:
      "Fadlan buuxi xogtaada sax ah. Ka dib markaad gudbiso, waxaad si toos ah ugu gudbi doontaa WhatsApp si aad u soo dirto dukumiintigaaga.",
    step1: "Xogta Shakhsiyeed",
    step2: "Xirfadda iyo Khibradda",
    step3: "Adeegyada & Luqadaha",
    step4: "Heshiiska & Saxiixa",
    fullName: "Magaca Buuxa",
    professionalName: "Magaca Xirfadeed (Tus. Dr. Cali)",
    specialty: "Takhasus",
    qualification: "Shahaadooyinka",
    experience: "Sannado Khibrad",
    country: "Dalka",
    phone: "Lambarka Taleefanka",
    whatsapp: "Lambarka WhatsApp",
    email: "Iimaylka",
    biography: "Taariikh Nololeed Kooban",
    languages: "Luqadaha aad ku hadasho",
    services: "Adeegyada La-talinta",
    medicalLicense: "Lambarka Liisanka Caafimaad (ikhtiyaari)",
    medicalCouncil: "Golaha Caafimaadka (ikhtiyaari)",
    next: "Xiga",
    back: "Dib",
    submit: "Gudbi Codsiga",
    required: "Waa loo baahan yahay",
    invalidEmail: "Iimayl sax ah ku qor",
    invalidPhone: "Lambar taleefan sax ah ku qor",
    chooseAtLeastOne: "Xulo ugu yaraan hal",
    agreementTitle: "Heshiiska Iskaashiga",
    agreementIntro:
      "Markaad saxiixdo, waxaad ogolaanaysaa shuruudaha hoos ku qoran ee iskaashiga Prime Health Consult:",
    a1: "Waxaan xaqiijinayaa in dhammaan macluumaadka aan bixiyay ay yihiin run iyo kuwa la xaqiijin karo.",
    a2: "Waxaan ogolahay inaan u adeego bukaanada anigoo raacaya halbeegyada anshax-marinta caafimaadka.",
    a3: "Waxaan oggolahay in macluumaadkayga la dhigo bogga internetka ee Prime Health Consult marka la oggolaado.",
    a4: "Waxaan ogolahay shuruudaha lacag bixinta iyo siyaasada xog-sirta.",
    acceptPolicies: "Waan akhriyay oo waan ogolahay siyaasadda iyo shuruudaha.",
    acceptAgreement: "Waan ogolahay heshiiska iskaashiga.",
    signatureTitle: "Saxiix Dijital",
    signatureHint: "Saxiix sanduuqa hoose adigoo isticmaalaya farta ama mouse-ka.",
    clear: "Tirtir",
    submitting: "Waa la gudbinayaa…",
    successTitle: "Codsigaagii waa la helay!",
    successSub:
      "Waxaa lagugu wareejin doonaa WhatsApp si aad u soo dirto dukumiintigaaga.",
    yourAppId: "Lambarka Codsigaaga",
    openWhatsapp: "Fur WhatsApp Hadda",
    docsNeededTitle: "Dukumiintida lagaa rabo (WhatsApp kaliya):",
    doc1: "Sawir Xirfadeed",
    doc2: "Shahaadada Caafimaadka",
    doc3: "Liisanka Caafimaadka (haddii la heli karo)",
    doc4: "Shahaadooyinka kale",
    doc5: "CV / Resume",
    doc6: "Aqoonsiga Qaranka ama Baasaboor",
    waMessageReq:
      "Salaan! Waxaan ku soo gudbiyay codsi iskaashi dhakhtar Prime Health Consult.",
    waMessageDocs:
      "Fadlan ii sheeg sida aan ugu soo diro dukumiintigayga: sawir xirfadeed, shahaado caafimaad, liisan caafimaad (haddii la heli karo), shahaadooyin, CV, iyo aqoonsi qaran/baasaboor.",
    adminTitle: "Dashboard-ka Maamulka",
    adminLogin: "Gal Maamulka",
    adminEmail: "Iimaylka maamulaha",
    adminPassword: "Furaha sirta ah",
    login: "Gal",
    logout: "Ka bax",
    search: "Raadi…",
    filterAll: "Dhammaan",
    filterPending: "Sugaya",
    filterApproved: "La oggolaaday",
    filterRejected: "La diiday",
    filterNeedsInfo: "Macluumaad dheeri ah",
    approve: "Oggolow",
    reject: "Diid",
    requestInfo: "Codso macluumaad",
    viewDetails: "Eeg faahfaahin",
    close: "Xidh",
    noApps: "Wax codsi ah ma jiraan weli.",
    invalidLogin: "Iimaylka ama furaha qaldan.",
    backHome: "Ku noqo bogga hore",
    docsApprovedTitle: "Dhakhaatiirta La Oggolaaday",
    docsApprovedSub: "Profile-yada dhakhaatiirta ee ka muuqday bogga shacabka.",
    noDocs: "Ma jiraan dhakhaatiir la oggolaaday weli.",
    countryPlaceholder: "Tus. Soomaaliya",
    biographyPlaceholder:
      "Ku qor faahfaahin kooban oo ku saabsan khibradaada xirfadeed…",
    addItem: "Ku dar",
    typeAndEnter: "Ku qor oo riix Enter",
    privacyNote:
      "Macluumaadkaaga waxa lagu kaydiyay si ammaan ah Cloud Firestore. Dukumiinti lama soo geliyo website-ka.",
    poweredBy: "Prime Health Consult © 2025",
    redirecting: "Waa la wareejinayaa WhatsApp…",
    appIdLabel: "Lambar Codsi",
    statusLabel: "Xaalad",
    dateLabel: "Taariikh",
    noteLabel: "Qoraal maamule",
    enterNote: "Geli qoraal (ikhtiyaari)…",
    confirm: "Xaqiiji",

    // Agreement step
    agreementStepTitle: "Heshiiska Iskaashiga Dhakhtarka",
    agreementStepSub:
      "Fadlan dooro luqaddaada, akhri heshiiska oo dhan, dabadeed saxiix.",
    chooseLanguage: "Dooro luqaddaada",
    scrollToEnd: "Fadlan hoos u rog si aad u akhrido heshiiska oo dhan",
    scrolledComplete: "Waad dhamaystirtay akhrinta ✓",
    chkReadUnderstood: "Waan akhriyay oo waan fahmay heshiiska.",
    chkAgreePolicies: "Waan ogolahay siyaasadaha Prime Health Consult.",
    chkConfirmAccurate:
      "Waxaan xaqiijinayaa in dhammaan macluumaadka aan bixinayo ay yihiin run.",
    signatureMethod: "Habka saxiixa",
    typeSignature: "Ku qor magacaaga",
    drawSignature: "Saxiix farta",
    typeFullNameHere: "Ku qor magacaaga buuxa…",
    acceptContinue: "Aqbal & Sii wad",
    agreementSavedTitle: "Heshiiskii waa la kaydiyay",
    agreementSavedSub: "Hadda buuxi foomka diiwaangelinta.",

    // Doc verification (admin)
    docVerificationTitle: "Xaqiijinta Dukumiintiyada",
    docVerificationSub:
      "Hubi in dhammaan dukumiintiyada WhatsApp laga helay ka hor inta aan la oggolaan.",
    docsReceivedYes: "Dukumiintiyada waa la helay",
    docsReceivedNo: "Wali lama helin",
    approveDisabledHint:
      "Batoonka Oggolow waa la xidhay ilaa aad calaamadiso 'Dukumiintiyada waa la helay'.",
    saveDocVerification: "Kaydi xaqiijinta",
    verifiedBy: "Waxaa xaqiijiyay",
    verifiedAt: "Waqtiga xaqiijinta",
    approvedBy: "Waxaa oggolaaday",
    approvedAt: "Waqtiga oggolaanshaha",

    // Profile sync
    profilePublishing: "Profile-ka waa la daabacayaa…",
    profilePublishingHint:
      "Waxaan ku xidhayaa profile-kaaga bogga rasmiga ah ee Prime Health Consult. Tani waxay qaadan kartaa daqiiqado yar.",
    profilePublished: "Profile-ka waa la daabacay",
    profilePublishFailed:
      "Codsigaagii waa la oggolaaday. Profile-kaaga guud weli waa la daabacayaa. Fadlan dib u hubi daqiiqado yar dabadeed.",
    refreshProfileStatus: "Cusboonaysii xaaladda profile-ka",
    checkingProfile: "Waa la hubinayaa…",
    lastChecked: "Marka u dambeysay ee la hubiyay",
    openingProfile: "Waa la furayaa profile-ka…",

    // Approval (Step 3) page
    approvedHeadline: "🎉 Hambalyo!",
    approvedSub: "Codsigaagii waa la oggolaaday.",
    approvedWelcome: "Ku soo dhowow Prime Health Consult.",
    approvedPublished:
      "Profilekaaga xirfadeed waxa si guul leh loogu daabacay barteena rasmiga ah ee caafimaadka.",
    visitWebsite: "Booqo Prime Health Consult",
    viewMyProfile: "Eeg Profile-kayga Guud",
    profileSyncingNote:
      "Haddii profile-kaaga uu wali isku xidhmayo, waxaa lagu wareejin doonaa bogga rasmiga ah.",
    waConfirmTitle: "Fariimaha xaqiijinta WhatsApp",
    waConfirmSub:
      "Waxaan kuu dirnay fariin xaqiijin ah lambarka WhatsApp ee aad diiwaangelisay.",
    sendConfirmAgain: "Dib u dir fariinta WhatsApp",
    statusCheckTitle: "Eeg xaalada codsigaaga",
    statusCheckSub:
      "Geli lambarka codsigaaga si aad u aragto xaaladda iyo profile-kaaga.",
    checkStatus: "Eeg xaalada",
    notFound: "Lama helin codsi ku saabsan lambarkan.",
    waConfirmMessageBody: `🎉 Hambalyo!
Codsigaagii waxa la oggolaaday — ku soo dhowow Prime Health Consult.
Profilekaaga xirfadeed waxa si guul leh loogu daabacay barteena rasmiga ah.

🌐 Bogga rasmiga ah: https://prime-health-consultation.pages.dev/#/`,

    // Full Somali agreement
    agreementBody: `HESHIISKA ISKAASHIGA DHAKHTARKA — PRIME HEALTH CONSULT

1. HORDHAC
Heshiiskan waxa lagu sameeyay Prime Health Consult ("Shirkadda") iyo Dhakhtarka codsanaya ("Dhakhtarka"). Markaad saxiixdo heshiiskan, waxaad ogolaanaysaa shuruudaha hoos ku qoran.

2. ADEEGYADA
Dhakhtarku waxa uu siin doonaa la-talinno caafimaad oo online ah bukaanada Prime Health Consult, oo ay ku jiraan la-talinta hore, kormeerka, iyo soo-celinta dawooyinka marka loo baahdo.

3. SHATIYADA & XIRFADDA
Dhakhtarku waa inuu haystaa shati caafimaad oo ansax ah iyo aqoon xirfadeed la xaqiijin karo. Dhakhtarku waxa uu ogol yahay inuu raaco anshax-marinta xirfadda caafimaadka.

4. ASTURAALKA BUKAANKA
Dhakhtarku waa inuu ilaaliyaa xog-sirta bukaanka iyo macluumaadka caafimaadka si waafaqsan sharciyada caalamiga ah ee asturnaanta (sida HIPAA & GDPR).

5. LACAG BIXINTA
Prime Health Consult waxa ay siin doontaa Dhakhtarka boqolkiiba lagu heshiiyay kasta oo la-talin la qabto. Lacagaha waxa la bixin doonaa bishiiba mar.

6. TAYADA ADEEGGA
Dhakhtarku waa inuu siiyaa adeeg tayo sare leh, ku jawaabo bukaanka waqti ku habboon, oo uu ka qayb-galo kormeerka tayada ee Shirkadda.

7. XADIDAADAHA
Dhakhtarku ma kala bixin karo macluumaadka bukaanka cid kale. Dhakhtarku ma isticmaali karo summada Prime Health Consult dibadda heshiiskan.

8. JOOJINTA
Labada dhinacba waxa ay ku joojin karaan heshiiska ogeysiis 30 maalmood ah. Joojinta isla markiiba waa suurta-gal haddii la jabiyo shuruudaha aasaasiga ah.

9. MAS'UULIYADDA
Dhakhtarku wuxuu si gaar ah u qabaa mas'uuliyadda xirfadeed ee ka soo baxda la-talintiisa. Prime Health Consult ma qaadi karto mas'uuliyadda khaladaadka caafimaad ee dhakhtarka.

10. SHARCIGA HOGAANSAN
Heshiiskan waxa lagu sharxay sharciyada caalamiga ah iyo sharciyada Indonesia, halkaas oo Prime Health Consult ku xidhan tahay.

11. OGOLAANSHAHA OO DHAN
Markaad saxiixdo heshiiskan, waxaad caddaynaysaa inaad akhriday, fahantay, oo aad ogolaatay dhammaan shuruudaha.`,
  },
  en: {
    brand: "Prime Health Consult",
    tagline: "Compassionate care, better health.",
    navHome: "Home",
    navApply: "Apply",
    navAdmin: "Admin",
    heroBadge: "Doctor Partnership Application",
    heroTitle: "Join the Prime Health Consult doctor network",
    heroSub:
      "Complete the online application, sign the partnership agreement, and start providing online consultations.",
    heroCta: "Start Application",
    heroLearn: "Learn More",
    why1Title: "Global Community",
    why1: "Connect with patients from Somalia and around the world.",
    why2Title: "Flexible Schedule",
    why2: "Provide online consultations on a schedule that suits you.",
    why3Title: "Secure Payments",
    why3: "Encrypted payouts delivered directly to your account.",
    sectionApplyTitle: "Doctor Partnership Application",
    sectionApplySub:
      "Please fill in your details accurately. After you submit, you will be redirected to WhatsApp to send your documents.",
    step1: "Personal Info",
    step2: "Profession & Experience",
    step3: "Services & Languages",
    step4: "Agreement & Signature",
    fullName: "Full Name",
    professionalName: "Professional Name (e.g. Dr. Ali)",
    specialty: "Specialty",
    qualification: "Qualification",
    experience: "Years of Experience",
    country: "Country",
    phone: "Phone Number",
    whatsapp: "WhatsApp Number",
    email: "Email",
    biography: "Short Biography",
    languages: "Languages Spoken",
    services: "Consultation Services",
    medicalLicense: "Medical License Number (optional)",
    medicalCouncil: "Medical Council (optional)",
    next: "Next",
    back: "Back",
    submit: "Submit Application",
    required: "Required",
    invalidEmail: "Enter a valid email",
    invalidPhone: "Enter a valid phone number",
    chooseAtLeastOne: "Choose at least one",
    agreementTitle: "Partnership Agreement",
    agreementIntro:
      "By signing, you agree to the following Prime Health Consult partnership terms:",
    a1: "I confirm that all information I have provided is true and verifiable.",
    a2: "I agree to serve patients while following all medical-ethics standards.",
    a3: "I consent to my profile being published on the Prime Health Consult website upon approval.",
    a4: "I agree to the payment terms and privacy policy.",
    acceptPolicies: "I have read and accept the policies and terms.",
    acceptAgreement: "I accept the partnership agreement.",
    signatureTitle: "Digital Signature",
    signatureHint: "Sign in the box below using your finger or mouse.",
    clear: "Clear",
    submitting: "Submitting…",
    successTitle: "Your application has been received!",
    successSub: "You will be redirected to WhatsApp to send your documents.",
    yourAppId: "Your Application ID",
    openWhatsapp: "Open WhatsApp Now",
    docsNeededTitle: "Required documents (WhatsApp only):",
    doc1: "Professional Photo",
    doc2: "Medical Degree",
    doc3: "Medical License (if applicable)",
    doc4: "Certificates",
    doc5: "CV / Resume",
    doc6: "National ID or Passport",
    waMessageReq:
      "Hello! I have submitted a doctor partnership application to Prime Health Consult.",
    waMessageDocs:
      "Please advise me how to send my documents: professional photo, medical degree, medical license (if applicable), certificates, CV, and national ID/passport.",
    adminTitle: "Admin Dashboard",
    adminLogin: "Admin Login",
    adminEmail: "Admin email",
    adminPassword: "Password",
    login: "Login",
    logout: "Logout",
    search: "Search…",
    filterAll: "All",
    filterPending: "Pending",
    filterApproved: "Approved",
    filterRejected: "Rejected",
    filterNeedsInfo: "Needs info",
    approve: "Approve",
    reject: "Reject",
    requestInfo: "Request info",
    viewDetails: "View details",
    close: "Close",
    noApps: "No applications yet.",
    invalidLogin: "Invalid email or password.",
    backHome: "Back to home",
    docsApprovedTitle: "Approved Doctors",
    docsApprovedSub: "Public doctor profiles featured on the website.",
    noDocs: "No approved doctors yet.",
    countryPlaceholder: "e.g. Somalia",
    biographyPlaceholder: "Write a short summary of your professional background…",
    addItem: "Add",
    typeAndEnter: "Type and press Enter",
    privacyNote:
      "Your data is stored securely on Cloud Firestore. Documents are NOT uploaded through the website.",
    poweredBy: "Prime Health Consult © 2025",
    redirecting: "Redirecting to WhatsApp…",
    appIdLabel: "Application ID",
    statusLabel: "Status",
    dateLabel: "Date",
    noteLabel: "Admin note",
    enterNote: "Enter a note (optional)…",
    confirm: "Confirm",

    // Agreement step
    agreementStepTitle: "Doctor Partnership Agreement",
    agreementStepSub:
      "Please select your language, read the full agreement, then sign.",
    chooseLanguage: "Select your language",
    scrollToEnd: "Please scroll down to read the complete agreement",
    scrolledComplete: "You have finished reading ✓",
    chkReadUnderstood: "I have read and understood the agreement.",
    chkAgreePolicies: "I agree to Prime Health Consult policies.",
    chkConfirmAccurate:
      "I confirm that all submitted information is accurate.",
    signatureMethod: "Signature method",
    typeSignature: "Type your name",
    drawSignature: "Draw signature",
    typeFullNameHere: "Type your full name…",
    acceptContinue: "Accept & Continue",
    agreementSavedTitle: "Agreement saved",
    agreementSavedSub: "Please complete the registration form.",

    // Doc verification (admin)
    docVerificationTitle: "Document Verification",
    docVerificationSub:
      "Confirm all WhatsApp documents have been received before approving.",
    docsReceivedYes: "Documents received",
    docsReceivedNo: "Not yet received",
    approveDisabledHint:
      "Approve is disabled until you mark 'Documents Received = Yes'.",
    saveDocVerification: "Save verification",
    verifiedBy: "Verified by",
    verifiedAt: "Verified at",
    approvedBy: "Approved by",
    approvedAt: "Approved at",

    // Profile sync
    profilePublishing: "Profile Publishing…",
    profilePublishingHint:
      "We're synchronising your profile with the official Prime Health Consult website. This may take a few minutes.",
    profilePublished: "Profile Published",
    profilePublishFailed:
      "Your application has been approved. Your public profile is still being published. Please check again in a few minutes.",
    refreshProfileStatus: "Refresh Profile Status",
    checkingProfile: "Checking…",
    lastChecked: "Last checked",
    openingProfile: "Opening profile…",

    // Approval (Step 3) page
    approvedHeadline: "🎉 Congratulations!",
    approvedSub: "Your application has been approved.",
    approvedWelcome: "Welcome to Prime Health Consult.",
    approvedPublished:
      "Your professional profile has been successfully published on our official healthcare platform.",
    visitWebsite: "Visit Prime Health Consult",
    viewMyProfile: "View My Public Profile",
    profileSyncingNote:
      "If your profile is still synchronizing, you will be redirected to the official website instead.",
    waConfirmTitle: "WhatsApp confirmation",
    waConfirmSub:
      "We've sent a confirmation message to the WhatsApp number you registered.",
    sendConfirmAgain: "Resend WhatsApp confirmation",
    statusCheckTitle: "Check your application status",
    statusCheckSub:
      "Enter your Application ID to view your status and public profile.",
    checkStatus: "Check status",
    notFound: "No application found for that ID.",
    waConfirmMessageBody: `🎉 Congratulations!
Your application has been approved — welcome to Prime Health Consult.
Your professional profile has been successfully published on our official healthcare platform.

🌐 Official website: https://prime-health-consultation.pages.dev/#/`,

    // Full English agreement
    agreementBody: `DOCTOR PARTNERSHIP AGREEMENT — PRIME HEALTH CONSULT

1. INTRODUCTION
This Agreement is entered into between Prime Health Consult (the "Company") and the applying Doctor (the "Doctor"). By signing this Agreement, the Doctor accepts the terms set out below.

2. SERVICES
The Doctor will provide online medical consultations to Prime Health Consult patients, including initial consultations, follow-ups, and renewing prescriptions where appropriate and lawful.

3. LICENSES & QUALIFICATIONS
The Doctor must hold a valid medical license and verifiable professional credentials. The Doctor agrees to follow all applicable medical-ethics standards at all times.

4. PATIENT CONFIDENTIALITY
The Doctor shall protect patient confidentiality and health information in accordance with international privacy regulations (such as HIPAA and GDPR).

5. PAYMENTS
Prime Health Consult will pay the Doctor an agreed percentage per completed consultation. Payouts are processed on a monthly basis to the Doctor's verified account.

6. QUALITY OF CARE
The Doctor agrees to provide a high standard of care, respond to patients in a timely manner, and participate in the Company's quality-assurance reviews.

7. RESTRICTIONS
The Doctor shall not disclose patient information to any third party. The Doctor shall not use the Prime Health Consult brand outside of this Agreement without written consent.

8. TERMINATION
Either party may terminate this Agreement with 30 days' written notice. Immediate termination is permitted for material breach.

9. LIABILITY
The Doctor remains solely responsible for the professional medical decisions arising from their consultations. Prime Health Consult is not liable for medical errors made by the Doctor.

10. GOVERNING LAW
This Agreement is governed by applicable international regulations and the laws of Indonesia, where Prime Health Consult is registered.

11. FULL ACCEPTANCE
By signing this Agreement, you confirm that you have read, understood, and accepted all of its terms.`,
  },
  ar: {
    brand: "برايم هيلث كونسلت",
    tagline: "رعاية رحيمة، صحة أفضل.",
    navHome: "الرئيسية",
    navApply: "تقديم طلب",
    navAdmin: "لوحة الإدارة",
    heroBadge: "طلب شراكة الأطباء",
    heroTitle: "انضم إلى شبكة أطباء برايم هيلث كونسلت",
    heroSub:
      "أكمل الطلب عبر الإنترنت، ووقّع اتفاقية الشراكة، وابدأ تقديم الاستشارات.",
    heroCta: "ابدأ الطلب",
    heroLearn: "اعرف المزيد",
    why1Title: "مجتمع عالمي",
    why1: "تواصل مع المرضى من الصومال ومن مختلف أنحاء العالم.",
    why2Title: "جدول مرن",
    why2: "قدّم استشارات أونلاين في الأوقات التي تناسبك.",
    why3Title: "مدفوعات آمنة",
    why3: "تحويلات مشفّرة تصل مباشرة إلى حسابك.",
    sectionApplyTitle: "طلب شراكة الأطباء",
    sectionApplySub:
      "يرجى تعبئة بياناتك بدقة. بعد الإرسال سيتم تحويلك إلى واتساب لإرسال مستنداتك.",
    step1: "المعلومات الشخصية",
    step2: "التخصص والخبرة",
    step3: "الخدمات واللغات",
    step4: "الاتفاقية والتوقيع",
    fullName: "الاسم الكامل",
    professionalName: "الاسم المهني (مثال: د. علي)",
    specialty: "التخصص",
    qualification: "المؤهلات",
    experience: "سنوات الخبرة",
    country: "الدولة",
    phone: "رقم الهاتف",
    whatsapp: "رقم واتساب",
    email: "البريد الإلكتروني",
    biography: "نبذة مختصرة",
    languages: "اللغات",
    services: "خدمات الاستشارة",
    medicalLicense: "رقم الترخيص الطبي (اختياري)",
    medicalCouncil: "المجلس الطبي (اختياري)",
    next: "التالي",
    back: "السابق",
    submit: "إرسال الطلب",
    required: "مطلوب",
    invalidEmail: "أدخل بريدًا صحيحًا",
    invalidPhone: "أدخل رقم هاتف صحيح",
    chooseAtLeastOne: "اختر عنصرًا واحدًا على الأقل",
    agreementTitle: "اتفاقية الشراكة",
    agreementIntro:
      "بالتوقيع، أنت توافق على شروط شراكة برايم هيلث كونسلت التالية:",
    a1: "أؤكد أن جميع المعلومات التي قدمتها صحيحة وقابلة للتحقق.",
    a2: "أوافق على خدمة المرضى وفق معايير أخلاقيات المهنة الطبية.",
    a3: "أوافق على نشر ملفي على موقع برايم هيلث كونسلت بعد الموافقة.",
    a4: "أوافق على شروط الدفع وسياسة الخصوصية.",
    acceptPolicies: "لقد قرأت ووافقت على السياسات والشروط.",
    acceptAgreement: "أوافق على اتفاقية الشراكة.",
    signatureTitle: "التوقيع الرقمي",
    signatureHint: "وقّع في المربع أدناه باستخدام إصبعك أو الفأرة.",
    clear: "مسح",
    submitting: "جارٍ الإرسال…",
    successTitle: "تم استلام طلبك!",
    successSub: "سيتم تحويلك إلى واتساب لإرسال مستنداتك.",
    yourAppId: "رقم الطلب",
    openWhatsapp: "فتح واتساب الآن",
    docsNeededTitle: "المستندات المطلوبة (عبر واتساب فقط):",
    doc1: "صورة احترافية",
    doc2: "شهادة الطب",
    doc3: "الترخيص الطبي (إن وُجد)",
    doc4: "الشهادات",
    doc5: "السيرة الذاتية",
    doc6: "بطاقة هوية وطنية أو جواز سفر",
    waMessageReq:
      "مرحبًا! لقد قدمت طلب شراكة طبيب إلى برايم هيلث كونسلت.",
    waMessageDocs:
      "يرجى إرشادي لإرسال مستنداتي: صورة احترافية، شهادة طب، ترخيص طبي (إن وُجد)، شهادات، سيرة ذاتية، وبطاقة هوية أو جواز سفر.",
    adminTitle: "لوحة الإدارة",
    adminLogin: "تسجيل دخول الإدارة",
    adminEmail: "بريد المسؤول",
    adminPassword: "كلمة المرور",
    login: "دخول",
    logout: "تسجيل خروج",
    search: "ابحث…",
    filterAll: "الكل",
    filterPending: "قيد المراجعة",
    filterApproved: "مقبول",
    filterRejected: "مرفوض",
    filterNeedsInfo: "بحاجة لمعلومات",
    approve: "قبول",
    reject: "رفض",
    requestInfo: "طلب معلومات",
    viewDetails: "عرض التفاصيل",
    close: "إغلاق",
    noApps: "لا توجد طلبات بعد.",
    invalidLogin: "بيانات الدخول غير صحيحة.",
    backHome: "العودة للرئيسية",
    docsApprovedTitle: "الأطباء المعتمدون",
    docsApprovedSub: "الملفات العامة للأطباء المعروضة على الموقع.",
    noDocs: "لا يوجد أطباء معتمدون بعد.",
    countryPlaceholder: "مثال: الصومال",
    biographyPlaceholder: "اكتب ملخصًا قصيرًا عن خلفيتك المهنية…",
    addItem: "إضافة",
    typeAndEnter: "اكتب واضغط Enter",
    privacyNote:
      "بياناتك محفوظة بأمان على Cloud Firestore. لا يتم رفع المستندات عبر الموقع.",
    poweredBy: "برايم هيلث كونسلت © 2025",
    redirecting: "جارٍ التحويل إلى واتساب…",
    appIdLabel: "رقم الطلب",
    statusLabel: "الحالة",
    dateLabel: "التاريخ",
    noteLabel: "ملاحظة المسؤول",
    enterNote: "أدخل ملاحظة (اختياري)…",
    confirm: "تأكيد",

    // Agreement step
    agreementStepTitle: "اتفاقية شراكة الأطباء",
    agreementStepSub:
      "يرجى اختيار لغتك، قراءة الاتفاقية كاملة، ثم التوقيع.",
    chooseLanguage: "اختر لغتك",
    scrollToEnd: "يرجى التمرير للأسفل لقراءة الاتفاقية كاملة",
    scrolledComplete: "تمت قراءة الاتفاقية ✓",
    chkReadUnderstood: "لقد قرأت وفهمت الاتفاقية.",
    chkAgreePolicies: "أوافق على سياسات برايم هيلث كونسلت.",
    chkConfirmAccurate: "أؤكد أن جميع المعلومات المقدمة دقيقة وصحيحة.",
    signatureMethod: "طريقة التوقيع",
    typeSignature: "اكتب اسمك",
    drawSignature: "ارسم توقيعك",
    typeFullNameHere: "اكتب اسمك الكامل…",
    acceptContinue: "قبول والمتابعة",
    agreementSavedTitle: "تم حفظ الاتفاقية",
    agreementSavedSub: "يرجى إكمال نموذج التسجيل.",

    // Doc verification (admin)
    docVerificationTitle: "التحقق من المستندات",
    docVerificationSub:
      "تأكد من استلام جميع مستندات واتساب قبل الموافقة.",
    docsReceivedYes: "تم استلام المستندات",
    docsReceivedNo: "لم تُستلم بعد",
    approveDisabledHint:
      "زر القبول معطّل حتى تضع علامة على «تم استلام المستندات».",
    saveDocVerification: "حفظ التحقق",
    verifiedBy: "تم التحقق بواسطة",
    verifiedAt: "وقت التحقق",
    approvedBy: "تمت الموافقة بواسطة",
    approvedAt: "وقت الموافقة",

    // Profile sync
    profilePublishing: "جارٍ نشر الملف…",
    profilePublishingHint:
      "نقوم بمزامنة ملفك مع موقع برايم هيلث كونسلت الرسمي. قد يستغرق ذلك بضع دقائق.",
    profilePublished: "تم نشر الملف",
    profilePublishFailed:
      "تمت الموافقة على طلبك. لا يزال ملفك العام قيد النشر. يرجى التحقق مرة أخرى بعد بضع دقائق.",
    refreshProfileStatus: "تحديث حالة الملف",
    checkingProfile: "جارٍ التحقق…",
    lastChecked: "آخر تحقق",
    openingProfile: "جارٍ فتح الملف…",

    // Approval (Step 3) page
    approvedHeadline: "🎉 تهانينا!",
    approvedSub: "تمت الموافقة على طلبك.",
    approvedWelcome: "مرحبًا بك في برايم هيلث كونسلت.",
    approvedPublished:
      "تم نشر ملفك المهني بنجاح على منصتنا الرسمية للرعاية الصحية.",
    visitWebsite: "زيارة برايم هيلث كونسلت",
    viewMyProfile: "عرض ملفي العام",
    profileSyncingNote:
      "إذا كان ملفك لا يزال يُزامَن، فسيتم تحويلك إلى الموقع الرسمي بدلًا من ذلك.",
    waConfirmTitle: "تأكيد عبر واتساب",
    waConfirmSub:
      "لقد أرسلنا رسالة تأكيد إلى رقم واتساب الذي قمت بتسجيله.",
    sendConfirmAgain: "إعادة إرسال تأكيد واتساب",
    statusCheckTitle: "تحقق من حالة طلبك",
    statusCheckSub:
      "أدخل رقم الطلب لعرض حالتك وملفك العام.",
    checkStatus: "تحقق من الحالة",
    notFound: "لم يتم العثور على طلب بهذا الرقم.",
    waConfirmMessageBody: `🎉 تهانينا!
تمت الموافقة على طلبك — مرحبًا بك في برايم هيلث كونسلت.
تم نشر ملفك المهني بنجاح على منصتنا الرسمية للرعاية الصحية.

🌐 الموقع الرسمي: https://prime-health-consultation.pages.dev/#/`,

    // Full Arabic agreement
    agreementBody: `اتفاقية شراكة الأطباء — برايم هيلث كونسلت

1. مقدمة
أُبرمت هذه الاتفاقية بين برايم هيلث كونسلت ("الشركة") والطبيب المتقدم ("الطبيب"). بتوقيعك على هذه الاتفاقية، فإنك تقبل الشروط الواردة أدناه.

2. الخدمات
يقدم الطبيب استشارات طبية أونلاين لمرضى برايم هيلث كونسلت، بما في ذلك الاستشارات الأولية، والمتابعة، وتجديد الوصفات الطبية عند الاقتضاء.

3. التراخيص والمؤهلات
يجب أن يحمل الطبيب ترخيصًا طبيًا ساريًا ومؤهلات مهنية قابلة للتحقق. ويلتزم الطبيب باتباع جميع معايير أخلاقيات المهنة الطبية.

4. سرية المرضى
يلتزم الطبيب بحماية سرية المرضى ومعلوماتهم الصحية وفقًا للوائح الخصوصية الدولية (مثل HIPAA و GDPR).

5. المدفوعات
ستدفع برايم هيلث كونسلت للطبيب نسبة متفقًا عليها عن كل استشارة مكتملة. تُحوَّل المدفوعات شهريًا إلى حساب الطبيب الموثّق.

6. جودة الرعاية
يلتزم الطبيب بتقديم رعاية بأعلى معايير الجودة، والرد على المرضى في الوقت المناسب، والمشاركة في مراجعات ضمان الجودة.

7. القيود
لا يجوز للطبيب الإفصاح عن معلومات المرضى لأي طرف ثالث. ولا يجوز استخدام علامة برايم هيلث كونسلت خارج نطاق هذه الاتفاقية دون إذن خطي.

8. الإنهاء
يجوز لأي من الطرفين إنهاء هذه الاتفاقية بإشعار خطي مدته 30 يومًا. ويُسمح بالإنهاء الفوري في حالة الإخلال الجوهري.

9. المسؤولية
يتحمل الطبيب وحده المسؤولية المهنية عن القرارات الطبية الناشئة عن استشاراته. ولا تتحمل برايم هيلث كونسلت أي مسؤولية عن أخطاء طبية يرتكبها الطبيب.

10. القانون الحاكم
تخضع هذه الاتفاقية للوائح الدولية المعمول بها وقوانين إندونيسيا، حيث يقع مقر برايم هيلث كونسلت.

11. القبول الكامل
بتوقيعك على هذه الاتفاقية، فإنك تؤكد أنك قرأتها وفهمتها وقبلت جميع شروطها.`,
  },
};

export interface I18nValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
  dir: "ltr" | "rtl";
}

export const I18nContext = createContext<I18nValue>({
  lang: "so",
  setLang: () => {},
  t: (k) => k,
  dir: "ltr",
});

export const useI18n = () => useContext(I18nContext);
