export const CATEGORIES = [
  { name: "Blood Tests", slug: "blood-tests", icon: "🩸", description: "Blood cell counts, metabolism, nutrition, and chemical levels." },
  { name: "Diabetes Tests", slug: "diabetes-tests", icon: "💉", description: "Blood glucose monitoring, insulin levels, and diabetes screening." },
  { name: "Thyroid Tests", slug: "thyroid-tests", icon: "🔬", description: "Thyroid gland hormones and antibodies testing." },
  { name: "Liver Tests", slug: "liver-tests", icon: "🫁", description: "Liver enzymes, bilirubin, protein levels, and hepatitis screening." },
  { name: "Kidney Tests", slug: "kidney-tests", icon: "🫘", description: "Renal health, filtration rate, electrolytes, and kidney function." },
  { name: "Heart and Cardiac Tests", slug: "heart-and-cardiac-tests", icon: "❤️", description: "Lipids, cardiac enzymes, risk markers, and cardiac imaging/diagnostics." },
  { name: "Vitamins and Minerals", slug: "vitamins-and-minerals", icon: "💊", description: "Essential vitamins, elements, and micro-nutrients levels." },
  { name: "Hormone Tests", slug: "hormone-tests", icon: "🧬", description: "Reproductive hormones, growth factor, and stress/adrenal hormones." },
  { name: "Infection Tests", slug: "infection-tests", icon: "🦠", description: "Screening for viral, bacterial, and parasitic infections." },
  { name: "Urine Tests", slug: "urine-tests", icon: "🧪", description: "Urinalysis, culture, pregnancy tests, and filtration checks." },
  { name: "Stool Tests", slug: "stool-tests", icon: "💩", description: "Stool examination, cultures, and parasite detection." },
  { name: "Allergy Tests", slug: "allergy-tests", icon: "🌿", description: "Total IgE antibodies and food/respiratory allergy panels." },
  { name: "Cancer and Tumor Markers", slug: "cancer-and-tumor-markers", icon: "🎗️", description: "Tumor antigens and cancer screening indicators." },
  { name: "Pregnancy and Fertility Tests", slug: "pregnancy-and-fertility-tests", icon: "🤰", description: "Prenatal screening, male/female fertility hormones, and semen checks." },
  { name: "Sexual and Reproductive Health", slug: "sexual-and-reproductive-health", icon: "👩‍❤️‍👨", description: "Screening for STIs/STDs and reproductive health parameters." },
  { name: "Imaging and Radiology", slug: "imaging-and-radiology", icon: "🩻", description: "X-Ray, Ultrasound, CT Scan, and MRI scans." }
];

