# PhishGuard AI – Phishing Website Detection System

PhishGuard AI is a full-stack, AI-powered cybersecurity platform designed to detect and flag phishing websites in real-time. The application parses lexical and structural parameters of user-submitted URLs and runs them through a trained Machine Learning classifier to calculate a threat verdict, risk score, and detailed security mitigation warnings.

---

## Technical Stack

- **Backend**: Python 3.x, Flask (REST API), Flask-SQLAlchemy (Database), PyJWT (Authentication), Bcrypt (Password Hashing), Scikit-Learn (Random Forest Classifier)
- **Frontend**: React.js, Vite, Vanilla CSS (Custom dark cyberpunk-themed styling, glassmorphism, keyframe loaders), jsPDF (Client-side PDF report exports)
- **Database**: SQLite (default local development db for zero-setup execution), MySQL (fully supported table schema included)

---

## Directory Architecture

```
Pishing Project/
├── backend/
│   ├── app.py                # Flask main runner & endpoints mapping
│   ├── config.py             # Server, DB connection, & JWT configurations
│   ├── database.py           # SQLAlchemy mapper initializer
│   ├── models.py             # User, ScanHistory, and Report models
│   ├── feature_extractor.py  # Lexical and structural URL parsing engine
│   ├── train_model.py        # Model training script for Random Forest
│   ├── model.pkl             # Trained classifier file (binary)
│   ├── requirements.txt      # Python library dependencies
│   ├── .env                  # Port, database URL, and security secrets configuration
│   └── schema.sql            # MySQL reference DDL script
├── frontend/
│   ├── package.json          # React node package manager configuration
│   ├── vite.config.js        # Vite compiler configurations with backend proxying
│   ├── index.html            # Main HTML entry with Inter/Outfit font links
│   └── src/
│       ├── index.css         # Global Vanilla CSS styling definitions
│       ├── main.jsx          # React renderer mount entry
│       ├── App.jsx           # Main router mapping
│       ├── context/
│       │   └── AuthContext.jsx # Authorization context and JWT restoration hooks
│       ├── utils/
│       │   └── api.js        # Fetch API wrapper client with automated headers
│       ├── components/
│       │   ├── Navbar.jsx    # Responsive menu bar
│       │   ├── Footer.jsx    # Sticky footer layout
│       │   ├── ProtectedRoute.jsx # User/Admin route guards
│       │   └── Loader.jsx    # Radar scanner loader
│       └── pages/
│           ├── Home.jsx      # Landing index
│           ├── Login.jsx     # Operator sign in
│           ├── Register.jsx  # Operator sign up
│           ├── ForgotPassword.jsx # Recovery challenges page
│           ├── Profile.jsx   # Operator profile diagnostics
│           ├── Scanner.jsx   # URL audit box, diagnostics, and reports download
│           ├── Dashboard.jsx # User metrics panel and audit grids
│           ├── Analytics.jsx # Proportional ratios and scan trends visualizers
│           └── AdminDashboard.jsx # Log sanitization and user administration panel
└── README.md                 # Project guide (This file)
```

---

## Key Features & URL Diagnostic Vectors

PhishGuard AI extracts **10 structural features** from a target URL:
1. **URL Length**: Long URLs are often used to conceal malicious subdomains.
2. **IP Address Domain**: Phishing sites often link directly to IP addresses.
3. **URL Shorteners**: Short link redirects (e.g. bit.ly) are checked to avoid masked URLs.
4. **At Symbol (@)**: Splitting characters ignore the preceding domain part.
5. **Double Slash Redirects (//)**: Redirect tricks after standard prefix protocol.
6. **Prefix/Suffix Separation**: Suspicious hyphens (e.g. amazon-security.com).
7. **Subdomain Dot Count**: 3+ dots commonly indicate nested free domain hosting patterns.
8. **SSL Verification**: Ensures HTTPS is active instead of plain, insecure HTTP.
9. **HTTPS Token in Domain**: Confirms if "https" is deceitfully included in the domain string.
10. **Path Depth Slashes**: Deep subdirectory paths used to hide credential-grabbing forms.

---

## Installation & Deployment Guide

### Prerequisites
- Python 3.8+ installed
- Node.js (v18+) and npm installed

---

### Step 1: Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the ML model training script to compile `model.pkl`:
   ```bash
   python train_model.py
   ```
   *Note: If `model.pkl` is missing, starting the Flask server will also automatically trigger the training script.*
4. Boot up the Flask REST API server:
   ```bash
   python app.py
   ```
   The backend API will run on `http://localhost:5000`. The SQLite database file `phishguard.db` will be initialized automatically in the `backend/` directory.

---

### Step 2: Frontend Setup
1. Open a separate terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install Node modules:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The client application will compile and serve on `http://localhost:3000`. Navigate to `http://localhost:3000` in your web browser.

---

### Step 3: MySQL Connection (Optional)
If you wish to switch the database from SQLite to a MySQL server:
1. Ensure your MySQL server is running. Create a schema called `phishguard_db`.
2. Run the DDL commands in `backend/schema.sql` to import the tables (SQLAlchemy can also create them automatically if not present).
3. Open `backend/.env` and update the `DATABASE_URL` line:
   ```env
   DATABASE_URL=mysql+pymysql://<db_username>:<db_password>@localhost/phishguard_db
   ```
4. Restart your Flask server.

---

## Verification & Walkthrough Instructions

### 1. Administrative Setup
The first operator who signs up on the registration page (`http://localhost:3000/register`) is **automatically assigned the Admin role** by the database to simplify local demos. 
- Register your first admin account.
- You will see the **Admin Panel** link unlock in the navbar, allowing you to access database records moderation and delete entries.

### 2. URL Scanner Testing
Visit the **Scan URL** page and test the following inputs:
- **Safe domain**: `https://google.com`
  - *Verdict*: SAFE
  - *Severity*: Low Risk
- **Heuristic phishing link**: `http://paypal-security-update-lock.verification-alert.xyz/verify?user=admin`
  - *Verdict*: PHISHING
  - *Severity*: High Risk
  - *Diagnostics*: Displays warning states for HTTP-only, suffix hyphen, subdomain depth, and URL length.

### 3. Report Downloads
On Scanner results or your Dashboard history tables, click the **Download Report** or **Report** button to generate and save a PDF report.
