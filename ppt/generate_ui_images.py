import os
from PIL import Image, ImageDraw, ImageFont

# Directory
IMG_DIR = r"d:\Sih\ppt\img"
os.makedirs(IMG_DIR, exist_ok=True)

# Color Palette (Government NIRIKSHAN Standard)
NAVY = (15, 23, 42)         # #0F172A
ROYAL = (29, 78, 216)       # #1D4ED8
ACCENT_BLUE = (37, 99, 235) # #2563EB
LIGHT_BG = (248, 250, 252)  # #F8FAFC
CARD_BG = (239, 246, 255)   # #EFF6FF
BORDER_BLUE = (147, 197, 253)# #93C5FD

RED_TEXT = (185, 28, 28)
RED_BG = (254, 242, 242)
RED_BORDER = (252, 165, 165)

GREEN_TEXT = (21, 128, 61)
GREEN_BG = (240, 253, 244)
GREEN_BORDER = (134, 239, 172)

AMBER_TEXT = (180, 83, 9)
AMBER_BG = (254, 243, 199)

DARK_GRAY = (51, 65, 85)
WHITE = (255, 255, 255)

def get_font(size, bold=False):
    font_name = "arialbd.ttf" if bold else "arial.ttf"
    try:
        return ImageFont.truetype(font_name, size)
    except IOError:
        return ImageFont.load_default()

# 1. Team Logo & Emblem (team_logo.png)
def make_team_logo():
    w, h = 600, 600
    img = Image.new("RGBA", (w, h), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)

    # Outer Shield
    draw.polygon([(300, 30), (520, 120), (520, 380), (300, 550), (80, 380), (80, 120)], fill=NAVY, outline=ROYAL, width=8)
    draw.polygon([(300, 60), (490, 140), (490, 360), (300, 510), (110, 360), (110, 140)], fill=ROYAL, outline=BORDER_BLUE, width=4)

    # Center Text / Monogram
    f1 = get_font(56, bold=True)
    f2 = get_font(32, bold=True)
    f3 = get_font(22, bold=False)

    draw.text((160, 180), "NIRIKSHAN", fill=WHITE, font=f1)
    draw.text((215, 260), "निरीक्षण", fill=BORDER_BLUE, font=f2)
    draw.text((185, 330), "SMART MONITORING", fill=WHITE, font=f3)
    draw.text((195, 380), "POWERED BY TEAM SQUARE", fill=AMBER_BG, font=get_font(18, bold=True))

    img.save(os.path.join(IMG_DIR, "team_logo.png"))
    print("Generated team_logo.png")

# 2. GPay-Style QR Modal (gpay_qr_modal.png)
def make_gpay_qr_modal():
    w, h = 800, 1000
    img = Image.new("RGB", (w, h), LIGHT_BG)
    draw = ImageDraw.Draw(img)

    # Top Header
    draw.rectangle([0, 0, w, 140], fill=NAVY)
    draw.text((40, 45), "NIRIKSHAN ON-SITE VERIFICATION", fill=WHITE, font=get_font(26, bold=True))

    # Modal Card
    draw.rounded_rectangle([60, 180, 740, 920], radius=25, fill=WHITE, outline=BORDER_BLUE, width=3)

    # 720-Degree Animated Verification Ring Simulation
    draw.ellipse([270, 240, 530, 500], fill=CARD_BG, outline=ROYAL, width=12)
    draw.ellipse([320, 290, 480, 450], fill=ROYAL, outline=ACCENT_BLUE, width=4)
    # Checkmark inside ring
    draw.line([(360, 370), (400, 410), (450, 330)], fill=WHITE, width=14)

    # Verification Details
    f_status = get_font(30, bold=True)
    f_sub = get_font(20, bold=False)
    f_detail = get_font(18, bold=True)

    draw.text((220, 530), "PHYSICAL PRESENCE VERIFIED", fill=GREEN_TEXT, font=f_status)
    draw.text((250, 580), "Cryptographic Token Match 100%", fill=DARK_GRAY, font=f_sub)

    # Audit Card Details
    draw.rounded_rectangle([100, 640, 700, 880], radius=15, fill=CARD_BG, outline=BORDER_BLUE, width=2)
    draw.text((130, 670), "FACILITY ID: MOSJE-IPSrC-2026-089", fill=NAVY, font=f_detail)
    draw.text((130, 720), "GPS DISTANCE: 34.2 Meters (Inside 150m Geofence)", fill=GREEN_TEXT, font=f_detail)
    draw.text((130, 770), "TIMESTAMP: 2026-09-04 18:34:12 IST", fill=DARK_GRAY, font=f_detail)
    draw.text((130, 820), "OFFICER BADGE: TS-OFFICER-4491", fill=ROYAL, font=f_detail)

    img.save(os.path.join(IMG_DIR, "gpay_qr_modal.png"))
    print("Generated gpay_qr_modal.png")

