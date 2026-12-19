-- ============================================================================
-- KrishiMitra Extended Sample Seed Data (MySQL 8+ / 9+ & phpMyAdmin Ready)
-- Multilingual Coverage: English (en), Hindi (hi), Marathi (mr)
--
-- SAFETY NOTICE:
-- - All records are marked as 'sample' or 'needs_review' where appropriate.
-- - NO unverified chemical pesticide dosages or unsafe mixtures are included.
-- - Always confirm field diagnosis, thresholds (ETL), and input rates with a
--   qualified agricultural officer or local Krishi Vigyan Kendra (KVK).
--
-- phpMyAdmin IMPORT NOTES:
-- - Safe to re-import: uses ON DUPLICATE KEY UPDATE / WHERE NOT EXISTS so it
--   will NOT duplicate rows or delete your existing farmer_queries chat history.
-- - Make sure your phpMyAdmin import character set is utf8mb4 (default).
-- ============================================================================

SET NAMES utf8mb4;
USE krishimitra_db;

-- ----------------------------------------------------------------------------
-- 1. Sample Users
-- ----------------------------------------------------------------------------
INSERT INTO users (full_name, email, phone, preferred_language, role, location) VALUES
  ('Ramesh Patil', 'ramesh.patil@example.com', '+91-9800000001', 'mr', 'farmer', 'Nashik, Maharashtra'),
  ('Suresh Sharma', 'suresh.sharma@example.com', '+91-9800000002', 'hi', 'farmer', 'Indore, Madhya Pradesh'),
  ('Ananya Kulkarni', 'ananya.kulkarni@example.com', '+91-9800000003', 'en', 'agronomist', 'Pune, Maharashtra'),
  ('Mahesh Deshmukh', 'mahesh.deshmukh@example.com', '+91-9800000004', 'mr', 'farmer', 'Sangli, Maharashtra'),
  ('Rajesh Verma', 'rajesh.verma@example.com', '+91-9800000005', 'hi', 'farmer', 'Karnal, Haryana')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), location = VALUES(location);

-- ----------------------------------------------------------------------------
-- 2. Crops (13 major Indian crops + HI/MR profiles)
-- ----------------------------------------------------------------------------
INSERT INTO crops (
  crop_name, local_name_hi, local_name_mr, scientific_name,
  season, soil_type, water_requirement, growing_duration_days,
  description, language_code, verification_status
) VALUES
  (
    'Onion', 'प्याज', 'कांदा', 'Allium cepa',
    'Rabi / Kharif / Late Kharif',
    'Well-drained loamy or sandy loam soil, slightly acidic to neutral',
    'Moderate; sensitive to waterlogging and moisture stress during bulb development',
    '100-150 days (varies by variety and season)',
    'Widely grown bulb vegetable across Maharashtra, Madhya Pradesh, and Karnataka. Requires good drainage, balanced nutrition, and timely bulb-curing practices.',
    'en', 'sample'
  ),
  (
    'Wheat', 'गेहूं', 'गहू', 'Triticum aestivum',
    'Rabi',
    'Fertile clay loam to loamy soil with good moisture retention',
    'Moderate; critical irrigation stages include crown root initiation, tillering, flowering, and grain filling',
    '110-135 days (varies by variety and region)',
    'Major staple cereal crop grown in winter across northern, central, and western India. Performs best with cool vegetative weather and dry ripening conditions.',
    'en', 'sample'
  ),
  (
    'Soybean', 'सोयाबीन', 'सोयाबीन', 'Glycine max',
    'Kharif',
    'Well-drained medium to heavy black or loamy soil',
    'Rainfed to moderate; avoid prolonged water stagnation especially at seedling and pod-filling stages',
    '90-110 days',
    'Important oilseed and legume crop in Madhya Pradesh and Maharashtra. Fixes atmospheric nitrogen in association with Rhizobium bacteria.',
    'en', 'sample'
  ),
  (
    'Tomato', 'टमाटर', 'टोमॅटो', 'Solanum lycopersicum',
    'Kharif / Rabi / Summer',
    'Well-drained fertile sandy loam to clay loam soil rich in organic matter',
    'Regular, uniform irrigation; drip irrigation helps avoid wetting foliage and reduces fungal risk',
    '95-130 days (varies by determinate/indeterminate type)',
    'High-value horticultural crop vulnerable to fungal blights, viral leaf curl, and sucking pests. Staking and air circulation significantly reduce foliar diseases.',
    'en', 'sample'
  ),
  (
    'Cotton', 'कपास', 'कापूस', 'Gossypium hirsutum',
    'Kharif',
    'Deep black cotton soil (vertisols) or well-drained loamy soil',
    'Low to moderate; sensitive to waterlogging during early growth and boll opening',
    '150-180 days',
    'Major fibre crop in Maharashtra, Gujarat, and Telangana. Benefits from integrated pest management (IPM), crop rotation, and timely scouting.',
    'en', 'sample'
  ),
  (
    'Rice', 'धान / चावल', 'भात / तांदूळ', 'Oryza sativa',
    'Kharif / Rabi (region-dependent)',
    'Clayey or clay-loam soil capable of holding moisture',
    'High; maintain regulated shallow water depth rather than stagnant excessive flooding; alternate wetting and drying helps water saving',
    '110-150 days (varies by variety)',
    'Primary staple cereal crop in India. Susceptible to blast, bacterial leaf blight, brown planthopper, and stem borer under humid dense canopies.',
    'en', 'sample'
  ),
  (
    'Sugarcane', 'गन्ना', 'ऊस', 'Saccharum officinarum',
    'Adsali / Pre-seasonal / Suru (Annual)',
    'Deep, fertile, well-drained loamy or black soil with rich organic matter',
    'High; drip irrigation with trash mulching substantially improves water-use efficiency',
    '300-450 days (depends on planting season)',
    'Long-duration cash crop grown widely in Maharashtra, Uttar Pradesh, and Karnataka. Requires balanced soil-test nutrition and disease-free seed setts.',
    'en', 'sample'
  ),
  (
    'Potato', 'आलू', 'बटाटा', 'Solanum tuberosum',
    'Rabi / Hill Kharif',
    'Well-drained loose sandy loam soil rich in humus',
    'Moderate and uniform; avoid waterlogging to prevent tuber rot and maintain cool soil moisture during tuberization',
    '80-110 days',
    'Major tuber vegetable crop sensitive to cool foggy blight outbreaks, frost injury, and aphid-vectored viral diseases.',
    'en', 'sample'
  ),
  (
    'Maize', 'मक्का', 'मका', 'Zea mays',
    'Kharif / Rabi / Spring',
    'Well-drained fertile loamy or silty loam soil',
    'Moderate; critical stages are knee-high, tasseling, silking, and grain filling; highly sensitive to waterlogging',
    '90-115 days',
    'Versatile cereal crop used for food, poultry feed, and silage. Benefits from timely earthing up, fall armyworm scouting, and balanced split nitrogen.',
    'en', 'sample'
  ),
  (
    'Grapes', 'अंगूर', 'द्राक्ष', 'Vitis vinifera',
    'Perennial (Fruiting & Foundation Pruning)',
    'Well-drained sandy loam to medium black soil with good drainage',
    'Regulated drip irrigation adjusted strictly by pruning and berry development stage',
    'Perennial (120-150 days from fruit pruning to harvest)',
    'High-value fruit crop prominent in Nashik and Sangli regions. Weather humidity and unseasonal rain strongly influence downy mildew and powdery mildew risk.',
    'en', 'sample'
  ),
  (
    'Groundnut', 'मूंगफली', 'भुईमूग', 'Arachis hypogaea',
    'Kharif / Summer / Rabi',
    'Well-drained light sandy loam or loamy soil for easy peg penetration',
    'Moderate; critical stages are flowering, pegging, and pod development',
    '100-130 days',
    'Important oilseed legume crop. Benefits from Rhizobium inoculation, gypsum-supported pod filling (soil-test guided), and leaf-spot monitoring.',
    'en', 'sample'
  ),
  (
    'Chickpea', 'चना', 'हरभरा', 'Cicer arietinum',
    'Rabi',
    'Well-drained clay loam to sandy loam soil; thrives on conserved soil moisture',
    'Low to moderate; avoid excessive irrigation that causes lush foliage and wilt/pod borer issues',
    '95-120 days',
    'Major pulse crop grown in winter across Madhya Pradesh, Maharashtra, and Rajasthan. Sensitive to water stagnation, frost at flowering, and Fusarium wilt.',
    'en', 'sample'
  ),
  (
    'Banana', 'केला', 'केळी', 'Musa spp.',
    'Year-round (Mrig / Kande Bahar)',
    'Deep, fertile, well-drained loamy soil rich in organic carbon',
    'High and frequent; drip irrigation helps prevent root hypoxia and supports bunch filling',
    '300-365 days',
    'Major tropical fruit crop in Maharashtra (Jalgaon), Gujarat, and Tamil Nadu. Requires wind protection, tissue-culture healthy planting material, and Sigatoka monitoring.',
    'en', 'sample'
  ),
  -- Native Hindi & Marathi Crop Profiles
  (
    'प्याज', 'प्याज', 'कांदा', 'Allium cepa',
    'रबी / खरीफ / देर खरीफ',
    'अच्छी जल-निकासी वाली दोमट या बलुई दोमट मिट्टी',
    'मध्यम; जलभराव के प्रति संवेदनशील',
    '100-150 दिन',
    'प्याज भारत की प्रमुख नकदी सब्जी फसल है। कंद बनने के समय संतुलित नमी, पोषण और जल-निकासी बेहद जरूरी होती है।',
    'hi', 'sample'
  ),
  (
    'गेहूं', 'गेहूं', 'गहू', 'Triticum aestivum',
    'रबी',
    'अच्छी नमी धारण करने वाली उपजाऊ दोमट या मटियार दोमट मिट्टी',
    'मध्यम; शिखर जड़ अवस्था (CRI), कल्ले निकलने, फूल आने और दाना भरने पर सिंचाई आवश्यक',
    '110-135 दिन',
    'भारत की प्रमुख रबी अनाज फसल। ठंडे वानस्पतिक मौसम और पकते समय शुष्क हवा में बेहतर उत्पादन मिलता है।',
    'hi', 'sample'
  ),
  (
    'धान', 'धान / चावल', 'भात', 'Oryza sativa',
    'खरीफ / रबी',
    'जल धारण करने वाली चिकनी या दोमट मिट्टी',
    'अधिक; लगातार अधिक गहरा पानी भरने के बजाय नियंत्रित उथली सिंचाई अपनाएं',
    '110-150 दिन',
    'भारत की मुख्य खाद्य फसल। नम मौसम में झोंका रोग (ब्लास्ट), जीवाणु झुलसा और भूरा फुदका कीट की निगरानी जरूरी है।',
    'hi', 'sample'
  ),
  (
    'कांदा', 'प्याज', 'कांदा', 'Allium cepa',
    'रब्बी / खरीप / रांगडा',
    'उत्तम निचऱ्याची कसदार भुसभुशीत किंवा मध्यम काळी जमीन',
    'मध्यम; जास्त पाणी साचल्यास मुळे कुजण्याचा धोका',
    '100-150 दिवस',
    'महाराष्ट्रातील प्रमुख नगदी पीक. पिकाच्या चांगल्या वाढीसाठी निचऱ्याची जमीन, संतुलित अन्नद्रव्ये आणि योग्य सिंचन व्यवस्थापन आवश्यक असते.',
    'mr', 'sample'
  ),
  (
    'ऊस', 'गन्ना', 'ऊस', 'Saccharum officinarum',
    'आडसाली / पूर्वहंगामी / सुरू',
    'खोल, कसदार आणि उत्तम निचऱ्याची मध्यम ते काळी जमीन',
    'जास्त; पाचट आच्छादन व ठिबक सिंचन पद्धत अत्यंत उपयुक्त',
    '300-450 दिवस',
    'महाराष्ट्रातील महत्त्वाचे नगदी पीक. निरोगी बेणे, माती परीक्षणानुसार खत व्यवस्थापन आणि सेंद्रिय कर्बाची काळजी आवश्यक आहे.',
    'mr', 'sample'
  ),
  (
    'द्राक्ष', 'अंगूर', 'द्राक्ष', 'Vitis vinifera',
    'बहुवार्षिक (खरड छाटणी व फळ छाटणी)',
    'उत्तम निचऱ्याची हलकी ते मध्यम काळी जमीन',
    'छाटणी व मणी वाढीच्या अवस्थेनुसार नियंत्रित ठिबक सिंचन',
    'फळ छाटणीनंतर 120-150 दिवस',
    'नाशिक व सांगली भागातील महत्त्वाचे फळपीक. अवेळी पाऊस व जास्त आर्द्रता असल्यास केवडा (डाऊनी मिल्ड्यू) आणि भुरी रोगाची शक्यता वाढते.',
    'mr', 'sample'
  )
