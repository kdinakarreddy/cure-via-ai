-- Create enum for hospital types
CREATE TYPE public.hospital_type AS ENUM ('Private', 'Government');

-- Specializations table
CREATE TABLE public.specializations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    icon_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hospitals table
CREATE TABLE public.hospitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    address TEXT NOT NULL,
    hospital_type hospital_type NOT NULL,
    website TEXT,
    phone TEXT,
    emergency_contact TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    rating DECIMAL(2, 1),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hospital-Specialization mapping (many-to-many)
CREATE TABLE public.hospital_specializations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    specialization_id UUID NOT NULL REFERENCES public.specializations(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(hospital_id, specialization_id)
);

-- Create indexes for performance
CREATE INDEX idx_hospitals_city ON public.hospitals(city);
CREATE INDEX idx_hospitals_state ON public.hospitals(state);
CREATE INDEX idx_hospitals_type ON public.hospitals(hospital_type);
CREATE INDEX idx_hospital_specializations_hospital ON public.hospital_specializations(hospital_id);
CREATE INDEX idx_hospital_specializations_specialization ON public.hospital_specializations(specialization_id);

-- Enable RLS
ALTER TABLE public.specializations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_specializations ENABLE ROW LEVEL SECURITY;

-- Public read access policies (hospitals are public data)
CREATE POLICY "Anyone can view specializations" ON public.specializations FOR SELECT USING (true);
CREATE POLICY "Anyone can view hospitals" ON public.hospitals FOR SELECT USING (true);
CREATE POLICY "Anyone can view hospital specializations" ON public.hospital_specializations FOR SELECT USING (true);

-- Trigger for updated_at
CREATE TRIGGER update_hospitals_updated_at
BEFORE UPDATE ON public.hospitals
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Insert specializations
INSERT INTO public.specializations (name, description, icon_name) VALUES
('Cardiology', 'Heart and cardiovascular system', 'Heart'),
('Neurology', 'Brain and nervous system disorders', 'Brain'),
('Oncology', 'Cancer treatment and care', 'Activity'),
('Orthopedics', 'Bones, joints, and musculoskeletal system', 'Bone'),
('Gastroenterology', 'Digestive system disorders', 'Stethoscope'),
('Nephrology', 'Kidney diseases and dialysis', 'Droplet'),
('Pediatrics', 'Child and infant healthcare', 'Baby'),
('Emergency Medicine', '24/7 emergency and trauma care', 'Siren'),
('General Medicine', 'Primary healthcare and internal medicine', 'Pill'),
('General Surgery', 'Surgical procedures and operations', 'Scissors'),
('Pulmonology', 'Respiratory and lung disorders', 'Wind'),
('Dermatology', 'Skin conditions and treatments', 'Scan'),
('Ophthalmology', 'Eye care and vision', 'Eye'),
('ENT', 'Ear, nose, and throat specialists', 'Ear'),
('Gynecology', 'Women health and reproductive care', 'HeartPulse'),
('Urology', 'Urinary tract and male reproductive system', 'Droplets'),
('Psychiatry', 'Mental health and behavioral disorders', 'Brain'),
('Endocrinology', 'Hormonal and metabolic disorders', 'Dna'),
('Rheumatology', 'Autoimmune and joint diseases', 'Bone'),
('Transplant Surgery', 'Organ transplantation services', 'HeartHandshake');

