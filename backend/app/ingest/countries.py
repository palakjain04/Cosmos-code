"""Country name normalisation for affiliation metadata. Never used to infer a country from text."""
import re

# ISO 3166-1 alpha-2 codes for countries likely to appear in space-research affiliations.
ISO2 = {
    "united states": "US", "china": "CN", "india": "IN", "germany": "DE", "united kingdom": "GB", "japan": "JP",
    "france": "FR", "italy": "IT", "canada": "CA", "australia": "AU", "south korea": "KR", "spain": "ES",
    "netherlands": "NL", "brazil": "BR", "russia": "RU", "switzerland": "CH", "sweden": "SE", "norway": "NO",
    "denmark": "DK", "finland": "FI", "belgium": "BE", "austria": "AT", "poland": "PL", "czech republic": "CZ",
    "portugal": "PT", "greece": "GR", "ireland": "IE", "israel": "IL", "turkey": "TR", "iran": "IR",
    "united arab emirates": "AE", "saudi arabia": "SA", "egypt": "EG", "south africa": "ZA", "nigeria": "NG",
    "kenya": "KE", "mexico": "MX", "argentina": "AR", "chile": "CL", "colombia": "CO", "peru": "PE",
    "taiwan": "TW", "hong kong": "HK", "singapore": "SG", "malaysia": "MY", "indonesia": "ID", "thailand": "TH",
    "vietnam": "VN", "philippines": "PH", "pakistan": "PK", "bangladesh": "BD", "sri lanka": "LK", "nepal": "NP",
    "new zealand": "NZ", "ukraine": "UA", "romania": "RO", "hungary": "HU", "slovakia": "SK", "slovenia": "SI",
    "croatia": "HR", "serbia": "RS", "bulgaria": "BG", "estonia": "EE", "latvia": "LV", "lithuania": "LT",
    "luxembourg": "LU", "iceland": "IS", "kazakhstan": "KZ", "uzbekistan": "UZ", "algeria": "DZ", "morocco": "MA",
    "tunisia": "TN", "ethiopia": "ET", "ghana": "GH", "qatar": "QA", "kuwait": "KW", "oman": "OM", "jordan": "JO",
    "lebanon": "LB", "iraq": "IQ", "venezuela": "VE", "ecuador": "EC", "uruguay": "UY", "bolivia": "BO",
    "cuba": "CU", "costa rica": "CR", "belarus": "BY", "armenia": "AM", "azerbaijan": "AZ", "georgia": "GE",
    "cyprus": "CY", "malta": "MT", "north korea": "KP", "mongolia": "MN", "bhutan": "BT", "myanmar": "MM",
    "cambodia": "KH", "laos": "LA", "brunei": "BN", "angola": "AO", "rwanda": "RW", "uganda": "UG", "tanzania": "TZ",
    "macao": "MO", "burkina faso": "BF", "tajikistan": "TJ", "puerto rico": "PR", "libya": "LY",
    "svalbard and jan mayen": "SJ", "north macedonia": "MK", "zimbabwe": "ZW", "afghanistan": "AF", "zambia": "ZM",
    "honduras": "HN", "gambia": "GM", "sudan": "SD", "botswana": "BW", "cameroon": "CM", "senegal": "SN",
    "côte d'ivoire": "CI", "mozambique": "MZ", "namibia": "NA", "madagascar": "MG", "mauritius": "MU",
    "paraguay": "PY", "guatemala": "GT", "panama": "PA", "jamaica": "JM", "trinidad and tobago": "TT",
    "bahrain": "BH", "yemen": "YE", "syria": "SY", "palestine": "PS", "kyrgyzstan": "KG", "turkmenistan": "TM",
    "moldova": "MD", "bosnia and herzegovina": "BA", "albania": "AL", "montenegro": "ME", "kosovo": "XK",
    "greenland": "GL", "el salvador": "SV", "dominican republic": "DO", "nicaragua": "NI", "benin": "BJ",
    "niger": "NE", "mali": "ML", "chad": "TD", "somalia": "SO", "eritrea": "ER", "malawi": "MW", "fiji": "FJ",
    "papua new guinea": "PG", "maldives": "MV", "réunion": "RE", "french guiana": "GF", "new caledonia": "NC",
}
ALIASES = {
    "usa": "united states", "us": "united states", "u.s.": "united states", "u.s.a.": "united states",
    "united states of america": "united states", "america": "united states",
    "uk": "united kingdom", "u.k.": "united kingdom", "great britain": "united kingdom", "england": "united kingdom",
    "scotland": "united kingdom", "wales": "united kingdom",
    "prc": "china", "people's republic of china": "china", "p.r. china": "china", "mainland china": "china",
    "korea": "south korea", "republic of korea": "south korea", "korea, republic of": "south korea",
    "russian federation": "russia", "the netherlands": "netherlands", "holland": "netherlands",
    "czechia": "czech republic", "uae": "united arab emirates", "türkiye": "turkey", "turkiye": "turkey",
    "viet nam": "vietnam", "iran, islamic republic of": "iran", "deutschland": "germany",
}
DISPLAY = {"united states": "United States", "united kingdom": "United Kingdom", "united arab emirates": "United Arab Emirates",
           "côte d'ivoire": "Côte d'Ivoire", "bosnia and herzegovina": "Bosnia and Herzegovina",
           "trinidad and tobago": "Trinidad and Tobago", "svalbard and jan mayen": "Svalbard and Jan Mayen",
           "réunion": "Réunion"}


CODE_TO_NAME = {code: name for name, code in ISO2.items()}


def normalize_country(raw: str | None) -> tuple[str | None, str | None]:
    """Return (display name, ISO2 or None). Accepts names, aliases or ISO2 codes ("CN").
    Unknown values are kept as given."""
    if not raw or not str(raw).strip():
        return None, None
    text = str(raw).strip()
    if len(text) == 2 and text.isalpha() and text.upper() in CODE_TO_NAME:  # an ISO 3166-1 alpha-2 code
        name = CODE_TO_NAME[text.upper()]
        return DISPLAY.get(name, name.title()), text.upper()
    key = re.sub(r"\s+", " ", text.lower())
    key = ALIASES.get(key, key)
    code = ISO2.get(key)
    if code:
        return DISPLAY.get(key, key.title()), code
    return str(raw).strip(), None


def flag(code: str | None) -> str:
    """Regional-indicator flag emoji for an ISO2 code ("" when unknown)."""
    return "".join(chr(0x1F1E6 + ord(c) - ord("A")) for c in code.upper()) if code and len(code) == 2 else ""
