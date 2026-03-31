-- Add email column to hospitals table
ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS email TEXT;

-- Clear existing data to avoid duplicates (optional - remove if you want to keep existing data)
DELETE FROM public.hospital_specializations;
DELETE FROM public.hospitals;
DELETE FROM public.specializations;

-- Insert all required specializations
INSERT INTO public.specializations (name, description, icon_name) VALUES
('Cardiology', 'Heart and cardiovascular system disorders', 'Heart'),
('Dermatology', 'Skin, hair, and nail conditions', 'Scan'),
('Emergency Medicine', 'Acute illness and trauma care', 'Siren'),
('Endocrinology', 'Hormone and metabolic disorders', 'Activity'),
('ENT', 'Ear, nose, and throat conditions', 'Ear'),
('Gastroenterology', 'Digestive system disorders', 'Pill'),
('General Medicine', 'Primary and internal medicine care', 'Stethoscope'),
('General Surgery', 'Surgical procedures and operations', 'Scissors'),
('Gynecology', 'Female reproductive health', 'Baby'),
('Nephrology', 'Kidney diseases and dialysis', 'Droplets'),
('Neurology', 'Brain and nervous system disorders', 'Brain'),
('Oncology', 'Cancer diagnosis and treatment', 'Ribbon'),
('Ophthalmology', 'Eye care and vision disorders', 'Eye'),
('Orthopedics', 'Bone, joint, and muscle conditions', 'Bone'),
('Pediatrics', 'Child and infant healthcare', 'Baby'),
('Psychiatry', 'Mental health and behavioral disorders', 'Brain'),
('Pulmonology', 'Lung and respiratory conditions', 'Wind'),
('Rheumatology', 'Autoimmune and joint diseases', 'Bone'),
('Transplant Surgery', 'Organ transplantation procedures', 'Heart'),
('Urology', 'Urinary tract and male reproductive health', 'Droplet');

-- Insert Hyderabad Hospitals - Private Hospitals
INSERT INTO public.hospitals (name, city, state, address, hospital_type, latitude, longitude, phone, emergency_contact, website, email, rating, is_active) VALUES
('Apollo Hospitals Jubilee Hills', 'Hyderabad', 'Telangana', 'Jubilee Hills, Road No. 72, Hyderabad - 500033', 'Private', 17.4326, 78.4071, '040-23607777', '040-23607777', 'https://www.apollohospitals.com', 'feedback@apollohospitals.com', 4.5, true),
('KIMS Hospitals Secunderabad', 'Hyderabad', 'Telangana', '1-8-31/1, Minister Road, Secunderabad - 500003', 'Private', 17.4399, 78.4983, '040-44885000', '040-44885000', 'https://www.kimshospitals.com', 'info@kimshospitals.com', 4.4, true),
('Yashoda Hospitals Somajiguda', 'Hyderabad', 'Telangana', 'Raj Bhavan Road, Somajiguda, Hyderabad - 500082', 'Private', 17.4239, 78.4538, '040-45674567', '040-45674567', 'https://www.yashodahospitals.com', 'info@yashodahospitals.com', 4.3, true),
('Care Hospitals Banjara Hills', 'Hyderabad', 'Telangana', 'Road No. 1, Banjara Hills, Hyderabad - 500034', 'Private', 17.4156, 78.4347, '040-30418888', '040-30418888', 'https://www.carehospitals.com', 'feedback@carehospitals.com', 4.4, true),
('Continental Hospitals', 'Hyderabad', 'Telangana', 'Plot No. 3, Road No. 2, IT & Financial District, Nanakramguda, Hyderabad - 500032', 'Private', 17.4225, 78.3411, '040-67000000', '040-67000000', 'https://www.continentalhospitals.com', 'info@continentalhospitals.com', 4.5, true),
('AIG Hospitals', 'Hyderabad', 'Telangana', 'Mindspace Road, Gachibowli, Hyderabad - 500032', 'Private', 17.4401, 78.3489, '040-42444222', '040-42444222', 'https://www.aaborneighospitals.com', 'info@aaborneighospitals.com', 4.6, true),
('Citizens Specialty Hospital', 'Hyderabad', 'Telangana', 'Nallagandla, Serilingampally, Hyderabad - 500019', 'Private', 17.4584, 78.3262, '040-67191919', '040-67191919', 'https://www.citizenshospital.in', 'info@citizenshospital.in', 4.2, true),
('Sunshine Hospitals Secunderabad', 'Hyderabad', 'Telangana', 'PG Road, Secunderabad - 500003', 'Private', 17.4375, 78.4982, '040-44556677', '040-44556677', 'https://www.sunshinehospitals.com', 'info@sunshinehospitals.com', 4.3, true),
('MaxCure Hospitals Madhapur', 'Hyderabad', 'Telangana', 'Lane beside Cyber Towers, Madhapur, Hyderabad - 500081', 'Private', 17.4486, 78.3908, '040-49aborned69', '040-49698888', 'https://www.maxcurehospitals.com', 'info@maxcurehospitals.com', 4.2, true),
('Aware Gleneagles Global Hospital', 'Hyderabad', 'Telangana', '6-1-1070/1 to 4, Lakdi-Ka-Pool, Hyderabad - 500004', 'Private', 17.4019, 78.4711, '040-23244444', '040-23244444', 'https://www.gleneaglesglobalhospitals.com', 'info@gleneaglesglobalhospitals.com', 4.4, true),
('Medicover Hospitals Hitech City', 'Hyderabad', 'Telangana', 'Opposite IKEA, Survey No. 76, Hitech City, Hyderabad - 500081', 'Private', 17.4486, 78.3770, '040-68334455', '040-68334455', 'https://www.medicoverhospitals.in', 'info@medicoverhospitals.in', 4.3, true),
('KIMS Cuddles Hospital', 'Hyderabad', 'Telangana', 'Survey No. 136, Kondapur, Hyderabad - 500084', 'Private', 17.4646, 78.3568, '040-23555555', '040-23555555', 'https://www.kimscuddles.com', 'info@kimscuddles.com', 4.5, true),
('Star Hospitals Banjara Hills', 'Hyderabad', 'Telangana', '8-2-596/5, Road No. 10, Banjara Hills, Hyderabad - 500034', 'Private', 17.4189, 78.4410, '040-44777777', '040-44777777', 'https://www.starhospitals.in', 'info@starhospitals.in', 4.3, true),
('Renova Hospitals Kukatpally', 'Hyderabad', 'Telangana', 'KPHB Colony, Kukatpally, Hyderabad - 500072', 'Private', 17.4947, 78.3996, '040-40101010', '040-40101010', 'https://www.renovahospitals.in', 'info@renovahospitals.in', 4.1, true),
('Basavatarakam Indo American Cancer Hospital', 'Hyderabad', 'Telangana', 'Road No. 10, Banjara Hills, Hyderabad - 500034', 'Private', 17.4167, 78.4356, '040-23551235', '040-23551235', 'https://www.indoamericanhospital.org', 'info@indoamericanhospital.org', 4.6, true),

