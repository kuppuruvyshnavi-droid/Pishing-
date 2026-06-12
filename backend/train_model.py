import os
import pickle
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from feature_extractor import extract_features

def generate_dataset():
    # 1. Define typical Safe and Phishing URLs
    safe_urls = [
        "https://www.google.com",
        "https://www.wikipedia.org",
        "https://github.com",
        "https://www.amazon.com",
        "https://www.microsoft.com",
        "https://www.youtube.com",
        "https://www.linkedin.com",
        "https://www.facebook.com",
        "https://www.netflix.com",
        "https://www.apple.com",
        "https://www.reddit.com",
        "https://medium.com",
        "https://stackoverflow.com",
        "https://www.zoom.us",
        "https://www.dropbox.com",
        "https://www.slack.com",
        "https://www.salesforce.com",
        "https://www.twitter.com",
        "https://www.instagram.com",
        "https://www.spotify.com",
        "https://www.nytimes.com",
        "https://www.bbc.co.uk",
        "https://www.cnn.com",
        "https://www.quora.com",
        "https://www.pinterest.com",
        "https://www.ebay.com",
        "https://www.paypal.com",
        "https://www.chase.com",
        "https://www.wellsfargo.com",
        "https://www.bankofamerica.com",
        "https://www.airbnb.com",
        "https://www.uber.com",
        "https://www.adobe.com",
        "https://www.oracle.com",
        "https://www.intel.com",
        "https://www.ibm.com",
        "https://www.cisco.com",
        "https://www.cloud-computing.org",
        "https://www.digitalocean.com",
        "https://www.cloudflare.com",
        "https://www.elastic.co",
        "https://www.docker.com",
        "https://www.kubernetes.io",
        "https://www.python.org",
        "https://www.nodejs.org",
        "https://www.typescriptlang.org",
        "https://www.rust-lang.org",
        "https://www.golang.org",
        "https://www.w3schools.com"
    ]

    phishing_urls = [
        "http://login-verify-account-security-paypal.paypal-update-support.xyz/login?user=secure",
        "http://192.168.1.105/paypal/verify.html",
        "http://bit.ly/paypa1-secure-auth-update",
        "http://bank-of-america-verification-secure-portal.com/login",
        "http://login.secure.update.paypal.services-auth-center.net/home",
        "http://verify-apple-id-security-lock-alert.net/signin",
        "https-paypal-login-secure-verification.com/webapps/mpp/home",
        "http://amazon.com@sign-in-update-credentials-page.tk/login.php",
        "http://verify-chase-online-banking.com//secure/login",
        "http://wellsfargo-accounts-verification-alerts.info/verify",
        "http://update-netflix-billing-info.org/login",
        "http://facebook-security-check.cf/login.php",
        "http://microsoft-office-update-verification.gq/login",
        "http://goog1e-login-recovery.ml/auth",
        "http://yahoo-mail-verify-security.cc/login",
        "http://dropbox-share-download-link.net/file",
        "http://10.23.44.12/secure-banking-sign-in/chase.html",
        "http://tinyurl.com/bank-alert-update-secure",
        "http://secure-logins-verification-portal-paypal.info",
        "http://signin-ebay-account-activities-alert.net/ws/eBayISAPI.dll",
        "http://verification-paypal-security-department.com/cgi-bin",
        "http://rebrand.ly/chase-mobile-card-verification",
        "http://amazon-prime-renewal-alert-security-update.com",
        "http://appleid.apple.com-verify-account-locked.xyz/signin",
        "http://instagram-help-center-copyright-claim.com/appeal",
        "http://twitter-blue-badge-verify-free.gq/login",
        "http://steam-community-trade-offers-security.net/trade",
        "http://discord-gift-nitro-free-promo.ru/claim",
        "http://blockchain-wallet-security-update-kyc.com",
        "http://metamask-io-wallet-restore-phrase.xyz",
        "http://coinbase-authorization-center-locked.net/login",
        "http://adobe-pdf-viewer-document-share.com/login",
        "http://doc-google-drive-share-download.gq/view",
        "http://microsoft-outlook-webmail-login.net/owa",
        "http://bankofamerica.com-secured-login.info",
        "http://dhl-package-tracking-delivery-confirm.cf/track",
        "http://fedex-express-delivery-billing-issue.com",
        "http://ups-delivery-address-update-fees.net",
        "http://netflix-members-payment-update.com/billing",
        "http://spotify-premium-billing-issue-payment.org",
        "http://zoom-meeting-invite-corporate-update.net/join",
        "http://salesforce-crm-login-security-portal.com",
        "http://slack-workspace-invite-verify.net/join",
        "http://github-security-alert-unusual-sign-in.cf",
        "http://linkedin-business-upgrade-free.com/redeem",
        "http://wells-fargo-active-online-banking-restore.com",
        "http://chase-bank-alert-fraud-verification.org",
        "http://paypal-resolution-center-chargeback-alert.com",
        "http://walmart-giftcard-winner-survey-claim.com",
        "http://amazon-prime-rewards-survey-claim-now.xyz"
    ]
    
    # 2. Extract features and label
    X = []
    y = []
    
    for url in safe_urls:
        _, vector = extract_features(url)
        X.append(vector)
        y.append(1)  # 1 represents SAFE
        
    for url in phishing_urls:
        _, vector = extract_features(url)
        X.append(vector)
        y.append(-1) # -1 represents PHISHING (Standard classification labels)
        
    return np.array(X), np.array(y)

def train_and_save_model():
    print("Generating training dataset from URLs...")
    X, y = generate_dataset()
    
    # Split into train/test
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print(f"Training Random Forest Classifier on {len(X_train)} samples...")
    # Initialize Random Forest
    model = RandomForestClassifier(n_estimators=50, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate model
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model Training Accuracy: {accuracy * 100:.2f}%")
    print("Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Phishing", "Safe"]))
    
    # Save the model
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    print(f"Model successfully saved to {model_path}")
    
    # Save feature names reference
    feature_keys = [
        'url_length', 'having_ip_address', 'shortening_service', 'having_at_symbol',
        'double_slash_redirecting', 'prefix_suffix', 'sub_domains', 'ssl_final_state',
        'https_token', 'url_depth'
    ]
    
    # Quick self-test
    test_urls = ["https://google.com", "http://login-paypal-verify.xyz/signin"]
    for url in test_urls:
        _, vec = extract_features(url)
        prediction = model.predict([vec])[0]
        probs = model.predict_proba([vec])[0]
        status = "SAFE" if prediction == 1 else "PHISHING"
        confidence = probs[1] if prediction == 1 else probs[0]
        print(f"Test Scan: {url} -> {status} (Confidence: {confidence*100:.1f}%)")

if __name__ == "__main__":
    train_and_save_model()