# 3. 150m Haversine Geofence Map (geofence_map.png)
def make_geofence_map():
    w, h = 800, 1000
    img = Image.new("RGB", (w, h), LIGHT_BG)
    draw = ImageDraw.Draw(img)

    # Top Header
    draw.rectangle([0, 0, w, 140], fill=NAVY)
    draw.text((40, 45), "HAVERSINE GPS GEOFENCE RADAR", fill=WHITE, font=get_font(26, bold=True))

    # Map Visual Container
    draw.rounded_rectangle([50, 180, 750, 740], radius=20, fill=(230, 240, 255), outline=BORDER_BLUE, width=3)

    # Radar Geofence Circle (150m Threshold)
    draw.ellipse([150, 240, 650, 700], fill=(210, 230, 255), outline=ROYAL, width=6)
    draw.ellipse([250, 340, 550, 640], fill=(190, 220, 255), outline=ACCENT_BLUE, width=3)

    # Center Facility Pin
    draw.ellipse([385, 455, 415, 485], fill=RED_TEXT, outline=WHITE, width=3)
    draw.text((425, 460), "FACILITY (NGO)", fill=RED_TEXT, font=get_font(18, bold=True))

    # Inspector GPS Pin (Inside 34m)
    draw.ellipse([350, 420, 375, 445], fill=GREEN_TEXT, outline=WHITE, width=3)
    draw.text((220, 410), "INSPECTOR (34m)", fill=GREEN_TEXT, font=get_font(18, bold=True))

    # Status Panel
    draw.rounded_rectangle([50, 770, 750, 950], radius=15, fill=GREEN_BG, outline=GREEN_BORDER, width=2)
    draw.text((80, 800), "STATUS: GEOFENCE UNLOCKED (Physical Presence Confirmed)", fill=GREEN_TEXT, font=get_font(22, bold=True))
    draw.text((80, 850), "Inspector Distance: 34.2m | Radius Threshold: 150.0m", fill=DARK_GRAY, font=get_font(18, bold=False))
    draw.text((80, 890), "Inspection Audit Form Unlocked Successfully", fill=NAVY, font=get_font(18, bold=True))

    img.save(os.path.join(IMG_DIR, "geofence_map.png"))
    print("Generated geofence_map.png")

