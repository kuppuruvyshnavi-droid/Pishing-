import os
import json
import urllib.request
import urllib.error

def scan_url_with_gemini(url, features):
    """
    Scans a URL using Gemini AI.
    Returns a structured dictionary of results if successful, or None on failure/missing key.
    """
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        print("Warning: GEMINI_API_KEY environment variable is not set. Falling back to local ML model.")
        return None

    # Deconstruct features for prompt context
    url_length_flag = features.get('url_length', 1)
    ip_flag = features.get('having_ip_address', 1)
    shortener_flag = features.get('shortening_service', 1)
    at_flag = features.get('having_at_symbol', 1)
    double_slash_flag = features.get('double_slash_redirecting', 1)
    hyphen_flag = features.get('prefix_suffix', 1)
    subdomain_flag = features.get('sub_domains', 1)
    ssl_flag = features.get('ssl_final_state', 1)
    https_token_flag = features.get('https_token', 1)
    url_depth = features.get('url_depth', 0)

    prompt = (
        "You are PhishGuard AI, a leading cyber threat intelligence analyzer. Your task is to evaluate a URL "
        "for security threats, phishing patterns, brand typosquatting, credential harvesting, or malware distribution.\n\n"
        f"URL to evaluate: {url}\n\n"
        "Here are structural and lexical features extracted from the URL by our analyzer:\n"
        f"- URL length flag: {url_length_flag} (1 = safe/short, 0 = neutral, -1 = suspicious/long)\n"
        f"- IP address used as domain: {ip_flag} (1 = normal domain, -1 = raw IP domain)\n"
        f"- URL shortening service: {shortener_flag} (1 = normal domain, -1 = shortened link)\n"
        f"- Contains '@' redirect: {at_flag} (1 = no '@', -1 = contains '@')\n"
        f"- Double slash redirection: {double_slash_flag} (1 = normal, -1 = double slash after scheme)\n"
        f"- Prefixes or suffixes (hyphen in domain): {hyphen_flag} (1 = no hyphen, -1 = hyphen in domain)\n"
        f"- Subdomains count check: {subdomain_flag} (1 = 1 dot, 0 = 2 dots, -1 = 3+ dots)\n"
        f"- SSL Certificate check: {ssl_flag} (1 = HTTPS, -1 = HTTP only)\n"
        f"- Contains 'https' keyword in domain: {https_token_flag} (1 = normal, -1 = contains https token)\n"
        f"- URL directory depth: {url_depth} (count of '/' slashes in path)\n\n"
        "Using your advanced security knowledge combined with these indicators, evaluate this URL. Be extremely precise.\n"
        "You must respond with a JSON object in this exact schema (no additional markdown formatting, just pure valid JSON):\n"
        "{\n"
        '  "status": "phishing" or "safe",\n'
        '  "confidence": <float between 0.0 and 100.0>,\n'
        '  "risk_level": "Low" or "Medium" or "High",\n'
        '  "summary": "A concise 1-2 sentence threat assessment summary.",\n'
        '  "explanation": "A detailed technical explanation analyzing the domain name legitimacy, brand spoofing indicators, and lexical features.",\n'
        '  "recommendations": [\n'
        '    "Actionable recommendation 1",\n'
        '    "Actionable recommendation 2",\n'
        '    "Actionable recommendation 3"\n'
        "  ]\n"
        "}"
    )

    url_endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    }

    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(
            url_endpoint,
            data=data,
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req, timeout=15) as response:
            res_body = response.read().decode('utf-8')
            res_json = json.loads(res_body)
            text_response = res_json['candidates'][0]['content']['parts'][0]['text']
            
            analysis = json.loads(text_response.strip())
            
            # Basic validation
            status_val = str(analysis.get('status', 'safe')).lower()
            if status_val not in ['safe', 'phishing']:
                status_val = 'phishing' if 'phish' in status_val else 'safe'
                
            confidence_val = float(analysis.get('confidence', 70.0))
            risk_level_val = str(analysis.get('risk_level', 'Medium')).capitalize()
            if risk_level_val not in ['Low', 'Medium', 'High']:
                risk_level_val = 'Medium'
                
            return {
                'status': status_val,
                'confidence': confidence_val,
                'risk_level': risk_level_val,
                'summary': str(analysis.get('summary', 'No detailed summary provided.')),
                'explanation': str(analysis.get('explanation', 'No detailed explanation provided.')),
                'recommendations': list(analysis.get('recommendations', []))
            }
    except Exception as e:
        print(f"Gemini API scanning failed: {e}")
        return None