ON DUPLICATE KEY UPDATE description = VALUES(description), season = VALUES(season);

-- Resolve English base crop IDs safely
SET @crop_onion     = (SELECT id FROM crops WHERE crop_name = 'Onion'     AND language_code = 'en' LIMIT 1);
SET @crop_wheat     = (SELECT id FROM crops WHERE crop_name = 'Wheat'     AND language_code = 'en' LIMIT 1);
SET @crop_soybean   = (SELECT id FROM crops WHERE crop_name = 'Soybean'   AND language_code = 'en' LIMIT 1);
SET @crop_tomato    = (SELECT id FROM crops WHERE crop_name = 'Tomato'    AND language_code = 'en' LIMIT 1);
SET @crop_cotton    = (SELECT id FROM crops WHERE crop_name = 'Cotton'    AND language_code = 'en' LIMIT 1);
SET @crop_rice      = (SELECT id FROM crops WHERE crop_name = 'Rice'      AND language_code = 'en' LIMIT 1);
SET @crop_sugarcane = (SELECT id FROM crops WHERE crop_name = 'Sugarcane' AND language_code = 'en' LIMIT 1);
SET @crop_potato    = (SELECT id FROM crops WHERE crop_name = 'Potato'    AND language_code = 'en' LIMIT 1);
SET @crop_maize     = (SELECT id FROM crops WHERE crop_name = 'Maize'     AND language_code = 'en' LIMIT 1);
SET @crop_grapes    = (SELECT id FROM crops WHERE crop_name = 'Grapes'    AND language_code = 'en' LIMIT 1);
SET @crop_groundnut = (SELECT id FROM crops WHERE crop_name = 'Groundnut' AND language_code = 'en' LIMIT 1);
SET @crop_chickpea  = (SELECT id FROM crops WHERE crop_name = 'Chickpea'  AND language_code = 'en' LIMIT 1);
SET @crop_banana    = (SELECT id FROM crops WHERE crop_name = 'Banana'    AND language_code = 'en' LIMIT 1);