-- Insert Hyderabad hospitals
INSERT INTO public.hospitals (name, city, state, address, hospital_type, website, phone, emergency_contact, latitude, longitude, rating) VALUES
('Apollo Hospitals Jubilee Hills', 'Hyderabad', 'Telangana', 'Road No. 72, Jubilee Hills, Hyderabad - 500033', 'Private', 'https://www.apollohospitals.com', '+91-40-23607777', '+91-40-23607777', 17.4326, 78.4071, 4.5),
('KIMS Hospitals Secunderabad', 'Hyderabad', 'Telangana', '1-8-31/1, Minister Road, Secunderabad - 500003', 'Private', 'https://www.kimshospitals.com', '+91-40-44885000', '+91-40-44885000', 17.4399, 78.4983, 4.4),
('Yashoda Hospitals Somajiguda', 'Hyderabad', 'Telangana', 'Raj Bhavan Road, Somajiguda, Hyderabad - 500082', 'Private', 'https://www.yashodahospitals.com', '+91-40-45674567', '+91-40-45674567', 17.4239, 78.4738, 4.3),
('Care Hospitals Banjara Hills', 'Hyderabad', 'Telangana', 'Road No. 1, Banjara Hills, Hyderabad - 500034', 'Private', 'https://www.carehospitals.com', '+91-40-30418888', '+91-40-30418888', 17.4156, 78.4347, 4.4),
('Continental Hospitals', 'Hyderabad', 'Telangana', 'Plot No. 3, Road No. 2, IT & Financial District, Gachibowli - 500032', 'Private', 'https://www.continentalhospitals.com', '+91-40-67000000', '+91-40-67000000', 17.4435, 78.3772, 4.2),
('AIG Hospitals', 'Hyderabad', 'Telangana', 'Mindspace Road, Gachibowli, Hyderabad - 500032', 'Private', 'https://www.aaboretum.com', '+91-40-42444222', '+91-40-42444222', 17.4401, 78.3489, 4.5),
('Nizam''s Institute of Medical Sciences (NIMS)', 'Hyderabad', 'Telangana', 'Punjagutta, Hyderabad - 500082', 'Government', 'https://nims.edu.in', '+91-40-23489000', '+91-40-23489000', 17.4234, 78.4527, 4.3),
('Osmania General Hospital', 'Hyderabad', 'Telangana', 'Afzalgunj, Hyderabad - 500012', 'Government', 'https://osmaniagh.telangana.gov.in', '+91-40-24600146', '+91-40-24600146', 17.3753, 78.4744, 3.9),
('Gandhi Hospital', 'Hyderabad', 'Telangana', 'Musheerabad, Secunderabad - 500003', 'Government', 'https://gandhi.telangana.gov.in', '+91-40-27505566', '+91-40-27505566', 17.4082, 78.4891, 3.8),
('Medicover Hospitals Hitech City', 'Hyderabad', 'Telangana', 'Survey No. 73, Hitec City Main Road, Madhapur - 500081', 'Private', 'https://www.medicoverhospitals.in', '+91-40-68334455', '+91-40-68334455', 17.4486, 78.3908, 4.1),
('MaxCure Hospitals', 'Hyderabad', 'Telangana', 'Lane Adjacent to Cyber Towers, Madhapur - 500081', 'Private', 'https://www.maxcurehospitals.com', '+91-40-44558899', '+91-40-44558899', 17.4521, 78.3815, 4.0),
('Rainbow Children''s Hospital', 'Hyderabad', 'Telangana', 'Road No. 10, Banjara Hills, Hyderabad - 500034', 'Private', 'https://www.rainbowhospitals.in', '+91-40-23559988', '+91-40-23559988', 17.4198, 78.4412, 4.6),
('Star Hospitals Banjara Hills', 'Hyderabad', 'Telangana', 'Road No. 10, Banjara Hills, Hyderabad - 500034', 'Private', 'https://www.starhospitals.in', '+91-40-44776677', '+91-40-44776677', 17.4201, 78.4398, 4.3),
('Aware Global Hospital', 'Hyderabad', 'Telangana', 'LB Nagar, Hyderabad - 500074', 'Private', 'https://www.awareglobalhospital.com', '+91-40-66464646', '+91-40-66464646', 17.3497, 78.5507, 4.0),
('Sunshine Hospitals', 'Hyderabad', 'Telangana', 'PG Road, Secunderabad - 500003', 'Private', 'https://www.sunshinehospitals.com', '+91-40-44440000', '+91-40-44440000', 17.4422, 78.4986, 4.2);