# 4. Mobile Duty Dashboard (mobile_dashboard.png)
def make_mobile_dashboard():
    w, h = 800, 1000
    img = Image.new("RGB", (w, h), LIGHT_BG)
    draw = ImageDraw.Draw(img)

    # Header Bar
    draw.rectangle([0, 0, w, 180], fill=NAVY)
    draw.text((40, 35), "FIELD OFFICER DUTY DASHBOARD", fill=WHITE, font=get_font(24, bold=True))
    draw.text((40, 80), "OFFICER: RAJESH KUMAR | BADGE #TS-4491", fill=BORDER_BLUE, font=get_font(18, bold=False))
    draw.rounded_rectangle([40, 120, 240, 160], radius=8, fill=GREEN_BG)
    draw.text((55, 128), "ACTIVE ON DUTY", fill=GREEN_TEXT, font=get_font(14, bold=True))

    # KPI Metrics Row
    kpis = [
        ("ASSIGNED", "2 Duties", ROYAL),
        ("COMPLETED", "2 Audits", GREEN_TEXT),
        ("ALERTS", "3 Hazards", RED_TEXT)
    ]
    for idx, (lbl, val, col) in enumerate(kpis):
        x = 40 + idx * 245
        draw.rounded_rectangle([x, 210, x + 230, 300], radius=12, fill=WHITE, outline=BORDER_BLUE, width=2)
        draw.text((x + 15, 225), lbl, fill=DARK_GRAY, font=get_font(14, bold=True))
        draw.text((x + 15, 255), val, fill=col, font=get_font(20, bold=True))

    # 3-Segment Tab Switcher
    draw.rounded_rectangle([40, 330, 760, 390], radius=15, fill=CARD_BG, outline=BORDER_BLUE, width=1)
    draw.rounded_rectangle([45, 335, 275, 385], radius=12, fill=ROYAL)
    draw.text((95, 350), "ASSIGNED (2)", fill=WHITE, font=get_font(16, bold=True))
    draw.text((330, 350), "COMPLETED (2)", fill=DARK_GRAY, font=get_font(16, bold=True))
    draw.text((570, 350), "VIOLATIONS (3)", fill=DARK_GRAY, font=get_font(16, bold=True))

    # Assigned Cards
    cards = [
        ("IPSrC Senior Citizen Home #089", "Location: Sector 14, Dwarka, Delhi | Distance: 34.2m", "STATUS: READY TO AUDIT (Geofence Unlocked)"),
        ("NAPDDR Rehab Centre #142", "Location: Lajpat Nagar, Delhi | Distance: 4.8 km", "STATUS: EN ROUTE (AI Assigned 1h ago)")
    ]
    for idx, (c_t, c_d, c_s) in enumerate(cards):
        y = 420 + idx * 260
        draw.rounded_rectangle([40, y, 760, y + 230], radius=15, fill=WHITE, outline=BORDER_BLUE, width=2)
        draw.text((65, y + 25), c_t, fill=NAVY, font=get_font(20, bold=True))
        draw.text((65, y + 75), c_d, fill=DARK_GRAY, font=get_font(16, bold=False))
        
        draw.rounded_rectangle([65, y + 130, 735, y + 195], radius=10, fill=GREEN_BG if idx == 0 else AMBER_BG)
        draw.text((85, y + 150), c_s, fill=GREEN_TEXT if idx == 0 else AMBER_TEXT, font=get_font(16, bold=True))

    img.save(os.path.join(IMG_DIR, "mobile_dashboard.png"))
    print("Generated mobile_dashboard.png")