-- ----------------------------------------------------------------------------
-- 3. Crop Diseases (EN, HI, MR — duplicate-safe inserts)
-- ----------------------------------------------------------------------------
INSERT INTO crop_diseases (
  crop_id, disease_name, disease_type, symptoms, causes, prevention,
  treatment_guidance, severity, expert_verification_required, language_code, verification_status
)
SELECT * FROM (
  -- Onion
  SELECT @crop_onion AS crop_id, 'Purple Blotch (Alternaria porri)' AS disease_name, 'fungal' AS disease_type,
    'Small water-soaked lesions on leaves that enlarge with purplish centers and yellow halos; yellowing and dieback of leaf tips.' AS symptoms,
    'Fungal infection favored by high humidity, warm temperatures, frequent rain, and poor airflow.' AS causes,
    'Practice crop rotation with non-host crops, ensure proper spacing for ventilation, use healthy disease-free bulbs/seedlings, and avoid overhead irrigation late in the day.' AS prevention,
    'Remove and destroy severely infected crop debris. Consult your local agricultural officer or Krishi Vigyan Kendra (KVK) for approved protective fungicide options and safe label instructions; avoid unverified dosages.' AS treatment_guidance,
    'high' AS severity, 1 AS expert_verification_required, 'en' AS language_code, 'sample' AS verification_status
  UNION ALL SELECT @crop_onion, 'Stemphylium Blight & Tip Yellowing', 'fungal',
    'Yellowing and pale brown spots starting from leaf tips progressing downward; dry, brittle foliage under stress.',
    'Fungal spores favored by moist leaf surfaces, heavy dew, or weakened plants experiencing thrips damage or nutrient stress.',
    'Improve field drainage, manage thrips early, avoid excess nitrogen, and maintain balanced potassium and sulphur nutrition based on soil testing.',
    'Inspect leaves closely with a hand lens to rule out thrips or purple blotch. Seek KVK/agronomist confirmation before choosing any crop protection product.',
    'medium', 1, 'en', 'needs_review'
  UNION ALL SELECT @crop_onion, 'Downy Mildew of Onion (Peronospora destructor)', 'fungal',
    'Pale greenish-yellow oval patches covered with violet-gray fuzzy growth in cool morning dew; leaves bend and collapse.',
    'Cool, wet, foggy mornings with persistent leaf wetness and poor air movement.',
    'Avoid dense planting, orient rows to catch breeze, eliminate volunteer onion bulbs, and ensure rapid morning drying of foliage.',
    'Do not apply unverified chemical mixes. Share morning leaf photos with KVK or plant pathologist for confirmed downy mildew management.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_onion, 'Basal Rot (Fusarium)', 'fungal',
    'Progressive yellowing of outer leaves, wilting, soft rotting at the basal plate, and white fungal growth near roots.',
    'Soil-borne fungus favored by warm soil temperatures and poorly drained fields.',
    'Use long crop rotation (3-4 years with non-Allium crops), ensure good drainage, solarize nursery beds, and avoid damaging bulbs during intercultural operations.',
    'Uproot and safely remove infected plants to prevent soil spread. Request agronomist advice regarding bio-control agents like Trichoderma-based soil management.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_onion, 'कांद्याची पाने पिवळी पडणे / करपा (Yellowing & Blight)', 'fungal',
    'पानांच्या टोकांपासून पिवळसरपणा सुरू होतो, पानांवर जांभळट किंवा तपकिरी ठिपके दिसतात आणि रोप कमजोर होते.',
    'जास्त आर्द्रता, पाण्याचा अयोग्य निचरा, मुळांजवळ पाणी साचणे, फुलकिड्यांचा (थ्रिप्स) प्रादुर्भाव किंवा नत्र/गंधक अन्नद्रव्यांची कमतरता.',
    'शेतात पाण्याचा योग्य निचरा ठेवा, पिकांची फेरपालट करा, निरोगी रोपे वापरा आणि माती परीक्षणानुसार संतुलित खत व्यवस्थापन करा.',
    'रोपांच्या मुळांची व पानांची तपासणी करून नेमके कारण निश्चित करा. कोणत्याही रासायनिक फवारणीसाठी किंवा प्रमाणासाठी कृषी सहाय्यक किंवा KVK चा सल्ला घ्या.',
    'medium', 1, 'mr', 'sample'
  UNION ALL SELECT @crop_onion, 'प्याज में पीलापन और झुलसा (Yellowing & Blight)', 'fungal',
    'पत्तियों के सिरे पीले पड़कर सूखने लगते हैं; नमी अधिक होने पर बैंगनी या भूरे धब्बे दिखाई देते हैं।',
    'अधिक नमी, जलभराव, थ्रिप्स कीट का प्रकोप, लगातार एक ही खेत में प्याज की खेती या पोषक तत्वों की कमी।',
    'खेत में उचित जल-निकासी रखें, फसल चक्र अपनाएं, संतुलित सिंचाई करें और मिट्टी परीक्षण के आधार पर पोषण दें।',
    'सटीक निदान के बिना रसायनों का उपयोग न करें। किसी भी अनुमोदित दवा और मात्रा की पुष्टि स्थानीय कृषि अधिकारी या KVK विशेषज्ञ से करें।',
    'medium', 1, 'hi', 'sample'
  -- Wheat
  UNION ALL SELECT @crop_wheat, 'Yellow Rust (Stripe Rust)', 'fungal',
    'Yellowish pustules arranged in narrow parallel stripes along wheat leaf blades; powdery yellow dust on fingers when touched.',
    'Wind-borne fungal pathogen thriving in cool, moist winter conditions.',
    'Grow locally recommended rust-resistant varieties, monitor fields regularly during cool mornings, and avoid late excessive nitrogen application.',
    'Report suspected yellow rust patches immediately to the local agriculture department or KVK for verified varietal advisories and approved intervention.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'Wheat Powdery Mildew', 'fungal',
    'White to grayish powdery fungal patches on upper leaf surfaces and stems; leaves later turn yellow and dry.',
    'High humidity, dense canopy, moderate temperatures, and excessive vegetative growth from high nitrogen.',
    'Maintain recommended spacing, avoid excess nitrogen, and select tolerant wheat cultivars.',
    'Consult an agricultural specialist if infection spreads toward the flag leaf before choosing approved treatments.',
    'medium', 1, 'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'Loose Smut of Wheat', 'fungal',
    'Wheat earheads transform completely into loose black powdery spore masses that blow away in wind, leaving a bare rachis.',
    'Internally seed-borne fungal infection carried inside apparently healthy grain.',
    'Always use certified disease-free seed and consult KVK for recommended solar or approved bio/seed management prior to sowing.',
    'No field spray cures smut after earhead emergence. Carefully bag and remove smutted heads before spores disperse.',
    'medium', 1, 'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'गेहूं में पीला रतुआ (Yellow Rust)', 'fungal',
    'पत्तियों पर पीले रंग की धारियां बनती हैं और छूने पर उंगलियों पर पीला पाउडर लग जाता है।',
    'ठंडा और नम मौसम तथा हवा से फैलने वाली फफूंद।',
    'रोग-रोधी किस्मों की बुवाई करें, खेत की नियमित निगरानी करें और संतुलित मात्रा में खाद का उपयोग करें।',
    'दिखाई देने पर तुरंत नजदीकी कृषि अधिकारी या KVK से जांच कराएं। बिना विशेषज्ञ सलाह के किसी रसायन की मात्रा तय न करें।',
    'high', 1, 'hi', 'sample'
  UNION ALL SELECT @crop_wheat, 'गव्हावरील तांबेरा रोग (Rust)', 'fungal',
    'पानांवर पिवळ्या किंवा नारिंगी-तपकिरी रंगाच्या पुटकुळ्या दिसतात आणि बोटांना पावडर लागते.',
    'थंड, धुकेयुक्त व दमट हवामान तसेच वाऱ्याद्वारे पसरणारे बुरशीचे बीजाणू.',
    'तांबेरा प्रतिकारक वाणांची निवड करा, वेळेवर पेरणी करा आणि जास्त नत्र वापर टाळा.',
    'तांबेरा दिसताच कृषी अधिकारी किंवा KVK शी संपर्क साधून प्रमाणित मार्गदर्शन घ्या.',
    'high', 1, 'mr', 'sample'
  -- Soybean
  UNION ALL SELECT @crop_soybean, 'Yellow Mosaic Disease (YMD)', 'viral',
    'Bright yellow and green mosaic mottling on leaves, crinkled foliage, stunted growth, and reduced pod setting.',
    'Virus transmitted primarily by whitefly (Bemisia tabaci).',
    'Plant tolerant soybean varieties, remove early infected plants carefully, manage weed hosts around bunds, and install yellow sticky traps for whitefly monitoring.',
    'Because this is a viral disease, there is no curative spray for infected plants. Focus on vector monitoring and consult KVK for integrated management guidance.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_soybean, 'Anthracnose / Pod Blight', 'fungal',
    'Irregular dark brown blotches on stems, petioles, and pods; premature leaf drop and shriveled seeds.',
    'Seed-borne and debris-borne fungus favored by persistent rain and warm humidity.',
    'Use certified healthy seeds, follow crop rotation, avoid dense sowing, and ensure good field drainage.',
    'Keep harvested seed lots free of visibly discolored pods. Consult an expert for approved seed-care and field management practices.',
    'medium', 1, 'en', 'needs_review'
  UNION ALL SELECT @crop_soybean, 'Soybean Rust (Phakopsora pachyrhizi)', 'fungal',
    'Tiny reddish-brown to tan pustules mainly on the undersides of lower leaves; severe defoliation during pod filling.',
    'Humid, overcast monsoon weather and prolonged leaf wetness.',
    'Monitor lower canopy undersides regularly during cloudy August-September periods and avoid overly dense sowing.',
    'Early detection is critical. Consult district agricultural extension officers before applying any protective management.',
    'high', 1, 'en', 'needs_review'
  UNION ALL SELECT @crop_soybean, 'सोयाबीन वरील पिवळा मोझॅक (Yellow Mosaic)', 'viral',
    'पानांवर पिवळे व हिरवे चट्टे दिसतात, पाने आकसतात आणि शेंगांची संख्या कमी होते.',
    'पांढऱ्या माशीद्वारे पसरणारा विषाणूजन्य रोग.',
    'रोगप्रतिकारक वाण निवडा, बांधावरील तण स्वच्छ ठेवा, पिवळे चिकट सापळे लावा आणि सुरुवातीला रोगग्रस्त झाडे उपटून नष्ट करा.',
    'विषाणूजन्य रोगावर थेट औषध उपलब्ध नसते; कीटक नियंत्रणासाठी आणि पुढील उपाययोजनांसाठी कृषी विज्ञान केंद्राचा सल्ला घ्या.',
    'high', 1, 'mr', 'sample'
  UNION ALL SELECT @crop_soybean, 'सोयाबीन में पीला मोज़ेक रोग (YMD)', 'viral',
    'पत्तियों पर चमकीले पीले व हरे धब्बे बनते हैं, पत्तियां सिकुड़ जाती हैं और फलियां कम लगती हैं।',
    'सफेद मक्खी द्वारा फैलने वाला विषाणु जनित रोग।',
    'सहनशील किस्में लगाएं, खेत के आसपास के खरपतवार हटाएं और पीले चिपचिपे ट्रैप लगाएं।',
    'संक्रमित पौधों को सावधानी से निकालकर नष्ट करें। सुरक्षित कीट प्रबंधन हेतु KVK से सलाह लें।',
    'high', 1, 'hi', 'sample'
  -- Tomato
  UNION ALL SELECT @crop_tomato, 'Early Blight (Alternaria solani)', 'fungal',
    'Dark brown circular spots with concentric target-board rings on older lower leaves, accompanied by surrounding yellowing.',
    'Fungal pathogen spread by splashing rain/irrigation water and warm humid weather.',
    'Use drip irrigation instead of overhead watering, stake plants for airflow, mulch soil to prevent rain splash, and prune lower touched leaves.',
    'Remove affected lower leaves carefully away from the field. Verify approved fungicide schedules with a local horticulturist or KVK.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'Late Blight of Tomato (Phytophthora infestans)', 'fungal',
    'Rapidly expanding dark water-soaked lesions on leaves and stems with white fungal edge on undersides during cool damp weather; firm brownish fruit rot.',
    'Cool, misty, rainy weather with extended leaf wetness.',
    'Provide wide spacing, shelter nurseries from rain splash, ensure fast drainage, and remove infected crop residue immediately.',
    'Late blight spreads very quickly. Alert your local horticulture officer immediately for region-approved preventive guidance.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'Tomato Leaf Curl Virus (ToLCV)', 'viral',
    'Severe upward curling and cupping of leaves, pale yellow margins, thickened veins, and stunted plant growth.',
    'Viral disease vectored by whiteflies.',
    'Use insect-proof net houses for nurseries, transplant healthy seedlings, choose resistant hybrids, and monitor whiteflies with yellow sticky traps.',
    'Rogue out severely affected plants early to protect healthy ones. No direct viral cure exists; consult KVK for safe vector management.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'Blossom-End Rot (Calcium Disorder)', 'physiological',
    'Dark leathery sunken patch at the bottom (blossom end) of green or ripening tomato fruits.',
    'Irregular watering disrupting calcium transport into developing fruits, or soil calcium/pH imbalance.',
    'Maintain consistent, even soil moisture via drip irrigation and mulching; avoid excessive ammonium nitrogen.',
    'This is NOT a fungal disease, so fungicides do not help. Test soil pH/calcium and consult a horticulturist for balanced nutrition.',
    'medium', 1, 'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'टोमॅटोवरील लवकर येणारा करपा (Early Blight)', 'fungal',
    'खालच्या जुन्या पानांवर गोलसर गडद तपकिरी वलयांकित ठिपके व त्याभोवती पिवळी किनार दिसते.',
    'गरम व दमट हवामान तसेच पानांवर सतत राहणारा ओलावा.',
    'ठिबक सिंचन वापरा, झाडांना आधार (स्टेकिंग) द्या, आच्छादन (मल्चिंग) करा आणि हवा खेळती राहील अशी लागवड करा.',
    'जास्त प्रादुर्भाव झालेली खालची पाने काढून नष्ट करा. प्रमाणित नियंत्रणासाठी कृषी तज्ज्ञांचा सल्ला घ्या.',
    'medium', 1, 'mr', 'sample'
  UNION ALL SELECT @crop_tomato, 'टमाटर का पत्ता मरोड़ रोग (Leaf Curl)', 'viral',
    'पत्तियां ऊपर की ओर मुड़कर कटोरी जैसी हो जाती हैं, किनारे पीले पड़ते हैं और पौधा बौना रह जाता है।',
    'सफेद मक्खी द्वारा फैलने वाला वायरस।',
    'नर्सरी को कीट-रोधक जाली में तैयार करें, रोगरोधी संकर किस्में लगाएं और पीले चिपचिपे ट्रैप का उपयोग करें।',
    'वायरस का सीधा इलाज नहीं होता। शुरुआती संक्रमित पौधे निकालें और वेक्टर नियंत्रण हेतु KVK से संपर्क करें।',
    'high', 1, 'hi', 'sample'
  -- Cotton
  UNION ALL SELECT @crop_cotton, 'Bacterial Leaf Blight (Angular Leaf Spot)', 'bacterial',
    'Angular water-soaked dark green spots bounded by leaf veins that turn brown to black; leaf shedding and boll rot possible.',
    'Bacterial pathogen spread via infected seed, rain splash, and humid conditions.',
    'Use acid-delinted/certified disease-free seeds, practice crop rotation, and remove previous season cotton stalks promptly.',
    'Avoid working in wet fields to minimize spread. Consult KVK for verified management options suitable for your region.',
    'medium', 1, 'en', 'sample'
  UNION ALL SELECT @crop_cotton, 'Cotton Leaf Reddening (Physiological)', 'physiological',
    'Leaves turn purple-red starting from margins, especially during boll development and cool nights.',
    'Often linked to magnesium or nitrogen imbalance, moisture stress, sudden temperature drops, or sucking pest injury.',
    'Conduct soil testing, maintain balanced nutrition (including secondary nutrients if deficient), manage drainage, and scout for jassids/aphids.',
    'Determine whether reddening is nutritional, climatic, or pest-induced before applying any foliar nutrient. Confirm with a local agronomist.',
    'medium', 1, 'en', 'needs_review'
  UNION ALL SELECT @crop_cotton, 'कापसावरील लाल्या रोग (Leaf Reddening)', 'physiological',
    'बोंडे भरण्याच्या अवस्थेत कडापासून पाने लालसर-जांभळी पडतात आणि पानांची कार्यक्षमता कमी होते.',
    'अन्नद्रव्यांची कमतरता (मॅग्नेशियम/नत्र/पालाश), थंड रात्रीचे तापमान, पाण्याचा ताण किंवा रसशोषक किडींचा प्रादुर्भाव.',
    'माती परीक्षणानुसार संतुलित अन्नद्रव्ये द्या, शेतात ओलावा टिकवून ठेवा आणि तुडतुडे व माव्याची नियमित पाहणी करा.',
    'लाल्याचे नेमके कारण तपासल्याशिवाय फवारणी करू नका; कृषी तज्ज्ञ किंवा KVK चा सल्ला घ्या.',
    'medium', 1, 'mr', 'sample'
  -- Rice
  UNION ALL SELECT @crop_rice, 'Rice Blast (Magnaporthe oryzae)', 'fungal',
    'Spindle/diamond-shaped lesions with gray-white centers and dark brown borders on leaves; neck blast causes empty white panicles.',
    'High humidity, cool dewy nights, cloudiness, and excessive nitrogen fertilizer.',
    'Use blast-resistant varieties, split nitrogen wisely rather than applying excess urea, and keep bunds clean.',
    'Consult your agricultural extension officer quickly if lesions reach upper flag leaves or panicle necks.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_rice, 'Bacterial Leaf Blight of Rice (BLB)', 'bacterial',
    'Yellowish water-soaked stripes starting from leaf tips and margins extending downward with wavy dried edges.',
    'Heavy rain, strong winds causing leaf bruising, deep standing water, and excess nitrogen.',
    'Drain excessive standing water when possible, avoid clipping seedling tips during transplanting, and select tolerant cultivars.',
    'Do not apply antibiotics or unverified sprays. Seek KVK confirmation for proper cultural and varietal management.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_rice, 'धान का झोंका रोग (Blast)', 'fungal',
    'पत्तियों पर नाव या आंख के आकार के भूरे किनारे और बीच से भूरे-सफेद धब्बे बनते हैं। बालियों की गर्दन सड़ने से दाने खाली रह जाते हैं।',
    'अधिक नमी, लगातार बादल, ठंडी रातें और आवश्यकता से अधिक यूरिया का उपयोग।',
    'रोग-रोधी किस्में चुनें, नाइट्रोजन की मात्रा बांटकर दें और खेत में उचित हवा का बहाव बनाए रखें।',
    'बाली निकलते समय लक्षण दिखते ही तुरंत नजदीकी कृषि विज्ञान केंद्र (KVK) से परामर्श लें।',
    'high', 1, 'hi', 'sample'
  -- Potato
  UNION ALL SELECT @crop_potato, 'Late Blight of Potato', 'fungal',
    'Dark brownish-black irregular blotches on leaf tips/margins with white mold growth under damp leaves; rapidly blackens stems in fog.',
    'Cool temperatures with persistent winter fog, dew, or unseasonal drizzle.',
    'Plant healthy certified tubers, maintain good ridge height (earthing up), avoid evening overhead irrigation, and watch weather alerts closely.',
    'Potato late blight can collapse a field within days. Contact local agricultural experts immediately for approved protective advisories.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_potato, 'आलू में पछेती झुलसा (Late Blight)', 'fungal',
    'पत्तियों के किनारों पर काले-भूरे पानी भीगे धब्बे और सुबह के समय निचली सतह पर सफेद फफूंद दिखती है।',
    'ठंडा, कोहरायुक्त और नमी भरा मौसम।',
    'प्रमाणित रोग-मुक्त बीज का उपयोग करें, समय पर मिट्टी चढ़ाएं और मौसम चेतावनी पर ध्यान दें।',
    'रोग के शुरुआती संकेत मिलते ही कृषि अधिकारी या KVK से तुरंत अनुमोदित सुरक्षात्मक उपाय पूछें।',
    'high', 1, 'hi', 'sample'
  -- Sugarcane
  UNION ALL SELECT @crop_sugarcane, 'Red Rot of Sugarcane', 'fungal',
    'Yellowing and drying of top spindle leaves; splitting the cane lengthwise reveals reddened internal tissue crossed by white transverse patches with alcoholic odor.',
    'Infected seed setts and poor drainage in waterlogged fields.',
    'Always plant certified disease-free seed setts, ensure strict field drainage, and avoid ratooning heavily infected fields.',
    'Uproot and destroy affected clumps safely; no foliar spray cures internal red rot. Consult sugar factory/KVK agronomists.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_sugarcane, 'उसावरील लाल कुज रोग (Red Rot)', 'fungal',
    'शेंड्याची पाने पिवळी पडून वाळतात; ऊस उभा चिरल्यास आतला गाभा लालसर दिसतो व त्यावर पांढरे आडवे पट्टे आढळतात.',
    'रोगग्रस्त बेणे आणि शेतात पाण्याचा अयोग्य निचरा.',
    'निरोगी व प्रमाणित बेण्याची लागवड करा, निचरा सुधारवा आणि रोगग्रस्त शेताचे खोडवा पीक घेऊ नका.',
    'प्रादुर्भाव झालेले बेट मुळासकट काढून नष्ट करा; पुढील नियंत्रणासाठी KVK किंवा ऊस तज्ज्ञांचा सल्ला घ्या.',
    'high', 1, 'mr', 'sample'
  -- Grapes
  UNION ALL SELECT @crop_grapes, 'Downy Mildew of Grapes (Plasmopara viticola)', 'fungal',
    'Oily yellow translucent spots on upper leaf surfaces with white downy fungal growth underneath; shriveling and browning of young bunches.',
    'High humidity, morning dew, and unseasonal rains after fruit pruning.',
    'Maintain open canopy management for airflow, follow weather-based advisory bulletins, and remove fallen infected debris.',
    'Consult regional grape research centers (e.g., NRC Grapes / KVK) for weather-calibrated approved fungicide programs.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_grapes, 'द्राक्षांवरील केवडा रोग (Downy Mildew)', 'fungal',
    'पानांच्या वरच्या बाजूला तेलकट पिवळसर ठिपके आणि खालच्या बाजूला पांढरट बुरशीची वाढ दिसते; घड करपतात.',
    'अवेळी पाऊस, धुके, दव आणि जास्त आर्द्रता.',
    'कॅनोपी व्यवस्थापन करून हवा खेळती ठेवा आणि हवामान अंदाजानुसार द्राक्ष बागेचे नियोजन करा.',
    'अचूक व सुरक्षित उपाययोजनेसाठी राष्ट्रीय द्राक्ष संशोधन केंद्र किंवा KVK सल्लागारांचा सल्ला घ्या.',
    'high', 1, 'mr', 'sample'
  UNION ALL SELECT @crop_grapes, 'Powdery Mildew of Grapes', 'fungal',
    'Grayish-white powdery coating on leaves, shoots, and developing berries; scarred or cracked berries in severe cases.',
    'Warm dry-to-moderately humid cloudy days with dense shaded canopies.',
    'Ensure proper shoot thinning and sunlight penetration through the vine canopy.',
    'Verify region-specific safe sulfur or approved control schedules with a viticulture specialist.',
    'medium', 1, 'en', 'sample'
  -- Maize
  UNION ALL SELECT @crop_maize, 'Turcicum Leaf Blight (Northern Corn Leaf Blight)', 'fungal',
    'Long cigar-shaped grayish-green to tan necrotic lesions parallel to leaf margins.',
    'Cool, humid, overcast conditions during vegetative to tasseling stages.',
    'Select tolerant maize hybrids, rotate crops with non-cereal legumes, and manage excess crop residue.',
    'Confirm severity during silking with a local agronomist before considering approved interventions.',
    'medium', 1, 'en', 'sample'
  -- Groundnut
  UNION ALL SELECT @crop_groundnut, 'Tikka Leaf Spot (Early & Late Leaf Spot)', 'fungal',
    'Circular dark brown/black spots on leaflets surrounded by yellow halos; premature leaf shedding reduces pod filling.',
    'Humid monsoon conditions and repeated groundnut cultivation in the same plot.',
    'Use tolerant varieties, rotate with cereals like pearl millet or sorghum, and remove infected stubble.',
    'Consult KVK if spotting expands rapidly prior to pod maturity for approved protective options.',
    'medium', 1, 'en', 'sample'
  -- Chickpea
  UNION ALL SELECT @crop_chickpea, 'Fusarium Wilt of Chickpea', 'fungal',
    'Sudden drooping and yellowing of leaves in scattered patches; roots show dark brown discoloration inside the vascular core when split.',
    'Soil-borne fungus favored by warm dry soil and repeated chickpea cropping.',
    'Use wilt-resistant chickpea varieties, practice 3-4 year crop rotation, and avoid sowing too early when soil is warm.',
    'No curative spray exists once wilted. Confirm diagnosis via KVK and plan resistant varieties + bio-control seed care next season.',
    'high', 1, 'en', 'sample'
  UNION ALL SELECT @crop_chickpea, 'हरभऱ्यावरील मर रोग (Wilt)', 'fungal',
    'झाडे हिरवट पिवळी पडून अचानक सुकतात; खोड किंवा मूळ उभे चिरल्यास आतील भाग काळा/तपकिरी दिसतो.',
    'जमिनीतून पसरणारी फ्यूजेरियम बुरशी आणि वारंवार एकाच शेतात हरभरा लागवड.',
    'मर-प्रतिकारक वाणांची निवड करा, पिकांची फेरपालट करा आणि लागवडीपूर्वी तज्ज्ञ मार्गदर्शनानुसार बीजप्रक्रिया करा.',
    'रोग आल्यानंतर फवारणीचा उपयोग होत नाही; पुढील हंगामासाठी KVK च्या सल्ल्याने ट्रायकोडर्मा व्यवस्थापन करा.',
    'high', 1, 'mr', 'sample'
  -- Banana
  UNION ALL SELECT @crop_banana, 'Sigatoka Leaf Spot', 'fungal',
    'Narrow yellow-brown streaks running parallel to leaf veins that enlarge into dead grayish patches with yellow borders, lowering bunch weight.',
    'Warm rainy weather, high humidity, dense plantations, and poor drainage.',
    'Maintain proper spacing, remove weeds, prune severely spotted dried leaves carefully, and ensure good field drainage.',
    'Consult a horticulture officer or KVK for safe pruning hygiene and approved preventive schedules.',
    'medium', 1, 'en', 'sample'
) AS src
WHERE NOT EXISTS (
  SELECT 1 FROM crop_diseases d
  WHERE d.disease_name = src.disease_name
    AND d.language_code = src.language_code
);

