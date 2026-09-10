CREATE TYPE public.staff_role AS ENUM ('admin','operator');

CREATE TABLE public.staff_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.staff_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.staff_roles TO authenticated;
GRANT ALL ON public.staff_roles TO service_role;
ALTER TABLE public.staff_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_staff_role(_user_id uuid, _role public.staff_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.staff_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.staff_roles WHERE user_id = _user_id)
$$;

CREATE POLICY "staff can read own roles" ON public.staff_roles
FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.assign_staff_role()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.staff_roles WHERE role = 'admin') THEN
    INSERT INTO public.staff_roles (user_id, role) VALUES (NEW.id, 'operator')
    ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO public.staff_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_staff_role
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.assign_staff_role();

CREATE TYPE public.booking_source AS ENUM ('APP','HELPLINE','IVR');
CREATE TYPE public.booking_state AS ENUM ('PENDING','CONFIRMED','ARRIVED','RECEIVED','COMPLETED','CANCELLED');
CREATE TYPE public.quality_state AS ENUM ('PENDING','PASSED','FAILED');
CREATE TYPE public.payment_state AS ENUM ('PENDING','PROCESSING','PAID');

CREATE SEQUENCE public.sahi_token_seq START 1;

CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_no text NOT NULL UNIQUE DEFAULT ('SD-' || lpad(nextval('public.sahi_token_seq')::text, 3, '0')),
  farmer_name text NOT NULL,
  mobile text NOT NULL,
  farmer_id text,
  village text,
  crop text NOT NULL,
  quantity numeric NOT NULL DEFAULT 0,
  centre_id text NOT NULL,
  centre_name text NOT NULL,
  booking_date date NOT NULL DEFAULT current_date,
  slot_time text NOT NULL,
  source public.booking_source NOT NULL DEFAULT 'APP',
  queue_position integer,
  status public.booking_state NOT NULL DEFAULT 'CONFIRMED',
  quality_status public.quality_state NOT NULL DEFAULT 'PENDING',
  weight_qtl numeric,
  payment_status public.payment_state NOT NULL DEFAULT 'PENDING',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX bookings_centre_date_idx ON public.bookings (centre_id, booking_date);
CREATE INDEX bookings_mobile_idx ON public.bookings (mobile);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.sahi_token_seq TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.sahi_token_seq TO authenticated;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "staff can read bookings" ON public.bookings
FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "staff can create bookings" ON public.bookings
FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "staff can update bookings" ON public.bookings
FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "admins can delete bookings" ON public.bookings
FOR DELETE TO authenticated USING (public.has_staff_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.set_booking_queue_position()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.queue_position IS NULL THEN
    SELECT COALESCE(MAX(queue_position), 0) + 1 INTO NEW.queue_position
    FROM public.bookings
    WHERE centre_id = NEW.centre_id AND booking_date = NEW.booking_date;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER bookings_set_queue_position
BEFORE INSERT ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.set_booking_queue_position();

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER bookings_touch_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.bookings (farmer_name, mobile, farmer_id, village, crop, quantity, centre_id, centre_name, slot_time, source, status, quality_status, weight_qtl, payment_status) VALUES
('Sunil Deshmukh','9822041001','MH-NGP-1001','Kalmeshwar','Soybean',22,'c-a','Shree Krushi Procurement Centre, Nagpur','9:30 AM','APP','COMPLETED','PASSED',22,'PAID'),
('Anita Wankhede','9822041002','MH-NGP-1002','Saoner','Cotton',14,'c-a','Shree Krushi Procurement Centre, Nagpur','9:45 AM','HELPLINE','RECEIVED','PASSED',13.8,'PROCESSING'),
('Prakash Gawande','9822041003','MH-NGP-1003','Hingna','Soybean',19,'c-a','Shree Krushi Procurement Centre, Nagpur','10:00 AM','IVR','ARRIVED','PENDING',NULL,'PENDING'),
('Vaishali Kale','9822041004','MH-NGP-1004','Katol','Wheat',11,'c-a','Shree Krushi Procurement Centre, Nagpur','10:00 AM','APP','CONFIRMED','PENDING',NULL,'PENDING'),
('Devidas Thakre','9822041005','MH-BHN-1005','Narkhed','Rice',25,'c-c','Bhandara Procurement Centre','10:15 AM','IVR','CONFIRMED','PENDING',NULL,'PENDING'),
('Manoj Bhoyar','9822041006','MH-WRD-1006','Umred','Soybean',16,'c-b','Wardha Procurement Centre','10:15 AM','HELPLINE','CONFIRMED','PENDING',NULL,'PENDING'),
('Shalini Raut','9822041007','MH-NGP-1007','Mouda','Maize',9,'c-a','Shree Krushi Procurement Centre, Nagpur','10:30 AM','APP','CONFIRMED','PENDING',NULL,'PENDING'),
('Gopal Chavan','9822041008','MH-AMT-1008','Parseoni','Cotton',21,'c-d','Amravati Procurement Centre','10:30 AM','HELPLINE','CONFIRMED','PENDING',NULL,'PENDING'),
('Nitin Ingle','9822041009','MH-WRD-1009','Kuhi','Soybean',13,'c-b','Wardha Procurement Centre','10:30 AM','IVR','CONFIRMED','PENDING',NULL,'PENDING'),
('Ramesh Patil','9822041007','MH-NGP-1010','Kalmeshwar','Soybean',18,'c-a','Shree Krushi Procurement Centre, Nagpur','10:30 AM','APP','CONFIRMED','PENDING',NULL,'PENDING');