-- Government Hospitals
('Nizam''s Institute of Medical Sciences (NIMS)', 'Hyderabad', 'Telangana', 'Punjagutta, Hyderabad - 500082', 'Government', 17.4262, 78.4479, '040-23489000', '040-23489000', 'https://www.nims.edu.in', 'director@nims.edu.in', 4.3, true),
('Gandhi Hospital', 'Hyderabad', 'Telangana', 'Musheerabad, Secunderabad - 500003', 'Government', 17.4097, 78.4875, '040-27505566', '040-27505566', 'https://www.gandhihospital.in', 'superintendent@gandhihospital.in', 3.8, true),
('Osmania General Hospital', 'Hyderabad', 'Telangana', 'Afzalgunj, Hyderabad - 500012', 'Government', 17.3757, 78.4821, '040-24600146', '040-24600146', 'https://www.osmaniahospital.org', 'superintendent@osmaniahospital.org', 3.7, true),
('MNJ Institute of Oncology', 'Hyderabad', 'Telangana', 'Red Hills, Lakdikapul, Hyderabad - 500004', 'Government', 17.3973, 78.4653, '040-24600146', '040-24600146', 'https://www.mnjcancer.org', 'director@mnjcancer.org', 4.0, true),
('Niloufer Hospital', 'Hyderabad', 'Telangana', 'Red Hills, Hyderabad - 500004', 'Government', 17.4019, 78.4692, '040-23230600', '040-23230600', 'https://www.nilouferhospital.org', 'superintendent@nilouferhospital.org', 3.9, true),
('Government ENT Hospital', 'Hyderabad', 'Telangana', 'Koti, Hyderabad - 500095', 'Government', 17.3856, 78.4891, '040-24652597', '040-24652597', 'https://www.govtenthospital.org', 'superintendent@govtenthospital.org', 3.6, true),
('Sarojini Devi Eye Hospital', 'Hyderabad', 'Telangana', 'Mehdipatnam, Hyderabad - 500028', 'Government', 17.3950, 78.4380, '040-23523837', '040-23523837', 'https://www.sdeyehospital.org', 'superintendent@sdeyehospital.org', 3.8, true),
('Institute of Mental Health (Erragadda)', 'Hyderabad', 'Telangana', 'Erragadda, Hyderabad - 500018', 'Government', 17.4523, 78.4270, '040-23813424', '040-23813424', 'https://www.imhhyd.org', 'director@imhhyd.org', 3.5, true),
('Government Chest Hospital', 'Hyderabad', 'Telangana', 'Erragadda, Hyderabad - 500018', 'Government', 17.4511, 78.4289, '040-23814585', '040-23814585', 'https://www.govtchesthospital.org', 'superintendent@govtchesthospital.org', 3.6, true),
('Fever Hospital (Sir Ronald Ross Institute)', 'Hyderabad', 'Telangana', 'Nallakunta, Hyderabad - 500044', 'Government', 17.4167, 78.4925, '040-27567271', '040-27567271', 'https://www.feverhospital.org', 'superintendent@feverhospital.org', 3.7, true);