-- ----------------------------------------------------------------------------
-- 4. Weather Guidance (Rich EN, HI, MR coverage across ALL 8 condition types!)
-- ----------------------------------------------------------------------------
INSERT INTO weather_guidance (
  crop_id, condition_type, title, advisory, precautions, season,
  language_code, verification_status
)
SELECT * FROM (
  -- Onion
  SELECT @crop_onion AS crop_id, 'high_humidity' AS condition_type,
    'High Humidity & Continuous Dew Advisory for Onion' AS title,
    'Humid and cloudy weather accelerates fungal leaf diseases like purple blotch and stemphylium blight, which commonly cause leaf yellowing.' AS advisory,
    'Avoid evening overhead irrigation, ensure clear drainage channels, and inspect older leaves for early purplish/brown lesions.' AS precautions,
    'Kharif / Late Kharif / Winter fog' AS season, 'en' AS language_code, 'sample' AS verification_status
  UNION ALL SELECT @crop_onion, 'heavy_rain',
    'Heavy Rainfall Drainage Guidance for Onion',
    'Onion roots are shallow and extremely sensitive to standing water. Waterlogged beds quickly cause yellowing leaves and basal/root rot.',
    'Open field drains immediately before and after heavy rain. Avoid walking in soggy beds and postpone intercultural weeding until soil drains properly.',
    'Kharif / Unseasonal rain', 'en', 'sample'
  UNION ALL SELECT @crop_onion, 'heavy_rain',
    'कांदा पिकासाठी अतिवृष्टी व पाण्याचा निचरा सल्ला',
    'कांद्याची मुळे उथळ असतात. शेतात पाणी साचून राहिल्यास पाने पिवळी पडणे व मुळकूज/मानकूज झपाट्याने वाढते.',
    'पावसापूर्वी व पावसानंतर तातडीने चर काढून पाणी बाहेर काढा. चिखल असताना शेतात वावरणे आणि खुरपणी टाळा.',
    'खरीप / अवकाळी पाऊस', 'mr', 'sample'
  UNION ALL SELECT @crop_onion, 'heatwave',
    'Summer Heatwave Irrigation Advisory for Onion',
    'Extreme heat accelerates evaporation, slows bulb expansion, and triggers thrips population spikes in onion crops.',
    'Prefer light, frequent irrigation during cool morning or evening hours. Avoid midday watering and monitor inner leaf sheaths for thrips.',
    'Rabi / Summer', 'en', 'sample'
  UNION ALL SELECT @crop_onion, 'high_humidity',
    'प्याज में अधिक नमी और कोहरे हेतु सलाह',
    'लगातार बादल, ओस और उच्च आर्द्रता से बैंगनी धब्बा (Purple Blotch) और झुलसा रोग का खतरा तेजी से बढ़ता है।',
    'शाम के समय ऊपर से सिंचाई न करें, जल-निकासी साफ रखें और सुबह पत्तियों की नियमित जांच करें।',
    'खरीफ / सर्दी', 'hi', 'sample'
  -- Wheat
  UNION ALL SELECT @crop_wheat, 'heatwave',
    'Terminal Heat Stress Advisory for Wheat',
    'Sudden unseasonal rise in temperature during grain filling can cause premature leaf yellowing and shriveled grains.',
    'Provide light, timely irrigation during cool morning/evening hours to lower canopy temperature where water availability permits.',
    'Late Rabi', 'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'wind',
    'Strong Wind & Lodging Prevention Advisory for Wheat',
    'High-speed winds combined with wet soil during grain filling can flatten (lodge) tall wheat crops and cut yield.',
    'Avoid irrigating on days with forecasted strong gusty winds or hail. Do not over-apply nitrogen during vegetative stages.',
    'Rabi (Maturity)', 'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'high_humidity',
    'गेहूं में ठंडे व नम मौसम पर पीला रतुआ चेतावनी',
    'लगातार ठंड, कोहरे और हल्की बूंदाबांदी में गेहूं की पत्तियों पर पीला रतुआ (Yellow Rust) तेजी से फैल सकता है।',
    'खेत की मेड़ों व ठंडे हिस्सों की सुबह नियमित निगरानी करें। पीली धारियां दिखने पर तुरंत कृषि अधिकारी को सूचित करें।',
    'रबी', 'hi', 'sample'
  UNION ALL SELECT @crop_wheat, 'frost',
    'Frost / Cold Spell Advisory for Late-Sown Wheat',
    'Severe frost nights during flowering can sterilize florets and affect grain setting.',
    'Maintain light soil moisture before forecasted frost nights and monitor sensitive low-lying plots closely.',
    'Rabi (Winter)', 'en', 'sample'
  -- Soybean
  UNION ALL SELECT @crop_soybean, 'heavy_rain',
    'सोयाबीनसाठी अतिवृष्टी व निचरा मार्गदर्शन',
    'सलग जास्त पावसामुळे शेतात पाणी साचून सोयाबीनची पाने पिवळी पडणे व मुळे कुजणे वाढते.',
    'सरी-वरंबा किंवा रुंद वरंबा सरी (BBF) पद्धतीचा वापर करा आणि साचलेले पाणी तातडीने शेताबाहेर काढा.',
    'खरीप', 'mr', 'sample'
  UNION ALL SELECT @crop_soybean, 'drought',
    'Dry Spell Protection Advisory for Soybean',
    'Moisture stress during flowering and pod filling causes flower drop, empty pods, and lower grain weight.',
    'Adopt straw/crop-residue mulching between rows, control weeds to conserve soil water, and provide protective irrigation if available.',
    'Kharif', 'en', 'sample'
  UNION ALL SELECT @crop_soybean, 'high_humidity',
    'सोयाबीन में लगातार बारिश व नमी से फफूंद सावधानी',
    'अधिक नमी और बादल छाए रहने पर एंथ्रेकनोज, पॉड ब्लाइट और सोयाबीन रस्ट बढ़ सकता है।',
    'निचली पत्तियों की उल्टी सतह जांचते रहें और जलभराव से फसल बचाएं। कटाई के बाद बीजों को अच्छी तरह सुखाएं।',
    'खरीप', 'hi', 'sample'
  -- Tomato
  UNION ALL SELECT @crop_tomato, 'cold_wave',
    'ठंड और पाले से टमाटर की सुरक्षा (Cold Wave Advisory)',
    'तेज ठंड या पाले से टमाटर की पत्तियां झुलस सकती हैं और फूल गिरने की समस्या बढ़ जाती है।',
    'शाम के समय हल्की सिंचाई करें, छोटे पौधों को संरक्षित रखें और सुरक्षित स्थानीय उपायों हेतु KVK से सलाह लें।',
    'रबी', 'hi', 'sample'
  UNION ALL SELECT @crop_tomato, 'high_humidity',
    'Humid & Rainy Weather Blight Alert for Tomato',
    'Continuous wet foliage dramatically increases Early Blight and Late Blight risk in tomato crops.',
    'Use drip irrigation instead of overhead sprinklers, prune lower leaves touching soil, stake plants, and harvest ripe fruits promptly.',
    'Kharif / Monsoon', 'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'heatwave',
    'टोमॅटोसाठी उष्णतेची लाट व फुलगळ नियंत्रण सल्ला',
    'अतिरिक्त उष्णतेमुळे टोमॅटोमध्ये फुलगळ वाढते आणि फळांवर सनस्कॅल्ड (उन्हाचे डाग) पडतात.',
    'ठिबकद्वारे नियमित हलके पाणी द्या, जमिनीवर मल्चिंग करा आणि आवश्यक असल्यास शेडनेट/सावलीचे नियोजन करा.',
    'उन्हाळी', 'mr', 'sample'
  -- Cotton
  UNION ALL SELECT @crop_cotton, 'drought',
    'Dry Spell / Moisture Stress Advisory for Cotton',
    'Extended dry spells during flowering and boll formation cause square shedding and leaf reddening.',
    'Adopt soil mulching with crop residue to conserve moisture, control competing weeds, and prioritize protective irrigation at critical flowering/boll stages if available.',
    'Kharif', 'en', 'sample'
  UNION ALL SELECT @crop_cotton, 'heavy_rain',
    'Excess Rain & Boll Rot Caution for Cotton',
    'Prolonged wet spells during boll opening invite boll rot fungi and lint discoloration.',
    'Drain standing water immediately, avoid dense canopy overlap, and harvest dry opened bolls promptly between rain breaks.',
    'Late Kharif', 'en', 'sample'
  -- Rice
  UNION ALL SELECT @crop_rice, 'heavy_rain',
    'Flooding & Excess Water Management for Rice',
    'Submerged seedlings and deep stagnant water weaken roots and promote bacterial leaf blight spread.',
    'Open excess water outlets slowly to keep shallow regulated water depth; postpone top-dressing urea until water stabilizes.',
    'Kharif', 'en', 'sample'
  UNION ALL SELECT @crop_rice, 'high_humidity',
    'धान में उमस व बादल मौसम पर झोंका एवं कीट सलाह',
    'अधिक आर्द्रता व बादलों से धान में झोंका रोग (Blast) और भूरा फुदका (BPH) तेजी से बढ़ सकते हैं।',
    'पौधों के निचले हिस्से को नियमित जांचें, अत्यधिक यूरिया न डालें और खेत में हवा का संचरण रखें।',
    'खरीफ', 'hi', 'sample'
  -- Potato
  UNION ALL SELECT @crop_potato, 'frost',
    'Frost & Heavy Fog Warning for Potato',
    'Sub-zero or near-frost nights scorch potato foliage, while lingering fog strongly triggers Late Blight outbreaks.',
    'Give light evening irrigation prior to forecasted frost nights and monitor upper and lower leaf surfaces daily for dark water-soaked blight lesions.',
    'Rabi (Dec-Jan)', 'en', 'sample'
  UNION ALL SELECT @crop_potato, 'cold_wave',
    'आलू की फसल के लिए शीतलहर व पाला चेतावनी',
    'पाले से आलू की पत्तियां काली पड़कर झुलस जाती हैं और कोहरे में पछेती झुलसा तेजी से फैलता है।',
    'पाले की आशंका होने पर शाम को हल्की सिंचाई करें और कंदों को खुला न रहने दें (मिट्टी चढ़ाकर रखें)।',
    'रबी', 'hi', 'sample'
  -- Grapes
  UNION ALL SELECT @crop_grapes, 'heavy_rain',
    'द्राक्ष बागेसाठी अवकाळी पाऊस व दव धोक्याचा इशारा',
    'अवकाळी पावसामुळे व जास्त आर्द्रतेमुळे फळ छाटणीनंतर केवडा रोग (Downy Mildew) आणि मणी तडकण्याचा धोका वाढतो.',
    'पावसानंतर बागेत साचलेले पाणी बाहेर काढा, हवा खेळती राहील अशी कॅनोपी ठेवा आणि तात्काळ तज्ज्ञ सल्ल्याने पुढील नियोजन करा.',
    'रब्बी / अवकाळी पाऊस', 'mr', 'sample'
  UNION ALL SELECT @crop_grapes, 'heatwave',
    'High Temperature Sunburn Advisory for Grapes',
    'Intense afternoon heat during berry development causes berry shriveling and sunburn damage.',
    'Maintain sufficient healthy leaf shade over developing bunches and regulate drip irrigation carefully during peak afternoon heat.',
    'Summer / Harvest', 'en', 'sample'
  -- Sugarcane
  UNION ALL SELECT @crop_sugarcane, 'drought',
    'उसासाठी उन्हाळी पाण्याचा ताण व पाचट व्यवस्थापन',
    'दीर्घकाळ पाऊस न पडल्यास किंवा उन्हाळ्यात पाण्याची कमतरता भासल्यास उसाच्या कांड्या लहान राहतात.',
    'सरीमध्ये उसाच्या पाचटाचे आच्छादन करा, तण नियंत्रणात ठेवा आणि उपलब्ध पाण्याचे ठिबक सिंचनाद्वारे योग्य नियोजन करा.',
    'उन्हाळी', 'mr', 'sample'
  -- Banana
  UNION ALL SELECT @crop_banana, 'wind',
    'Strong Wind & Lodging Protection for Banana',
    'Heavy fruiting banana plants easily topple during thunderstorms and gusty winds.',
    'Provide sturdy propping (bamboo/rope support) to heavy bunch-bearing plants, maintain live windbreaks along borders, and keep drainage clear.',
    'Pre-monsoon / Monsoon', 'en', 'sample'
  -- Chickpea
  UNION ALL SELECT @crop_chickpea, 'frost',
    'हरभरा पिकासाठी थंडी व धुके मार्गदर्शन',
    'फुलोरा अवस्थेत कडाक्याची थंडी किंवा धुके राहिल्यास घाटे कमी लागतात व घाटे अळीचा प्रादुर्भाव वाढू शकतो.',
    'पिकावर सापळा व पक्षीथांबे बसवा, अळीची नियमित पाहणी करा आणि पालेपासून बचावासाठी KVK चा सल्ला घ्या.',
    'रब्बी', 'mr', 'sample'
  -- Maize
  UNION ALL SELECT @crop_maize, 'heavy_rain',
    'Waterlogging Drainage Advisory for Maize',
    'Maize is highly sensitive to standing water, especially during seedling and flowering stages; leaves rapidly turn yellow.',
    'Ensure sloped ridge-and-furrow drainage and immediately clear blocked field channels during continuous rainfall.',
    'Kharif', 'en', 'sample'
  -- Groundnut
  UNION ALL SELECT @crop_groundnut, 'normal',
    'Ideal Sowing & Soil Moisture Window for Groundnut',
    'Warm moderate weather with light crumbly moist soil promotes uniform germination and smooth peg penetration.',
    'Ensure well-drained seedbed preparation, use Rhizobium-inoculated healthy kernels, and maintain weed-free rows during the first 35 days.',
    'Kharif / Summer', 'en', 'sample'
) AS src
WHERE NOT EXISTS (
  SELECT 1 FROM weather_guidance w
  WHERE w.title = src.title
    AND w.language_code = src.language_code
);