# 5. Supervisor Web Dashboard (supervisor_dashboard.png)
def make_supervisor_dashboard():
    w, h = 1200, 800
    img = Image.new("RGB", (w, h), LIGHT_BG)
    draw = ImageDraw.Draw(img)

    # Top Navbar
    draw.rectangle([0, 0, w, 100], fill=NAVY)
    draw.text((40, 30), "NIRIKSHAN // SUPERVISOR WEB COMMAND CENTER", fill=WHITE, font=get_font(26, bold=True))
    draw.text((900, 35), "LIVE SOCKET.IO WEBSOCKETS", fill=GREEN_TEXT, font=get_font(16, bold=True))

    # KPI Header Cards
    kpis = [
        ("TOTAL FACILITIES", "1,248 Pan-India", NAVY),
        ("ACTIVE INSPECTIONS", "42 Live Field Audits", ROYAL),
        ("CRITICAL SIRENS", "3 Unresolved Hazards", RED_TEXT),
        ("COMPLIANCE RATE", "94.8% Pass Rate", GREEN_TEXT)
    ]
    for idx, (lbl, val, col) in enumerate(kpis):
        x = 40 + idx * 280
        draw.rounded_rectangle([x, 130, x + 260, 230], radius=15, fill=WHITE, outline=BORDER_BLUE, width=2)
        draw.text((x + 20, 150), lbl, fill=DARK_GRAY, font=get_font(14, bold=True))
        draw.text((x + 20, 185), val, fill=col, font=get_font(20, bold=True))

    # Real-Time WebSocket Triage Board
    draw.rounded_rectangle([40, 260, 1160, 750], radius=20, fill=WHITE, outline=BORDER_BLUE, width=2)
    draw.text((70, 290), "REAL-TIME INSPECTION INCIDENT TRIAGE BOARD", fill=NAVY, font=get_font(22, bold=True))

    rows = [
        ("CRITICAL", "IPSrC Old Age Home #089", "Fire Safety Extinguisher Expired", "Alerted 12s ago", RED_BG, RED_TEXT),
        ("HIGH", "NAPDDR Rehab Centre #042", "CCTV Stream Off-Line (Channel 2)", "Alerted 4m ago", AMBER_BG, AMBER_TEXT),
        ("RESOLVED", "PM-AJAY Hostel #104", "Structural Hazard Repaired", "Closed 1h ago", GREEN_BG, GREEN_TEXT)
    ]
    for idx, (sev, fac, issue, time_str, bg, col) in enumerate(rows):
        y = 350 + idx * 120
        draw.rounded_rectangle([70, y, 1130, y + 100], radius=12, fill=bg, outline=BORDER_BLUE, width=1)
        
        draw.rounded_rectangle([90, y + 20, 240, y + 80], radius=8, fill=col)
        draw.text((110, y + 38), sev, fill=WHITE, font=get_font(18, bold=True))

        draw.text((270, y + 25), fac, fill=NAVY, font=get_font(18, bold=True))
        draw.text((270, y + 60), issue, fill=DARK_GRAY, font=get_font(16, bold=False))

        draw.text((880, y + 40), time_str, fill=col, font=get_font(16, bold=True))

    img.save(os.path.join(IMG_DIR, "supervisor_dashboard.png"))
    print("Generated supervisor_dashboard.png")

# 6. Critical Violation Card (violation_alert.png)
def make_violation_alert():
    w, h = 800, 600
    img = Image.new("RGB", (w, h), RED_BG)
    draw = ImageDraw.Draw(img)

    # Border
    draw.rounded_rectangle([30, 30, 770, 570], radius=20, fill=WHITE, outline=RED_BORDER, width=4)

    # Red Siren Banner
    draw.rectangle([30, 30, 770, 130], fill=RED_TEXT)
    draw.text((60, 55), "CRITICAL HAZARD SIREN BROADCAST", fill=WHITE, font=get_font(24, bold=True))

    # Details
    draw.text((60, 160), "FACILITY: PM-AJAY SC Hostel #054", fill=NAVY, font=get_font(22, bold=True))
    draw.text((60, 210), "VIOLATION CATEGORY: Electrical Fire Hazard", fill=RED_TEXT, font=get_font(20, bold=True))
    draw.text((60, 260), "INSPECTOR: Officer Rajesh Kumar (#TS-4491)", fill=DARK_GRAY, font=get_font(18, bold=False))
    draw.text((60, 300), "GEOTAGGED EVIDENCE: Encrypted Cloudinary Photo Vault", fill=ROYAL, font=get_font(18, bold=True))

    # Action Status
    draw.rounded_rectangle([60, 370, 740, 520], radius=15, fill=RED_BG, outline=RED_BORDER, width=2)
    draw.text((90, 400), "WEBSOCKET SIREN: Broadcasted in <500ms to HQ", fill=RED_TEXT, font=get_font(20, bold=True))
    draw.text((90, 450), "STATUS: ESCALATED TO REGIONAL SUPERVISOR", fill=NAVY, font=get_font(18, bold=True))

    img.save(os.path.join(IMG_DIR, "violation_alert.png"))
    print("Generated violation_alert.png")

