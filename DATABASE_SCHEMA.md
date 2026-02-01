# Database Schema

## Tables

### users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  mobile VARCHAR(20),
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'technician')),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### fire_extinguishers
```sql
CREATE TABLE fire_extinguishers (
  serial_number VARCHAR(100) PRIMARY KEY,
  qr_code_id VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('ABC', 'CO2', 'Water', 'Foam', 'DCP')),
  capacity VARCHAR(50) NOT NULL,
  manufacturing_year INTEGER NOT NULL,
  expiry_year INTEGER NOT NULL,

  customer_name VARCHAR(255) NOT NULL,
  site_name VARCHAR(255) NOT NULL,
  building_name VARCHAR(255) NOT NULL,
  floor VARCHAR(50) NOT NULL,
  location_description TEXT NOT NULL,
  gps_latitude DECIMAL(10, 8),
  gps_longitude DECIMAL(11, 8),

  installation_date DATE,
  last_inspection_date DATE,
  next_inspection_date DATE,
  refill_due_date DATE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('OK', 'Needs Refill', 'Expired', 'Damaged')),
  inspection_result VARCHAR(10) CHECK (inspection_result IN ('Pass', 'Fail')),

  scanned_by VARCHAR(255),
  scan_datetime TIMESTAMP,
  remarks TEXT,
  photo_url VARCHAR(500),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### inspection_logs
```sql
CREATE TABLE inspection_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  serial_number VARCHAR(100) NOT NULL REFERENCES fire_extinguishers(serial_number),
  user_id UUID NOT NULL REFERENCES users(id),
  user_name VARCHAR(255) NOT NULL,
  inspection_date TIMESTAMP NOT NULL,
  inspection_result VARCHAR(10) NOT NULL CHECK (inspection_result IN ('Pass', 'Fail')),
  status VARCHAR(20) NOT NULL,
  remarks TEXT,
  photo_url VARCHAR(500),
  gps_latitude DECIMAL(10, 8),
  gps_longitude DECIMAL(11, 8),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Indexes
```sql
CREATE INDEX idx_extinguishers_customer ON fire_extinguishers(customer_name);
CREATE INDEX idx_extinguishers_status ON fire_extinguishers(status);
CREATE INDEX idx_extinguishers_site ON fire_extinguishers(site_name);
CREATE INDEX idx_inspection_logs_serial ON inspection_logs(serial_number);
CREATE INDEX idx_inspection_logs_date ON inspection_logs(inspection_date);
```

## Row Level Security (RLS)

Enable RLS on all tables and create policies:

```sql
-- Enable RLS
ALTER TABLE fire_extinguishers ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspection_logs ENABLE ROW LEVEL SECURITY;

-- Admin can do everything
CREATE POLICY admin_all ON fire_extinguishers FOR ALL TO authenticated
USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY admin_logs ON inspection_logs FOR ALL TO authenticated
USING (auth.jwt() ->> 'role' = 'admin');

-- Technicians can read and update, but not delete
CREATE POLICY tech_read ON fire_extinguishers FOR SELECT TO authenticated
USING (auth.jwt() ->> 'role' = 'technician');

CREATE POLICY tech_update ON fire_extinguishers FOR UPDATE TO authenticated
USING (auth.jwt() ->> 'role' = 'technician');

CREATE POLICY tech_insert ON fire_extinguishers FOR INSERT TO authenticated
WITH CHECK (auth.jwt() ->> 'role' = 'technician');

CREATE POLICY tech_logs_read ON inspection_logs FOR SELECT TO authenticated
USING (auth.jwt() ->> 'role' = 'technician');

CREATE POLICY tech_logs_insert ON inspection_logs FOR INSERT TO authenticated
WITH CHECK (auth.jwt() ->> 'role' = 'technician');
```