-- ----------------------------------------------------------------------------
-- 5. Fertilizers (Soil-test guided, zero unverified chemical dosages)
-- ----------------------------------------------------------------------------
INSERT INTO fertilizers (
  crop_id, fertilizer_name, fertilizer_type, primary_nutrients,
  application_stage, application_method, safety_notes, notes,
  language_code, verification_status
)
SELECT * FROM (
  -- Onion
  SELECT @crop_onion AS crop_id, 'Well-Decomposed Farmyard Manure (FYM) / Vermicompost' AS fertilizer_name, 'organic' AS fertilizer_type,
    'Organic carbon, trace macro & micronutrients' AS primary_nutrients,
    'Land preparation (basal before transplanting)' AS application_stage,
    'Incorporate evenly into topsoil during final ploughing before bed preparation.' AS application_method,
    'Always use fully decomposed compost; fresh manure can attract pests and cause bulb rot.' AS safety_notes,
    'Improves soil drainage, aeration, and water-holding balance for onion bulbs. Exact quantity should follow soil test recommendations.' AS notes,
    'en' AS language_code, 'sample' AS verification_status
  UNION ALL SELECT @crop_onion, 'Sulphur-Containing Fertilizer (Soil-Test Guided)', 'mineral',
    'Sulphur (S)', 'Basal or early vegetative growth',
    'Incorporate into soil based on soil-test deficiency report.',
    'Avoid over-application; verify soil pH and existing sulphur status before adding.',
    'Sulphur supports onion pungency, bulb quality, and healthy green foliage.', 'en', 'sample'
  UNION ALL SELECT @crop_onion, 'Nitrogen-Phosphorus-Potassium (NPK) Balanced Nutrition', 'mineral',
    'Nitrogen (N), Phosphorus (P), Potassium (K)',
    'Split application: basal + early vegetative growth; avoid heavy late nitrogen',
    'Apply phosphorus and potassium as basal; split nitrogen based on crop stage and soil health card.',
    'Excess late nitrogen can delay maturity, weaken bulb storage life, and make leaves prone to diseases and yellowing if imbalanced.',
    'Always derive exact N:P:K rates from your Soil Health Card or KVK recommendation.', 'en', 'needs_review'
  UNION ALL SELECT @crop_onion, 'कांद्यासाठी गंधक (Sulphur) व कुजलेले शेणखत', 'organic',
    'सेंद्रिय कार्बन, गंधक (S) व सूक्ष्म अन्नद्रव्ये', 'लागवडीपूर्वी व सुरुवातीच्या वाढीची अवस्था',
    'चांगले कुजलेले शेणखत पूर्वमशागतीच्या वेळी मिसळा; माती परीक्षणानुसार गंधक द्या.',
    'अपूर्ण कुजलेले शेणखत वापरू नका, त्यामुळे मुळकूज किंवा हुमणीचा त्रास वाढतो.',
    'कांद्याचा दर्जा, तिखटपणा आणि साठवण क्षमता सुधारण्यासाठी उपयुक्त. अचूक प्रमाणासाठी माती परीक्षण करा.', 'mr', 'sample'
  -- Wheat
  UNION ALL SELECT @crop_wheat, 'गेहूं के लिए संतुलित NPK और गोबर की खाद (FYM)', 'organic',
    'नाइट्रोजन (N), फॉस्फोरस (P), पोटाश (K) एवं जैविक कार्बन',
    'बुवाई के समय (बेसल) और पहली/दूसरी सिंचाई के बाद विभाजित मात्रा में नाइट्रोजन',
    'खेत की तैयारी के समय सड़ी हुई गोबर की खाद मिलाएं। फॉस्फोरस व पोटाश बुवाई पर दें तथा नाइट्रोजन को फसल अवस्था अनुसार बांटकर दें।',
    'अत्यधिक यूरिया/नाइट्रोजन डालने से फसल गिर सकती है और रतुआ/फफूंद रोग का खतरा बढ़ता है।',
    'सटीक मात्रा हमेशा मिट्टी परीक्षण (Soil Health Card) और स्थानीय कृषि विज्ञान केंद्र की सिफारिश के अनुसार ही तय करें।', 'hi', 'sample'
  UNION ALL SELECT @crop_wheat, 'Zinc Sulphate (Soil-Test Guided Micronutrient)', 'micronutrient',
    'Zinc (Zn), Sulphur (S)', 'Basal soil application when deficiency is confirmed',
    'Apply separately rather than mixing directly with phosphatic fertilizers.',
    'Use only when soil test or agronomist confirms zinc deficiency.',
    'Prevents stunted growth and chlorotic bands in wheat leaves in zinc-deficient Indian soils.', 'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'Urea / Split Nitrogen Management', 'mineral',
    'Nitrogen (N)', 'Crown root initiation (CRI) and active tillering stages',
    'Apply in moist soil after irrigation rather than standing water or dry hot afternoons.',
    'Avoid heavy nitrogen application late at flowering/grain filling.',
    'Follow Soil Health Card or leaf-color chart guidance for exact rate.', 'en', 'sample'
  -- Soybean
  UNION ALL SELECT @crop_soybean, 'Rhizobium & PSB Bio-Fertilizer Seed Treatment', 'bio',
    'Symbiotic nitrogen-fixing bacteria & phosphorus-solubilizing bacteria',
    'Just prior to sowing (seed inoculation)',
    'Shade-dry inoculated seeds gently before sowing; avoid exposing bio-cultures to direct harsh sunlight or mixing with incompatible chemical dressings.',
    'Check expiry date and crop-specific strain label before use.',
    'Supports natural root nodulation and reduces external nitrogen requirement in soybean.', 'en', 'sample'
  UNION ALL SELECT @crop_soybean, 'Sulphur & Balanced Phosphorus Management', 'mineral',
    'Phosphorus (P), Sulphur (S)', 'Basal application at sowing',
    'Place near seed zone as recommended for soybean sowing implements.',
    'Avoid excessive salt contact directly with germinating seeds.',
    'Important for oilseed content, root development, and pod formation.', 'en', 'sample'
  -- Tomato
  UNION ALL SELECT @crop_tomato, 'Neem Cake + Vermicompost Soil Amendment', 'organic',
    'Organic matter, slow-release nutrients', 'Bed preparation prior to transplanting',
    'Mix into raised beds along with well-rotted compost.',
    'Keep away from pets/livestock during storage and wear gloves when handling dusty amendments.',
    'Improves rhizosphere health and supports uniform root growth in tomato.', 'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'Calcium & Boron Balanced Support (Deficiency-Guided)', 'micronutrient',
    'Calcium (Ca), Boron (B)', 'Flowering and early fruit setting stage',
    'Follow drip fertigation or foliar guidance strictly after confirming deficiency symptoms such as blossom-end rot.',
    'Do not apply arbitrary concentrations; consult a horticulturist to avoid leaf scorch.',
    'Steady soil moisture is equally essential for calcium uptake in tomato.', 'en', 'needs_review'
  -- Cotton
  UNION ALL SELECT @crop_cotton, 'Potassium & Magnesium Nutrition (Soil-Test Guided)', 'mineral',
    'Potassium (K), Magnesium (Mg)', 'Squaring, flowering, and boll development',
    'Incorporate basal potassium and provide supplemental nutrition only as advised by soil test results.',
    'Do not apply blindly when reddening may be caused by sucking pests or waterlogging.',
    'Helps improve boll retention and reduce physiological leaf reddening risk.', 'en', 'sample'
  UNION ALL SELECT @crop_cotton, 'कापसासाठी शेणखत आणि सेंद्रिय कर्ब व्यवस्थापन', 'organic',
    'सेंद्रिय कार्बन, सूक्ष्म अन्नद्रव्ये', 'लागवडीपूर्वी पूर्वमशागतीच्या वेळी',
    'चांगले कुजलेले शेणखत जमिनीत समप्रमाणात मिसळावे.',
    'न कुजलेले शेणखत वापरल्यास हुमणी अळी किंवा बुरशीचा त्रास होऊ शकतो.',
    'जमिनीची पाणी धरून ठेवण्याची क्षमता व मुळांची वाढ सुधारण्यासाठी उपयुक्त. अचूक प्रमाणासाठी माती परीक्षण करावे.', 'mr', 'sample'
  -- Rice
  UNION ALL SELECT @crop_rice, 'Green Manuring (Dhaincha / Sunnhemp) & Split NPK', 'organic',
    'Organic nitrogen, humus, balanced NPK', 'Pre-transplanting + active tillering / panicle initiation',
    'Incorporate green manure crop before puddling and split nitrogen guided by Leaf Color Chart (LCC).',
    'Avoid dumping excess urea during cloudy blast-prone weather.',
    'Improves soil fertility and reduces synthetic nitrogen losses in paddy fields.', 'en', 'sample'
  UNION ALL SELECT @crop_rice, 'धान में जिंक और संतुलित उर्वरक प्रबंधन', 'micronutrient',
    'जिंक (Zn), नाइट्रोजन (N), फॉस्फोरस (P), पोटाश (K)', 'रोपाई से पहले और कल्ले फूटने की अवस्था',
    'मिट्टी परीक्षण में कमी होने पर ही जिंक का उपयोग करें; फॉस्फेट खाद के साथ सीधे न मिलाएं।',
    'अत्यधिक यूरिया से झोंका रोग व भूरा फुदका का प्रकोप बढ़ता है।',
    'लीफ कलर चार्ट (LCC) और Soil Health Card से सटीक मात्रा तय करें।', 'hi', 'sample'
  -- Sugarcane
  UNION ALL SELECT @crop_sugarcane, 'Pressmud Compost & Bio-Consortia (Acetobacter / PSB)', 'bio',
    'Organic carbon, biological N-fixation & P-solubilization', 'Planting & earthing-up stages',
    'Incorporate well-decomposed pressmud/FYM into furrows; keep soil moist after bio-fertilizer application.',
    'Avoid applying chemical fungicides immediately alongside live bio-cultures.',
    'Sustains long-duration sugarcane soil health and root vigor.', 'en', 'sample'
  -- Potato
  UNION ALL SELECT @crop_potato, 'Well-Rotted FYM & Balanced Potassium Nutrition', 'soil_amendment',
    'Organic carbon, Potassium (K), Phosphorus (P)', 'Pre-planting & earthing-up',
    'Mix compost thoroughly before ridge preparation; potassium supports tuber size, starch quality, and stress tolerance.',
    'Avoid fresh uncomposted manure which increases common scab risk.',
    'Follow Soil Health Card for exact NPK recommendations.', 'en', 'sample'
  -- Maize
  UNION ALL SELECT @crop_maize, 'Split Nitrogen with Basal Phosphorus & Potassium', 'mineral',
    'Nitrogen (N), Phosphorus (P), Potassium (K)', 'Basal + knee-high + pre-tasseling stages',
    'Apply nitrogen in moist soil alongside earthing up to prevent volatilization loss.',
    'Avoid applying urea in standing water or harsh midday sun.',
    'Tailor exact rates to soil test and hybrid duration.', 'en', 'sample'
  -- Groundnut
  UNION ALL SELECT @crop_groundnut, 'Gypsum & Rhizobium Support for Groundnut', 'soil_amendment',
    'Calcium (Ca), Sulphur (S), Nitrogen-fixing bacteria', 'Seed treatment + flowering/pegging stage (soil-test guided)',
    'Incorporate gypsum around the pegging zone when confirmed beneficial by local extension advice.',
    'Check soil pH and local KVK recommendations before applying.',
    'Calcium improves pod filling and reduces empty pods ("pops").', 'en', 'sample'
  -- Chickpea
  UNION ALL SELECT @crop_chickpea, 'Rhizobium + Trichoderma (Consult KVK) & Light Basal NPK', 'bio',
    'Biological N-fixation, balanced starter nutrients', 'Seed inoculation / basal sowing',
    'Shade-dry inoculated seeds carefully before sowing in conserved winter moisture.',
    'Avoid high nitrogen rates that induce excess leafy growth and lodging.',
    'Legume crops satisfy much of their own nitrogen requirement via root nodules.', 'en', 'sample'
  -- Grapes
  UNION ALL SELECT @crop_grapes, 'Drip Fertigation Balanced Nutrition (Petiole-Test Guided)', 'micronutrient',
    'NPK, Calcium, Magnesium, Boron, Zinc', 'Adjusted by foundation and fruit pruning stages',
    'Base every fertigation cycle on soil and petiole tissue testing reports.',
    'Never over-apply salinity-raising fertilizers in sensitive vineyard soils.',
    'Supports uniform berry sizing, brix quality, and strong cane maturity.', 'en', 'needs_review'
  -- Banana
  UNION ALL SELECT @crop_banana, 'Organic Compost + Balanced Potassium Management', 'organic',
    'Organic matter, Potassium (K), Nitrogen (N)', 'Pit preparation and periodic split intervals',
    'Combine decomposed compost with soil-test-guided potassium for healthy bunch development.',
    'Ensure uniform moisture so nutrients move smoothly to shallow banana roots.',
    'Potassium strongly influences banana bunch weight and fruit shelf life.', 'en', 'sample'
) AS src
WHERE NOT EXISTS (
  SELECT 1 FROM fertilizers f
  WHERE f.fertilizer_name = src.fertilizer_name
    AND f.language_code = src.language_code
);