export const TESTS = [
  // Blood Tests
  { name: "Complete Blood Count (CBC)", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Measures red/white cells, hemoglobin, and platelets.", fastingRequired: false, reportTimeHours: 6, parametersCount: 24 },
  { name: "Hemoglobin", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Checks oxygen-carrying protein in red blood cells.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Platelet Count", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Counts blood clotting platelets.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "ESR", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Erythrocyte Sedimentation Rate measures inflammation.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Total Leukocyte Count (TLC)", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Counts overall white blood cells.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Differential Leukocyte Count (DLC)", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Percentage breakdown of white blood cell types.", fastingRequired: false, reportTimeHours: 6, parametersCount: 5 },
  { name: "RBC Count", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Counts total red blood cells.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Hematocrit (PCV)", categorySlug: "blood-tests", subcategory: "Complete Blood Count", description: "Measures red cell volume fraction.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Serum Iron", categorySlug: "blood-tests", subcategory: "Iron Studies", description: "Measures iron levels in blood fluid.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "Ferritin", categorySlug: "blood-tests", subcategory: "Iron Studies", description: "Evaluates iron stores in body tissues.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "TIBC", categorySlug: "blood-tests", subcategory: "Iron Studies", description: "Total Iron Binding Capacity checks iron transport capacity.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "Transferrin", categorySlug: "blood-tests", subcategory: "Iron Studies", description: "Iron transport protein count.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "Transferrin Saturation", categorySlug: "blood-tests", subcategory: "Iron Studies", description: "Percentage of transferrin saturated with iron.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "Vitamin D", categorySlug: "blood-tests", subcategory: "Vitamins", description: "Monitors bone health and immune support vitamins.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Vitamin B12", categorySlug: "blood-tests", subcategory: "Vitamins", description: "Checks nerve and red cell health vitamins.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Folate", categorySlug: "blood-tests", subcategory: "Vitamins", description: "Evaluates folic acid/B9 vitamin levels.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Sodium", categorySlug: "blood-tests", subcategory: "Electrolytes", description: "Monitors body fluid and nerve balance elements.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Potassium", categorySlug: "blood-tests", subcategory: "Electrolytes", description: "Crucial element for heart and nerve functions.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Chloride", categorySlug: "blood-tests", subcategory: "Electrolytes", description: "Maintains proper hydration and acid-base balance.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Calcium", categorySlug: "blood-tests", subcategory: "Electrolytes", description: "Checks bone, muscle, and nerve element levels.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Magnesium", categorySlug: "blood-tests", subcategory: "Electrolytes", description: "Checks enzymes and muscle mineral levels.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Phosphorus", categorySlug: "blood-tests", subcategory: "Electrolytes", description: "Measures minerals vital for energy and bone cells.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "CRP", categorySlug: "blood-tests", subcategory: "Inflammation", description: "C-Reactive Protein detects acute tissue inflammation.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "hs-CRP", categorySlug: "blood-tests", subcategory: "Inflammation", description: "High-sensitivity CRP checks cardiac inflammation risk.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },

  // Diabetes Tests
  { name: "Fasting Blood Sugar (FBS)", categorySlug: "diabetes-tests", subcategory: "Blood Glucose", description: "Sugar levels after an 8-hour fasting window.", fastingRequired: true, reportTimeHours: 6, parametersCount: 1 },
  { name: "Post Prandial Blood Sugar (PPBS)", categorySlug: "diabetes-tests", subcategory: "Blood Glucose", description: "Sugar levels exactly 2 hours after a meal.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Random Blood Sugar (RBS)", categorySlug: "diabetes-tests", subcategory: "Blood Glucose", description: "Sugar levels tested at any random time.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "HbA1c", categorySlug: "diabetes-tests", subcategory: "Diabetes Monitoring", description: "Calculates average blood glucose over past 3 months.", fastingRequired: false, reportTimeHours: 8, parametersCount: 2 },
  { name: "Fasting Insulin", categorySlug: "diabetes-tests", subcategory: "Diabetes Monitoring", description: "Measures natural hormone levels while fasting.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "C-Peptide", categorySlug: "diabetes-tests", subcategory: "Diabetes Monitoring", description: "Checks pancreatic insulin production capacity.", fastingRequired: true, reportTimeHours: 24, parametersCount: 1 },
  { name: "Urine Microalbumin", categorySlug: "diabetes-tests", subcategory: "Diabetes Complications", description: "Identifies early diabetes-linked kidney damage.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Urine Albumin", categorySlug: "diabetes-tests", subcategory: "Diabetes Complications", description: "Checks overall proteins present in urine samples.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },

  // Thyroid Tests
  { name: "TSH", categorySlug: "thyroid-tests", subcategory: "Basic Thyroid", description: "Thyroid Stimulating Hormone regulates thyroid activity.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "T3", categorySlug: "thyroid-tests", subcategory: "Basic Thyroid", description: "Triiodothyronine hormone total levels.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "T4", categorySlug: "thyroid-tests", subcategory: "Basic Thyroid", description: "Thyroxine hormone total levels.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Free T3", categorySlug: "thyroid-tests", subcategory: "Free Thyroid Hormones", description: "Unbound active Triiodothyronine.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Free T4", categorySlug: "thyroid-tests", subcategory: "Free Thyroid Hormones", description: "Unbound active Thyroxine.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Anti-TPO", categorySlug: "thyroid-tests", subcategory: "Thyroid Antibodies", description: "Detects autoimmune thyroid disorders.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Anti-Thyroglobulin Antibody (Anti-TG)", categorySlug: "thyroid-tests", subcategory: "Thyroid Antibodies", description: "Checks for autoantibodies against thyroglobulin.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Thyroid Profile", categorySlug: "thyroid-tests", subcategory: "Thyroid Profiles", description: "Checks T3, T4, and TSH hormones.", fastingRequired: false, reportTimeHours: 6, parametersCount: 3 },
  { name: "Complete Thyroid Profile", categorySlug: "thyroid-tests", subcategory: "Thyroid Profiles", description: "TSH, T3, T4, FT3, FT4 panel.", fastingRequired: false, reportTimeHours: 12, parametersCount: 5 },

  // Liver Tests
  { name: "Liver Function Test (LFT)", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Complete panel for enzymes, proteins, and bilirubin.", fastingRequired: true, reportTimeHours: 8, parametersCount: 11 },
  { name: "SGOT / AST", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Aspartate aminotransferase enzyme indicator.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "SGPT / ALT", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Alanine aminotransferase liver specific enzyme.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Alkaline Phosphatase (ALP)", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Checks liver and bone enzyme activity.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Gamma GT (GGT)", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Sensitive enzyme marker for liver bile duct health.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Total Bilirubin", categorySlug: "liver-tests", subcategory: "Bilirubin", description: "Bile pigment total concentration.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Direct Bilirubin", categorySlug: "liver-tests", subcategory: "Bilirubin", description: "Conjugated bile pigment levels.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Indirect Bilirubin", categorySlug: "liver-tests", subcategory: "Bilirubin", description: "Unconjugated bile pigment calculation.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Total Protein", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Measures albumin and globulin in blood.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Albumin", categorySlug: "liver-tests", subcategory: "Liver Function", description: "Main protein synthesized by the liver.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "HBsAg", categorySlug: "liver-tests", subcategory: "Hepatitis", description: "Hepatitis B surface antigen screening.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Anti-HCV", categorySlug: "liver-tests", subcategory: "Hepatitis", description: "Hepatitis C antibody screening.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Hepatitis B Profile", categorySlug: "liver-tests", subcategory: "Hepatitis", description: "Detailed viral antigen and antibody panel.", fastingRequired: false, reportTimeHours: 24, parametersCount: 6 },
  { name: "Hepatitis C Antibody", categorySlug: "liver-tests", subcategory: "Hepatitis", description: "Confirms exposure to Hepatitis C virus.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },

  // Kidney Tests
  { name: "Kidney Function Test (KFT)", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Checks creatinine, urea, uric acid, and minerals.", fastingRequired: false, reportTimeHours: 8, parametersCount: 9 },
  { name: "Renal Function Test (RFT)", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Comprehensive test for kidney filtration efficacy.", fastingRequired: false, reportTimeHours: 8, parametersCount: 9 },
  { name: "Serum Creatinine", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Standard chemical byproduct kidney health check.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Blood Urea", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Measures nitrogenous waste filtration efficiency.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Uric Acid", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Evaluates risk for gout or kidney stones.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "BUN", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Blood Urea Nitrogen index check.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "eGFR", categorySlug: "kidney-tests", subcategory: "Kidney Function", description: "Calculated kidney filtration flow rate.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Urine Routine Examination", categorySlug: "kidney-tests", subcategory: "Urine Kidney Tests", description: "Urinalysis for chemistry, blood, and infection cells.", fastingRequired: false, reportTimeHours: 4, parametersCount: 15 },
  { name: "Urine Protein", categorySlug: "kidney-tests", subcategory: "Urine Kidney Tests", description: "Checks for abnormal proteins in urine samples.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "Urine Albumin-Creatinine Ratio (ACR)", categorySlug: "kidney-tests", subcategory: "Urine Kidney Tests", description: "Best indicator for diabetic nephropathy check.", fastingRequired: false, reportTimeHours: 8, parametersCount: 2 },

  // Heart and Cardiac Tests
  { name: "Troponin I", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Blood Tests", description: "Highly sensitive marker for heart muscle damage.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "Troponin T", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Blood Tests", description: "Cardiac muscle marker for emergency chest pain.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "CK-MB", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Blood Tests", description: "Heart muscle creatine kinase enzyme.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "CPK", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Blood Tests", description: "Creatine phosphokinase general muscle marker.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Lipid Profile", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Measures cholesterol levels (total, HDL, LDL, VLDL).", fastingRequired: true, reportTimeHours: 8, parametersCount: 7 },
  { name: "Total Cholesterol", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Measures combined blood cholesterol fats.", fastingRequired: true, reportTimeHours: 6, parametersCount: 1 },
  { name: "HDL Cholesterol", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Good cholesterol clearing out bad blood fats.", fastingRequired: true, reportTimeHours: 6, parametersCount: 1 },
  { name: "LDL Cholesterol", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Bad cholesterol that can clog heart blood vessels.", fastingRequired: true, reportTimeHours: 6, parametersCount: 1 },
  { name: "Triglycerides", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Chemical form of stored fats in the blood.", fastingRequired: true, reportTimeHours: 6, parametersCount: 1 },
  { name: "VLDL Cholesterol", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Very low-density fat molecules carrying triglycerides.", fastingRequired: true, reportTimeHours: 6, parametersCount: 1 },
  { name: "Homocysteine", categorySlug: "heart-and-cardiac-tests", subcategory: "Cholesterol and Heart Risk", description: "Amino acid associated with blood clotting risk.", fastingRequired: true, reportTimeHours: 12, parametersCount: 1 },
  { name: "ECG", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Diagnostics", description: "Electrocardiogram records heart rhythm patterns.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "Echocardiogram", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Diagnostics", description: "Ultrasound scan tracking active heart movements.", fastingRequired: false, reportTimeHours: 2, parametersCount: 1 },
  { name: "TMT", categorySlug: "heart-and-cardiac-tests", subcategory: "Cardiac Diagnostics", description: "Treadmill stress test for coronary arteries.", fastingRequired: false, reportTimeHours: 2, parametersCount: 1 },

  // Vitamins and Minerals
  { name: "Vitamin A", categorySlug: "vitamins-and-minerals", subcategory: "Vitamins", description: "Assesses vision health and immune vitamins.", fastingRequired: true, reportTimeHours: 48, parametersCount: 1 },
  { name: "Vitamin E", categorySlug: "vitamins-and-minerals", subcategory: "Vitamins", description: "Checks lipid-soluble antioxidant levels.", fastingRequired: true, reportTimeHours: 48, parametersCount: 1 },
  { name: "Zinc", categorySlug: "vitamins-and-minerals", subcategory: "Minerals", description: "Trace element vital for enzymes and skin.", fastingRequired: true, reportTimeHours: 24, parametersCount: 1 },

  // Hormones
  { name: "FSH", categorySlug: "hormone-tests", subcategory: "Female Hormones", description: "Follicle Stimulating Hormone controls cycles.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "LH", categorySlug: "hormone-tests", subcategory: "Female Hormones", description: "Luteinizing Hormone triggers ovulation.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Estradiol", categorySlug: "hormone-tests", subcategory: "Female Hormones", description: "Estrogen level indicator for fertility checks.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Progesterone", categorySlug: "hormone-tests", subcategory: "Female Hormones", description: "Pregnancy prep and uterine lining control hormone.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Prolactin", categorySlug: "hormone-tests", subcategory: "Female Hormones", description: "Hormone regulating lactation and menstrual cycles.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "AMH", categorySlug: "hormone-tests", subcategory: "Female Hormones", description: "Anti-Mullerian Hormone indicates ovarian egg reserve.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Testosterone", categorySlug: "hormone-tests", subcategory: "Male Hormones", description: "Primary male hormone for muscle and energy.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Free Testosterone", categorySlug: "hormone-tests", subcategory: "Male Hormones", description: "Measures unbound active testosterone.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Cortisol", categorySlug: "hormone-tests", subcategory: "Adrenal Hormones", description: "Adrenal gland hormone managing stress/blood pressure.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "ACTH", categorySlug: "hormone-tests", subcategory: "Adrenal Hormones", description: "Adrenocorticotropic hormone controls cortisol release.", fastingRequired: true, reportTimeHours: 24, parametersCount: 1 },
  { name: "Growth Hormone", categorySlug: "hormone-tests", subcategory: "Growth Hormones", description: "Somatotropin levels for growth cell checks.", fastingRequired: true, reportTimeHours: 24, parametersCount: 1 },
  { name: "IGF-1", categorySlug: "hormone-tests", subcategory: "Growth Hormones", description: "Insulin-like Growth Factor 1 indicators.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },

  // Infection Tests
  { name: "HIV 1 & 2", categorySlug: "infection-tests", subcategory: "Viral Infections", description: "Combines screening for HIV 1 and 2 viruses.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "COVID-19 RT-PCR", categorySlug: "infection-tests", subcategory: "Viral Infections", description: "Nasal swab PCR test confirming active COVID.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Dengue NS1", categorySlug: "infection-tests", subcategory: "Viral Infections", description: "Antigen check for early-stage dengue fever.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Dengue IgG", categorySlug: "infection-tests", subcategory: "Viral Infections", description: "Antibody test showing prior dengue exposure.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Dengue IgM", categorySlug: "infection-tests", subcategory: "Viral Infections", description: "Antibody check for active/recent dengue fever.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Typhoid Test", categorySlug: "infection-tests", subcategory: "Bacterial Infections", description: "Checks for Salmonella typhi bacterial infection.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Widal Test", categorySlug: "infection-tests", subcategory: "Bacterial Infections", description: "Agglutination serological test for typhoid.", fastingRequired: false, reportTimeHours: 12, parametersCount: 2 },
  { name: "Tuberculosis Tests", categorySlug: "infection-tests", subcategory: "Bacterial Infections", description: "TB blood test (IGRA) or sputum check.", fastingRequired: false, reportTimeHours: 36, parametersCount: 1 },
  { name: "Malaria Antigen", categorySlug: "infection-tests", subcategory: "Malaria", description: "Rapid diagnostic test for malaria parasites.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "Malaria Parasite Test", categorySlug: "infection-tests", subcategory: "Malaria", description: "Blood smear exam to identify malaria.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Malaria Antigen PF", categorySlug: "infection-tests", subcategory: "Malaria", description: "Checks specifically for Falciparum malaria.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "Malaria Antigen PV", categorySlug: "infection-tests", subcategory: "Malaria", description: "Checks specifically for Vivax malaria.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "HIV Test", categorySlug: "infection-tests", subcategory: "Other Infections", description: "Screening test for HIV antibodies.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Syphilis Test", categorySlug: "infection-tests", subcategory: "Other Infections", description: "Rapid plasma reagin screen for Syphilis.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "VDRL", categorySlug: "infection-tests", subcategory: "Other Infections", description: "Venereal Disease Research Laboratory screen.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "TPHA", categorySlug: "infection-tests", subcategory: "Other Infections", description: "Treponema Pallidum Hemagglutination Assay.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },

  // Urine Tests
  { name: "Urine Microscopy", categorySlug: "urine-tests", subcategory: "Routine Urine Tests", description: "Evaluates red cells, pus, crystals, and bacteria.", fastingRequired: false, reportTimeHours: 4, parametersCount: 8 },
  { name: "Urine Complete Examination", categorySlug: "urine-tests", subcategory: "Routine Urine Tests", description: "Chemical and physical routine urinalysis.", fastingRequired: false, reportTimeHours: 4, parametersCount: 15 },
  { name: "Urine Culture", categorySlug: "urine-tests", subcategory: "Urinary Infection", description: "Checks for bacterial growth in urine.", fastingRequired: false, reportTimeHours: 48, parametersCount: 1 },
  { name: "Urine Sensitivity", categorySlug: "urine-tests", subcategory: "Urinary Infection", description: "Checks which antibiotics kill the urinary bacteria.", fastingRequired: false, reportTimeHours: 48, parametersCount: 10 },
  { name: "Urine Pregnancy Test", categorySlug: "urine-tests", subcategory: "Pregnancy", description: "Checks hCG levels to confirm pregnancy.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "Urine hCG", categorySlug: "urine-tests", subcategory: "Pregnancy", description: "Quantitative hCG test in urine.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },

  // Stool Tests
  { name: "Stool Routine Examination", categorySlug: "stool-tests", subcategory: "Routine Stool Tests", description: "Examines stool appearance, blood, and cells.", fastingRequired: false, reportTimeHours: 6, parametersCount: 10 },
  { name: "Stool Microscopy", categorySlug: "stool-tests", subcategory: "Routine Stool Tests", description: "Checks stool for worm ova and protozoa.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Stool Culture", categorySlug: "stool-tests", subcategory: "Infection", description: "Identifies pathogenic bacteria causing diarrhea.", fastingRequired: false, reportTimeHours: 48, parametersCount: 1 },
  { name: "Stool Occult Blood", categorySlug: "stool-tests", subcategory: "Infection", description: "Checks for hidden blood in stool samples.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Ova and Parasites", categorySlug: "stool-tests", subcategory: "Parasites", description: "Checks for microscopic parasites or worm eggs.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Stool Parasite Examination", categorySlug: "stool-tests", subcategory: "Parasites", description: "Examines stool specifically for protozoan cysts.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },

  // Allergy Tests
  { name: "Total IgE", categorySlug: "allergy-tests", subcategory: "General Allergy", description: "General antibody count showing overall allergy levels.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Allergy Profile", categorySlug: "allergy-tests", subcategory: "General Allergy", description: "Assesses reactions to common food/environmental triggers.", fastingRequired: false, reportTimeHours: 48, parametersCount: 30 },
  { name: "Food Allergy Panel", categorySlug: "allergy-tests", subcategory: "Food Allergy", description: "Checks IgE reactions to key food items.", fastingRequired: false, reportTimeHours: 48, parametersCount: 20 },
  { name: "Food Specific IgE", categorySlug: "allergy-tests", subcategory: "Food Allergy", description: "Details reaction to a specific chosen food item.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Respiratory Allergy Panel", categorySlug: "allergy-tests", subcategory: "Respiratory Allergy", description: "Checks response to inhalant allergens (dust, pollen).", fastingRequired: false, reportTimeHours: 48, parametersCount: 20 },
  { name: "Dust Allergy", categorySlug: "allergy-tests", subcategory: "Respiratory Allergy", description: "Tests response to dust mites specific IgE.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Pollen Allergy", categorySlug: "allergy-tests", subcategory: "Respiratory Allergy", description: "Tests response to grass/tree pollen allergens.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Mold Allergy", categorySlug: "allergy-tests", subcategory: "Respiratory Allergy", description: "Checks reactions to common indoor mold spores.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Pet Dander Allergy", categorySlug: "allergy-tests", subcategory: "Respiratory Allergy", description: "Checks reactions to dog and cat dander.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },

  // Cancer and Tumor Markers
  { name: "CEA", categorySlug: "cancer-and-tumor-markers", subcategory: "General Tumor Markers", description: "Carcinoembryonic Antigen checks colon/lung cancers.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "AFP", categorySlug: "cancer-and-tumor-markers", subcategory: "General Tumor Markers", description: "Alpha-Fetoprotein checks liver and germ cell cancers.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "PSA", categorySlug: "cancer-and-tumor-markers", subcategory: "Prostate Cancer", description: "Prostate Specific Antigen screens prostate health.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Free PSA", categorySlug: "cancer-and-tumor-markers", subcategory: "Prostate Cancer", description: "Checks percentage of unbound prostate specific antigen.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "CA-125", categorySlug: "cancer-and-tumor-markers", subcategory: "Ovarian Cancer", description: "Cancer Antigen 125 monitors ovarian cancer.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "CA 15-3", categorySlug: "cancer-and-tumor-markers", subcategory: "Breast Cancer", description: "Cancer Antigen 15-3 screens breast cancer therapy.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "CA 19-9", categorySlug: "cancer-and-tumor-markers", subcategory: "Pancreatic and Gastrointestinal", description: "Monitors pancreatic and bile duct cancers.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },

  // Pregnancy and Fertility Tests
  { name: "Beta hCG", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Pregnancy Confirmation", description: "Confirms and dates early pregnancy via blood test.", fastingRequired: false, reportTimeHours: 6, parametersCount: 1 },
  { name: "Double Marker Test", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Prenatal Screening", description: "Early screening for fetal chromosomal conditions.", fastingRequired: false, reportTimeHours: 48, parametersCount: 2 },
  { name: "Triple Marker Test", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Prenatal Screening", description: "Mid-pregnancy screening for birth defects.", fastingRequired: false, reportTimeHours: 48, parametersCount: 3 },
  { name: "Quadruple Marker Test", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Prenatal Screening", description: "Evaluates risk factors for Down syndrome, Spina Bifida.", fastingRequired: false, reportTimeHours: 48, parametersCount: 4 },
  { name: "NIPT", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Prenatal Screening", description: "Non-Invasive Prenatal Testing analyzes cell-free fetal DNA.", fastingRequired: false, reportTimeHours: 120, parametersCount: 5 },
  { name: "Semen Analysis", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Male Fertility", description: "Evaluates sperm shape, count, and active movement.", fastingRequired: false, reportTimeHours: 24, parametersCount: 12 },
  { name: "Sperm Count", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Male Fertility", description: "Counts overall density of sperm cells.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Sperm Motility", categorySlug: "pregnancy-and-fertility-tests", subcategory: "Male Fertility", description: "Evaluates active forward moving sperm percentages.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },

  // Sexual and Reproductive Health
  { name: "Chlamydia", categorySlug: "sexual-and-reproductive-health", subcategory: "STI and STD Tests", description: "Urine or swab check for Chlamydia trachomatis.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Gonorrhea", categorySlug: "sexual-and-reproductive-health", subcategory: "STI and STD Tests", description: "Swab or urine check for Neisseria gonorrhoeae.", fastingRequired: false, reportTimeHours: 24, parametersCount: 1 },
  { name: "Hepatitis B", categorySlug: "sexual-and-reproductive-health", subcategory: "STI and STD Tests", description: "Viral screen for Hepatitis B virus exposure.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },
  { name: "Hepatitis C", categorySlug: "sexual-and-reproductive-health", subcategory: "STI and STD Tests", description: "Checks for antibodies against Hepatitis C virus.", fastingRequired: false, reportTimeHours: 12, parametersCount: 1 },

  // Imaging and Radiology
  { name: "Chest X-Ray", categorySlug: "imaging-and-radiology", subcategory: "X-Ray", description: "Imaging scan of lungs, heart, and chest bones.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "X-Ray Spine", categorySlug: "imaging-and-radiology", subcategory: "X-Ray", description: "Spinal column skeletal structures scan.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "X-Ray Knee", categorySlug: "imaging-and-radiology", subcategory: "X-Ray", description: "Joint structure imaging for knee bones.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "X-Ray Shoulder", categorySlug: "imaging-and-radiology", subcategory: "X-Ray", description: "Shoulder bone joint alignment scan.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "X-Ray Hand", categorySlug: "imaging-and-radiology", subcategory: "X-Ray", description: "Checks skeletal bones in wrists and fingers.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "X-Ray Foot", categorySlug: "imaging-and-radiology", subcategory: "X-Ray", description: "Checks skeletal bones in ankles and toes.", fastingRequired: false, reportTimeHours: 1, parametersCount: 1 },
  { name: "Ultrasound Abdomen", categorySlug: "imaging-and-radiology", subcategory: "Ultrasound", description: "Scan of stomach organs (liver, gallbladder, spleen).", fastingRequired: true, reportTimeHours: 2, parametersCount: 1 },
  { name: "Ultrasound Pelvis", categorySlug: "imaging-and-radiology", subcategory: "Ultrasound", description: "Pelvic area organs ultrasound scan (uterus, bladder).", fastingRequired: false, reportTimeHours: 2, parametersCount: 1 },
  { name: "Ultrasound Whole Abdomen", categorySlug: "imaging-and-radiology", subcategory: "Ultrasound", description: "Combines abdominal and pelvic ultrasound scans.", fastingRequired: true, reportTimeHours: 2, parametersCount: 1 },
  { name: "Pregnancy Ultrasound", categorySlug: "imaging-and-radiology", subcategory: "Ultrasound", description: "Monitors baby growth and amniotic fluids.", fastingRequired: false, reportTimeHours: 2, parametersCount: 1 },
  { name: "Ultrasound KUB", categorySlug: "imaging-and-radiology", subcategory: "Ultrasound", description: "Checks Kidneys, Ureters, and Bladder.", fastingRequired: false, reportTimeHours: 2, parametersCount: 1 },
  { name: "CT Brain", categorySlug: "imaging-and-radiology", subcategory: "CT Scan", description: "Head scan detailing brain tissues.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "CT Chest", categorySlug: "imaging-and-radiology", subcategory: "CT Scan", description: "Computed tomography scan of lungs and ribcage.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "CT Abdomen", categorySlug: "imaging-and-radiology", subcategory: "CT Scan", description: "CT scan for abdominal internal organs.", fastingRequired: true, reportTimeHours: 4, parametersCount: 1 },
  { name: "CT Pelvis", categorySlug: "imaging-and-radiology", subcategory: "CT Scan", description: "CT scan detailing pelvic area organs.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "CT Whole Abdomen", categorySlug: "imaging-and-radiology", subcategory: "CT Scan", description: "Combined CT scan for abdominal/pelvic zones.", fastingRequired: true, reportTimeHours: 4, parametersCount: 1 },
  { name: "MRI Brain", categorySlug: "imaging-and-radiology", subcategory: "MRI", description: "Detailed magnetic resonance imaging of brain.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "MRI Spine", categorySlug: "imaging-and-radiology", subcategory: "MRI", description: "MRI details for spinal disc and nerve zones.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "MRI Knee", categorySlug: "imaging-and-radiology", subcategory: "MRI", description: "MRI scan for knee cartilage and ligaments.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "MRI Shoulder", categorySlug: "imaging-and-radiology", subcategory: "MRI", description: "MRI details for shoulder rotator cuff tendon.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "MRI Abdomen", categorySlug: "imaging-and-radiology", subcategory: "MRI", description: "MRI details for liver, pancreas, spleen tissues.", fastingRequired: true, reportTimeHours: 8, parametersCount: 1 },
  { name: "MRI Pelvis", categorySlug: "imaging-and-radiology", subcategory: "MRI", description: "MRI details for pelvic soft tissue structures.", fastingRequired: false, reportTimeHours: 8, parametersCount: 1 },
  { name: "Mammography", categorySlug: "imaging-and-radiology", subcategory: "Breast Imaging", description: "X-Ray screening for breast tissue lumps.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "Digital Mammography", categorySlug: "imaging-and-radiology", subcategory: "Breast Imaging", description: "Enhanced digital X-Ray breast scan.", fastingRequired: false, reportTimeHours: 4, parametersCount: 1 },
  { name: "Breast Ultrasound", categorySlug: "imaging-and-radiology", subcategory: "Breast Imaging", description: "Ultrasound scan checking dense breast tissue lumps.", fastingRequired: false, reportTimeHours: 2, parametersCount: 1 }
];

export const PACKAGES = [
  // General Health
  {
    name: "Basic Health Checkup",
    slug: "basic-health-checkup",
    description: "Essential wellness screen checking blood, glucose, cholesterol, liver, kidneys, thyroid, and heart.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Urine Routine Examination", "ECG"]
  },
  {
    name: "Complete Health Checkup",
    slug: "complete-health-checkup",
    description: "Thorough health check adding long-term blood sugar, vitamins, and uric acid metrics.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Urine Routine Examination", "ECG"]
  },
  {
    name: "Full Body Health Checkup",
    slug: "full-body-health-checkup",
    description: "Full body evaluation including abdominal ultrasound, chest X-Ray, and medical review.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Ferritin", "Urine Routine Examination", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },
  {
    name: "Comprehensive Health Checkup",
    slug: "comprehensive-health-checkup",
    description: "Detailed wellness check adding inflammatory marker CRP to monitor acute disease risks.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Magnesium", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Ferritin", "CRP", "Urine Routine Examination", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },
  {
    name: "Executive Health Checkup",
    slug: "executive-health-checkup",
    description: "Corporate manager health check tracking vitamins, blood, heart, and chest.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Urine Routine Examination", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },
  {
    name: "40+ Parameter Health Checkup",
    slug: "40-parameter-health-checkup",
    description: "Mid-life health check covering 40+ key blood, organ, and metabolic parameters.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Calcium", "Sodium", "Potassium", "Chloride", "Urine Routine Examination", "ECG"]
  },
  {
    name: "50+ Parameter Health Checkup",
    slug: "50-parameter-health-checkup",
    description: "Thorough health check covering 50+ markers including vital vitamins and cardiac scans.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Ferritin", "CRP", "Urine Routine Examination", "ECG", "Chest X-Ray"]
  },
  {
    name: "60+ Parameter Health Checkup",
    slug: "60-parameter-health-checkup",
    description: "Advanced elder screen checking 60+ parameters including abdominal imaging scans.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Magnesium", "Phosphorus", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Folate", "Serum Iron", "Ferritin", "CRP", "Urine Routine Examination", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },
  {
    name: "70+ Parameter Health Checkup",
    slug: "70-parameter-health-checkup",
    description: "Elderly health screen tracking 70+ markers including early kidney microalbumin levels.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Magnesium", "Phosphorus", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Folate", "Serum Iron", "Ferritin", "CRP", "hs-CRP", "Urine Routine Examination", "Urine Microalbumin", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },
  {
    name: "100+ Parameter Health Checkup",
    slug: "100-parameter-health-checkup",
    description: "Premium wellness panel covering 100+ points including cardiovascular risks and hormones.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Magnesium", "Phosphorus", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Folate", "Serum Iron", "Ferritin", "CRP", "hs-CRP", "Homocysteine", "Urine Routine Examination", "Urine Microalbumin", "Testosterone", "FSH", "LH", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },

  // Men's Health
  {
    name: "Men's Health Checkup",
    slug: "mens-health-checkup",
    description: "Targeted men's screen checking core organs, vitamins, and prostate-specific PSA.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Urine Routine Examination", "ECG", "PSA"]
  },
  {
    name: "Men's Comprehensive Health Checkup",
    slug: "mens-comprehensive-health-checkup",
    description: "Full body men's check including abdominal ultrasound, testosterone, and PSA screens.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Testosterone", "PSA", "Urine Routine Examination", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },

  // Women's Health
  {
    name: "Women's Health Checkup",
    slug: "womens-health-checkup",
    description: "Targeted women's screen checking blood counts, lipids, iron profile, and vitamins.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Urine Routine Examination", "ECG"]
  },
  {
    name: "Women's Comprehensive Health Checkup",
    slug: "womens-comprehensive-health-checkup",
    description: "Full body women's check evaluating fertility hormones, abdominal scans, and iron stores.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Folate", "Serum Iron", "Ferritin", "FSH", "LH", "Urine Routine Examination", "ECG", "Ultrasound Abdomen"]
  },

  // Senior Citizen
  {
    name: "Senior Citizen Health Checkup",
    slug: "senior-citizen-health-checkup",
    description: "Age-targeted screen monitoring blood pressure, sugar, joint vitamins, and core organs.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Urine Routine Examination", "ECG"]
  },
  {
    name: "Senior Citizen Comprehensive Health Checkup",
    slug: "senior-citizen-comprehensive-health-checkup",
    description: "Full body senior scan including abdominal ultrasound, chest X-Ray, and kidney urine checks.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Sodium", "Potassium", "Chloride", "Calcium", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Urine Microalbumin", "ECG", "Chest X-Ray", "Ultrasound Abdomen"]
  },

  // Diabetes
  {
    name: "Diabetes Health Checkup",
    slug: "diabetes-health-checkup",
    description: "Essential monitor checks blood sugar levels, kidney filtering, and long-term HbA1c.",
    testNames: ["Fasting Blood Sugar (FBS)", "Post Prandial Blood Sugar (PPBS)", "HbA1c", "Lipid Profile", "Kidney Function Test (KFT)", "Urine Routine Examination", "Urine Microalbumin"]
  },
  {
    name: "Comprehensive Diabetes Checkup",
    slug: "comprehensive-diabetes-checkup",
    description: "Thorough diabetic check tracking insulin production, nerve health B12, and liver stress.",
    testNames: ["Fasting Blood Sugar (FBS)", "Post Prandial Blood Sugar (PPBS)", "HbA1c", "Fasting Insulin", "C-Peptide", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "Urine Microalbumin", "Urine Albumin-Creatinine Ratio (ACR)", "Vitamin B12"]
  },

  // Heart
  {
    name: "Heart Health Checkup",
    slug: "heart-health-checkup",
    description: "Evaluates cardiac risks via lipids, ECG, and cardiovascular inflammation indicator hs-CRP.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Kidney Function Test (KFT)", "hs-CRP", "ECG"]
  },
  {
    name: "Comprehensive Cardiac Health Checkup",
    slug: "comprehensive-cardiac-health-checkup",
    description: "Premium cardiac check adding Echocardiogram ultrasound scan, TMT, and blood clot markers.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Uric Acid", "hs-CRP", "Homocysteine", "ECG", "TMT", "Echocardiogram"]
  },

  // Thyroid
  {
    name: "Basic Thyroid Profile",
    slug: "basic-thyroid-profile",
    description: "Checks basic thyroid hormones (T3, T4, TSH) to evaluate thyroid activity.",
    testNames: ["T3", "T4", "TSH"]
  },
  {
    name: "Complete Thyroid Profile",
    slug: "complete-thyroid-profile",
    description: "TSH, active FT3/FT4, and Autoantibody screens for autoimmune thyroiditis.",
    testNames: ["T3", "T4", "TSH", "Free T3", "Free T4", "Anti-TPO"]
  },

  // Vitamins
  {
    name: "Basic Vitamin Profile",
    slug: "basic-vitamin-profile",
    description: "Checks levels of essential vitamins D, B12, and folic acid.",
    testNames: ["Vitamin D", "Vitamin B12", "Folate"]
  },
  {
    name: "Complete Vitamin Profile",
    slug: "complete-vitamin-profile",
    description: "Vitamins D, B12, Folate along with essential minerals and iron store evaluations.",
    testNames: ["Vitamin D", "Vitamin B12", "Folate", "Calcium", "Magnesium", "Serum Iron", "Ferritin"]
  },

  // Liver & Kidney
  {
    name: "Liver Health Checkup",
    slug: "liver-health-checkup",
    description: "Detailed evaluation of liver enzymes, bilirubin pigments, and protein levels.",
    testNames: ["Liver Function Test (LFT)", "Total Bilirubin", "SGOT / AST", "SGPT / ALT", "Alkaline Phosphatase (ALP)", "Gamma GT (GGT)", "Total Protein", "Albumin"]
  },
  {
    name: "Kidney Health Checkup",
    slug: "kidney-health-checkup",
    description: "Monitors kidneys via waste filtration, body electrolytes, and urine protein check.",
    testNames: ["Kidney Function Test (KFT)", "Serum Creatinine", "Blood Urea", "Uric Acid", "eGFR", "Sodium", "Potassium", "Chloride", "Urine Routine Examination", "Urine Protein", "Urine Microalbumin"]
  },

  // Bone
  {
    name: "Bone Health Checkup",
    slug: "bone-health-checkup",
    description: "Evaluates calcium, minerals, vitamin D, and alkaline phosphatase bone enzymes.",
    testNames: ["Calcium", "Phosphorus", "Magnesium", "Vitamin D", "Alkaline Phosphatase (ALP)"]
  },

  // Cancer Screening
  {
    name: "Basic Cancer Screening",
    slug: "basic-cancer-screening",
    description: "General cancer check tracking blood counts, liver, kidneys, and primary tumor antigens.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "CEA", "AFP"]
  },
  {
    name: "Men's Cancer Screening",
    slug: "mens-cancer-screening",
    description: "Men's specific screening adding prostate specific antigens (PSA & Free PSA).",
    testNames: ["Complete Blood Count (CBC)", "PSA", "Free PSA", "CEA", "AFP"]
  },
  {
    name: "Women's Cancer Screening",
    slug: "womens-cancer-screening",
    description: "Women's specific cancer screens tracking CA-125 ovarian and CA 15-3 breast antigens.",
    testNames: ["Complete Blood Count (CBC)", "CA-125", "CA 15-3", "CEA", "AFP"]
  },

  // Fertility
  {
    name: "Male Fertility Checkup",
    slug: "male-fertility-checkup",
    description: "Evaluates semen health, sperm parameters, and male hormone levels.",
    testNames: ["Semen Analysis", "Sperm Count", "Sperm Motility", "Testosterone", "FSH", "LH", "Prolactin"]
  },
  {
    name: "Female Fertility Checkup",
    slug: "female-fertility-checkup",
    description: "Tracks egg reserves (AMH), ovulation hormones, and thyroid parameters.",
    testNames: ["AMH", "FSH", "LH", "Estradiol", "Progesterone", "Prolactin", "Thyroid Profile"]
  },

  // Pregnancy
  {
    name: "Basic Pregnancy Checkup",
    slug: "basic-pregnancy-checkup",
    description: "Essential early checkups monitoring blood counts, blood group, sugars, and TSH.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "TSH", "Urine Routine Examination", "Urine Pregnancy Test"]
  },
  {
    name: "Prenatal Health Checkup",
    slug: "prenatal-health-checkup",
    description: "Comprehensive scan tracking iron stores, fetal DNA tests, and infectious screenings.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "TSH", "Urine Routine Examination", "Hepatitis B", "Hepatitis C", "Serum Iron", "Vitamin D", "Pregnancy Ultrasound", "Double Marker Test"]
  },

  // Corporate Health
  {
    name: "Employee Health Checkup",
    slug: "employee-health-checkup",
    description: "Standard corporate package checking blood, sugars, lipids, liver, kidney, and ECG.",
    testNames: ["Complete Blood Count (CBC)", "Fasting Blood Sugar (FBS)", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Urine Routine Examination", "ECG"]
  },
  {
    name: "Comprehensive Employee Health Checkup",
    slug: "comprehensive-employee-health-checkup",
    description: "Detailed corporate checkup adding vital vitamins, iron, and chest imaging.",
    testNames: ["Complete Blood Count (CBC)", "ESR", "Fasting Blood Sugar (FBS)", "HbA1c", "Lipid Profile", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Vitamin D", "Vitamin B12", "Serum Iron", "Urine Routine Examination", "ECG", "Chest X-Ray"]
  }
];
