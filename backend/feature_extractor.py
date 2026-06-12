import re
from urllib.parse import urlparse

# List of common URL shortening services
SHORTENING_SERVICES = r"bit\.ly|goo\.gl|shorte\.st|go2l\.ink|x\.co|ow\.ly|t\.co|tinyurl|tr\.im|is\.gd|cli\.gs|" \
                      r"yfrog\.com|migre\.me|ff\.im|tiny\.cc|url4\.eu|twit\.ac|su\.pr|twurl\.nl|snipurl\.com|" \
                      r"short\.to|BudURL\.com|ping\.fm|post\.ly|Just\.as|bkite\.com|snipr\.com|fic\.kr|loopt\.us|" \
                      r"doiop\.com|short\.ie|kl\.am|wp\.me|rubyurl\.com|om\.ly|to\.ly|bit\.do|t\.ny|lnkd\.in|" \
                      r"db\.tt|qr\.ae|adf\.ly|goo\.gl|bitly\.com|cur\.lv|tiny\.cc|ow\.ly|bit\.ly|ity\.im|" \
                      r"q\.gs|is\.gd|po\.st|bc\.vc|twitthis\.com|u\.to|j\.mp|buzurl\.com|cutt\.us|u\.bb|" \
                      r"yourls\.org|x\.co|prettylinkpro\.com|scrnch\.me|filoops\.info|vzturl\.com|qr\.net|" \
                      r"1url\.com|tweez\.me|v\.gd|tr\.im|link\.zip\.net"

def extract_features(url):
    """
    Extracts numerical features from a URL.
    Returns a dictionary of features and an ordered list/array.
    """
    features = {}
    
    # 1. Standardize and Parse URL
    if not re.match(r'^https?://', url, re.IGNORECASE):
        parsed_url = urlparse("http://" + url)
        raw_url = "http://" + url
    else:
        parsed_url = urlparse(url)
        raw_url = url

    domain = parsed_url.netloc
    path = parsed_url.path
    
    # 2. url_length (Phishing URLs are often very long to hide domain manipulations)
    # Feature value: -1 (phishing/long), 0 (suspicious), 1 (safe/short)
    url_len = len(raw_url)
    if url_len < 54:
        features['url_length'] = 1
    elif 54 <= url_len <= 75:
        features['url_length'] = 0
    else:
        features['url_length'] = -1

    # 3. having_ip_address (Phishing URLs often use raw IP addresses directly)
    # Feature value: -1 (has IP), 1 (no IP)
    ip_pattern = r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|0x[0-9a-fA-F]+\.[0-9a-fA-F]+\.[0-9a-fA-F]+\.[0-9a-fA-F]+$"
    if re.search(ip_pattern, domain):
        features['having_ip_address'] = -1
    else:
        features['having_ip_address'] = 1

    # 4. shortening_service (Uses short links to mask final target destination)
    # Feature value: -1 (uses shortener), 1 (does not)
    if re.search(SHORTENING_SERVICES, domain, re.IGNORECASE):
        features['shortening_service'] = -1
    else:
        features['shortening_service'] = 1

    # 5. having_at_symbol (Using @ splits URL, ignoring the prefix domain)
    # Feature value: -1 (contains @), 1 (does not)
    if "@" in raw_url:
        features['having_at_symbol'] = -1
    else:
        features['having_at_symbol'] = 1

    # 6. double_slash_redirecting (Double slash redirecting, e.g. http://google.com//malicious)
    # Feature value: -1 (redirecting), 1 (safe)
    last_double_slash = raw_url.rfind("//")
    if last_double_slash > 7:
        features['double_slash_redirecting'] = -1
    else:
        features['double_slash_redirecting'] = 1

    # 7. prefix_suffix (Phishing domains often add hyphens, e.g. amazon-security.com)
    # Feature value: -1 (contains hyphen), 1 (does not)
    if "-" in domain:
        features['prefix_suffix'] = -1
    else:
        features['prefix_suffix'] = 1

    # 8. sub_domains (Multiple subdomains are common in free hosting phishing setups)
    # Feature value: -1 (3+ dots), 0 (2 dots), 1 (1 dot / standard)
    dot_count = domain.count(".")
    if dot_count == 1:
        features['sub_domains'] = 1
    elif dot_count == 2:
        features['sub_domains'] = 0
    else:
        features['sub_domains'] = -1

    # 9. ssl_final_state (Https support and certificate trust indicators)
    # Feature value: 1 (HTTPS), -1 (HTTP)
    if parsed_url.scheme.lower() == 'https':
        features['ssl_final_state'] = 1
    else:
        features['ssl_final_state'] = -1

    # 10. https_token (Phishing sites put 'https' in hostname, e.g. https-paypal-login.com)
    # Feature value: -1 (contains token in domain), 1 (does not)
    if "https" in domain.lower():
        features['https_token'] = -1
    else:
        features['https_token'] = 1

    # 11. url_depth (Deep folders structure to hide directories)
    # Feature value: count of slashes in path
    url_depth = path.count("/")
    features['url_depth'] = url_depth

    # Return ordered list for ML prediction
    feature_keys = [
        'url_length', 'having_ip_address', 'shortening_service', 'having_at_symbol',
        'double_slash_redirecting', 'prefix_suffix', 'sub_domains', 'ssl_final_state',
        'https_token', 'url_depth'
    ]
    
    vector = [features[k] for k in feature_keys]
    
    return features, vector