-- ----------------------------------------------------------------------------
-- 6. Pest Information (EN, HI, MR — IPM, biological, monitoring & safety)
-- ----------------------------------------------------------------------------
INSERT INTO pest_information (
  crop_id, pest_name, symptoms, identification_notes,
  cultural_control, biological_control, monitoring_advice, safety_warning,
  language_code, verification_status
)
SELECT * FROM (
  SELECT @crop_onion AS crop_id, 'Onion Thrips (Thrips tabaci)' AS pest_name,
    'Silvery white streaks or speckles on leaves, curling/twisting of inner foliage, and yellowing/drying of leaf tips.' AS symptoms,
    'Tiny slender yellowish-brown insects hidden tightly between inner leaf sheaths.' AS identification_notes,
    'Use reflective mulches, maintain balanced irrigation (avoid drought stress), keep field borders weed-free, and plant barrier crops like maize where recommended.' AS cultural_control,
    'Conserve natural predators such as lacewings and ladybird beetles; discuss neem-based botanical management with KVK.' AS biological_control,
    'Place blue sticky traps around field edges and inspect inner leaf whorls weekly during dry warm weather.' AS monitoring_advice,
    'Do not apply unverified chemical insecticides or mixtures. Confirm Economic Threshold Level (ETL) and approved options with an agricultural officer.' AS safety_warning,
    'en' AS language_code, 'sample' AS verification_status
  UNION ALL SELECT @crop_onion, 'कांद्यावरील फुलकिडे (Onion Thrips)',
    'पानांवर पांढरट चंदेरी रेषा दिसतात, पाने वाकडी होतात व टोकांपासून पिवळी पडून वाळतात.',
    'पानांच्या आतील बेचकीत अत्यंत लहान पिवळसर-तपकिरी कीटक लपून बसतात.',
    'बांधावरील तण स्वच्छ ठेवा, पिकाला पाण्याचा ताण बसू देऊ नका आणि पिकाच्या कडेने सापळा पिकांचा विचार करा.',
    'मित्रकीटकांचे (लेडीबर्ड बीटल, क्रायसोपा) संवर्धन करा.',
    'निळे चिकट सापळे लावून आठवड्यातून एकदा पानांच्या गाभ्याची तपासणी करा.',
    'कोणत्याही कीटकनाशकाचे प्रमाण स्वतः ठरवू नका; कृषी सहाय्यक किंवा KVK चा सल्ला घ्या.',
    'mr', 'sample'
  UNION ALL SELECT @crop_tomato, 'Whitefly (Bemisia tabaci)',
    'Yellowing leaves, sticky honeydew deposits with black sooty mold, and transmission of Tomato Leaf Curl Virus.',
    'Small white moth-like insects that fly up when foliage is gently shaken.',
    'Use insect-proof net houses in nursery, remove alternate weed hosts, and avoid planting near older heavily infested crops.',
    'Encourage natural predators and consult KVK regarding safe botanical or microbial options.',
    'Use yellow sticky traps and inspect leaf undersides twice a week.',
    'Always follow label PPE and waiting-period instructions if an expert recommends any registered product.',
    'en', 'sample'
  UNION ALL SELECT @crop_tomato, 'Tomato Fruit Borer (Helicoverpa armigera)',
    'Circular holes bored into green and ripening tomato fruits with frass near entry points; chewed young leaves and flowers.',
    'Greenish-brown caterpillars with dark longitudinal stripes feeding inside fruits.',
    'Plant marigold as a trap crop on borders, collect and destroy bored fruits safely, and install pheromone traps.',
    'Consult KVK regarding Trichogramma egg parasitoids or NPV-based biological management.',
    'Check pheromone traps and flower clusters twice weekly starting at flowering.',
    'Avoid repeated broad-spectrum sprays that cause resistance and harm pollinators.',
    'en', 'sample'
  UNION ALL SELECT @crop_cotton, 'Pink Bollworm (Pectinophora gossypiella)',
    'Rosette flowers, pin-hole entry marks on bolls, damaged lint, and premature boll opening.',
    'Pinkish larvae feeding inside developing cotton bolls.',
    'Timely crop termination (avoid extending crop duration), collect and destroy crop residue, and practice crop rotation.',
    'Use pheromone traps for mating disruption/monitoring as guided by local extension departments.',
    'Install pheromone traps from flowering stage onward and inspect flowers/bolls weekly.',
    'Avoid calendar-based blind spraying; follow regional KVK Pink Bollworm advisory and resistance-management plans.',
    'en', 'sample'
  UNION ALL SELECT @crop_cotton, 'Cotton Jassids (Leafhoppers)',
    'Downward curling of leaf edges turning yellow then brick-red ("hopper burn"); stunted vegetative vigor.',
    'Small wedge-shaped pale green insects moving sideways rapidly on leaf undersides.',
    'Grow hairy tolerant cotton hybrids, avoid excess nitrogen, and remove alternate okra/weed hosts.',
    'Conserve spiders, ladybird beetles, and lacewings.',
    'Inspect underside of top leaves weekly; track ETL before any action.',
    'Always seek KVK confirmation before selecting any registered intervention.',
    'en', 'sample'
  UNION ALL SELECT @crop_soybean, 'Girdle Beetle / Stem Fly',
    'Drooping or drying of upper trifoliate leaves; visible twin parallel girdles on petioles or main stem.',
    'Small beetle larvae boring internally inside stem tissues.',
    'Deep summer ploughing, timely sowing, and removal of infested drooping twigs early.',
    'Conserve natural parasitoids by avoiding unnecessary broad-spectrum sprays.',
    'Walk the field diagonally each week during early vegetative growth to detect drooping leaves early.',
    'Confirm threshold level with your agricultural extension worker before any chemical intervention.',
    'en', 'sample'
  UNION ALL SELECT @crop_wheat, 'Aphids (Rhopalosiphum spp.)',
    'Clusters of tiny soft-bodied green/dark insects on leaf blades and earheads; yellowing and sticky honeydew.',
    'Usually appear on cooler edges of fields first during cloudy, calm winter days.',
    'Balanced fertilization (avoid lush excess nitrogen) and conserving border vegetation for beneficial insects.',
    'Encourage ladybird beetles (coccinellids) and hoverfly larvae which feed heavily on aphids.',
    'Inspect field borders first before assuming the whole plot needs intervention.',
    'Avoid unnecessary spraying when natural predators are abundant; seek KVK advice if populations cross thresholds.',
    'en', 'sample'
  UNION ALL SELECT @crop_rice, 'Brown Planthopper (BPH)',
    'Circular patches of yellowing, drying, and scorched plants ("hopper burn") starting deep at the base near water line.',
    'Small brown hoppers clustered densely at the base of rice tillers.',
    'Maintain alternate wetting and drying (drain stagnant water periodically), leave alleyways for airflow, and avoid excess urea.',
    'Protect spiders, mirid bugs, and dragonflies by avoiding unnecessary early sprays.',
    'Part the tillers near water level once a week to count hoppers rather than looking only at top leaves.',
    'Resurgence occurs rapidly after indiscriminate broad-spectrum spraying; consult KVK before acting.',
    'en', 'sample'
  UNION ALL SELECT @crop_rice, 'Rice Stem Borer',
    'Dead central shoots ("deadheart") at vegetative stage and empty upright white panicles ("whitehead") at flowering.',
    'Creamy caterpillars tunneling internally inside stems.',
    'Clip seedling tips only if recommended (avoid under BLB risk), remove stubble after harvest, and use pheromone traps.',
    'Consult KVK on egg-mass parasitoid releases like Trichogramma japonicum.',
    'Install pheromone traps and monitor moth flights regularly.',
    'Verify threshold levels with local extension staff prior to chemical decisions.',
    'en', 'sample'
  UNION ALL SELECT @crop_maize, 'Fall Armyworm (Spodoptera frugiperda)',
    'Window-pane scraped leaves, ragged whorl feeding holes, and abundant sawdust-like wet frass inside central funnel.',
    'Dark caterpillar carrying an inverted Y-mark on the head and four square spots near the tail.',
    'Timely uniform sowing, intercropping with pulses (cowpea/soybean), clean weeding, and hand-picking egg masses on small plots.',
    'Consult KVK for safe neem-based or microbial biological options suitable for early instars.',
    'Use pheromone traps and inspect whorls early morning starting 10 days after emergence.',
    'Do not apply unverified pesticide mixtures into whorls without PPE and expert guidance.',
    'en', 'sample'
  UNION ALL SELECT @crop_chickpea, 'Gram Pod Borer (Helicoverpa armigera)',
    'Chewed leaves during early stage; round bored holes in pods with empty eaten grains inside.',
    'Variable green/brown striped caterpillars active around pods.',
    'Install T-shaped bird perches across the plot, intercrop with coriander/linseed, and use pheromone traps.',
    'Ask KVK about HaNPV biological options timed to young larval stages.',
    'Scout flowers and young pods twice weekly; monitor pheromone trap catches.',
    'Avoid late unsafe sprays close to harvest and always confirm approved options with KVK.',
    'en', 'sample'
  UNION ALL SELECT @crop_chickpea, 'हरभऱ्यावरील घाटे अळी (Pod Borer)',
    'घाट्यांना गोल छिद्रे पाडून आतील दाणे अळी खाते आणि पानांच्या कडा कुरतडल्या जातात.',
    'हिरवट किंवा तपकिरी रंगाची पट्टेरी अळी घाट्यांवर आढळते.',
    'शेतात पक्षीथांबे उभारा, बांधावर तण स्वच्छ ठेवा आणि कामगंध (फेरोमोन) सापळे बसवा.',
    'लहान अळ्यांच्या अवस्थेत KVK च्या सल्ल्याने जैविक उपायांचा (HaNPV/निंबोळी अर्क) विचार करा.',
    'फुलोरा व घाटे लागताना आठवड्यातून दोनदा पाहणी करा.',
    'फवारणीचे प्रमाण व कालावधी स्वतः ठरवू नका; कृषी तज्ज्ञांचा सल्ला घ्या.',
    'mr', 'sample'
  UNION ALL SELECT @crop_sugarcane, 'Early Shoot Borer / White Grub',
    'Dead hearts in young cane shoots with foul odor when pulled (shoot borer); patchy yellowing and loose uprooting (white grub).',
    'Larvae feeding inside young shoots or C-shaped grubs chewing underground roots.',
    'Timely light earthing-up, trash mulching, light traps for adult beetles after first monsoon showers.',
    'Discuss Metarhizium / entomopathogenic fungal options with KVK or sugar factory labs.',
    'Inspect young clumps and dig near yellowing root zones to confirm the exact pest.',
    'Never use banned soil insecticides; always follow official regional agricultural advisories.',
    'en', 'sample'
  UNION ALL SELECT @crop_grapes, 'Grape Mealybug',
    'White cottony clusters on canes, leaves, and inside bunches; sticky honeydew followed by black sooty mold.',
    'Oval soft-bodied pink insects coated in white waxy powder.',
    'Debark loose bark carefully during rest period, keep orchard weed-free, and block ant trails on trunks.',
    'Release/conserve predator beetles (Cryptolaemus) as guided by grape research stations.',
    'Inspect trunk crevices and basal shoots carefully prior to bunch development.',
    'Avoid broad-spectrum residues near harvest to comply with safe food-residue periods.',
    'en', 'sample'
) AS src
WHERE NOT EXISTS (
  SELECT 1 FROM pest_information p
  WHERE p.pest_name = src.pest_name
    AND p.language_code = src.language_code
);