# 7. Live CCTV Player (live_cctv_player.png)
def make_live_cctv_player():
    w, h = 800, 600
    img = Image.new("RGB", (w, h), NAVY)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([0, 0, w, 90], fill=ROYAL)
    draw.text((40, 28), "LIVE RTSP/HLS CCTV STREAMING PLAYER", fill=WHITE, font=get_font(24, bold=True))
    draw.text((580, 30), "LIVE STREAM 1080p", fill=GREEN_TEXT, font=get_font(16, bold=True))

    # Video Player Box
    draw.rounded_rectangle([40, 120, 760, 480], radius=15, fill=(30, 40, 60), outline=BORDER_BLUE, width=3)
    draw.text((220, 270), "[LIVE CCTV STREAM FEED]", fill=WHITE, font=get_font(26, bold=True))
    draw.text((240, 320), "IPSrC Senior Citizen Home - Dining Hall", fill=BORDER_BLUE, font=get_font(18, bold=False))

    # Controls Bar
    draw.rounded_rectangle([40, 500, 760, 560], radius=10, fill=LIGHT_BG)
    draw.text((60, 518), "CAMERA CH-01 (HALL)", fill=NAVY, font=get_font(16, bold=True))
    draw.text((300, 518), "LATENCY: 120ms (WebRTC Gateway)", fill=GREEN_TEXT, font=get_font(16, bold=True))
    draw.text((620, 518), "RECORDING", fill=RED_TEXT, font=get_font(16, bold=True))

    img.save(os.path.join(IMG_DIR, "live_cctv_player.png"))
    print("Generated live_cctv_player.png")

# 8. WebRTC Video Call (webrtc_video_call.png)
def make_webrtc_video_call():
    w, h = 800, 600
    img = Image.new("RGB", (w, h), NAVY)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([0, 0, w, 90], fill=ACCENT_BLUE)
    draw.text((40, 28), "IN-APP WEBRTC RANDOM VIDEO CALL", fill=WHITE, font=get_font(24, bold=True))
    draw.text((600, 30), "ENCRYPTED VC", fill=GREEN_TEXT, font=get_font(16, bold=True))

    # Video Grid Simulation
    draw.rounded_rectangle([40, 120, 380, 480], radius=15, fill=(30, 40, 60), outline=BORDER_BLUE, width=2)
    draw.text((80, 270), "HEADQUARTERS HQ", fill=WHITE, font=get_font(20, bold=True))

    draw.rounded_rectangle([420, 120, 760, 480], radius=15, fill=(40, 50, 75), outline=BORDER_BLUE, width=2)
    draw.text((460, 270), "PROJECT INCHARGE (ON-SITE)", fill=WHITE, font=get_font(20, bold=True))

    # Call Action Bar
    draw.rounded_rectangle([40, 500, 760, 560], radius=10, fill=LIGHT_BG)
    draw.text((60, 518), "CALL DURATION: 03:42", fill=NAVY, font=get_font(16, bold=True))
    draw.text((320, 518), "STATUS: CONNECTED (SURPRISE VC)", fill=GREEN_TEXT, font=get_font(16, bold=True))
    draw.text((640, 518), "END CALL", fill=RED_TEXT, font=get_font(16, bold=True))

    img.save(os.path.join(IMG_DIR, "webrtc_video_call.png"))
    print("Generated webrtc_video_call.png")

def generate_all():
    print("Generating 8 UI images in d:\\Sih\\ppt\\img\\ ...")
    make_team_logo()
    make_gpay_qr_modal()
    make_geofence_map()
    make_mobile_dashboard()
    make_supervisor_dashboard()
    make_violation_alert()
    make_live_cctv_player()
    make_webrtc_video_call()
    print("Done! All 8 images generated in d:\\Sih\\ppt\\img\\")

if __name__ == "__main__":
    generate_all()