-- Now create hospital-specialization mappings
-- First, let's create a temporary function to help with mappings
DO $$
DECLARE
    -- Private Hospitals
    apollo_id UUID;
    kims_sec_id UUID;
    yashoda_id UUID;
    care_id UUID;
    continental_id UUID;
    aig_id UUID;
    citizens_id UUID;
    sunshine_id UUID;
    maxcure_id UUID;
    gleneagles_id UUID;
    medicover_id UUID;
    kims_cuddles_id UUID;
    star_id UUID;
    renova_id UUID;
    basavatarakam_id UUID;
    -- Government Hospitals
    nims_id UUID;
    gandhi_id UUID;
    osmania_id UUID;
    mnj_id UUID;
    niloufer_id UUID;
    ent_govt_id UUID;
    sarojini_id UUID;
    imh_id UUID;
    chest_id UUID;
    fever_id UUID;
    -- Specializations
    cardiology_id UUID;
    dermatology_id UUID;
    emergency_id UUID;
    endocrinology_id UUID;
    ent_id UUID;
    gastro_id UUID;
    general_med_id UUID;
    general_surg_id UUID;
    gynecology_id UUID;
    nephrology_id UUID;
    neurology_id UUID;
    oncology_id UUID;
    ophthalmology_id UUID;
    orthopedics_id UUID;
    pediatrics_id UUID;
    psychiatry_id UUID;
    pulmonology_id UUID;
    rheumatology_id UUID;
    transplant_id UUID;
    urology_id UUID;