-- ----------------------------------------------------------------------------
-- 7. Farming Recommendations (Linked to crops, diseases, pests)
-- ----------------------------------------------------------------------------
SET @dis_onion_pb  = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Purple Blotch%' LIMIT 1);
SET @dis_onion_mr  = (SELECT id FROM crop_diseases WHERE language_code = 'mr' AND crop_id = @crop_onion LIMIT 1);
SET @pest_thrips   = (SELECT id FROM pest_information WHERE pest_name LIKE 'Onion Thrips%' AND language_code = 'en' LIMIT 1);
SET @dis_wheat_yr  = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Yellow Rust%' LIMIT 1);
SET @dis_soy_ymd   = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Yellow Mosaic%' LIMIT 1);
SET @dis_tom_eb    = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Early Blight%' LIMIT 1);
SET @dis_rice_bl   = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Rice Blast%' LIMIT 1);
SET @dis_pot_lb    = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Late Blight of Potato%' LIMIT 1);
SET @dis_grp_dm    = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Downy Mildew of Grapes%' LIMIT 1);
SET @dis_chk_wilt  = (SELECT id FROM crop_diseases WHERE disease_name LIKE 'Fusarium Wilt of Chickpea%' LIMIT 1);
SET @pest_faw      = (SELECT id FROM pest_information WHERE pest_name LIKE 'Fall Armyworm%' LIMIT 1);

