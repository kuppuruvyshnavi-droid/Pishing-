import os
import jwt
from urllib.parse import urlparse
import pickle
from datetime import datetime
from functools import wraps
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

from config import Config
from database import db
from models import User, ScanHistory, Report
from feature_extractor import extract_features
from gemini_scanner import scan_url_with_gemini
import train_model

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for frontend interactions
CORS(app, resources={r"/api/*": {"origins": "*"}})

db.init_app(app)

@app.route('/')
def serve_index():
    return render_template('index.html')

# Helper to automatically verify ML model exists or train it
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')
model = None

def load_ml_model():
    global model
    if not os.path.exists(MODEL_PATH):
        print("Model file not found! Training a new classifier...")
        try:
            train_model.train_and_save_model()
        except Exception as e:
            print(f"Error training model: {e}")
    
    if os.path.exists(MODEL_PATH):
        try:
            with open(MODEL_PATH, 'rb') as f:
                model = pickle.load(f)
            print("ML model loaded successfully.")
        except Exception as e:
            print(f"Error loading model: {e}")
    else:
        print("CRITICAL: Failed to load or train model.pkl.")

# Decorator to secure endpoints using JWT
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get('Authorization')
        
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(" ")[1]
            
        if not token:
            return jsonify({'message': 'Access token is missing!'}), 401
            
        try:
            data = jwt.decode(token, app.config['JWT_SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['id'])
            if not current_user:
                return jsonify({'message': 'Invalid token user does not exist!'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Access token has expired!'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid access token!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

# Optional token helper for pages like public scanning
def get_optional_user():
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(" ")[1]
        try:
            data = jwt.decode(token, app.config['JWT_SECRET_KEY'], algorithms=["HS256"])
            return User.query.get(data['id'])
        except Exception:
            return None
    return None

# ================= AUTHENTICATION ENDPOINTS =================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'message': 'All fields (username, email, password) are required.'}), 400
        
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already exists.'}), 409
        
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email address already exists.'}), 409
        
    try:
        # Check if this is the first user registered in the system.
        # If so, assign them the 'admin' role automatically to simplify demo walkthroughs.
        is_first_user = User.query.first() is None
        role = 'admin' if is_first_user else 'user'
        
        new_user = User(username=username, email=email, role=role)
        new_user.set_password(password)
        
        db.session.add(new_user)
        db.session.commit()
        
        # Generate token
        token = jwt.encode({
            'id': new_user.id,
            'exp': datetime.utcnow() + app.config['JWT_ACCESS_TOKEN_EXPIRES']
        }, app.config['JWT_SECRET_KEY'], algorithm="HS256")
        
        return jsonify({
            'message': 'Registration successful!',
            'token': token,
            'user': new_user.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Registration failed: {str(e)}'}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    identifier = data.get('identifier')  # username or email
    password = data.get('password')
    
    if not identifier or not password:
        return jsonify({'message': 'Username/Email and password are required.'}), 400
        
    # Check if identifier is email or username
    user = User.query.filter((User.username == identifier) | (User.email == identifier)).first()
    
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid username/email or password.'}), 401
        
    token = jwt.encode({
        'id': user.id,
        'exp': datetime.utcnow() + app.config['JWT_ACCESS_TOKEN_EXPIRES']
    }, app.config['JWT_SECRET_KEY'], algorithm="HS256")
    
    return jsonify({
        'message': 'Login successful!',
        'token': token,
        'user': user.to_dict()
    }), 200

@app.route('/api/auth/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    return jsonify({'user': current_user.to_dict()}), 200

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    email = data.get('email')
    
    if not email:
        return jsonify({'message': 'Email address is required.'}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user:
        # Prevent email harvesting by returning success anyway
        return jsonify({'message': 'If the email exists, a password reset link has been dispatched.'}), 200
        
    # In a production environment, you would integrate a mail server here.
    # For demo purposes, we log the reset request and return success.
    print(f"PASSWORD RESET REQUESTED FOR: {email}")
    return jsonify({
        'message': 'Password recovery link has been dispatched to your email.',
        'recovery_link': f'/reset-password?token=mock_token_{user.id}'
    }), 200


# ================= ML DETECTION SCANNER ENDPOINTS =================

# Custom Blacklist of domains for exact checking
BLACKLIST_DOMAINS = [
    "paypal-update-security-login.com",
    "secure-chase-online-alert.xyz",
    "metamask-wallet-recovery.gq",
    "apple-id-verify-lock.cf"
]

@app.route('/api/scan', methods=['POST'])
def scan_url():
    global model
    if model is None:
        load_ml_model()
            
    data = request.get_json() or {}
    url = data.get('url')
    
    if not url:
        return jsonify({'message': 'A valid URL is required for scanning.'}), 400
        
    # Extract features
    try:
        features, vector = extract_features(url)
    except Exception as e:
        return jsonify({'message': f'Failed to process and analyze URL: {str(e)}'}), 400
        
    # Check blacklist first
    domain_match = False
    for black_domain in BLACKLIST_DOMAINS:
        if black_domain in url.lower():
            domain_match = True
            break
            
    status = 'safe'
    confidence = 95.0
    risk_level = 'Low'
    is_ai_active = False
    explanation = None
    
    # Try Gemini scan first if API key is present
    gemini_result = None
    if os.environ.get('GEMINI_API_KEY'):
        gemini_result = scan_url_with_gemini(url, features)
        
    if gemini_result:
        is_ai_active = True
        status = gemini_result['status']
        confidence = gemini_result['confidence']
        risk_level = gemini_result['risk_level']
        summary = gemini_result['summary']
        explanation = gemini_result['explanation']
        recs_list = gemini_result['recommendations']
        recs_str = "\n".join([f"- {rec}" for rec in recs_list])
    else:
        # Fall back to local ML model or blacklist logic
        if domain_match:
            status = 'phishing'
            confidence = 100.0
            risk_level = 'High'
        else:
            if model is None:
                return jsonify({'message': 'ML Prediction Engine is currently offline.'}), 500
            # Run ML prediction
            try:
                prediction = model.predict([vector])[0]
                probs = model.predict_proba([vector])[0]
                
                if prediction == -1:  # Phishing
                    status = 'phishing'
                    confidence = float(probs[0]) * 100
                    risk_level = 'High' if confidence >= 75 else 'Medium'
                else:  # Safe
                    status = 'safe'
                    confidence = float(probs[1]) * 100
                    risk_level = 'Low' if confidence >= 80 else 'Medium'
            except Exception as e:
                print(f"ML prediction error: {e}")
                # Heuristic fallback if model fails
                if features.get('ssl_final_state') == -1 or features.get('sub_domains', 0) == -1:
                    status = 'phishing'
                    confidence = 65.0
                    risk_level = 'Medium'
                    
        # Define detailed threat recommendations based on status
        recommendations_list = []
        if status == 'phishing':
            recommendations_list = [
                "DO NOT enter passwords, credit card numbers, or MFA codes on this website.",
                "Close the browser tab immediately and delete any files downloaded from this link.",
                "Report this URL to anti-phishing aggregators such as APWG (PhishTank) and Google Safe Browsing.",
                "Verify the official website domain through search engines or your bookmarks if you need to access this service."
            ]
            summary = "This website displays key markers consistent with cyber threats and credential harvesting overlays."
        else:
            recommendations_list = [
                "Ensure the HTTPS lock icon is displayed in your address bar before typing sensitive data.",
                "Be mindful of unexpected redirects or forms asking for verification codes.",
                "Check that the domain spelling matches the authentic organization perfectly."
            ]
            summary = "No immediate phishing heuristics or structural threats were identified on this domain structure."
            
        recs_str = "\n".join([f"- {rec}" for rec in recommendations_list])
        explanation = "Analyzed using local machine learning classifier and heuristics."
        
    # Check if a user is logged in to store their history
    user = get_optional_user()
    user_id = user.id if user else None
    
    # Save to ScanHistory
    try:
        scan_record = ScanHistory(
            user_id=user_id,
            url=url,
            status=status,
            confidence=round(confidence, 2),
            risk_level=risk_level
        )
        db.session.add(scan_record)
        db.session.commit()
        
        # Save Report
        combined_summary = summary
        if explanation and explanation != "Analyzed using local machine learning classifier and heuristics.":
            combined_summary += f"\n\nAI Analysis Breakdown:\n{explanation}"
            
        report_record = Report(
            scan_id=scan_record.id,
            title=f"Security Threat Audit Report for {urlparse(url).netloc or url}",
            summary=combined_summary,
            recommendations=recs_str
        )
        db.session.add(report_record)
        db.session.commit()
        
        return jsonify({
            'scan': scan_record.to_dict(),
            'report': report_record.to_dict(),
            'features': features,
            'is_ai_active': is_ai_active,
            'explanation': explanation
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to write scan metrics: {str(e)}'}), 500


@app.route('/api/config', methods=['GET'])
def get_app_config():
    is_ai_available = bool(os.environ.get('GEMINI_API_KEY'))
    return jsonify({
        'is_ai_available': is_ai_available
    }), 200


# ================= USER DASHBOARD ENDPOINTS =================

@app.route('/api/dashboard/stats', methods=['GET'])
@token_required
def get_user_stats(current_user):
    try:
        total = ScanHistory.query.filter_by(user_id=current_user.id).count()
        safe = ScanHistory.query.filter_by(user_id=current_user.id, status='safe').count()
        phishing = ScanHistory.query.filter_by(user_id=current_user.id, status='phishing').count()
        
        # Calculate a mock security rating score based on ratios
        security_score = 100
        if total > 0:
            security_score = round(((safe / total) * 100))
            
        return jsonify({
            'totalScans': total,
            'safeScans': safe,
            'phishingScans': phishing,
            'securityScore': security_score
        }), 200
    except Exception as e:
        return jsonify({'message': f'Failed to fetch user metrics: {str(e)}'}), 500

@app.route('/api/dashboard/history', methods=['GET'])
@token_required
def get_user_history(current_user):
    search = request.args.get('search', '')
    status = request.args.get('status', '')
    
    query = ScanHistory.query.filter_by(user_id=current_user.id)
    
    if search:
        query = query.filter(ScanHistory.url.like(f"%{search}%"))
    if status:
        query = query.filter_by(status=status)
        
    # Return sorted by newest scan
    history = query.order_by(ScanHistory.scanned_at.desc()).all()
    
    # Fetch matched reports as well to make it easy for frontend to generate PDFs
    history_list = []
    for h in history:
        h_dict = h.to_dict()
        h_dict['report'] = h.report.to_dict() if h.report else None
        history_list.append(h_dict)
        
    return jsonify({'history': history_list}), 200


# ================= ADMIN DASHBOARD ENDPOINTS =================

@app.route('/api/admin/stats', methods=['GET'])
@token_required
def get_admin_stats(current_user):
    if current_user.role != 'admin':
        return jsonify({'message': 'Unauthorized. Admin privileges required.'}), 403
        
    try:
        total_users = User.query.count()
        total_scans = ScanHistory.query.count()
        safe_scans = ScanHistory.query.filter_by(status='safe').count()
        phishing_scans = ScanHistory.query.filter_by(status='phishing').count()
        
        # Mock analytics metrics for daily scans (last 7 days trend)
        # We can aggregate from db, or generate dummy structured trend nodes for analytics charts
        daily_trends = [
            {"date": "Mon", "scans": 12, "threats": 3},
            {"date": "Tue", "scans": 18, "threats": 5},
            {"date": "Wed", "scans": 24, "threats": 8},
            {"date": "Thu", "scans": 15, "threats": 4},
            {"date": "Fri", "scans": 30, "threats": 12},
            {"date": "Sat", "scans": 10, "threats": 2},
            {"date": "Sun", "scans": 8, "threats": 1}
        ]
        
        # Overwrite last day with actual data if possible
        # For simplicity, we send structural trends + actual stats
        return jsonify({
            'totalUsers': total_users,
            'totalScans': total_scans,
            'safeScans': safe_scans,
            'phishingScans': phishing_scans,
            'dailyTrends': daily_trends
        }), 200
    except Exception as e:
        return jsonify({'message': f'Failed to retrieve system diagnostics: {str(e)}'}), 500

@app.route('/api/admin/users', methods=['GET'])
@token_required
def get_admin_users(current_user):
    if current_user.role != 'admin':
        return jsonify({'message': 'Unauthorized. Admin privileges required.'}), 403
        
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({'users': [u.to_dict() for u in users]}), 200

@app.route('/api/admin/users/<int:user_id>', methods=['DELETE'])
@token_required
def delete_user(current_user, user_id):
    if current_user.role != 'admin':
        return jsonify({'message': 'Unauthorized. Admin privileges required.'}), 403
        
    if current_user.id == user_id:
        return jsonify({'message': 'Self-destruction is prohibited. You cannot delete your own admin account.'}), 400
        
    user = User.query.get(user_id)
    if not user:
        return jsonify({'message': 'User not found.'}), 404
        
    try:
        db.session.delete(user)
        db.session.commit()
        return jsonify({'message': f'User account for {user.username} deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete user: {str(e)}'}), 500

@app.route('/api/admin/history', methods=['GET'])
@token_required
def get_admin_history(current_user):
    if current_user.role != 'admin':
        return jsonify({'message': 'Unauthorized. Admin privileges required.'}), 403
        
    history = ScanHistory.query.order_by(ScanHistory.scanned_at.desc()).all()
    history_list = []
    for h in history:
        h_dict = h.to_dict()
        h_dict['username'] = h.user.username if h.user else 'Guest'
        h_dict['report'] = h.report.to_dict() if h.report else None
        history_list.append(h_dict)
        
    return jsonify({'history': history_list}), 200

@app.route('/api/admin/history/<int:scan_id>', methods=['DELETE'])
@token_required
def delete_scan_record(current_user, scan_id):
    if current_user.role != 'admin':
        return jsonify({'message': 'Unauthorized. Admin privileges required.'}), 403
        
    scan = ScanHistory.query.get(scan_id)
    if not scan:
        return jsonify({'message': 'Scan record not found.'}), 404
        
    try:
        db.session.delete(scan)
        db.session.commit()
        return jsonify({'message': 'Scan record removed from audits successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete scan record: {str(e)}'}), 500


# ================= DATABASE INITIALIZATION & STARTUP =================

@app.before_request
def initialize_app():
    # Only run database verification once
    app.before_request_funcs[None].remove(initialize_app)
    with app.app_context():
        db.create_all()
        print("Database schemas validated / sqlite file created.")
    load_ml_model()

if __name__ == '__main__':
    # Initialize DB and Model immediately for manual run verification
    with app.app_context():
        db.create_all()
    load_ml_model()
    
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