BEGIN
    -- Get Hospital IDs
    SELECT id INTO apollo_id FROM hospitals WHERE name = 'Apollo Hospitals Jubilee Hills';
    SELECT id INTO kims_sec_id FROM hospitals WHERE name = 'KIMS Hospitals Secunderabad';
    SELECT id INTO yashoda_id FROM hospitals WHERE name = 'Yashoda Hospitals Somajiguda';
    SELECT id INTO care_id FROM hospitals WHERE name = 'Care Hospitals Banjara Hills';
    SELECT id INTO continental_id FROM hospitals WHERE name = 'Continental Hospitals';
    SELECT id INTO aig_id FROM hospitals WHERE name = 'AIG Hospitals';
    SELECT id INTO citizens_id FROM hospitals WHERE name = 'Citizens Specialty Hospital';
    SELECT id INTO sunshine_id FROM hospitals WHERE name = 'Sunshine Hospitals Secunderabad';
    SELECT id INTO maxcure_id FROM hospitals WHERE name = 'MaxCure Hospitals Madhapur';
    SELECT id INTO gleneagles_id FROM hospitals WHERE name = 'Aware Gleneagles Global Hospital';
    SELECT id INTO medicover_id FROM hospitals WHERE name = 'Medicover Hospitals Hitech City';
    SELECT id INTO kims_cuddles_id FROM hospitals WHERE name = 'KIMS Cuddles Hospital';
    SELECT id INTO star_id FROM hospitals WHERE name = 'Star Hospitals Banjara Hills';
    SELECT id INTO renova_id FROM hospitals WHERE name = 'Renova Hospitals Kukatpally';
    SELECT id INTO basavatarakam_id FROM hospitals WHERE name = 'Basavatarakam Indo American Cancer Hospital';
    SELECT id INTO nims_id FROM hospitals WHERE name = 'Nizam''s Institute of Medical Sciences (NIMS)';
    SELECT id INTO gandhi_id FROM hospitals WHERE name = 'Gandhi Hospital';
    SELECT id INTO osmania_id FROM hospitals WHERE name = 'Osmania General Hospital';
    SELECT id INTO mnj_id FROM hospitals WHERE name = 'MNJ Institute of Oncology';
    SELECT id INTO niloufer_id FROM hospitals WHERE name = 'Niloufer Hospital';
    SELECT id INTO ent_govt_id FROM hospitals WHERE name = 'Government ENT Hospital';
    SELECT id INTO sarojini_id FROM hospitals WHERE name = 'Sarojini Devi Eye Hospital';
    SELECT id INTO imh_id FROM hospitals WHERE name = 'Institute of Mental Health (Erragadda)';
    SELECT id INTO chest_id FROM hospitals WHERE name = 'Government Chest Hospital';
    SELECT id INTO fever_id FROM hospitals WHERE name = 'Fever Hospital (Sir Ronald Ross Institute)';

    -- Get Specialization IDs
    SELECT id INTO cardiology_id FROM specializations WHERE name = 'Cardiology';
    SELECT id INTO dermatology_id FROM specializations WHERE name = 'Dermatology';
    SELECT id INTO emergency_id FROM specializations WHERE name = 'Emergency Medicine';
    SELECT id INTO endocrinology_id FROM specializations WHERE name = 'Endocrinology';
    SELECT id INTO ent_id FROM specializations WHERE name = 'ENT';
    SELECT id INTO gastro_id FROM specializations WHERE name = 'Gastroenterology';
    SELECT id INTO general_med_id FROM specializations WHERE name = 'General Medicine';
    SELECT id INTO general_surg_id FROM specializations WHERE name = 'General Surgery';
    SELECT id INTO gynecology_id FROM specializations WHERE name = 'Gynecology';
    SELECT id INTO nephrology_id FROM specializations WHERE name = 'Nephrology';
    SELECT id INTO neurology_id FROM specializations WHERE name = 'Neurology';
    SELECT id INTO oncology_id FROM specializations WHERE name = 'Oncology';
    SELECT id INTO ophthalmology_id FROM specializations WHERE name = 'Ophthalmology';
    SELECT id INTO orthopedics_id FROM specializations WHERE name = 'Orthopedics';
    SELECT id INTO pediatrics_id FROM specializations WHERE name = 'Pediatrics';
    SELECT id INTO psychiatry_id FROM specializations WHERE name = 'Psychiatry';
    SELECT id INTO pulmonology_id FROM specializations WHERE name = 'Pulmonology';
    SELECT id INTO rheumatology_id FROM specializations WHERE name = 'Rheumatology';
    SELECT id INTO transplant_id FROM specializations WHERE name = 'Transplant Surgery';
    SELECT id INTO urology_id FROM specializations WHERE name = 'Urology';

    -- Apollo Hospitals - Multi-specialty (Primary: Cardiology, Transplant)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (apollo_id, cardiology_id, true), (apollo_id, transplant_id, true),
    (apollo_id, neurology_id, false), (apollo_id, oncology_id, false),
    (apollo_id, orthopedics_id, false), (apollo_id, gastro_id, false),
    (apollo_id, nephrology_id, false), (apollo_id, urology_id, false),
    (apollo_id, general_med_id, false), (apollo_id, general_surg_id, false),
    (apollo_id, emergency_id, false), (apollo_id, pediatrics_id, false),
    (apollo_id, gynecology_id, false), (apollo_id, pulmonology_id, false),
    (apollo_id, endocrinology_id, false), (apollo_id, dermatology_id, false),
    (apollo_id, ent_id, false), (apollo_id, ophthalmology_id, false),
    (apollo_id, rheumatology_id, false), (apollo_id, psychiatry_id, false);

    -- KIMS Hospitals - Multi-specialty (Primary: General Medicine, General Surgery)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (kims_sec_id, general_med_id, true), (kims_sec_id, general_surg_id, true),
    (kims_sec_id, cardiology_id, false), (kims_sec_id, neurology_id, false),
    (kims_sec_id, orthopedics_id, false), (kims_sec_id, gastro_id, false),
    (kims_sec_id, nephrology_id, false), (kims_sec_id, urology_id, false),
    (kims_sec_id, emergency_id, false), (kims_sec_id, pediatrics_id, false),
    (kims_sec_id, gynecology_id, false), (kims_sec_id, pulmonology_id, false),
    (kims_sec_id, oncology_id, false), (kims_sec_id, ent_id, false),
    (kims_sec_id, ophthalmology_id, false), (kims_sec_id, dermatology_id, false);

    -- Yashoda Hospitals - Multi-specialty (Primary: Cardiology, Neurology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (yashoda_id, cardiology_id, true), (yashoda_id, neurology_id, true),
    (yashoda_id, orthopedics_id, false), (yashoda_id, gastro_id, false),
    (yashoda_id, nephrology_id, false), (yashoda_id, urology_id, false),
    (yashoda_id, general_med_id, false), (yashoda_id, general_surg_id, false),
    (yashoda_id, emergency_id, false), (yashoda_id, pediatrics_id, false),
    (yashoda_id, gynecology_id, false), (yashoda_id, pulmonology_id, false),
    (yashoda_id, oncology_id, false), (yashoda_id, transplant_id, false);

    -- Care Hospitals - Multi-specialty (Primary: Cardiology, Nephrology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (care_id, cardiology_id, true), (care_id, nephrology_id, true),
    (care_id, neurology_id, false), (care_id, orthopedics_id, false),
    (care_id, gastro_id, false), (care_id, urology_id, false),
    (care_id, general_med_id, false), (care_id, general_surg_id, false),
    (care_id, emergency_id, false), (care_id, pediatrics_id, false),
    (care_id, gynecology_id, false), (care_id, pulmonology_id, false),
    (care_id, oncology_id, false), (care_id, transplant_id, false);

    -- Continental Hospitals - Multi-specialty (Primary: Orthopedics, Neurology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (continental_id, orthopedics_id, true), (continental_id, neurology_id, true),
    (continental_id, cardiology_id, false), (continental_id, gastro_id, false),
    (continental_id, nephrology_id, false), (continental_id, urology_id, false),
    (continental_id, general_med_id, false), (continental_id, general_surg_id, false),
    (continental_id, emergency_id, false), (continental_id, pediatrics_id, false),
    (continental_id, gynecology_id, false), (continental_id, pulmonology_id, false),
    (continental_id, oncology_id, false), (continental_id, ent_id, false);

    -- AIG Hospitals - Specialty (Primary: Gastroenterology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (aig_id, gastro_id, true), (aig_id, general_surg_id, true),
    (aig_id, oncology_id, false), (aig_id, transplant_id, false),
    (aig_id, general_med_id, false), (aig_id, emergency_id, false);

    -- Citizens Specialty Hospital - Multi-specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (citizens_id, general_med_id, true), (citizens_id, general_surg_id, true),
    (citizens_id, cardiology_id, false), (citizens_id, orthopedics_id, false),
    (citizens_id, gastro_id, false), (citizens_id, nephrology_id, false),
    (citizens_id, emergency_id, false), (citizens_id, pediatrics_id, false),
    (citizens_id, gynecology_id, false), (citizens_id, urology_id, false);

    -- Sunshine Hospitals - Specialty (Primary: Orthopedics)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (sunshine_id, orthopedics_id, true), (sunshine_id, neurology_id, true),
    (sunshine_id, general_surg_id, false), (sunshine_id, emergency_id, false),
    (sunshine_id, rheumatology_id, false), (sunshine_id, general_med_id, false);

    -- MaxCure Hospitals - Multi-specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (maxcure_id, cardiology_id, true), (maxcure_id, orthopedics_id, true),
    (maxcure_id, neurology_id, false), (maxcure_id, gastro_id, false),
    (maxcure_id, nephrology_id, false), (maxcure_id, urology_id, false),
    (maxcure_id, general_med_id, false), (maxcure_id, general_surg_id, false),
    (maxcure_id, emergency_id, false), (maxcure_id, gynecology_id, false);

    -- Gleneagles Global - Multi-specialty (Primary: Transplant, Oncology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (gleneagles_id, transplant_id, true), (gleneagles_id, oncology_id, true),
    (gleneagles_id, cardiology_id, false), (gleneagles_id, neurology_id, false),
    (gleneagles_id, nephrology_id, false), (gleneagles_id, gastro_id, false),
    (gleneagles_id, general_med_id, false), (gleneagles_id, general_surg_id, false),
    (gleneagles_id, emergency_id, false), (gleneagles_id, urology_id, false);

    -- Medicover Hospitals - Multi-specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (medicover_id, general_med_id, true), (medicover_id, cardiology_id, true),
    (medicover_id, neurology_id, false), (medicover_id, orthopedics_id, false),
    (medicover_id, gastro_id, false), (medicover_id, nephrology_id, false),
    (medicover_id, emergency_id, false), (medicover_id, pediatrics_id, false),
    (medicover_id, gynecology_id, false), (medicover_id, urology_id, false);

    -- KIMS Cuddles - Specialty (Primary: Pediatrics, Gynecology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (kims_cuddles_id, pediatrics_id, true), (kims_cuddles_id, gynecology_id, true),
    (kims_cuddles_id, general_med_id, false), (kims_cuddles_id, emergency_id, false);

    -- Star Hospitals - Multi-specialty (Primary: Cardiology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (star_id, cardiology_id, true), (star_id, neurology_id, false),
    (star_id, orthopedics_id, false), (star_id, gastro_id, false),
    (star_id, nephrology_id, false), (star_id, urology_id, false),
    (star_id, general_med_id, false), (star_id, general_surg_id, false),
    (star_id, emergency_id, false), (star_id, pulmonology_id, false);

    -- Renova Hospitals - Multi-specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (renova_id, general_med_id, true), (renova_id, general_surg_id, true),
    (renova_id, cardiology_id, false), (renova_id, orthopedics_id, false),
    (renova_id, gastro_id, false), (renova_id, nephrology_id, false),
    (renova_id, emergency_id, false), (renova_id, pediatrics_id, false),
    (renova_id, gynecology_id, false), (renova_id, urology_id, false);

    -- Basavatarakam - Specialty (Primary: Oncology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (basavatarakam_id, oncology_id, true), (basavatarakam_id, general_surg_id, false),
    (basavatarakam_id, general_med_id, false);

    -- NIMS - Government Multi-specialty (Primary: All major specialties)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (nims_id, cardiology_id, true), (nims_id, neurology_id, true),
    (nims_id, nephrology_id, true), (nims_id, transplant_id, true),
    (nims_id, orthopedics_id, false), (nims_id, gastro_id, false),
    (nims_id, urology_id, false), (nims_id, general_med_id, false),
    (nims_id, general_surg_id, false), (nims_id, emergency_id, false),
    (nims_id, pediatrics_id, false), (nims_id, gynecology_id, false),
    (nims_id, pulmonology_id, false), (nims_id, oncology_id, false),
    (nims_id, endocrinology_id, false), (nims_id, dermatology_id, false),
    (nims_id, ent_id, false), (nims_id, ophthalmology_id, false),
    (nims_id, rheumatology_id, false), (nims_id, psychiatry_id, false);

    -- Gandhi Hospital - Government Multi-specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (gandhi_id, general_med_id, true), (gandhi_id, emergency_id, true),
    (gandhi_id, general_surg_id, false), (gandhi_id, orthopedics_id, false),
    (gandhi_id, gynecology_id, false), (gandhi_id, pediatrics_id, false),
    (gandhi_id, pulmonology_id, false), (gandhi_id, dermatology_id, false);

    -- Osmania General Hospital - Government Multi-specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (osmania_id, general_med_id, true), (osmania_id, general_surg_id, true),
    (osmania_id, emergency_id, true), (osmania_id, orthopedics_id, false),
    (osmania_id, gynecology_id, false), (osmania_id, pediatrics_id, false),
    (osmania_id, cardiology_id, false), (osmania_id, neurology_id, false);

    -- MNJ Institute of Oncology - Specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (mnj_id, oncology_id, true), (mnj_id, general_surg_id, false),
    (mnj_id, general_med_id, false);

    -- Niloufer Hospital - Specialty (Pediatrics & Gynecology)
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (niloufer_id, pediatrics_id, true), (niloufer_id, gynecology_id, true),
    (niloufer_id, emergency_id, false), (niloufer_id, general_med_id, false);

    -- Government ENT Hospital - Specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (ent_govt_id, ent_id, true), (ent_govt_id, general_med_id, false);

    -- Sarojini Devi Eye Hospital - Specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (sarojini_id, ophthalmology_id, true);

    -- Institute of Mental Health - Specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (imh_id, psychiatry_id, true), (imh_id, neurology_id, false);

    -- Government Chest Hospital - Specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (chest_id, pulmonology_id, true), (chest_id, general_med_id, false);

    -- Fever Hospital - Specialty
    INSERT INTO hospital_specializations (hospital_id, specialization_id, is_primary) VALUES
    (fever_id, general_med_id, true), (fever_id, emergency_id, true),
    (fever_id, pulmonology_id, false);

END $$;