INSERT INTO farming_recommendations (
  crop_id, disease_id, pest_id, problem_summary, recommendation_title,
  recommendation_text, category, confidence_note, expert_consultation_required,
  language_code, verification_status
)
SELECT * FROM (
  SELECT @crop_onion AS crop_id, @dis_onion_pb AS disease_id, @pest_thrips AS pest_id,
    'Onion leaves turning yellow at tips or showing streaks/spots' AS problem_summary,
    'Diagnostic Checklist for Onion Leaf Yellowing' AS recommendation_title,
    'Yellowing in onion leaves can result from multiple causes: (1) waterlogging/poor drainage, (2) thrips feeding inside inner sheaths (look for silvery streaks), (3) fungal diseases like purple blotch or stemphylium blight (look for purplish/brown lesions), or (4) nutrient stress (e.g., nitrogen/sulphur imbalance). Step 1: Check root firmness and soil moisture. Step 2: Gently separate inner leaves to look for tiny thrips. Step 3: Inspect for lesions with yellow halos. Step 4: Remove standing water immediately and share photos with your local KVK/agricultural officer before applying any chemical product.' AS recommendation_text,
    'disease' AS category, 'Sample diagnostic guide; field inspection required to confirm exact cause.' AS confidence_note,
    1 AS expert_consultation_required, 'en' AS language_code, 'sample' AS verification_status
  UNION ALL SELECT @crop_onion, @dis_onion_mr, NULL,
    'कांद्याच्या पानांचा पिवळेपणा व वाढ खुंटणे',
    'कांद्याचे पीक पिवळे पडल्यास तात्काळ तपासणी व उपाय',
    '१) शेतात पाणी साचले असल्यास ताबडतोब निचरा करा. २) रोपांच्या आतील बेचकीत पांढरे चट्टे किंवा थ्रिप्स आहेत का ते पहा. ३) पानांवर जांभळट/तपकिरी ठिपके असल्यास करपा असू शकतो. ४) माती परीक्षणानुसार संतुलित अन्नद्रव्ये (गंधक व सूक्ष्म अन्नद्रव्ये) द्या. अचूक निदान आणि कोणत्याही फवारणीच्या सुरक्षित प्रमाणासाठी कृषी सहाय्यक किंवा KVK चा सल्ला घ्या.',
    'disease', 'नमुना मार्गदर्शन; रासायनिक उपचारांपूर्वी तज्ज्ञ तपासणी आवश्यक.', 1, 'mr', 'sample'
  UNION ALL SELECT @crop_wheat, @dis_wheat_yr, NULL,
    'Fertilizer planning and rust watch in wheat',
    'Balanced Nutrient Strategy for Wheat',
    'Base wheat fertilizer planning on a Soil Health Card. Apply organic compost (FYM) during land preparation, keep phosphorus and potassium as basal, and split nitrogen at crown root initiation (CRI) and tillering rather than dumping excess urea late in the season. Excess late nitrogen promotes lodging and increases susceptibility to yellow rust and powdery mildew.',
    'nutrient', 'Exact fertilizer doses depend on soil test values and local variety recommendations.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_soybean, @dis_soy_ymd, NULL,
    'Preventing viral leaf yellowing in soybean',
    'Whitefly & Yellow Mosaic Management',
    'Select tolerant soybean cultivars, clear bund weeds that harbor whiteflies, place yellow sticky traps for early detection, and carefully rogue early infected plants. Because viral diseases cannot be cured by sprays after infection, prevention and vector monitoring are most effective.',
    'pest', 'Regional extension guidance recommended for approved vector control.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_tomato, @dis_tom_eb, NULL,
    'Lower tomato leaves showing concentric brown rings and yellowing',
    'Airflow & Drip Hygiene to Curb Tomato Early Blight',
    'Switch from overhead to drip irrigation where possible, stake plants off the ground, add soil mulch to stop rain-splash of spores, and prune diseased lower leaves carefully. Seek horticulturist advice before choosing any approved crop-protection product.',
    'disease', 'Preventive cultural recommendation; confirm severe outbreaks with an expert.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_cotton, NULL, NULL,
    'Cotton leaves turning reddish-purple late in the season',
    'Investigating Cotton Leaf Reddening',
    'Verify whether reddening is due to soil moisture stress, cool night temperatures, nutrient deficiency (magnesium/potassium/nitrogen), or sucking pests like jassids before applying foliar sprays. Maintain moisture conservation and follow soil-test guidance.',
    'soil', 'Physiological disorder requires field-level differentiation.', 1, 'en', 'needs_review'
  UNION ALL SELECT @crop_rice, @dis_rice_bl, NULL,
    'Diamond leaf spots in humid cloudy paddy fields',
    'Weather-Aware Management of Rice Blast',
    'During overcast, dewy weather avoid excess top-dressing urea, maintain regulated shallow moisture rather than deep stagnant water, and scout flag leaves early. Contact local KVK immediately if spots spread near the panicle neck.',
    'weather', 'Sample weather-disease advisory; confirm interventions with KVK.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_potato, @dis_pot_lb, NULL,
    'Winter fog and frost raising blight and scorch risk in potato',
    'Fog & Frost Action Plan for Potato Growers',
    'Inspect leaf undersides every morning during persistent fog for white fuzzy fungal edges. Keep tubers properly covered with well-formed ridges (earthing up), apply light evening irrigation before frost warnings, and consult your district agriculture office before blight expands.',
    'weather', 'Time-sensitive weather risk; monitor regional agromet bulletins.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_grapes, @dis_grp_dm, NULL,
    'Unseasonal rain triggering downy mildew risk in vineyards',
    'Post-Rain Canopy & Disease Vigilance for Grapes',
    'Drain vineyard rows quickly after unseasonal rain, manage canopy shoots to speed foliage drying, inspect undersides for white downy patches, and coordinate with NRC Grapes or KVK advisors for weather-linked protection.',
    'weather', 'Regional weather station alerts strongly recommended.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_maize, NULL, @pest_faw,
    'Ragged feeding holes and wet sawdust-like frass inside maize whorls',
    'Early Scouting Plan for Fall Armyworm in Maize',
    'Install pheromone traps early, inspect whorls in cool morning hours from 10 days after germination, crush egg masses where practical on small plots, and ask KVK for safe early-stage neem or microbial management options.',
    'pest', 'Avoid unverified chemical whorl mixes without PPE and expert confirmation.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_chickpea, @dis_chk_wilt, NULL,
    'Scattered patches of chickpea plants suddenly drying and wilting',
    'Differentiating Chickpea Wilt & Preventing Next-Season Loss',
    'Split the lower stem/root vertically to check for dark brown vascular streaking. Do not over-irrigate. Since fungicides sprayed on wilted plants will not cure vascular wilt, document affected patches and adopt wilt-resistant varieties plus long crop rotation next Rabi season.',
    'disease', 'Diagnostic differentiation guide; verify with KVK lab if uncertain.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_sugarcane, NULL, NULL,
    'Hot dry spells slowing sugarcane internode elongation',
    'Moisture Conservation with Trash Mulching in Sugarcane',
    'Spread harvested dry cane trash evenly in furrows as organic mulch to cut evaporation, suppress weeds, cool soil roots, and return organic carbon to the soil. Pair with drip irrigation whenever feasible.',
    'irrigation', 'Water-saving agronomy recommendation.', 1, 'en', 'sample'
  UNION ALL SELECT @crop_banana, NULL, NULL,
    'Strong winds risking lodging of bunch-bearing banana plants',
    'Pre-Monsoon Wind Support Checklist for Banana',
    'Prop heavy bunch-bearing plants firmly with twin bamboo poles or guy ropes, keep drainage channels clear of silt before monsoon onset, and maintain border windbreak trees.',
    'weather', 'Cultural preventive checklist.', 1, 'en', 'sample'
) AS src
WHERE NOT EXISTS (
  SELECT 1 FROM farming_recommendations r
  WHERE r.recommendation_title = src.recommendation_title
    AND r.language_code = src.language_code
);

-- ----------------------------------------------------------------------------
-- 8. Sample Farmer Queries (Only inserts if conversation_id doesn't exist)
-- ----------------------------------------------------------------------------
INSERT INTO farmer_queries (
  user_id, conversation_id, user_question, detected_language, response_language,
  ai_response, tools_used, matched_records_count, status
)
SELECT * FROM (
  SELECT 1 AS user_id, 'seed-conv-mr-001' AS conversation_id,
    'माझ्या कांद्याच्या पिकाची पाने पिवळी पडत आहेत, काय करावे?' AS user_question,
    'mr' AS detected_language, 'mr' AS response_language,
    'नमुना नोंद (Seed Record): कांद्याची पाने पिवळी पडण्याची मुख्य कारणे शेतात पाणी साचणे, थ्रिप्स (फुलकिडे), बुरशीजन्य करपा (Purple Blotch / Stemphylium Blight) किंवा अन्नद्रव्यांची कमतरता असू शकतात. कृपया पाण्याचा निचरा तपासा, आतील पानांची थ्रिप्ससाठी पाहणी करा आणि अचूक निदान व औषध प्रमाणासाठी स्थानिक कृषी विज्ञान केंद्राचा (KVK) सल्ला घ्या.' AS ai_response,
    JSON_ARRAY('search_crop_diseases', 'get_farming_recommendations') AS tools_used,
    3 AS matched_records_count, 'answered' AS status
  UNION ALL SELECT 2, 'seed-conv-hi-001',
    'गेहूं की फसल में कौन सा खाद इस्तेमाल करना चाहिए?',
    'hi', 'hi',
    'नमुना नोंद (Seed Record): गेहूं में मिट्टी परीक्षण (Soil Health Card) के आधार पर सड़ी हुई गोबर की खाद (FYM), बुवाई पर संतुलित फॉस्फोरस व पोटाश तथा सिंचाई की क्रांतिक अवस्थाओं पर विभाजित मात्रा में नाइट्रोजन देना उपयोगी होता है। सटीक मात्रा के लिए अपने नजदीकी KVK या कृषि विशेषज्ञ से पुष्टि करें।',
    JSON_ARRAY('search_crop_knowledge', 'search_fertilizer_information'),
    2, 'answered'
  UNION ALL SELECT 3, 'seed-conv-en-001',
    'My onion leaves are turning yellow. What should I do?',
    'en', 'en',
    'Sample seed record: Onion leaf yellowing can stem from waterlogging, thrips feeding, fungal diseases such as Purple Blotch or Stemphylium Blight, or nutrient imbalance. Inspect roots for drainage stress, separate inner whorls for thrips, check for purplish/brown lesions, and consult your local agricultural officer or KVK before applying chemical treatments or dosages.',
    JSON_ARRAY('search_crop_diseases', 'search_weather_guidance', 'get_farming_recommendations'),
    4, 'answered'
  UNION ALL SELECT 4, 'seed-conv-mr-002',
    'अवकाळी पावसामुळे द्राक्ष बागेत काय काळजी घ्यावी?',
    'mr', 'mr',
    'नमुना नोंद (Seed Record): अवकाळी पाऊस व जास्त आर्द्रतेमुळे द्राक्षांमध्ये केवडा (Downy Mildew) आणि मणी तडकण्याचा धोका वाढतो. शेतात साचलेले पाणी बाहेर काढा, हवा खेळती राहील अशी कॅनोपी ठेवा आणि पुढील उपाययोजनांसाठी NRC Grapes किंवा KVK चा सल्ला घ्या.',
    JSON_ARRAY('search_weather_guidance', 'search_crop_diseases'),
    3, 'answered'
  UNION ALL SELECT 5, 'seed-conv-hi-002',
    'कोहरे और पाले में आलू की फसल को कैसे बचाएं?',
    'hi', 'hi',
    'नमुना नोंद (Seed Record): पाले की आशंका होने पर शाम को हल्की सिंचाई करें और कंदों को मिट्टी से ढका रखें। लगातार कोहरे में पछेती झुलसा (Late Blight) की सुबह जांच करें और लक्षण दिखते ही कृषि अधिकारी या KVK से सलाह लें।',
    JSON_ARRAY('search_weather_guidance', 'search_crop_diseases'),
    3, 'answered'
) AS src
WHERE NOT EXISTS (
  SELECT 1 FROM farmer_queries q
  WHERE q.conversation_id = src.conversation_id
);
