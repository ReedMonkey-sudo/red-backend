# Postman Collection - KIEC Backend API

## Base URL
```
http://localhost:3000/api
```

## Authentication

### Token Types
| Role | Header | Description |
|------|--------|-------------|
| User | `Authorization: Bearer <user_token>` | JWT from user login |
| Staff | `Authorization: Bearer <staff_token>` | JWT from staff login (includes `staffRole`) |
| Admin | `Authorization: Bearer <admin_token>` | JWT from admin login |

### Login Endpoints (Public - No Auth Required)
| Role | Method | Endpoint | Sample Body |
|------|--------|----------|-------------|
| User | POST | `/user/login` | `{"email": "user@example.com", "password": "password123"}` |
| Staff | POST | `/staff/login` | `{"email": "staff@example.com", "password": "password123"}` |
| Admin | POST | `/admin/login` | `{"email": "admin@example.com", "password": "password123"}` |

---

## USER MODULE

### Auth: `user` (Self) | `admin`, `staff` (All)

| Operation | Method | Endpoint | Auth Roles | Sample Body / Params |
|-----------|--------|----------|------------|---------------------|
| **Login** | POST | `/user/login` | Public | `{"email": "user@example.com", "password": "password123"}` |
| **Register** | POST | `/user` | admin, staff | See [Create User](#create-user) |
| **Get Profile (Self)** | GET | `/user/me` | user | Headers: `Authorization: Bearer <user_token>` |
| **Update Profile (Self)** | PATCH | `/user/me` | user | Headers: `Authorization: Bearer <user_token>`<br>Form-data: `photo`, `legalPhoto` (files) + JSON fields |
| **Change Password (Self)** | PATCH | `/user` | user | `{"oldPassword": "old123", "newPassword": "new123"}` |
| **List Users** | GET | `/user` | admin, staff | Query: `?page=1&limit=10&search=john` |
| **Get User by Phone** | GET | `/user/phone` | admin, staff, user | Query: `?phone=9876543210` |
| **Find User** | GET | `/user/find` | admin, staff | Query: `?phone=9876543210` |
| **Get User by ID** | GET | `/user/:id` | admin, staff | Params: `id=1` |
| **Update User (by ID)** | PATCH | `/user/:id` | admin, staff | Params: `id=1`<br>Form-data: fields + `photo`, `legalPhoto` |
| **Delete User** | DELETE | `/user/:id` | admin, staff | Params: `id=1` |
| **Reset Password (Admin/Staff)** | POST | `/user/resetPassword` | admin, staff | `{"userId": 1, "newPassword": "newPass123"}` |
| **Forgot Password - Generate Token** | PATCH | `/user/reset-forget-password` | Public | `{"email": "user@example.com"}` |
| **Forgot Password - Verify Token** | PATCH | `/user/reset-forget-password/verify` | Public | `{"token": "reset_token_from_email"}` |
| **Forgot Password - Change** | PATCH | `/user/reset-forget-password/change` | Public | `{"token": "reset_token", "newPassword": "newPass123"}` |

---

### Create User - Sample Body (JSON)
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "9876543210",
  "dateOfBirth": "2000-01-15",
  "gender": "Male",
  "nationality": "Nepali",
  "location": "Kathmandu",
  "country": "Nepal",
  "city": "Kathmandu",
  "address": "Thamel, Kathmandu",
  "fatherName": "Ram Doe",
  "fatherOccupation": "Business",
  "fatherContact": "9800000001",
  "motherName": "Sita Doe",
  "motherOccupation": "Teacher",
  "motherContact": "9800000002",
  "maritalStatus": "Single",
  "annualFamilyIncome": "500000",
  "incomeCurrency": "NPR",
  "highestEducation": "Bachelor",
  "institutionName": "Tribhuvan University",
  "educationBoard": "TU",
  "graduationYear": 2022,
  "academicPercentage": "85.5",
  "firstChoiceCountry": "Australia",
  "secondChoiceCountry": "Canada",
  "thirdChoiceCountry": "UK",
  "preferredCourse": "Computer Science",
  "preferredStudyLevel": "Masters",
  "preferredIntake": "February 2025",
  "estimatedBudget": "2000000",
  "budgetCurrency": "NPR"
}
```

---

## STAFF MODULE

### Auth: `staff` (Self) | `admin` (All)

| Operation | Method | Endpoint | Auth Roles | Sample Body / Params |
|-----------|--------|----------|------------|---------------------|
| **Login** | POST | `/staff/login` | Public | `{"email": "staff@example.com", "password": "password123"}` |
| **Create Staff** | POST | `/staff` | admin | See [Create Staff](#create-staff) |
| **List Staff** | GET | `/staff` | admin | Query: `?page=1&limit=10&search=john` |
| **Get Profile (Self)** | GET | `/staff/me` | staff | Headers: `Authorization: Bearer <staff_token>` |
| **Update Profile (Self)** | PATCH | `/staff/me` | staff | Headers: `Authorization: Bearer <staff_token>` + JSON body |
| **Get Staff by ID** | GET | `/staff/:id` | admin, staff | Params: `id=1` |
| **Update Staff (by ID)** | PATCH | `/staff/:id` | admin, staff | Params: `id=1` + JSON body |
| **Delete Staff** | DELETE | `/staff/:id` | admin, staff | Params: `id=1` |

---

### Create Staff - Sample Body (JSON)
```json
{
  "staffCode": "STF001",
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@kiec.edu.np",
  "phone": "9876543210",
  "alternativePhone": "9800000000",
  "gender": "Male",
  "dateOfBirth": "1990-05-15",
  "address": "Lazimpat, Kathmandu",
  "city": "Kathmandu",
  "country": "Nepal",
  "password": "StaffPass123!",
  "role": "consultant",
  "designation": "Senior Consultant",
  "department": "Student Counseling",
  "employmentType": "Full-time",
  "joiningDate": "2023-01-15",
  "specialization": "Australia, Canada Visa",
  "assignedCountries": "Australia,Canada,UK",
  "languages": "English,Nepali,Hindi",
  "experienceYears": 5,
  "emergencyContactName": "Jane Smith",
  "emergencyContactPhone": "9800000001"
}
```

### Staff Roles Enum
```
super_admin | admin | consultant | documentation_officer | visa_officer | accountant | receptionist | marketing_officer
```

### Employment Status Enum
```
active | inactive | on_leave | terminated
```

---

## ADMIN MODULE

### Auth: `admin` only

| Operation | Method | Endpoint | Auth Roles | Sample Body |
|-----------|--------|----------|------------|-------------|
| **Login** | POST | `/admin/login` | Public | `{"email": "admin@example.com", "password": "password123"}` |
| **List Admins** | GET | `/admin` | admin | Query: `?page=1&limit=10` |
| **Create Admin** | POST | `/admin` | admin | See [Create Admin](#create-admin) |

---

### Create Admin - Sample Body (JSON)
```json
{
  "email": "superadmin@kiec.edu.np",
  "password": "AdminPass123!",
  "info": {
    "firstName": "Super",
    "lastName": "Admin",
    "phone": "9876543210",
    "role": "super_admin"
  }
}
```

---

## Testing Workflow in Postman

### 1. Create Environment Variables
```
base_url: http://localhost:3000/api
user_token: (auto-filled after login)
staff_token: (auto-filled after login)
admin_token: (auto-filled after login)
user_id: (auto-filled)
staff_id: (auto-filled)
admin_id: (auto-filled)
```

### 2. Login Flow (Run First)
**User Login:**
```
POST {{base_url}}/user/login
Body: {"email": "user@example.com", "password": "password123"}
Test Script: pm.environment.set("user_token", pm.response.json().data.token); pm.environment.set("user_id", pm.response.json().data.user.id);
```

**Staff Login:**
```
POST {{base_url}}/staff/login
Body: {"email": "staff@example.com", "password": "password123"}
Test Script: pm.environment.set("staff_token", pm.response.json().data.token); pm.environment.set("staff_id", pm.response.json().data.staff.id);
```

**Admin Login:**
```
POST {{base_url}}/admin/login
Body: {"email": "admin@example.com", "password": "password123"}
Test Script: pm.environment.set("admin_token", pm.response.json().data.token); pm.environment.set("admin_id", pm.response.json().data.admin.id);
```

### 3. Authenticated Requests
Add to **Headers** tab for each request:
```
Authorization: Bearer {{user_token}}     # For user endpoints
Authorization: Bearer {{staff_token}}    # For staff endpoints
Authorization: Bearer {{admin_token}}    # For admin endpoints
```

### 4. File Upload (user/me, user/:id)
- Use **Body → form-data**
- Add fields as `Key: photo` / `Key: legalPhoto` with **Type: File**
- Add other fields as **Type: Text**

---

## Permission Matrix Summary

| Endpoint | User | Staff | Admin |
|----------|------|-------|-------|
| **User CRUD** | Self only | All | All |
| **Staff CRUD** | ❌ | Self + All | All |
| **Admin CRUD** | ❌ | ❌ | All |

> **Note**: Admin bypasses all role checks via middleware. Staff can manage themselves via `staff/me` and all staff via `staff/:id`. Users can only manage themselves via `user/me`.